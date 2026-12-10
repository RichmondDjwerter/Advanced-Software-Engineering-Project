"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CardContent } from "@/components/ui/card";
import Image from "next/image";
import { Maximize2Icon, MinusIcon, PlusIcon, XIcon } from "lucide-react";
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
  showZoomControls?: boolean;
  // Expand inside the nearest positioned ancestor instead of the whole screen
  expandInParent?: boolean;
  showExpandButton?: boolean;
};

type ViewportSize = { width: number; height: number };

const EMPTY_VIEWPORT: ViewportSize = { width: 0, height: 0 };
const ZOOM_STEP = 0.25;
const MAX_ZOOM = 4;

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
  showZoomControls = true,
  expandInParent = false,
  showExpandButton = true,
}: Props) {
  const [imageNotFound, setImageNotFound] = useState(false);
  const [imageZoomed, setImageZoomed] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [naturalSize, setNaturalSize] = useState<ViewportSize | null>(null);
  const [viewports, setViewports] = useState<{
    card: ViewportSize;
    zoom: ViewportSize;
  }>({ card: EMPTY_VIEWPORT, zoom: EMPTY_VIEWPORT });
  const imageScrollContainers = useRef<{
    card: HTMLDivElement | null;
    zoom: HTMLDivElement | null;
  }>({ card: null, zoom: null });

  useEffect(() => {
    const observers: ResizeObserver[] = [];
    const animationFrames: number[] = [];

    (
      Object.keys(imageScrollContainers.current) as Array<"card" | "zoom">
    ).forEach((key) => {
      const element = imageScrollContainers.current[key];
      if (!element) return;

      const updateSize = (size: ViewportSize) => {
        setViewports((current) => {
          const previous = current[key];
          if (
            previous.width === size.width &&
            previous.height === size.height
          ) {
            return current;
          }
          return { ...current, [key]: size };
        });
      };

      const observer = new ResizeObserver(([entry]) => {
        updateSize({
          width: Math.round(entry.contentRect.width),
          height: Math.round(entry.contentRect.height),
        });
      });
      observer.observe(element);
      observers.push(observer);

      animationFrames.push(
        requestAnimationFrame(() => {
          const rect = element.getBoundingClientRect();
          updateSize({
            width: Math.round(rect.width),
            height: Math.round(rect.height),
          });
        }),
      );
    });

    return () => {
      observers.forEach((observer) => observer.disconnect());
      animationFrames.forEach((frame) => cancelAnimationFrame(frame));
    };
  }, [imageZoomed]);

  const sourceWidth = naturalSize?.width ?? imageWidth ?? 1200;
  const sourceHeight = naturalSize?.height ?? imageHeight ?? 900;
  const fitScale = (viewport: ViewportSize) => {
    if (!viewport.width || !viewport.height) return 1;
    return Math.min(
      viewport.width / sourceWidth,
      viewport.height / sourceHeight,
    );
  };

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      scrollSelectedLine(imageScrollContainers.current.card, selectedLine);
      scrollSelectedLine(imageScrollContainers.current.zoom, selectedLine);
    });

    return () => cancelAnimationFrame(frame);
  }, [selectedLine, selectionVersion, imageZoomed, lines, viewports]);

  function renderImage(expanded = false) {
    const width = sourceWidth;
    const height = sourceHeight;
    const viewport = viewports[expanded ? "zoom" : "card"];
    const displayScale = fitScale(viewport) * zoomLevel;
    const displayWidth = Math.max(1, Math.round(width * displayScale));
    const displayHeight = Math.max(1, Math.round(height * displayScale));
    const marginLeft = Math.max(
      0,
      Math.round((viewport.width - displayWidth) / 2),
    );
    const marginTop = Math.max(
      0,
      Math.round((viewport.height - displayHeight) / 2),
    );

    const zoomControls =
      showZoomControls || expanded ? (
        <div
          className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/80 bg-white/95 p-1 shadow-lg shadow-slate-900/10 backdrop-blur"
          role="group"
          aria-label="Image zoom controls"
          onClick={(event) => event.stopPropagation()}
        >
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="size-8 rounded-full bg-transparent shadow-none hover:bg-slate-50"
            onClick={() =>
              setZoomLevel((current) => Math.max(1, current - ZOOM_STEP))
            }
            disabled={zoomLevel <= 1}
            aria-label="Zoom out"
            title="Zoom out"
          >
            <MinusIcon className="size-4" />
          </Button>
          <button
            type="button"
            className="min-w-12 rounded-full px-2 py-1 text-xs font-semibold tabular-nums text-slate-700 transition-colors hover:bg-slate-50"
            onClick={() => setZoomLevel(1)}
            aria-label="Reset zoom to fit page"
            title="Fit page"
          >
            {Math.round(zoomLevel * 100)}%
          </button>
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="size-8 rounded-full bg-transparent shadow-none hover:bg-slate-50"
            onClick={() =>
              setZoomLevel((current) => Math.min(MAX_ZOOM, current + ZOOM_STEP))
            }
            disabled={zoomLevel >= MAX_ZOOM}
            aria-label="Zoom in"
            title="Zoom in"
          >
            <PlusIcon className="size-4" />
          </Button>
        </div>
      ) : null;

    return (
      <div className="relative h-full w-full">
        <div
          ref={(element) => {
            imageScrollContainers.current[expanded ? "zoom" : "card"] = element;
          }}
          className="absolute inset-0 overflow-auto overscroll-contain"
          onMouseLeave={() => onLineHover?.(null)}
          onClick={expanded ? (event) => event.stopPropagation() : undefined}
        >
          <div
            className="relative max-w-none shrink-0"
            style={{
              width: displayWidth,
              height: displayHeight,
              marginLeft,
              marginTop,
            }}
          >
            <Image
              key={`${id}-${name}`}
              src={`/api/uploads?name=${encodeURIComponent(imageFilename || `${id}.${name.split(".").pop()}`)}`}
              alt={name}
              width={width}
              height={height}
              sizes="100vw"
              loading="eager"
              className="pointer-events-none absolute inset-0 block max-w-none object-fill"
              style={{ width: displayWidth, height: displayHeight }}
              onLoad={(event) => {
                const image = event.currentTarget;
                setNaturalSize((current) =>
                  current?.width === image.naturalWidth &&
                  current?.height === image.naturalHeight
                    ? current
                    : {
                        width: image.naturalWidth,
                        height: image.naturalHeight,
                      },
                );
              }}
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
                className={`absolute cursor-pointer rounded-sm border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${
                  activeLine === index || selectedLine === index
                    ? "border-coral bg-coral/25"
                    : "border-transparent hover:border-coral/70 hover:bg-coral/10"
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
        {zoomControls}
      </div>
    );
  }

  return (
    <CardContent className={cn("", containerClassName)}>
      <div
        className={cn(
          "relative flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-muted text-muted-foreground",
          frameClassName,
        )}
      >
        {imageNotFound ? <span>Image not found</span> : <>{renderImage()}</>}
        {!imageNotFound && !imageZoomed && showExpandButton && (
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

      {imageZoomed &&
        (() => {
          const overlay = (
            <div
              className={cn(
                "inset-0 overflow-hidden bg-slate-950",
                expandInParent ? "absolute z-20" : "fixed z-50",
              )}
              role="dialog"
              aria-modal={!expandInParent}
              aria-label={name}
            >
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="absolute right-4 top-4 z-10 shadow-lg"
                onClick={() => setImageZoomed(false)}
                aria-label="Close zoomed image"
                title="Close"
              >
                <XIcon />
              </Button>
              <div className="absolute inset-0">{renderImage(true)}</div>
            </div>
          );
          return expandInParent
            ? overlay
            : createPortal(overlay, document.body);
        })()}
    </CardContent>
  );
}
