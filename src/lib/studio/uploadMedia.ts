// Browser side of the upload flow: shrink photos, upload straight to Cloudinary
// with a signature from our server, then tell our server what to save.

import type { DraftPhoto, DraftVoiceNote } from "./draftTypes";
import {
    PHOTO_MAX_DIMENSION,
    PHOTO_MAX_BYTES,
    VOICE_MAX_BYTES,
    PHOTO_PARALLEL_UPLOADS,
} from "@/lib/config/pricing";

interface SignResponse {
    cloudName: string;
    apiKey: string;
    timestamp: number;
    signature: string;
    publicId: string;
    resourceType: "image" | "video";
    uploadUrl: string;
}

interface Uploaded {
    publicId: string;
    width: number;
    height: number;
    bytes: number;
}

export interface UploadResult {
    savedPhotos: number;
    failedPhotos: number;
    voiceSaved: boolean;
    voiceFailed: boolean;
}

async function signUpload(
    slug: string,
    editToken: string,
    kind: "photo" | "voice"
): Promise<SignResponse> {
    const res = await fetch("/api/uploads/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, editToken, kind }),
    });
    if (!res.ok) throw new Error("sign failed");
    return (await res.json()) as SignResponse;
}

/** Resize to max 2000px and re-encode as JPEG. Re-encoding also drops EXIF data such as GPS location. */
async function toPhotoBlob(objectUrl: string): Promise<Blob | null> {
    const original = await (await fetch(objectUrl)).blob();
    try {
        const bitmap = await createImageBitmap(original);
        const scale = Math.min(1, PHOTO_MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
        const w = Math.max(1, Math.round(bitmap.width * scale));
        const h = Math.max(1, Math.round(bitmap.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("no canvas");
        ctx.fillStyle = "#ffffff"; // transparent PNGs get a white background in JPEG
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(bitmap, 0, 0, w, h);
        bitmap.close();
        const jpeg = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, "image/jpeg", 0.85)
        );
        if (jpeg) return jpeg;
    } catch {
        /* some formats (for example HEIC on desktop Chrome) cannot be decoded here */
    }
    return original.size <= PHOTO_MAX_BYTES ? original : null;
}

async function uploadToCloudinary(sign: SignResponse, blob: Blob): Promise<Uploaded> {
    const form = new FormData();
    form.append("file", blob);
    form.append("api_key", sign.apiKey);
    form.append("timestamp", String(sign.timestamp));
    form.append("public_id", sign.publicId);
    form.append("signature", sign.signature);
    const res = await fetch(sign.uploadUrl, { method: "POST", body: form });
    if (!res.ok) throw new Error("upload failed");
    const data = (await res.json()) as {
        public_id?: string;
        width?: number;
        height?: number;
        bytes?: number;
    };
    return {
        publicId: typeof data.public_id === "string" ? data.public_id : sign.publicId,
        width: data.width ?? 1,
        height: data.height ?? 1,
        bytes: data.bytes ?? blob.size,
    };
}

async function runPool<T>(
    items: T[],
    limit: number,
    worker: (item: T, index: number) => Promise<void>
): Promise<void> {
    let next = 0;
    const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
        while (next < items.length) {
            const i = next++;
            await worker(items[i], i);
        }
    });
    await Promise.all(runners);
}

export async function uploadGiftMedia(opts: {
    slug: string;
    editToken: string;
    photos: DraftPhoto[];
    voice: DraftVoiceNote | null;
    onProgress?: (done: number, total: number) => void;
}): Promise<UploadResult> {
    const { slug, editToken, photos, voice, onProgress } = opts;
    const total = photos.length + (voice ? 1 : 0);
    if (total === 0) {
        return { savedPhotos: 0, failedPhotos: 0, voiceSaved: false, voiceFailed: false };
    }

    let done = 0;
    const tick = () => {
        done++;
        onProgress?.(done, total);
    };
    onProgress?.(0, total);

    // Photos (3 at a time), keeping the sender's order
    const uploaded: Array<(Uploaded & { caption: string }) | null> = photos.map(() => null);
    await runPool(photos, PHOTO_PARALLEL_UPLOADS, async (photo, i) => {
        try {
            const blob = await toPhotoBlob(photo.objectUrl);
            if (!blob) throw new Error("unreadable photo");
            const sign = await signUpload(slug, editToken, "photo");
            const result = await uploadToCloudinary(sign, blob);
            uploaded[i] = { ...result, caption: photo.caption };
        } catch {
            uploaded[i] = null;
        } finally {
            tick();
        }
    });

    // Voice note
    let voiceUpload: { publicId: string; durationSeconds: number } | null = null;
    let voiceFailed = false;
    if (voice) {
        try {
            const blob = await (await fetch(voice.objectUrl)).blob();
            if (blob.size > VOICE_MAX_BYTES) throw new Error("voice note too large");
            const sign = await signUpload(slug, editToken, "voice");
            const result = await uploadToCloudinary(sign, blob);
            voiceUpload = { publicId: result.publicId, durationSeconds: voice.durationSeconds };
        } catch {
            voiceFailed = true;
        } finally {
            tick();
        }
    }

    const good = uploaded.filter(
        (u): u is Uploaded & { caption: string } => u !== null
    );
    const failedPhotos = photos.length - good.length;

    if (good.length === 0 && !voiceUpload) {
        return { savedPhotos: 0, failedPhotos, voiceSaved: false, voiceFailed };
    }

    // Tell our server what to save
    try {
        const res = await fetch(`/api/gifts/${encodeURIComponent(slug)}/media`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ editToken, photos: good, voice: voiceUpload }),
        });
        if (!res.ok) throw new Error("save failed");
        return {
            savedPhotos: good.length,
            failedPhotos,
            voiceSaved: voiceUpload !== null,
            voiceFailed,
        };
    } catch {
        return {
            savedPhotos: 0,
            failedPhotos: photos.length,
            voiceSaved: false,
            voiceFailed: voice !== null,
        };
    }
}