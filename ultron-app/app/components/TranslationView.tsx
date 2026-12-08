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
  lineAlignmentAvailable: boolean | null;
  onLineAlignmentInvalidate: () => void;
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
  lineAlignmentAvailable,
  onLineAlignmentInvalidate,
}: Props) {
  return (
    <Card className="h-[min(78svh,48rem)] min-h-[26rem] rounded-[1.25rem] border border-slate-200/75 bg-white/95 shadow-[0_7px_24px_rgba(42,79,115,0.06)] lg:h-full lg:min-h-0">
      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (value === "transcription" || value === "translation") {
            onTabChange(value);
          }
        }}
        className="min-h-0 flex-1 gap-(--card-spacing)"
      >
        <CardHeader className="border-b border-slate-100 px-5 pb-4 pt-5 sm:px-6">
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
            lineAlignmentAvailable={lineAlignmentAvailable}
            onLineAlignmentInvalidate={onLineAlignmentInvalidate}
          />
        </TabsContent>

        <TabsContent value="translation" className="flex min-h-0 flex-col">
          <EnglishTranslation recordId={recordId} />
        </TabsContent>
      </Tabs>
    </Card>
  );
}
