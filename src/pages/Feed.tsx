import { useMemo, useState } from "react";
import { TIPS, Crop } from "@/data/tips";
import { FlashCard } from "@/components/FlashCard";
import { FilterChips } from "@/components/FilterChips";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function Feed() {
  const { t, lang } = useI18n();
  const [filter, setFilter] = useState<Crop | "all">("all");
  const tips = useMemo(() => (filter === "all" ? TIPS : TIPS.filter((x) => x.crop === filter)), [filter]);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-black">
      {/* Top header overlay */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-30">
        <div className="pointer-events-auto flex items-center justify-between px-4 pt-3">
          <div>
            <h1 className={cn("text-shadow-strong text-xl font-extrabold text-primary-foreground", lang === "kn" && "font-kannada")}>
              {t("appName")}
            </h1>
            <p className={cn("text-shadow-strong text-[11px] font-medium text-primary-foreground/85", lang === "kn" && "font-kannada")}>
              {t("tagline")}
            </p>
          </div>
          <LanguageToggle variant="overlay" />
        </div>
        <div className="pointer-events-auto">
          <FilterChips active={filter} onChange={setFilter} />
        </div>
      </header>

      {/* Vertical reels */}
      <div
        key={filter}
        className="scrollbar-hide snap-y-mandatory h-full w-full overflow-y-auto"
      >
        {tips.length === 0 ? (
          <div className="flex h-full items-center justify-center text-primary-foreground">
            {lang === "en" ? "No tips yet" : "ಯಾವುದೇ ಸಲಹೆಗಳಿಲ್ಲ"}
          </div>
        ) : (
          tips.map((tip, i) => <FlashCard key={tip.id} tip={tip} isFirst={i === 0} />)
        )}
      </div>

      {/* Bottom hint */}
      <div className="pointer-events-none absolute inset-x-0 bottom-20 z-20 flex justify-center">
        <span className={cn("text-shadow-strong rounded-full bg-background/20 px-3 py-1 text-[11px] font-medium text-primary-foreground/90 backdrop-blur-md", lang === "kn" && "font-kannada")}>
          {t("swipeHint")}
        </span>
      </div>
    </div>
  );
}
