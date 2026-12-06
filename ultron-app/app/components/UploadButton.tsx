"use client";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/toast";
import type { ReactNode } from "react";

export function UploadButton({
  onUploadSuccess = () => {},
  className,
  children = "Upload a document",
}: {
  onUploadSuccess?: () => void | Promise<void>;
  className?: string;
  children?: ReactNode;
}) {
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
      success: `${file.name} successfully uploaded.`,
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
    }
  };

  return (
    <label
      className={cn(
        buttonVariants({ variant: "default", size: "lg" }),
        "h-12 cursor-pointer rounded-full bg-primary px-6 text-white shadow-[0_10px_24px_rgba(30,94,150,0.2)] hover:bg-primary/90 focus-within:ring-3 focus-within:ring-primary/30",
        className,
      )}
    >
      <input
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={handleUpload}
      />
      {children}
    </label>
  );
}
