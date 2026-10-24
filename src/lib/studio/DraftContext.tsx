"use client";

// ============================================================
// Birthday Film — Gift Studio: Draft Context
// Wraps the reducer + localStorage persistence in one provider.
// ============================================================

import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useRef,
  ReactNode,
  Dispatch,
} from "react";
import { DraftState, EMPTY_DRAFT, toPersistedDraft, fromPersistedDraft } from "./draftTypes";
import { DraftAction, draftReducer } from "./draftReducer";

const LS_KEY = "bf_studio_draft_v1";

interface DraftContextValue {
  draft: DraftState;
  dispatch: Dispatch<DraftAction>;
}

const DraftContext = createContext<DraftContextValue | null>(null);

function loadFromStorage(): DraftState | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    return fromPersistedDraft(JSON.parse(raw));
  } catch {
    return null;
  }
}

function saveToStorage(draft: DraftState): void {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(toPersistedDraft(draft)));
  } catch {
    // quota exceeded or private browsing — silently ignore
  }
}

export function DraftProvider({ children }: { children: ReactNode }) {
  // First render must match the server: always start empty.
  const [draft, dispatch] = useReducer(draftReducer, EMPTY_DRAFT);
  const hydrated = useRef(false);

  // After mount, load the saved draft (client only).
  useEffect(() => {
    const stored = loadFromStorage();
    if (stored) dispatch({ type: "RESET", draft: stored });
    hydrated.current = true;
  }, []);

  // Persist changes (debounced), but never before the saved draft is loaded.
  useEffect(() => {
    if (!hydrated.current) return;
    const t = setTimeout(() => saveToStorage(draft), 400);
    return () => clearTimeout(t);
  }, [draft]);

  return (
    <DraftContext.Provider value={{ draft, dispatch }}>
      {children}
    </DraftContext.Provider>
  );
}

export function useDraft(): DraftContextValue {
  const ctx = useContext(DraftContext);
  if (!ctx) throw new Error("useDraft must be used inside DraftProvider");
  return ctx;
}