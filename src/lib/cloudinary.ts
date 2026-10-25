import { createHash, timingSafeEqual } from "node:crypto";

export function getCloudinaryConfig() {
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