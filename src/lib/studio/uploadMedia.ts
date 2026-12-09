// Browser side of the upload flow: shrink photos, upload straight to Cloudinary
// with a signature from our server, then save verified assets to our server.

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

export interface UploadedPhotoAsset {
    publicId: string;
    width: number;
    height: number;
    bytes: number;
}

export interface UploadedVoiceAsset {
    objectUrl: string;
    publicId: string;
    durationSeconds: number;
}

export interface UploadResult {
    savedPhotos: number;
    totalPhotos: number;
    failedPhotos: number;
    voiceSaved: boolean;
    voiceFailed: boolean;
    serverSaveFailed: boolean;
    uploadedPhotosById: Record<string, UploadedPhotoAsset>;
    uploadedVoice: UploadedVoiceAsset | null;
}

async function signUpload(
    slug: string,
    editToken: string,
    kind: "photo" | "voice",
    meta: { bytes: number; mimeType: string; replaceVoice?: boolean },
    fetchFn: typeof fetch
): Promise<SignResponse> {
    const res = await fetchFn("/api/uploads/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            slug,
            editToken,
            kind,
            bytes: meta.bytes,
            mimeType: meta.mimeType,
            replaceVoice: meta.replaceVoice,
        }),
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
    return original.size > 0 && original.size <= PHOTO_MAX_BYTES ? original : null;
}

async function uploadToCloudinary(
    sign: SignResponse,
    blob: Blob,
    fetchFn: typeof fetch
): Promise<UploadedPhotoAsset> {
    const form = new FormData();
    form.append("file", blob);
    form.append("api_key", sign.apiKey);
    form.append("timestamp", String(sign.timestamp));
    form.append("public_id", sign.publicId);
    form.append("signature", sign.signature);
    const res = await fetchFn(sign.uploadUrl, { method: "POST", body: form });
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
    existingPhotosById?: Record<string, UploadedPhotoAsset>;
    existingVoice?: UploadedVoiceAsset | null;
    sync?: boolean;
    onProgress?: (done: number, total: number) => void;
    fetchFn?: typeof fetch;
    preparePhotoFn?: (objectUrl: string) => Promise<Blob | null>;
    prepareVoiceFn?: (objectUrl: string) => Promise<Blob | null>;
}): Promise<UploadResult> {
    const { slug, editToken, photos, voice, onProgress } = opts;
    const fetchFn = opts.fetchFn ?? fetch;
    const preparePhoto = opts.preparePhotoFn ?? toPhotoBlob;
    const prepareVoice =
        opts.prepareVoiceFn ?? (async (url: string) => (await fetchFn(url)).blob());

    const nextPhotosById: Record<string, UploadedPhotoAsset> = {
        ...(opts.existingPhotosById ?? {}),
    };
    let nextVoice: UploadedVoiceAsset | null = opts.existingVoice ?? null;

    if (photos.length === 0) {
        return {
            savedPhotos: 0,
            totalPhotos: 0,
            failedPhotos: 0,
            voiceSaved: false,
            voiceFailed: false,
            serverSaveFailed: false,
            uploadedPhotosById: nextPhotosById,
            uploadedVoice: null,
        };
    }

    const total = photos.length + (voice ? 1 : 0);
    let done = 0;
    const tick = () => {
        done++;
        onProgress?.(done, total);
    };
    onProgress?.(0, total);

    // Photos (3 at a time), keeping the sender's order and skipping already-uploaded items
    const uploaded: Array<(UploadedPhotoAsset & { caption: string }) | null> = photos.map(() => null);
    await runPool(photos, PHOTO_PARALLEL_UPLOADS, async (photo, i) => {
        try {
            const cached = nextPhotosById[photo.id];
            if (cached) {
                uploaded[i] = { ...cached, caption: photo.caption };
                return;
            }
            const blob = await preparePhoto(photo.objectUrl);
            if (!blob || blob.size < 1 || blob.size > PHOTO_MAX_BYTES) {
                throw new Error("unreadable or oversized photo");
            }
            const sign = await signUpload(
                slug,
                editToken,
                "photo",
                { bytes: blob.size, mimeType: blob.type || "image/jpeg" },
                fetchFn
            );
            const result = await uploadToCloudinary(sign, blob, fetchFn);
            nextPhotosById[photo.id] = result;
            uploaded[i] = { ...result, caption: photo.caption };
        } catch {
            uploaded[i] = null;
        } finally {
            tick();
        }
    });

    // Voice note (skip re-upload if identical objectUrl already succeeded)
    let voiceUpload: { publicId: string; durationSeconds: number } | null = null;
    let voiceFailed = false;
    if (voice) {
        try {
            if (nextVoice && nextVoice.objectUrl === voice.objectUrl) {
                voiceUpload = {
                    publicId: nextVoice.publicId,
                    durationSeconds: voice.durationSeconds,
                };
            } else {
                const blob = await prepareVoice(voice.objectUrl);
                if (!blob || blob.size < 1 || blob.size > VOICE_MAX_BYTES) {
                    throw new Error("voice note missing or too large");
                }
                const sign = await signUpload(
                    slug,
                    editToken,
                    "voice",
                    {
                        bytes: blob.size,
                        mimeType: blob.type || "audio/webm",
                        replaceVoice: Boolean(nextVoice || opts.sync),
                    },
                    fetchFn
                );
                const result = await uploadToCloudinary(sign, blob, fetchFn);
                nextVoice = {
                    objectUrl: voice.objectUrl,
                    publicId: result.publicId,
                    durationSeconds: voice.durationSeconds,
                };
                voiceUpload = {
                    publicId: result.publicId,
                    durationSeconds: voice.durationSeconds,
                };
            }
        } catch {
            voiceFailed = true;
        } finally {
            tick();
        }
    } else {
        nextVoice = null;
    }

    const good = uploaded.filter(
        (u): u is UploadedPhotoAsset & { caption: string } => u !== null
    );
    const failedPhotos = photos.length - good.length;

    // Never commit partial/broken media sets or empty photo sets when any upload failed.
    if (failedPhotos > 0 || voiceFailed || good.length === 0) {
        return {
            savedPhotos: 0,
            totalPhotos: 0,
            failedPhotos,
            voiceSaved: false,
            voiceFailed,
            serverSaveFailed: false,
            uploadedPhotosById: nextPhotosById,
            uploadedVoice: nextVoice,
        };
    }

    // Persist verified uploads on our server before allowing payment.
    try {
        const res = await fetchFn(`/api/gifts/${encodeURIComponent(slug)}/media`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                editToken,
                sync: Boolean(opts.sync),
                photos: good,
                voice: voiceUpload,
            }),
        });
        if (!res.ok) throw new Error("save failed");
        const saved = (await res.json().catch(() => null)) as {
            savedPhotos?: number;
            totalPhotos?: number;
            savedVoice?: boolean;
        } | null;
        return {
            savedPhotos: saved?.savedPhotos ?? good.length,
            totalPhotos: saved?.totalPhotos ?? good.length,
            failedPhotos: 0,
            voiceSaved: voiceUpload !== null,
            voiceFailed: false,
            serverSaveFailed: false,
            uploadedPhotosById: nextPhotosById,
            uploadedVoice: nextVoice,
        };
    } catch {
        return {
            savedPhotos: 0,
            totalPhotos: 0,
            failedPhotos: 0,
            voiceSaved: false,
            voiceFailed: false,
            serverSaveFailed: true,
            uploadedPhotosById: nextPhotosById,
            uploadedVoice: nextVoice,
        };
    }
}
