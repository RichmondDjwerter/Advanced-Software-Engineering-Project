"use client";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/toast";
import { useState, type ReactNode } from "react";
import { Spinner } from "@/components/ui/spinner";

export function UploadButton({
  onUploadSuccess = () => {},
  className,
  children = "Upload a document",
}: {
  onUploadSuccess?: () => void | Promise<void>;
  className?: string;
  children?: ReactNode;
}) {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.add({
        title: "Upload failed",
        description: "Please select an image file.",
        type: "error",
      });
      input.value = "";
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("image", file);
    const upload = fetch("/api/historicalRecords", {
      method: "POST",
      body: formData,
    }).then(async (response) => {
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error ?? "Failed to upload file");
      }
      return response;
    });
    toast.promise(upload, {
      loading: `Uploading ${file.name}…`,
      success: `${file.name} uploaded. Transcription is starting.`,
      error: (err) =>
        err instanceof Error
          ? err.message
          : "File couldn't be uploaded. Please try again.",
    });
    try {
      await upload;
      await onUploadSuccess();
    } catch (error) {
      console.error(error);
    } finally {
      input.value = "";
      setUploading(false);
    }
  };

  return (
    <label
      aria-busy={uploading}
      aria-disabled={uploading}
      className={cn(
        buttonVariants({ variant: "default", size: "lg" }),
        "h-12 cursor-pointer rounded-full bg-primary px-6 text-white shadow-[0_8px_20px_rgba(30,94,150,0.16)] transition hover:bg-primary/90 focus-within:ring-3 focus-within:ring-primary/30",
        uploading && "pointer-events-none opacity-75",
        className,
      )}
    >
      <input
        type="file"
        accept="image/*"
        className="sr-only"
        disabled={uploading}
        onChange={handleUpload}
      />
      {uploading ? (
        <>
          <Spinner className="size-4" />
          Uploading…
        </>
      ) : (
        children
      )}
    </label>
  );
}
