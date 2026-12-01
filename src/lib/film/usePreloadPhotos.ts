"use client";

import { useEffect, useRef, useState, useCallback } from "react";

/**
 * Returns a 400px wide optimized thumbnail URL.
 * Preserves local blob:, data:, and relative URLs for Studio preview.
 */
export function getThumbnailUrl(url: string, width = 400): string {
    if (!url) return "";
    if (url.startsWith("blob:") || url.startsWith("data:") || url.startsWith("/")) {
        return url;
    }
    if (url.includes("res.cloudinary.com") && url.includes("/upload/")) {
        return url.replace(
            /\/image\/upload\/(?:[a-zA-Z0-9_,-]+\/)?/,
            `/image/upload/f_auto,q_auto,w_${width},c_scale/`
        );
    }
    return url;
}

export interface UsePreloadPhotosReturn {
    ready: boolean;
    progress: number;
    isWaiting: boolean;
    waitForReady: (timeoutMs?: number) => Promise<void>;
}

/**
 * Preloads and decodes photo thumbnails in the background while the envelope is sealed.
 * - Priority: First 10 photos decoded immediately.
 * - Remaining photos loaded lazily in background.
 * - After tap, if not ready within 2s timeout, continues anyway.
 */
export function usePreloadPhotos(photoUrls: string[]): UsePreloadPhotosReturn {
    const [ready, setReady] = useState(photoUrls.length === 0);
    const [progress, setProgress] = useState(photoUrls.length === 0 ? 1 : 0);
    const [isWaiting, setIsWaiting] = useState(false);

    const readyRef = useRef(photoUrls.length === 0);
    const onReadyCallbacks = useRef<Array<() => void>>([]);
    const isWaitingRef = useRef(false);

    useEffect(() => {
        readyRef.current = ready;
    }, [ready]);

    useEffect(() => {
        const total = photoUrls.length;
        if (total === 0) {
            return;
        }

        const priorityCount = Math.min(10, total);
        let loadedPriority = 0;
        let cancelled = false;

        const markReady = () => {
            if (cancelled || readyRef.current) return;
            readyRef.current = true;
            setReady(true);
            const cbs = [...onReadyCallbacks.current];
            onReadyCallbacks.current = [];
            cbs.forEach((cb) => cb());
        };

        const onOnePriorityLoaded = () => {
            if (cancelled) return;
            loadedPriority += 1;
            setProgress(loadedPriority / priorityCount);
            if (loadedPriority >= priorityCount) {
                markReady();
            }
        };

        // Priority batch: first 10
        photoUrls.slice(0, priorityCount).forEach((rawUrl) => {
            const thumbUrl = getThumbnailUrl(rawUrl, 400);
            if (!thumbUrl) {
                onOnePriorityLoaded();
                return;
            }

            const img = new Image();
            img.src = thumbUrl;

            if (typeof img.decode === "function") {
                img.decode()
                    .then(() => onOnePriorityLoaded())
                    .catch(() => onOnePriorityLoaded());
            } else {
                img.onload = () => onOnePriorityLoaded();
                img.onerror = () => onOnePriorityLoaded();
            }
        });

        // Lazy remaining photos (index 10+)
        if (total > priorityCount) {
            const idle = typeof window !== "undefined" && "requestIdleCallback" in window
                ? (window as unknown as { requestIdleCallback: (fn: () => void) => void }).requestIdleCallback
                : (fn: () => void) => setTimeout(fn, 200);

            idle(() => {
                if (cancelled) return;
                photoUrls.slice(priorityCount).forEach((rawUrl) => {
                    const thumbUrl = getThumbnailUrl(rawUrl, 400);
                    if (!thumbUrl) return;
                    const img = new Image();
                    img.src = thumbUrl;
                    if (typeof img.decode === "function") {
                        img.decode().catch(() => {});
                    }
                });
            });
        }

        return () => {
            cancelled = true;
        };
    }, [photoUrls]);

    const waitForReady = useCallback((timeoutMs = 2000): Promise<void> => {
        if (readyRef.current) {
            return Promise.resolve();
        }

        setIsWaiting(true);
        isWaitingRef.current = true;

        return new Promise<void>((resolve) => {
            let settled = false;

            const finish = () => {
                if (settled) return;
                settled = true;
                if (timer) clearTimeout(timer);
                readyRef.current = true;
                setReady(true);
                setIsWaiting(false);
                isWaitingRef.current = false;
                resolve();
            };

            const timer = setTimeout(finish, timeoutMs);

            onReadyCallbacks.current.push(finish);
        });
    }, []);

    return {
        ready,
        progress,
        isWaiting,
        waitForReady,
    };
}
