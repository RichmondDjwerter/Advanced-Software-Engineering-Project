"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { translateHistoricalRecord } from "@/app/lib/api";
import type { ProcessingStatus } from "@/app/types/historicalRecord";

type Translate = typeof translateHistoricalRecord;

/** How often a record is checked while its upload is processed */
const PROCESSING_POLL_MS = 2000;

export const isProcessing = (status: ProcessingStatus | undefined) =>
  status === "transcribing" || status === "translating";

const RecordRevisionContext = createContext<{
  revision: number;
  refresh: () => void;
  /** true while a translation runs, so that the translation view can show it */
  translating: boolean;
  /** translates the text and reloads the views afterwards */
  translate: Translate;
  /** OCR and translation status of a new upload, null once it is done */
  processingStatus: ProcessingStatus;
  /** true from an overwrite until the transcription view has loaded the new text */
  transcriptionPending: boolean;
  setTranscriptionPending: (pending: boolean) => void;
}>({
  revision: 0,
  refresh: () => {},
  translating: false,
  translate: translateHistoricalRecord,
  processingStatus: null,
  transcriptionPending: false,
  setTranscriptionPending: () => {},
});

/** Lets the chat tell the views of a record that they have to load it again */
export function RecordRevisionProvider({
  recordId,
  initialProcessingStatus = null,
  children,
}: {
  recordId: string;
  initialProcessingStatus?: ProcessingStatus;
  children: ReactNode;
}) {
  const [revision, setRevision] = useState(0);
  const [running, setRunning] = useState(0);
  const [processingStatus, setProcessingStatus] = useState<ProcessingStatus>(
    initialProcessingStatus,
  );
  const [pollCount, setPollCount] = useState(0);
  const [transcriptionPending, setTranscriptionPending] = useState(false);
  const refresh = () => setRevision((current) => current + 1);

  // While the upload is processed, check the record and reload the views
  // as soon as the transcription or the translation is ready.
  useEffect(() => {
    if (!isProcessing(processingStatus)) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/historicalRecords?id=${encodeURIComponent(recordId)}`,
          { signal: controller.signal },
        );
        if (!response.ok) throw new Error("Failed to check the record.");
        const record = await response.json();
        const status: ProcessingStatus = record.processing_status ?? null;
        if (status !== processingStatus) {
          setProcessingStatus(status);
          setRevision((current) => current + 1);
          return;
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error(error);
      }
      // Unchanged status or failed check: check again later.
      setPollCount((count) => count + 1);
    }, PROCESSING_POLL_MS);

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [recordId, processingStatus, pollCount]);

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
      value={{
        revision,
        refresh,
        translating: running > 0,
        translate,
        processingStatus,
        transcriptionPending,
        setTranscriptionPending,
      }}
    >
      {children}
    </RecordRevisionContext.Provider>
  );
}

export const useRecordRevision = () => useContext(RecordRevisionContext);
