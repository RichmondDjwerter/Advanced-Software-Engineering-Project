"use client";

import { useCallback, useEffect, useState } from "react";
import { ArchiveIcon, Search } from "lucide-react";
import { RecordCard } from "@/app/components/RecordCard";
import { UploadButton } from "@/app/components/UploadButton";
import { HistoricalRecord } from "@/app/types/historicalRecord";
import { Spinner } from "@/components/ui/spinner";
import { isProcessing } from "@/app/components/RecordRevision";

export default function HistoricalRecords() {
  const [records, setRecords] = useState<HistoricalRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadRecords = useCallback(async () => {
    try {
      const response = await fetch("/api/historicalRecords");

      if (!response.ok) {
        throw new Error("Failed to load historical records");
      }
      setRecords(await response.json());
      setError(false);
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadRecords();
  }, [loadRecords]);

  // Reload the list while an upload is still transcribed or translated.
  const anyProcessing = records.some((record) =>
    isProcessing(record.processing_status),
  );
  useEffect(() => {
    if (!anyProcessing) return;
    const timer = setInterval(loadRecords, 2000);
    return () => clearInterval(timer);
  }, [anyProcessing, loadRecords]);

  const filteredRecords = records.filter((record) =>
    record.name
      .toLocaleLowerCase()
      .includes(searchQuery.trim().toLocaleLowerCase()),
  );

  function renderContent() {
    // display spinner while content is loading
    if (loading) {
      return (
        <div
          className="col-span-full flex min-h-48 items-center justify-center gap-3 text-sm text-slate-500"
          role="status"
        >
          <Spinner className="size-8" />
          Loading your archive…
        </div>
      );
    }

    if (error) {
      return (
        <div
          role="alert"
          className="col-span-full flex min-h-56 flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-blue-200 bg-white/60 px-6 py-12 text-center"
        >
          <p className="text-base font-medium text-foreground">
            Failed to load historical records.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Please refresh the page or try again later.
          </p>
        </div>
      );
    }

    if (filteredRecords.length === 0) {
      return (
        <div className="col-span-full flex min-h-64 flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-blue-200 bg-white/60 px-6 py-12 text-center">
          <span className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-blue-50 text-primary ring-1 ring-blue-100">
            <ArchiveIcon className="size-6" />
          </span>
          <p className="text-base font-medium text-foreground">
            {records.length === 0
              ? "No historical records found"
              : "No matching historical records found"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {records.length === 0
              ? "Please upload an image to get started."
              : "Try a different search term."}
          </p>
        </div>
      );
    }

    return filteredRecords.map((record) => (
      <RecordCard
        key={record.id}
        id={String(record.id)}
        name={record.name}
        imageFilename={record.image_filename}
        description={record.description}
        processingStatus={record.processing_status ?? null}
      />
    ));
  }

  return (
    <div className="mx-auto w-full max-w-[1440px]">
      <div className="flex flex-wrap items-end justify-between gap-6 py-5 sm:py-8">
        <div className="max-w-2xl">
          <p className="text-[10px] font-bold tracking-[0.2em] text-blue-700">
            YOUR PERSONAL ARCHIVE
          </p>
          <h1 className="mt-2 font-heading text-4xl tracking-[-0.035em] text-[#17344f] sm:text-5xl">
            Historical records
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-500 sm:text-base">
            Your documents, ready to explore. Open a page to review its image,
            transcription, translation, and notes.
          </p>
        </div>

        <UploadButton onUploadSuccess={loadRecords} className="mb-1" />
      </div>

      <div className="mb-5 flex flex-col gap-4 rounded-2xl border border-slate-200/70 bg-white/90 p-2.5 shadow-[0_5px_20px_rgba(36,74,110,0.045)] sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search your documents"
            aria-label="Search your documents"
            className="h-12 w-full rounded-xl border border-transparent bg-transparent py-2 pl-11 pr-4 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-blue-200 focus:bg-white focus:ring-4 focus:ring-blue-50"
          />
        </div>
        <div className="flex items-center justify-between border-t border-blue-50 px-3 pt-3 text-xs text-slate-500 sm:justify-end sm:border-l sm:border-t-0 sm:gap-2 sm:px-5 sm:pt-0">
          <span className="font-medium text-slate-700">All documents</span>
          <span aria-live="polite">
            {filteredRecords.length}{" "}
            {filteredRecords.length === 1 ? "record" : "records"}
          </span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
        {renderContent()}
      </div>
    </div>
  );
}
