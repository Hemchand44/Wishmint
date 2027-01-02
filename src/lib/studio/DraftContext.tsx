"use client";

// ============================================================
// Birthday Film — Gift Studio: Draft Context
// Wraps the reducer + localStorage persistence in one provider.
// ============================================================

import {
  createContext,
  useCallback,
  useContext,
  useReducer,
  useEffect,
  useRef,
  ReactNode,
  Dispatch,
} from "react";
import { DraftState, EMPTY_DRAFT, toPersistedDraft, fromPersistedDraft } from "./draftTypes";
import { DraftAction, draftReducer } from "./draftReducer";
import type { StorageLike } from "./pendingGift";
import { isOccasionId, type OccasionId } from "@/lib/config/occasions";

export const DRAFT_STORAGE_KEY = "bf_studio_draft_v1";
const EMPTY_PERSISTED_JSON = JSON.stringify(toPersistedDraft(EMPTY_DRAFT));

interface DraftContextValue {
  draft: DraftState;
  dispatch: Dispatch<DraftAction>;
  clearDraft: () => void;
}

const DraftContext = createContext<DraftContextValue | null>(null);

function defaultStorage(): StorageLike | null {
  try {
    return typeof localStorage !== "undefined" ? localStorage : null;
  } catch {
    return null;
  }
}

export function loadDraftFromStorage(storage: StorageLike | null = defaultStorage()): DraftState | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    return fromPersistedDraft(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveDraftToStorage(
  draft: DraftState,
  storage: StorageLike | null = defaultStorage()
): void {
  if (!storage) return;
  try {
    const serialized = JSON.stringify(toPersistedDraft(draft));
    if (serialized === EMPTY_PERSISTED_JSON) {
      storage.removeItem(DRAFT_STORAGE_KEY);
      return;
    }
    storage.setItem(DRAFT_STORAGE_KEY, serialized);
  } catch {
    // quota exceeded or private browsing — silently ignore
  }
}

export function clearDraftFromStorage(storage: StorageLike | null = defaultStorage()): void {
  if (!storage) return;
  try {
    storage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // private browsing or blocked storage — silently ignore
  }
}

export function DraftProvider({
  children,
  initialOccasion,
}: {
  children: ReactNode;
  initialOccasion?: OccasionId;
}) {
  // First render matches the server, which reads ?occasion= itself, so a
  // deep link never flashes the birthday date field for other occasions.
  const [draft, dispatch] = useReducer(draftReducer, {
    ...EMPTY_DRAFT,
    occasion: initialOccasion ?? EMPTY_DRAFT.occasion,
  });
  const hydrated = useRef(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // After mount, load the saved draft (client only).
  useEffect(() => {
    const stored = loadDraftFromStorage();
    if (stored) dispatch({ type: "RESET", draft: stored });
    // Landing pages deep-link their occasion: /studio?occasion=sorry
    try {
      const param = new URLSearchParams(window.location.search).get("occasion");
      if (isOccasionId(param)) dispatch({ type: "SET_OCCASION", occasion: param });
    } catch {
      // ignore malformed URLs
    }
    hydrated.current = true;
  }, []);

  // Persist changes (debounced), but never before the saved draft is loaded.
  useEffect(() => {
    if (!hydrated.current) return;
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    if (JSON.stringify(toPersistedDraft(draft)) === EMPTY_PERSISTED_JSON) {
      clearDraftFromStorage();
      return;
    }
    saveTimerRef.current = setTimeout(() => {
      saveTimerRef.current = null;
      saveDraftToStorage(draft);
    }, 400);
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    };
  }, [draft]);

  const clearDraft = useCallback(() => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    clearDraftFromStorage();
    dispatch({ type: "RESET", draft: EMPTY_DRAFT });
  }, []);

  return (
    <DraftContext.Provider value={{ draft, dispatch, clearDraft }}>
      {children}
    </DraftContext.Provider>
  );
}

export function useDraft(): DraftContextValue {
  const ctx = useContext(DraftContext);
  if (!ctx) throw new Error("useDraft must be used inside DraftProvider");
  return ctx;
}