/**
 * Pure and deterministic layout computation for the Scrapbook Board.
 * Seeded hashing guarantees 100% identical output on SSR and client.
 */

export type BoardRange = "hero" | "scrapbook" | "mosaic";
export type ViewportKind = "mobile" | "desktop";

export interface BoardPhotoInput {
    id: string;
    aspectRatio?: number;
}

export interface BoardItemLayout {
    id: string;
    index: number;
    aspectRatio: number;
    tilt: number;
    widthStyle: string;
    column: number;
    marginTop: number;
    translateX: number;
    zIndex: number;
}

export interface BoardLayoutResult {
    range: BoardRange;
    columns: number;
    items: BoardItemLayout[];
}

export const MIN_RATIO = 0.6;
export const MAX_RATIO = 1.5;
export const DEFAULT_RATIO = 0.8; // 4:5

/**
 * Deterministic integer hash from a string.
 */
export function hashString(str: string): number {
    let h = 0;
    for (let i = 0; i < str.length; i++) {
        h = (h * 31 + str.charCodeAt(i)) | 0;
    }
    return Math.abs(h);
}

/**
 * Deterministic float between [min, max] rounded to 1 decimal place.
 */
export function seededFloat(id: string, index: number, min: number, max: number, salt = ""): number {
    const seed = hashString(`${id}-${index}-${salt}`);
    const normalized = (seed % 10000) / 10000;
    const val = min + normalized * (max - min);
    return Math.round(val * 10) / 10;
}

/**
 * Clamps photo aspect ratio between MIN_RATIO and MAX_RATIO.
 */
export function clampAspectRatio(aspectRatio?: number): number {
    if (!aspectRatio || !Number.isFinite(aspectRatio) || aspectRatio <= 0) {
        return DEFAULT_RATIO;
    }
    return Math.min(MAX_RATIO, Math.max(MIN_RATIO, aspectRatio));
}

/**
 * Pure and deterministic layout computation for the Scrapbook Board.
 */
export function computeBoardLayout(
    photos: BoardPhotoInput[],
    viewport: ViewportKind = "mobile"
): BoardLayoutResult {
    const n = photos.length;
    if (n === 0) {
        return { range: "hero", columns: 1, items: [] };
    }

    const isMobile = viewport === "mobile";

    // Range 1: 1 to 3 photos (Hero Polaroids)
    if (n <= 3) {
        const widthStyle = isMobile ? "min(76vw, 270px)" : "310px";
        const items: BoardItemLayout[] = photos.map((p, i) => {
            const ratio = clampAspectRatio(p.aspectRatio);
            let tilt = 0;
            let marginTop = 0;
            let translateX = 0;

            if (n === 1) {
                tilt = seededFloat(p.id, i, -2.5, 2.5, "tilt");
            } else if (n === 2) {
                tilt = i === 0 ? seededFloat(p.id, i, -4.5, -2, "tilt") : seededFloat(p.id, i, 2, 4.5, "tilt");
                marginTop = i === 1 ? (isMobile ? -28 : -36) : 0;
                translateX = i === 0 ? (isMobile ? -14 : -24) : (isMobile ? 14 : 24);
            } else {
                // n === 3
                if (i === 0) {
                    tilt = seededFloat(p.id, i, -3.5, 3.5, "tilt");
                    marginTop = 0;
                    translateX = 0;
                } else if (i === 1) {
                    tilt = seededFloat(p.id, i, -5, -2, "tilt");
                    marginTop = isMobile ? -24 : -32;
                    translateX = isMobile ? -20 : -36;
                } else {
                    tilt = seededFloat(p.id, i, 2, 5, "tilt");
                    marginTop = isMobile ? -36 : -44;
                    translateX = isMobile ? 20 : 36;
                }
            }

            return {
                id: p.id,
                index: i,
                aspectRatio: ratio,
                tilt,
                widthStyle,
                column: 0,
                marginTop,
                translateX,
                zIndex: i + 1,
            };
        });

        return { range: "hero", columns: 1, items };
    }

    // Range 2: 4 to 12 photos (Scrapbook: 2 columns, staggered, overlap via negative margins)
    if (n <= 12) {
        const widthStyle = isMobile ? "min(44vw, 175px)" : "220px";
        const items: BoardItemLayout[] = photos.map((p, i) => {
            const ratio = clampAspectRatio(p.aspectRatio);
            const column = i % 2; // 0 for left, 1 for right
            const tilt = seededFloat(p.id, i, -6, 6, "tilt");
            const translateX = seededFloat(p.id, i, -4, 4, "x");

            // Stagger right column on first card, and apply negative margin to subsequent cards in both columns
            let marginTop = 0;
            if (i === 1) {
                // First card in right column: stagger offset
                marginTop = isMobile ? 32 : 44;
            } else if (i >= 2) {
                // Overlap subsequent cards in the same column
                const overlap = seededFloat(p.id, i, 18, 30, "overlap");
                marginTop = -overlap;
            }

            return {
                id: p.id,
                index: i,
                aspectRatio: ratio,
                tilt,
                widthStyle,
                column,
                marginTop,
                translateX,
                zIndex: i + 1,
            };
        });

        return { range: "scrapbook", columns: 2, items };
    }

    // Range 3: 13 to 25 photos (Compact 3-column mosaic)
    const columns = 3;
    const widthStyle = isMobile ? "min(29vw, 110px)" : "150px";
    const items: BoardItemLayout[] = photos.map((p, i) => {
        const ratio = clampAspectRatio(p.aspectRatio);
        const column = i % columns;
        const tilt = seededFloat(p.id, i, -2.5, 2.5, "tilt");
        const translateX = seededFloat(p.id, i, -2, 2, "x");
        // Mild vertical overlap for organic touch
        const marginTop = i >= columns ? (isMobile ? -8 : -12) : (column === 1 ? (isMobile ? 12 : 16) : 0);

        return {
            id: p.id,
            index: i,
            aspectRatio: ratio,
            tilt,
            widthStyle,
            column,
            marginTop,
            translateX,
            zIndex: i + 1,
        };
    });

    return { range: "mosaic", columns, items };
}
