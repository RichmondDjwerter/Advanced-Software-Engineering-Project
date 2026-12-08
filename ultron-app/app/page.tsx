import Link from "next/link";
import {
  ArrowDownRightIcon,
  ArrowRightIcon,
  BookOpenTextIcon,
  LanguagesIcon,
  MessageCircleMoreIcon,
  ScanTextIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "lucide-react";
import { UploadButton } from "./components/UploadButton";

const workflow = [
  {
    number: "01",
    icon: ScanTextIcon,
    title: "Read the page",
    text: "OCR turns manuscript lines into editable text, linked back to the image.",
  },
  {
    number: "02",
    icon: LanguagesIcon,
    title: "Understand the words",
    text: "Translate the transcription while keeping the original close at hand.",
  },
  {
    number: "03",
    icon: MessageCircleMoreIcon,
    title: "Explore the source",
    text: "Ask questions grounded in the page, its transcription, and translation.",
  },
];

function WorkspacePreview() {
  return (
    <div className="relative mx-auto w-full max-w-[680px] lg:mx-0 lg:ml-auto">
      <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-blue-100/80 via-white/30 to-sky-100/60 blur-2xl" />
      <div className="relative overflow-hidden rounded-[1.7rem] border border-white/90 bg-white/75 p-3 shadow-[0_32px_90px_rgba(31,75,119,0.16)] backdrop-blur-xl sm:p-4">
        <div className="flex items-center justify-between border-b border-blue-50 px-2 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-xl bg-blue-50 text-primary">
              <BookOpenTextIcon className="size-4" />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-wide text-slate-700">
                READING ROOM
              </p>
              <p className="text-[11px] text-slate-400">
                A page from your archive
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-medium text-emerald-700">
            <span className="size-1.5 rounded-full bg-emerald-500" /> Ready to
            explore
          </span>
        </div>

        <div className="grid gap-3 p-1 pt-3 sm:grid-cols-[0.92fr_1.08fr]">
          <div className="relative flex min-h-[285px] items-center justify-center overflow-hidden rounded-2xl bg-[#eaf1f6] p-4 sm:min-h-[338px]">
            <div className="relative h-[284px] w-[205px] rotate-[-1.5deg] overflow-hidden rounded-[3px] border border-[#d5c9aa] bg-[linear-gradient(135deg,#f7efd9,#e7d9b8_72%,#d6c49d)] px-5 py-5 shadow-[0_15px_35px_rgba(63,67,56,0.2)] sm:h-[310px] sm:w-[220px]">
              <div className="absolute inset-0 opacity-25 [background-image:radial-gradient(#796642_0.55px,transparent_0.6px)] [background-size:8px_8px]" />
              <div className="relative space-y-3 font-serif text-[10px] leading-[1.65] text-[#55472f] sm:text-[11px]">
                <p className="mb-5 text-center text-[9px] italic tracking-wide">
                  48. Litaniæ.
                </p>
                <p>Sancta Maria, ora pro fidelibus defunctorum.</p>
                <p>Sancta Dei genitrix, ora pro fidelibus defunctis.</p>
                <p className="-mx-1 rounded-sm bg-blue-200/65 px-1 text-[#243f5b] ring-1 ring-blue-300/50">
                  Sancta Virgo Virginum, ora pro fidelibus defunctis.
                </p>
                <p>Sancte Michael, ora pro fidelibus.</p>
                <p>Omnes sancti Angeli et Archangeli, orate pro fidelibus.</p>
              </div>
              <div className="absolute bottom-3 left-0 right-0 text-center text-[9px] tracking-[.2em] text-[#76684c]/70">
                — 48 —
              </div>
            </div>
            <div className="absolute bottom-4 left-4 rounded-full border border-white/80 bg-white/85 px-3 py-1.5 text-[10px] font-medium text-slate-600 shadow-sm backdrop-blur">
              <span className="mr-1.5 text-primary">⌕</span> Select a line to
              follow
            </div>
          </div>

          <div className="flex min-h-[285px] flex-col rounded-2xl border border-blue-50 bg-white/90 p-4 sm:min-h-[338px] sm:p-5">
            <div className="flex items-center gap-4 border-b border-blue-50 pb-3 text-[11px] font-semibold">
              <span className="border-b-2 border-primary pb-3 text-primary">
                Transcription
              </span>
              <span className="pb-3 text-slate-400">Translation</span>
            </div>
            <div className="space-y-3 py-4 font-serif text-[12px] leading-6 text-slate-600 sm:text-[13px]">
              <p>Sancta Maria, ora pro fidelibus defunctorum.</p>
              <p>Sancta Dei genitrix, ora pro fidelibus defunctis.</p>
              <p className="-mx-2 rounded-lg bg-blue-50 px-2 py-1 text-[#234a70] ring-1 ring-blue-100">
                Sancta Virgo Virginum, ora pro fidelibus defunctis.
              </p>
              <p>Sancte Michael, ora pro fidelibus.</p>
            </div>
            <div className="mt-auto rounded-xl bg-[#f4f8fc] p-3.5">
              <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold tracking-wide text-blue-800">
                <SparklesIcon className="size-3.5" /> ASK ABOUT THIS DOCUMENT
              </div>
              <p className="text-[11px] leading-5 text-slate-500">
                Ask a question and explore an answer connected to the source.
              </p>
              <div className="mt-3 flex items-center justify-between rounded-full border border-blue-100 bg-white px-3 py-2 text-[10px] text-slate-400">
                <span>Ask a question…</span>
                <ArrowRightIcon className="size-3.5 text-primary" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute -bottom-5 -left-4 hidden items-center gap-2 rounded-2xl border border-white/90 bg-white/90 px-4 py-3 shadow-[0_14px_36px_rgba(31,75,119,0.13)] backdrop-blur md:flex">
        <ShieldCheckIcon className="size-4 text-primary" />
        <span className="text-xs font-medium text-slate-600">
          Your local documents stay yours
        </span>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-[1440px]">
      <section className="grid items-center gap-14 py-10 sm:py-14 lg:min-h-[650px] lg:grid-cols-[0.88fr_1.12fr] lg:gap-10 lg:py-16">
        <div className="max-w-[570px]">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/70 px-3 py-1.5 text-[11px] font-semibold tracking-[0.13em] text-blue-800 shadow-sm">
            <span className="size-1.5 rounded-full bg-primary" /> HISTORICAL
            DOCUMENTS, MADE READABLE
          </div>
          <h1 className="max-w-[620px] font-heading text-[clamp(3rem,6vw,5.15rem)] leading-[0.99] tracking-[-0.045em] text-[#17344f]">
            Bring the past
            <br />
            <span className="text-[#3979b1]">back into view.</span>
          </h1>
          <p className="mt-7 max-w-[480px] text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
            Explore historical pages with transcription, translation, and a
            research assistant—all in one calm workspace.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <UploadButton className="h-12 px-6 text-sm" />
            <Link
              href="/historical-records"
              className="group inline-flex h-12 items-center gap-2 rounded-full px-5 text-sm font-semibold text-[#2b5e8c] transition-colors hover:bg-white/80"
            >
              Explore the archive
              <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="mt-12 flex max-w-[550px] flex-wrap items-center gap-x-5 gap-y-3 border-t border-blue-100/90 pt-5 text-[11px] font-medium tracking-wide text-slate-500">
            <span className="inline-flex items-center gap-2">
              <ScanTextIcon className="size-4 text-primary" /> LINE-LINKED OCR
            </span>
            <span className="hidden text-blue-200 sm:inline">/</span>
            <span className="inline-flex items-center gap-2">
              <LanguagesIcon className="size-4 text-primary" /> TRANSLATION
            </span>
            <span className="hidden text-blue-200 sm:inline">/</span>
            <span className="inline-flex items-center gap-2">
              <MessageCircleMoreIcon className="size-4 text-primary" />{" "}
              SOURCE-GROUNDED CHAT
            </span>
          </div>
        </div>
        <WorkspacePreview />
      </section>

      <section className="relative overflow-hidden rounded-[2rem] border border-white/90 bg-white/65 px-5 py-8 shadow-[0_18px_50px_rgba(47,88,128,0.07)] backdrop-blur-sm sm:px-8 sm:py-10 lg:px-10">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-blue-50 pb-6">
          <div>
            <p className="text-[10px] font-bold tracking-[0.18em] text-blue-700">
              A CLEAR PATH THROUGH THE SOURCE
            </p>
            <h2 className="mt-2 font-heading text-2xl tracking-tight text-[#17344f] sm:text-3xl">
              From page to understanding
            </h2>
          </div>
          <ArrowDownRightIcon className="hidden size-6 text-blue-300 sm:block" />
        </div>
        <div className="grid gap-7 md:grid-cols-3 md:gap-8">
          {workflow.map(({ number, icon: Icon, title, text }, index) => (
            <article key={number} className="relative flex gap-4 md:block">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-primary ring-1 ring-blue-100/80 md:mb-4">
                <Icon className="size-5" />
              </div>
              {index < workflow.length - 1 && (
                <div className="absolute left-[54px] top-11 h-[calc(100%-1.5rem)] w-px bg-blue-100 md:hidden" />
              )}
              <div>
                <p className="text-[10px] font-semibold tracking-[0.16em] text-blue-600">
                  {number} / 03
                </p>
                <h3 className="mt-1 text-sm font-semibold text-[#24435e]">
                  {title}
                </h3>
                <p className="mt-1.5 max-w-sm text-sm leading-6 text-slate-500">
                  {text}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
