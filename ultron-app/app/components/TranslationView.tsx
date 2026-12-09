import { CardHeader } from "@/components/ui/card";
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
    <div className="flex h-[min(78svh,48rem)] min-h-[26rem] flex-col gap-(--card-spacing) py-(--card-spacing) lg:h-full lg:min-h-0">
      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (value === "transcription" || value === "translation") {
            onTabChange(value);
          }
        }}
        className="min-h-0 flex-1 gap-(--card-spacing)"
      >
        <CardHeader className="min-h-20 content-center border-b border-border px-5 pb-4 pt-5 sm:px-6">
          <TabsList variant="line" className="-my-[5px] -ml-[9px] gap-3">
            <TabsTrigger
              value="transcription"
              className="px-2 text-sm after:bg-coral"
            >
              Transcription
            </TabsTrigger>
            <TabsTrigger
              value="translation"
              className="px-2 text-sm after:bg-coral"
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
    </div>
  );
}
