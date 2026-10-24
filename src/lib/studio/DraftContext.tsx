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

function loadFromStorage(): DraftState {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return EMPTY_DRAFT;
    const parsed = JSON.parse(raw);
    return fromPersistedDraft(parsed);
  } catch {
    return EMPTY_DRAFT;
  }
}

function saveToStorage(draft: DraftState): void {
  try {
    const persisted = toPersistedDraft(draft);
    localStorage.setItem(LS_KEY, JSON.stringify(persisted));
  } catch {
    // quota exceeded or private browsing — silently ignore
  }
}

export function DraftProvider({ children }: { children: ReactNode }) {
  const [draft, dispatch] = useReducer(draftReducer, EMPTY_DRAFT, () => {
    // On server: return empty; hydration will fix on client mount
    if (typeof window === "undefined") return EMPTY_DRAFT;
    return loadFromStorage();
  });

  // Persist on every change (debounced to avoid excessive writes)
  useEffect(() => {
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
