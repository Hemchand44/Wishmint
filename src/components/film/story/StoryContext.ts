"use client";

import { createContext, useContext } from "react";

export interface StoryContextValue {
  index: number;
  count: number;
  restart(): void;
  goTo(index: number): void;
}

export const StoryContext = createContext<StoryContextValue>({
  index: 0,
  count: 0,
  restart: () => {},
  goTo: () => {},
});

export function useStory(): StoryContextValue {
  return useContext(StoryContext);
}

