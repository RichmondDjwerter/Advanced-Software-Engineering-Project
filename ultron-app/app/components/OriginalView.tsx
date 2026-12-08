"use client";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { ImageWithZoom } from "@/app/components/ImageWithZoom";
import { useRecordRevision } from "@/app/components/RecordRevision";
import { useEffect, useState } from "react";
import { HistoricalRecord } from "@/app/types/historicalRecord";

// Props for the OriginalView component
type OriginalViewProps = {
  id: string;
  activeLine: number | null;
  onLineHover: (line: number | null) => void;
  selectedLine: number | null;
  selectionVersion: number;
  onLineClick: (line: number) => void;
  onLineAlignmentChange: (available: boolean) => void;
};

// Component to display the image of a historical record
export function OriginalView({
  id,
  activeLine,
  onLineHover,
  selectedLine,
  selectionVersion,
  onLineClick,
  onLineAlignmentChange,
}: OriginalViewProps) {
  const { revision } = useRecordRevision();
  const [record, setRecord] = useState<HistoricalRecord | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const loadRecord = async () => {
      try {
        const response = await fetch(
          `/api/historicalRecords?id=${encodeURIComponent(id)}`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error("Failed to load historical record");
        }

        const data: HistoricalRecord = await response.json();
        const textLineCount = data.extracted_text?.trim()
          ? data.extracted_text.split(/\r?\n/).length
          : 0;
        const lineAlignmentAvailable =
          Boolean(data.lines?.length) && data.lines?.length === textLineCount;
        onLineAlignmentChange(lineAlignmentAvailable);
        setRecord(data);
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error(error);
        }
      }
    };

    loadRecord();

    return () => controller.abort();
  }, [id, onLineAlignmentChange, revision]);

  const textLineCount = record?.extracted_text?.trim()
    ? record.extracted_text.split(/\r?\n/).length
    : 0;
  const lineAlignmentAvailable =
    Boolean(record?.lines?.length) && record?.lines?.length === textLineCount;

  return (
    <Card className="min-h-0 rounded-[1.25rem] border border-slate-200/75 bg-white/95 shadow-[0_7px_24px_rgba(42,79,115,0.06)] lg:h-full">
      <CardHeader className="border-b border-slate-100 px-5 pb-4 pt-5 sm:px-6">
        <CardTitle className="font-sans text-sm font-semibold tracking-wide text-[#24435e]">
          Original page
        </CardTitle>
        <CardDescription className="text-xs">
          Select a highlighted line to follow it in the transcription.
        </CardDescription>
      </CardHeader>

      {record && (
        <div className="flex min-h-0 flex-1 flex-col px-3 pb-3 sm:px-4 sm:pb-4">
          <ImageWithZoom
            key={id}
            id={id}
            name={record.name}
            imageFilename={record.image_filename}
            containerClassName="h-[min(64svh,42rem)] min-h-[20rem] lg:h-full"
            frameClassName="h-full !aspect-auto"
            lines={lineAlignmentAvailable ? record.lines : []}
            imageWidth={record.image_width}
            imageHeight={record.image_height}
            activeLine={lineAlignmentAvailable ? activeLine : null}
            onLineHover={onLineHover}
            selectedLine={lineAlignmentAvailable ? selectedLine : null}
            selectionVersion={selectionVersion}
            onLineClick={onLineClick}
          />
        </div>
      )}
    </Card>
  );
}
