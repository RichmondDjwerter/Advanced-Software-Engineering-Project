"use client";

import { ReactNode, useState } from "react";
import { createPortal } from "react-dom";
import { Maximize2Icon, Minimize2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardContent, CardFooter } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useReaderLayout } from "@/app/components/ReaderLayout";
import { cn } from "cn";

type Props = {
  text: string;
  emptyMessage: string;
  // Saves the edited text. Throw to keep the edit mode open.
  onSave: (text: string) => Promise<void>;
  // Extra buttons next to Edit, hidden while editing.
  actions?: ReactNode;
  disabled?: boolean;
  renderText?: () => ReactNode;
};

// Shows a text in a scroll area with an Edit button. Edit switches to a
// textarea with Save and Cancel. The footer is rendered across the whole
// reading card, and full screen opens the card with the image next to the text.
export function EditMode({
  text,
  emptyMessage,
  onSave,
  actions,
  disabled = false,
  renderText,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const { footerSlot, fullscreen, toggleFullscreen } = useReaderLayout();

  function startEditing() {
    setDraft(text);
    setEditing(true);
  }

  async function save() {
    setSaving(true);
    try {
      await onSave(draft);
      setEditing(false);
    } catch (err) {
      console.error(err);
      toast.add({
        title: "Error",
        description: "The text could not be saved. Please try again.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  function renderBody() {
    if (editing) {
      return (
        <Textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          disabled={saving}
          aria-label="Edit text"
          className="min-h-0 w-full flex-1 resize-none rounded-xl text-base leading-8 field-sizing-fixed"
        />
      );
    }

    if (!text.trim()) {
      return (
        <p className="m-auto text-sm text-muted-foreground">{emptyMessage}</p>
      );
    }

    return (
      <ScrollArea className="min-h-0 w-full flex-1">
        <p className="whitespace-pre-wrap break-words px-4 text-base leading-8">
          {renderText ? renderText() : text}
        </p>
      </ScrollArea>
    );
  }

  const fullscreenButton = (
    <Button variant="outline" onClick={toggleFullscreen} disabled={saving}>
      {fullscreen ? (
        <Minimize2Icon data-icon="inline-start" />
      ) : (
        <Maximize2Icon data-icon="inline-start" />
      )}
      {fullscreen ? "Exit full screen" : "Show in full screen"}
    </Button>
  );

  const footer = (
    <CardFooter
      className={cn(
        "flex flex-wrap items-center gap-2 border-t px-4 py-3 sm:px-5",
        // The footer slot already draws the border and background
        footerSlot && "border-t-0 bg-transparent",
      )}
    >
      {/* Full screen belongs to the whole card, the rest to the active tab */}
      {fullscreenButton}
      <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
        {editing ? (
          <>
            <Button
              variant="outline"
              onClick={() => setEditing(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button onClick={() => void save()} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="outline"
              onClick={startEditing}
              disabled={disabled}
            >
              Edit
            </Button>
            {actions}
          </>
        )}
      </div>
    </CardFooter>
  );

  return (
    <>
      <CardContent className="flex min-h-0 flex-1 flex-col">
        {renderBody()}
      </CardContent>
      {footerSlot ? createPortal(footer, footerSlot) : footer}
    </>
  );
}
