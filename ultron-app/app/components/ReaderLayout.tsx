"use client";

import { createContext, useContext } from "react";

// Shared state of the reading card on the record page: where the footer is
// rendered (across the whole card) and whether the card is in full screen.
type ReaderLayout = {
  footerSlot: HTMLElement | null;
  fullscreen: boolean;
  toggleFullscreen: () => void;
};

export const ReaderLayoutContext = createContext<ReaderLayout>({
  footerSlot: null,
  fullscreen: false,
  toggleFullscreen: () => {},
});

export function useReaderLayout() {
  return useContext(ReaderLayoutContext);
}
