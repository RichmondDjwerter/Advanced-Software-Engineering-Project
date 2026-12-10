// imports
import Link from "next/link";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { ImageWithZoom } from "@/app/components/ImageWithZoom";
import { DeleteButton } from "@/app/components/DeleteButton";
import { Spinner } from "@/components/ui/spinner";
import type { ProcessingStatus } from "@/app/types/historicalRecord";
import {
  AlertCircleIcon,
  ArrowUpRightIcon,
  CheckCircle2Icon,
} from "lucide-react";

const STATUS_LABELS: Record<NonNullable<ProcessingStatus>, string> = {
  transcribing: "Reading the page…",
  translating: "Preparing translation…",
  failed: "Transcription failed",
};

// Props the component gets from outside
type Props = {
  id: string;
  name: string;
  imageFilename?: string | null;
  description: string | null;
  processingStatus?: ProcessingStatus;
};
// Function: Component itself
export function RecordCard({
  id,
  name,
  imageFilename,
  description,
  processingStatus = null,
}: Props) {
  const extensionIndex = name.lastIndexOf(".");
  const hasExtension = extensionIndex > 0;
  const baseName = hasExtension ? name.slice(0, extensionIndex) : name;
  const extension = hasExtension ? name.slice(extensionIndex) : "";

  return (
    <Card className="group relative h-full overflow-hidden rounded-[1.25rem] border border-border p-3 transition-all duration-300 hover:-translate-y-0.5 sm:p-3.5">
      <div className="overflow-hidden rounded-[1.05rem] bg-muted">
        <ImageWithZoom
          key={`${id}-${name}`}
          id={id}
          name={name}
          imageFilename={imageFilename}
          containerClassName="px-0"
          frameClassName="aspect-[1.42/1] rounded-[1.05rem] bg-muted"
          showZoomControls={false}
          expandInParent
        />
      </div>
      <CardHeader className="gap-2 px-1 pt-2 pb-1">
        <div className="flex min-w-0 items-start gap-3">
          <div className="min-w-0 flex-1">
            <CardTitle
              className="flex min-w-0 pr-1 text-[15px] leading-5 text-foreground"
              title={name}
            >
              <span className="min-w-0 truncate">{baseName}</span>
              {extension && <span className="shrink-0">{extension}</span>}
            </CardTitle>
            <CardDescription className="mt-1.5 text-xs">
              {processingStatus ? (
                <span
                  className={`flex items-center gap-2 ${
                    processingStatus === "failed" ? "text-destructive" : ""
                  }`}
                  aria-live="polite"
                >
                  {processingStatus === "failed" ? (
                    <AlertCircleIcon className="size-3.5" />
                  ) : (
                    <Spinner className="size-4" />
                  )}
                  {STATUS_LABELS[processingStatus]}
                </span>
              ) : (
                description ||
                `${extension.replace(".", "").toUpperCase() || "Image"} document`
              )}
            </CardDescription>
          </div>
          <DeleteButton id={id} redirectUrl="/historical-records" />
        </div>
        <div className="mt-2 flex items-center justify-between border-t border-border pt-3">
          <span
            aria-live="polite"
            className={`inline-flex items-center gap-1.5 text-[11px] ${
              processingStatus === "failed"
                ? "text-destructive"
                : processingStatus
                  ? "text-muted-foreground"
                  : "text-foreground"
            }`}
          >
            {processingStatus === "failed" ? (
              "Needs attention"
            ) : processingStatus === "transcribing" ? (
              "Step 1 of 2"
            ) : processingStatus === "translating" ? (
              "Step 2 of 2"
            ) : (
              <>
                <CheckCircle2Icon className="size-3 text-emerald-700" />
                Ready to read
              </>
            )}
          </span>
          <Link
            href={`/historical-records/${id}`}
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
          >
            Open document
            <ArrowUpRightIcon className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </CardHeader>
    </Card>
  );
}
