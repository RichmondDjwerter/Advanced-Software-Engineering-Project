"use client";

import { useEffect, useRef, useState } from "react";
import { CardContent } from "@/components/ui/card";
import Image from "next/image";
import { Maximize2Icon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import type { OCRLine } from "@/app/types/historicalRecord";

// Props the component gets from outside
type Props = {
  id: string;
  name: string;
  imageFilename?: string | null;
  lines?: OCRLine[];
  imageWidth?: number | null;
  imageHeight?: number | null;
  activeLine?: number | null;
  onLineHover?: (line: number | null) => void;
  selectedLine?: number | null;
  selectionVersion?: number;
  onLineClick?: (line: number) => void;
  containerClassName?: string;
  frameClassName?: string;
};

function scrollSelectedLine(
  container: HTMLDivElement | null,
  selectedLine: number | null | undefined,
) {
  if (selectedLine === null || selectedLine === undefined || !container) {
    return;
  }

  const line = container.querySelector<HTMLElement>(
    `[data-line-index="${selectedLine}"]`,
  );

  if (!line) return;

  const containerRect = container.getBoundingClientRect();
  const lineRect = line.getBoundingClientRect();

  container.scrollBy({
    top:
      lineRect.top +
      lineRect.height / 2 -
      (containerRect.top + containerRect.height / 2),
    left:
      lineRect.left +
      lineRect.width / 2 -
      (containerRect.left + containerRect.width / 2),
    behavior: "smooth",
  });
}

// Function: Component itself
export function ImageWithZoom({
  id,
  name,
  imageFilename,
  lines = [],
  imageWidth,
  imageHeight,
  activeLine,
  onLineHover,
  selectedLine,
  selectionVersion,
  onLineClick,
  containerClassName,
  frameClassName,
}: Props) {
  const [imageNotFound, setImageNotFound] = useState(false);
  const [imageZoomed, setImageZoomed] = useState(false);
  const imageScrollContainers = useRef<{
    card: HTMLDivElement | null;
    zoom: HTMLDivElement | null;
  }>({ card: null, zoom: null });

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      scrollSelectedLine(imageScrollContainers.current.card, selectedLine);
      scrollSelectedLine(imageScrollContainers.current.zoom, selectedLine);
    });

    return () => cancelAnimationFrame(frame);
  }, [selectedLine, selectionVersion, imageZoomed, lines]);

  function renderImage(expanded = false) {
    const width = imageWidth ?? 1200;
    const height = imageHeight ?? 900;

    return (
      <div
        ref={(element) => {
          imageScrollContainers.current[expanded ? "zoom" : "card"] = element;
        }}
        className="relative h-full w-full overflow-auto overscroll-contain"
        onMouseLeave={() => onLineHover?.(null)}
        onClick={expanded ? (event) => event.stopPropagation() : undefined}
      >
        <div className="relative w-full">
          <Image
            id="image-with-zoom"
            key={name}
            src={`/api/uploads?name=${encodeURIComponent(imageFilename || `${id}.${name.split(".").pop()}`)}`}
            alt={name}
            width={width}
            height={height}
            sizes="100vw"
            loading="eager"
            className="block h-auto w-full max-w-none object-contain"
            onError={() => setImageNotFound(true)}
          />
          {lines.map((line, index) => (
            <span
              key={index}
              data-line-index={index}
              title={`Go to transcription line ${index + 1}`}
              role="button"
              tabIndex={0}
              aria-label={`Go to transcription line ${index + 1}`}
              aria-pressed={selectedLine === index}
              className={`absolute cursor-pointer rounded-sm border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue ${
                activeLine === index || selectedLine === index
                  ? "border-brand-blue bg-brand-blue/25"
                  : "border-transparent hover:border-brand-blue/70 hover:bg-brand-blue/10"
              }`}
              style={{
                left: `${line.x * 100}%`,
                top: `${line.y * 100}%`,
                width: `${line.width * 100}%`,
                height: `${line.height * 100}%`,
              }}
              onMouseEnter={() => onLineHover?.(index)}
              onClick={(event) => {
                event.stopPropagation();
                onLineClick?.(index);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  event.stopPropagation();
                  onLineClick?.(index);
                }
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <CardContent className={cn("", containerClassName)}>
      <div
        className={cn(
          "relative flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-[#edf3f8] text-slate-500",
          frameClassName,
        )}
      >
        {imageNotFound ? <span>Image not found</span> : <>{renderImage()}</>}
        {!imageNotFound && (
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="absolute right-2 top-2 z-10"
            onClick={() => setImageZoomed(true)}
            aria-label={`Zoom in on ${name}`}
            title="Zoom in"
          >
            <Maximize2Icon />
          </Button>
        )}
      </div>

      {imageZoomed && (
        <div
          className="fixed inset-0 z-50 overflow-hidden bg-slate-950"
          role="dialog"
          aria-modal="true"
          aria-label={name}
        >
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="fixed right-4 top-4 z-10 shadow-lg"
            onClick={() => setImageZoomed(false)}
            aria-label="Close zoomed image"
            title="Close"
          >
            <XIcon />
          </Button>
          <div className="absolute inset-0">{renderImage(true)}</div>
        </div>
      )}
    </CardContent>
  );
}
