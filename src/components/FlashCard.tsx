import { useRef } from "react";
import { Sparkles, User, ChevronRight } from "lucide-react";
import { Tip } from "@/data/tips";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface Props {
  tip: Tip;
  isFirst?: boolean;
}

export function FlashCard({ tip, isFirst }: Props) {
  const { lang, t } = useI18n();
  const trackRef = useRef<HTMLDivElement>(null);
  const isStory = tip.type === "story";
  const related = tip.related ?? [];
  const slides = [{ kind: "main" as const, ...tip }, ...related.map((r) => ({ kind: "related" as const, ...r }))];

  return (
    <div className="relative h-full w-full snap-start snap-stop-always overflow-hidden">
      <div
        ref={trackRef}
        className="scrollbar-hide snap-x-mandatory flex h-full w-full overflow-x-auto"
      >
        {slides.map((s, i) => (
          <article
            key={s.id ?? i}
            className="snap-start relative flex h-full w-full shrink-0 flex-col justify-end"
          >
            <img
              src={s.image}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              loading={isFirst && i === 0 ? "eager" : "lazy"}
              draggable={false}
            />
            <div className="absolute inset-0 bg-gradient-overlay" />

            {isStory && i === 0 && (
              <div className="absolute left-4 top-20 z-10 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-xs font-extrabold uppercase text-accent-foreground shadow-glow animate-scale-in">
                <Sparkles className="h-3.5 w-3.5" />
                {t("successStory")}
              </div>
            )}

            {s.kind === "related" && (
              <div className="absolute left-4 top-20 z-10 rounded-full bg-primary/90 px-3 py-1.5 text-xs font-bold text-primary-foreground backdrop-blur-md">
                {lang === "en" ? "Related" : "ಸಂಬಂಧಿತ"}
              </div>
            )}

            <div className="relative z-10 space-y-3 p-5 pb-32 animate-fade-up">
              <h2
                className={cn(
                  "text-shadow-strong text-3xl font-extrabold leading-tight text-primary-foreground",
                  lang === "kn" && "font-kannada text-2xl leading-snug"
                )}
              >
                {s.title[lang]}
              </h2>
              <p
                className={cn(
                  "text-shadow-strong text-base font-medium leading-relaxed text-primary-foreground/95",
                  lang === "kn" && "font-kannada"
                )}
              >
                {s.body[lang]}
              </p>
              {s.kind === "main" && (
                <div className="flex items-center gap-2 pt-1">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent">
                    <User className="h-4 w-4 text-accent-foreground" strokeWidth={3} />
                  </div>
                  <span className="text-shadow-strong text-sm font-bold text-primary-foreground/90">
                    {tip.expert[lang]}
                  </span>
                </div>
              )}
              {s.kind === "main" && related.length > 0 && (
                <div className="inline-flex items-center gap-1 rounded-full bg-primary-foreground/15 px-3 py-1.5 text-xs font-bold text-primary-foreground backdrop-blur-md">
                  {lang === "en" ? `${related.length} more on this topic` : `ಈ ವಿಷಯದ ಮೇಲೆ ${related.length} ಹೆಚ್ಚು`}
                  <ChevronRight className="h-3.5 w-3.5" />
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
