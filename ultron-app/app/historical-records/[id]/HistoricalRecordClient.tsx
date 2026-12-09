"use client";

import Link from "next/link";
import { ReactNode, useEffect, useRef, useState } from "react";
import { OriginalView } from "@/app/components/OriginalView";
import { TranslationView } from "@/app/components/TranslationView";
import { DeleteButton } from "@/app/components/DeleteButton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "cn";
import { ReaderLayoutContext } from "@/app/components/ReaderLayout";
import { Input } from "@/components/ui/input";
import { ArrowLeftIcon, EditIcon } from "lucide-react";
import { notFound } from "next/navigation";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { RecordRevisionProvider } from "@/app/components/RecordRevision";
import type { ProcessingStatus } from "@/app/types/historicalRecord";

export default function HistoricalRecordClient({
  id,
  chat,
}: {
  id: string;
  chat: ReactNode;
}) {
  const [name, setName] = useState("");
  const [editedName, setEditedName] = useState("");
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [processingStatus, setProcessingStatus] =
    useState<ProcessingStatus>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [lineAlignmentAvailable, setLineAlignmentAvailable] = useState<
    boolean | null
  >(null);
  const [selectionVersion, setSelectionVersion] = useState(0);
  const [documentTab, setDocumentTab] = useState<
    "transcription" | "translation"
  >("transcription");
  const [fullscreen, setFullscreen] = useState(false);
  const [footerSlot, setFooterSlot] = useState<HTMLDivElement | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const originalPanelRef = useRef<HTMLDivElement>(null);
  const textPanelRef = useRef<HTMLDivElement>(null);

  const extension = name.match(/\.[^./]+$/)?.[0] ?? "";
  const editableName = extension ? name.slice(0, -extension.length) : name;

  const showError = (description: string) => {
    toast.add({
      title: "Error",
      description,
      type: "error",
    });
  };

  useEffect(() => {
    const controller = new AbortController();

    async function loadRecord() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `/api/historicalRecords?id=${encodeURIComponent(id)}`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error("Failed to load historical record.");
        }

        const record = await response.json();

        if (typeof record.name !== "string") {
          throw new Error("Invalid record data.");
        }

        setName(record.name);
        setProcessingStatus(record.processing_status ?? null);
      } catch (error) {
        if (controller.signal.aborted) return;

        showError(
          error instanceof Error
            ? error.message
            : "Failed to load historical record.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadRecord();

    return () => controller.abort();
  }, [id]);

  useEffect(() => {
    if (!fullscreen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) {
        setFullscreen(false);
      }
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [fullscreen]);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const startEditing = () => {
    setEditedName(editableName);
    setError("");
    setEditing(true);
  };

  const cancelEditing = () => {
    setEditing(false);
    setEditedName(editableName);
    setError("");
  };

  const saveName = async () => {
    const trimmedName = editedName.trim();

    if (!trimmedName) {
      showError("The filename cannot be empty.");
      return;
    }

    if (trimmedName.length > 255 - extension.length) {
      showError(
        `The filename is too long. Maximum length is ${
          255 - extension.length
        } characters.`,
      );
      return;
    }

    const newName = `${trimmedName}${extension}`;

    if (newName === name) {
      setEditing(false);
      setError("");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await fetch(
        `/api/historicalRecords?id=${encodeURIComponent(id)}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name: newName }),
        },
      );

      if (!response.ok) {
        throw new Error("Failed to rename record.");
      }

      setName(newName);
      setEditing(false);
    } catch (error) {
      console.error(error);
      showError("The record could not be renamed. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const selectTranscriptionLine = (line: number) => {
    setSelectedLine(line);
    setSelectionVersion((current) => current + 1);
    setDocumentTab("transcription");
  };

  const scrollToReaderPanel = (panel: "original" | "text") => {
    if (!window.matchMedia("(max-width: 1023px)").matches) return;

    const target =
      panel === "original" ? originalPanelRef.current : textPanelRef.current;
    if (!target) return;

    target.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  };

  const selectImageLine = (line: number) => {
    selectTranscriptionLine(line);
    scrollToReaderPanel("text");
  };

  const selectTextLine = (line: number) => {
    selectTranscriptionLine(line);
    scrollToReaderPanel("original");
  };

  if (loading) {
    return (
      <div
        className="flex flex-1 items-center justify-center gap-3 text-sm text-muted-foreground"
        role="status"
      >
        <Spinner className="size-8" />
        Opening your document…
      </div>
    );
  }

  if (error && !name) {
    notFound();
  }

  return (
    <RecordRevisionProvider
      recordId={id}
      initialProcessingStatus={processingStatus}
    >
      <div className="flex flex-wrap items-center gap-3 border-b border-border pb-5 sm:pb-6">
        <Link href="/historical-records" aria-label="Back to archive">
          <Button
            variant="outline"
            size="icon"
            aria-label="Go Back"
            className="size-10 rounded-xl"
          >
            <ArrowLeftIcon />
          </Button>
        </Link>
        <div className="min-w-0 flex-1">
          <p className="mb-1 text-[10px] font-bold tracking-[0.2em] text-muted-foreground">
            READING ROOM
          </p>
          <h1 className="flex min-w-0 items-center gap-1 font-heading text-2xl leading-tight tracking-[-0.025em] text-foreground sm:text-3xl">
            {editing ? (
              <span className="inline-flex min-w-0 flex-1 items-center gap-1">
                <Input
                  ref={inputRef}
                  value={editedName}
                  onChange={(event) => setEditedName(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      void saveName();
                    }

                    if (event.key === "Escape") {
                      cancelEditing();
                    }
                  }}
                  disabled={saving}
                  aria-label="Record filename"
                  className="h-10 min-w-0 flex-1 rounded-xl border-border font-sans text-base"
                />

                <span className="shrink-0 whitespace-nowrap">{extension}</span>

                <Button
                  size="sm"
                  onClick={() => void saveName()}
                  disabled={saving}
                  className="shrink-0"
                >
                  {saving ? "Saving..." : "Save"}
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={cancelEditing}
                  disabled={saving}
                  className="shrink-0"
                >
                  Cancel
                </Button>
              </span>
            ) : (
              <>
                <span className="min-w-0 truncate" title={editableName}>
                  {editableName}
                </span>
                <span className="shrink-0 whitespace-nowrap">{extension}</span>

                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Edit Record"
                  onClick={startEditing}
                  className="size-8 shrink-0 rounded-lg border-border"
                >
                  <EditIcon />
                </Button>
              </>
            )}
          </h1>
        </div>

        <DeleteButton id={id} redirectUrl="/historical-records" />
      </div>

      <div className="flex flex-1 flex-col justify-start gap-6 pt-1">
        {fullscreen && (
          <div
            className="fixed inset-0 z-50 bg-slate-950/70"
            onClick={() => setFullscreen(false)}
            aria-hidden="true"
          />
        )}
        <ReaderLayoutContext.Provider
          value={{
            footerSlot,
            fullscreen,
            toggleFullscreen: () => setFullscreen((current) => !current),
          }}
        >
          <Card
            className={cn(
              "grid min-h-0 gap-0 rounded-[1.25rem] py-0 lg:grid-cols-2 lg:grid-rows-[minmax(0,1fr)_auto]",
              fullscreen
                ? "fixed inset-2 z-50 overflow-auto sm:inset-4"
                : "lg:h-[max(36rem,68vh)]",
            )}
            role={fullscreen ? "dialog" : undefined}
            aria-modal={fullscreen || undefined}
          >
            <div
              ref={originalPanelRef}
              className="min-h-0 scroll-mt-24 lg:h-full"
            >
              <OriginalView
                id={id}
                activeLine={activeLine}
                onLineHover={setActiveLine}
                selectedLine={selectedLine}
                selectionVersion={selectionVersion}
                onLineClick={selectImageLine}
                onLineAlignmentChange={setLineAlignmentAvailable}
              />
            </div>
            <div ref={textPanelRef} className="min-h-0 scroll-mt-24 lg:h-full">
              <TranslationView
                recordId={id}
                activeTab={documentTab}
                onTabChange={setDocumentTab}
                activeLine={activeLine}
                onLineHover={setActiveLine}
                selectedLine={selectedLine}
                selectionVersion={selectionVersion}
                onLineClick={selectTextLine}
                lineAlignmentAvailable={lineAlignmentAvailable}
                onLineAlignmentInvalidate={() =>
                  setLineAlignmentAvailable(false)
                }
              />
            </div>
            {/* The footer of the active tab is rendered here, across the whole card.
              It keeps its height while a tab is loading, so the image does not resize. */}
            <div
              ref={setFooterSlot}
              className="min-h-[57px] border-t bg-muted/50 lg:col-span-2"
            />
          </Card>
        </ReaderLayoutContext.Provider>
        {chat}
      </div>
    </RecordRevisionProvider>
  );
}
