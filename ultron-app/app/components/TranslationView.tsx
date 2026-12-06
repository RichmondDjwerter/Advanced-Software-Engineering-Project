import { Card, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TranscriptionView } from "@/app/components/TranscriptionView";
import { EnglishTranslation } from "@/app/components/EnglishTranslation";

type Props = {
  recordId: string;
  activeTab: "transcription" | "translation";
  onTabChange: (tab: "transcription" | "translation") => void;
  activeLine: number | null;
  onLineHover: (line: number | null) => void;
  selectedLine: number | null;
  selectionVersion: number;
  onLineClick: (line: number) => void;
};

// Component to display the transcription and translation of a historical record
export function TranslationView({
  recordId,
  activeTab,
  onTabChange,
  activeLine,
  onLineHover,
  selectedLine,
  selectionVersion,
  onLineClick,
}: Props) {
  return (
    <Card className="h-full rounded-[1.4rem] border border-blue-100/90 bg-white/90 shadow-[0_12px_36px_rgba(42,79,115,0.07)]">
      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (value === "transcription" || value === "translation") {
            onTabChange(value);
          }
        }}
        className="min-h-0 flex-1 gap-(--card-spacing)"
      >
        <CardHeader className="border-b border-blue-50 px-5 pb-4 pt-5 sm:px-6">
          <TabsList variant="line" className="-my-[5px] -ml-[9px] gap-3">
            <TabsTrigger
              value="transcription"
              className="px-2 text-sm after:bg-brand-blue"
            >
              Transcription
            </TabsTrigger>
            <TabsTrigger
              value="translation"
              className="px-2 text-sm after:bg-brand-blue"
            >
              Translation
            </TabsTrigger>
          </TabsList>
        </CardHeader>
        <TabsContent value="transcription" className="flex min-h-0 flex-col">
          <TranscriptionView
            recordId={recordId}
            isActive={activeTab === "transcription"}
            activeLine={activeLine}
            onLineHover={onLineHover}
            selectedLine={selectedLine}
            selectionVersion={selectionVersion}
            onLineClick={onLineClick}
          />
        </TabsContent>

        <TabsContent value="translation" className="flex min-h-0 flex-col">
          <EnglishTranslation recordId={recordId} />
        </TabsContent>
      </Tabs>
    </Card>
  );
}
