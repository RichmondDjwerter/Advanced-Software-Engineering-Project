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
};

// Component to display the image of a historical record
export function OriginalView({
  id,
  activeLine,
  onLineHover,
  selectedLine,
  selectionVersion,
  onLineClick,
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
        setRecord(data);
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error(error);
        }
      }
    };

    loadRecord();

    return () => controller.abort();
  }, [id, revision]);

  return (
    <Card className="h-full rounded-[1.4rem] border border-blue-100/90 bg-white/85 shadow-[0_12px_36px_rgba(42,79,115,0.07)]">
      <CardHeader className="border-b border-blue-50 px-5 pb-4 pt-5 sm:px-6">
        <CardTitle className="font-sans text-sm font-semibold tracking-wide text-[#24435e]">
          Original page
        </CardTitle>
        <CardDescription className="text-xs">
          Select a highlighted line to follow it in the transcription.
        </CardDescription>
      </CardHeader>

      {record && (
        <div className="flex min-h-0 flex-1 flex-col justify-center px-3 pb-3 sm:px-4 sm:pb-4">
          <ImageWithZoom
            key={id}
            id={id}
            name={record.name}
            imageFilename={record.image_filename}
            lines={record.lines}
            imageWidth={record.image_width}
            imageHeight={record.image_height}
            activeLine={activeLine}
            onLineHover={onLineHover}
            selectedLine={selectedLine}
            selectionVersion={selectionVersion}
            onLineClick={onLineClick}
          />
        </div>
      )}
    </Card>
  );
}
