import { createHash, timingSafeEqual } from "node:crypto";

export const ALLOWED_PHOTO_FORMATS = new Set([
    "jpg",
    "jpeg",
    "png",
    "webp",
    "heic",
    "heif",
    "gif",
    "avif",
]);

export const ALLOWED_VOICE_FORMATS = new Set([
    "webm",
    "mp4",
    "mp3",
    "ogg",
    "m4a",
    "wav",
    "aac",
    "mpeg",
    "opus",
]);

export interface CloudinaryConfig {
    cloudName: string;
    apiKey: string;
    apiSecret: string;
}

export interface VerifiedCloudinaryAsset {
    publicId: string;
    resourceType: "image" | "video";
    format: string;
    bytes: number;
    width?: number;
    height?: number;
}

export function getCloudinaryConfig(): CloudinaryConfig | null {
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) return null;
    return { cloudName, apiKey, apiSecret };
}

/** Signed upload: SHA-1 of the alphabetically sorted "key=value&..." string plus the API secret. */
export function signUploadParams(
    params: Record<string, string | number>,
    apiSecret: string
): string {
    const toSign = Object.keys(params)
        .sort()
        .map((k) => `${k}=${params[k]}`)
        .join("&");
    return createHash("sha1")
        .update(toSign + apiSecret)
        .digest("hex");
}

export function hashEditToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
}

/** Constant-time check of the sender's edit token against the stored hash. */
export function editTokenMatches(storedHash: string, token: unknown): boolean {
    if (typeof token !== "string" || token.length < 16 || token.length > 200) return false;
    const a = Buffer.from(hashEditToken(token), "hex");
    const b = Buffer.from(storedHash, "hex");
    return a.length === b.length && timingSafeEqual(a, b);
}

/** Every file of a gift lives under this prefix, so ownership can be checked by name. */
export function giftMediaPrefix(giftId: string, kind: "photos" | "voice"): string {
    return `birthday-film/gifts/${giftId}/${kind}/`;
}

/**
 * Verifies with Cloudinary's Admin API that an uploaded asset actually exists,
 * belongs to the expected public_id, and returns its server-observed size/format/dimensions.
 * Returns null if Cloudinary reports 404 (not uploaded); throws on transient/API errors.
 */
export async function verifyCloudinaryAsset(
    cfg: CloudinaryConfig,
    publicId: string,
    resourceType: "image" | "video"
): Promise<VerifiedCloudinaryAsset | null> {
    const encodedPath = publicId.split("/").map(encodeURIComponent).join("/");
    const auth = Buffer.from(`${cfg.apiKey}:${cfg.apiSecret}`).toString("base64");
    const res = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/resources/${resourceType}/upload/${encodedPath}`,
        {
            method: "GET",
            headers: { Authorization: `Basic ${auth}` },
            cache: "no-store",
        }
    );
    if (res.status === 404) return null;
    if (!res.ok) {
        throw new Error(`Cloudinary asset lookup failed with status ${res.status}`);
    }
    const data = (await res.json()) as {
        public_id?: unknown;
        resource_type?: unknown;
        format?: unknown;
        bytes?: unknown;
        width?: unknown;
        height?: unknown;
    };
    if (
        data.public_id !== publicId ||
        data.resource_type !== resourceType ||
        typeof data.format !== "string" ||
        typeof data.bytes !== "number"
    ) {
        return null;
    }
    return {
        publicId: data.public_id,
        resourceType,
        format: data.format.toLowerCase(),
        bytes: data.bytes,
        width: typeof data.width === "number" ? data.width : undefined,
        height: typeof data.height === "number" ? data.height : undefined,
    };
}
