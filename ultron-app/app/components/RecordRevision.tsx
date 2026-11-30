"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { translateHistoricalRecord } from "@/app/lib/api";

type Translate = typeof translateHistoricalRecord;

const RecordRevisionContext = createContext<{
  revision: number;
  refresh: () => void;
  /** true while a translation runs, so that the translation view can show it */
  translating: boolean;
  /** translates the text and reloads the views afterwards */
  translate: Translate;
}>({
  revision: 0,
  refresh: () => {},
  translating: false,
  translate: translateHistoricalRecord,
});

/** Lets the chat tell the views of a record that they have to load it again */
export function RecordRevisionProvider({ children }: { children: ReactNode }) {
  const [revision, setRevision] = useState(0);
  const [running, setRunning] = useState(0);
  const refresh = () => setRevision((current) => current + 1);

  const translate: Translate = async (...args) => {
    setRunning((count) => count + 1);
    try {
      const result = await translateHistoricalRecord(...args);
      refresh();
      return result;
    } finally {
      setRunning((count) => count - 1);
    }
  };

  return (
    <RecordRevisionContext.Provider
      value={{ revision, refresh, translating: running > 0, translate }}
    >
      {children}
    </RecordRevisionContext.Provider>
  );
}

export const useRecordRevision = () => useContext(RecordRevisionContext);
