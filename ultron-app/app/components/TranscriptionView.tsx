"use client";

import { useEffect, useRef, useState } from "react";
import { CardContent } from "@/components/ui/card";
import {
  API_URL,
  detectHistoricalRecordLanguage,
  updateHistoricalRecord,
} from "@/app/lib/api";
import { EditMode } from "@/app/components/EditMode";
import { TranscriptionHistory } from "@/app/components/TranscriptionHistory";
import { useRecordRevision } from "@/app/components/RecordRevision";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import type { HistoricalRecord } from "@/app/types/historicalRecord";

type Props = {
  recordId: string;
  isActive: boolean;
  activeLine: number | null;
  onLineHover: (line: number | null) => void;
  selectedLine: number | null;
  selectionVersion: number;
  onLineClick: (line: number) => void;
  lineAlignmentAvailable: boolean | null;
  onLineAlignmentInvalidate: () => void;
};

export function TranscriptionView({
  recordId,
  isActive,
  activeLine,
  onLineHover,
  selectedLine,
  selectionVersion,
  onLineClick,
  lineAlignmentAvailable,
  onLineAlignmentInvalidate,
}: Props) {
  const {
    revision,
    refresh,
    translate,
    processingStatus,
    transcriptionPending,
    setTranscriptionPending,
  } = useRecordRevision();
  const [text, setText] = useState("");
  const [detectedLanguage, setDetectedLanguage] = useState<string | null>(null);
  const [languageChecking, setLanguageChecking] = useState(false);
  const [languageCheckFailed, setLanguageCheckFailed] = useState(false);
  const [transcriptionRevision, setTranscriptionRevision] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const lineElements = useRef<(HTMLSpanElement | null)[]>([]);
  const languageStatus = languageChecking
    ? "checking"
    : detectedLanguage
      ? "detected"
      : text.trim() && !languageCheckFailed
        ? "uncertain"
        : "no-result";
  const showLineAlignmentNotice =
    Boolean(text.trim()) && lineAlignmentAvailable === false && !loading;

  useEffect(() => {
    if (!isActive || !lineAlignmentAvailable) return;
    const line =
      selectedLine === null ? null : lineElements.current[selectedLine];
    const container = line?.closest<HTMLElement>(
      '[data-slot="scroll-area-viewport"]',
    );

    if (!line || !container) return;

    const containerRect = container.getBoundingClientRect();
    const lineRect = line.getBoundingClientRect();
    const verticalOffset =
      lineRect.top +
      lineRect.height / 2 -
      (containerRect.top + containerRect.height / 2);

    container.scrollBy({
      top: verticalOffset,
      behavior: "smooth",
    });
  }, [
    selectedLine,
    selectionVersion,
    text,
    loading,
    isActive,
    lineAlignmentAvailable,
  ]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTranscription() {
      try {
        const response = await fetch(
          `${API_URL}/historical_records/${encodeURIComponent(recordId)}`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error("Could not load the transcription.");
        }

        const record: HistoricalRecord = await response.json();
        setTranscriptionRevision(record.transcription_revision ?? 1);
        const transcription =
          typeof record.extracted_text === "string"
            ? record.extracted_text
            : "";
        setText(transcription);
        let language =
          typeof record.detected_language === "string"
            ? record.detected_language
            : null;

        if (!language && transcription.trim()) {
          try {
            language = await detectHistoricalRecordLanguage(recordId);
            setLanguageCheckFailed(false);
          } catch (error) {
            console.error(error);
            setLanguageCheckFailed(true);
          }
        } else {
          setLanguageCheckFailed(false);
        }

        setDetectedLanguage(language);
        setError(false);
      } catch (err) {
        if (!controller.signal.aborted) {
          console.error(err);
          setError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setTranscriptionPending(false);
        }
      }
    }

    void loadTranscription();
    return () => controller.abort();
  }, [recordId, revision]);

  async function refreshTranslationAndLanguage(transcription: string) {
    setLanguageChecking(true);
    setLanguageCheckFailed(false);
    try {
      setDetectedLanguage(await translate(recordId, transcription));
    } catch (err) {
      console.error(err);
      try {
        setDetectedLanguage(await detectHistoricalRecordLanguage(recordId));
        setLanguageCheckFailed(false);
      } catch (languageError) {
        console.error(languageError);
        setDetectedLanguage(null);
        setLanguageCheckFailed(true);
      }
      // The transcription and its line boxes were already saved. Refresh the
      // views even if translation could not be generated.
      refresh();
      toast.add({
        title: "Translation not updated",
        description:
          "The transcription was saved, but the translation could not be updated.",
        type: "error",
      });
    } finally {
      setLanguageChecking(false);
    }
  }

  function renderContent() {
    if (
      loading ||
      transcriptionPending ||
      processingStatus === "transcribing"
    ) {
      return (
        <CardContent className="flex min-h-0 flex-1 flex-col">
          <div
            className="flex flex-1 items-center justify-center gap-3 text-center"
            role="status"
          >
            <Spinner className="size-8" />
            <span className="text-sm leading-6 text-muted-foreground">
              {processingStatus === "transcribing"
                ? "Reading the manuscript…"
                : "Loading the transcription…"}
            </span>
          </div>
        </CardContent>
      );
    }

    if (error) {
      return (
        <CardContent className="flex min-h-0 flex-1 flex-col">
          <p role="alert" className="m-auto text-sm text-destructive">
            Could not load the transcription. Check that the backend is running.
          </p>
        </CardContent>
      );
    }

    if (processingStatus === "failed") {
      return (
        <CardContent className="flex min-h-0 flex-1 flex-col">
          <p role="alert" className="m-auto text-sm text-destructive">
            OCR could not process the image. Check the backend model setup and
            upload the image again.
          </p>
        </CardContent>
      );
    }

    return (
      <EditMode
        text={text}
        emptyMessage="No text was recognized in this image."
        onSave={async (edited) => {
          await updateHistoricalRecord(recordId, {
            extracted_text: edited,
            revision_source: "Manual edit",
          });
          onLineAlignmentInvalidate();
          setText(edited);
          setDetectedLanguage(null);
          await refreshTranslationAndLanguage(edited);
        }}
        actions={
          <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
            <TranscriptionHistory
              recordId={recordId}
              currentRevision={transcriptionRevision}
              onRestore={async (snapshot) => {
                await updateHistoricalRecord(recordId, {
                  extracted_text: snapshot.extracted_text,
                  lines: snapshot.lines ?? [],
                  revision_source: `Restored version ${snapshot.revision}`,
                });
                onLineAlignmentInvalidate();
                setText(snapshot.extracted_text);
                setDetectedLanguage(null);
                await refreshTranslationAndLanguage(snapshot.extracted_text);
              }}
            />
            {showLineAlignmentNotice && (
              <span
                className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground"
                title="The detected line regions and current transcription no longer match, so linked highlighting is paused to avoid pointing to the wrong line."
              >
                Image links unavailable
              </span>
            )}
            <span
              role="status"
              aria-live="polite"
              aria-label={
                languageStatus === "uncertain"
                  ? "Language uncertain. No single language reached the 50% confidence threshold."
                  : undefined
              }
              title={
                languageStatus === "uncertain"
                  ? "No single language reached the 50% confidence threshold."
                  : languageStatus === "no-result"
                    ? languageCheckFailed
                      ? "The language check did not return a result."
                      : "There is no transcription text to check yet."
                    : undefined
              }
              className={`ml-auto inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium shadow-sm ${
                languageStatus === "detected"
                  ? "border-border text-foreground"
                  : languageStatus === "uncertain"
                    ? "border-rose-200 bg-rose-50/90 text-rose-800"
                    : "border-border text-muted-foreground"
              }`}
            >
              <span
                aria-hidden="true"
                className={`size-2 rounded-full ring-2 ring-offset-1 ${
                  languageStatus === "detected"
                    ? "bg-emerald-500 ring-border"
                    : languageStatus === "uncertain"
                      ? "bg-rose-500 ring-rose-100 ring-offset-rose-50"
                      : "bg-muted-foreground ring-border"
                }`}
              />
              {languageStatus === "detected"
                ? `Detected: ${detectedLanguage}`
                : languageStatus === "uncertain"
                  ? "Language uncertain"
                  : languageStatus === "checking"
                    ? "Checking language…"
                    : "No language result"}
            </span>
          </div>
        }
        renderText={() =>
          text.split(/\r?\n/).map((line, index) => (
            <span
              key={index}
              ref={
                lineAlignmentAvailable
                  ? (element) => {
                      lineElements.current[index] = element;
                    }
                  : undefined
              }
              role={lineAlignmentAvailable ? "button" : undefined}
              tabIndex={lineAlignmentAvailable ? 0 : undefined}
              aria-label={
                lineAlignmentAvailable
                  ? `Scroll to line ${index + 1} in the manuscript image`
                  : undefined
              }
              aria-pressed={
                lineAlignmentAvailable ? selectedLine === index : undefined
              }
              className={`-mx-2 block rounded-md px-2 transition-colors ${
                lineAlignmentAvailable
                  ? "cursor-pointer hover:bg-coral/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
                  : ""
              } ${
                lineAlignmentAvailable &&
                (activeLine === index || selectedLine === index)
                  ? "bg-coral/20 outline outline-1 outline-coral/50"
                  : ""
              }`}
              onMouseEnter={
                lineAlignmentAvailable ? () => onLineHover(index) : undefined
              }
              onMouseLeave={
                lineAlignmentAvailable ? () => onLineHover(null) : undefined
              }
              onClick={
                lineAlignmentAvailable ? () => onLineClick(index) : undefined
              }
              onKeyDown={
                lineAlignmentAvailable
                  ? (event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        onLineClick(index);
                      }
                    }
                  : undefined
              }
            >
              {line || " "}
            </span>
          ))
        }
      />
    );
  }

  return renderContent();
}
