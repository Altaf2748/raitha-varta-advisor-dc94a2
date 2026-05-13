import { CROPS, Crop } from "@/data/tips";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface Props {
  active: Crop | "all";
  onChange: (c: Crop | "all") => void;
}

export function FilterChips({ active, onChange }: Props) {
  const { lang } = useI18n();
  return (
    <div className="scrollbar-hide flex gap-2 overflow-x-auto px-4 py-2">
      {CROPS.map((c) => {
        const isActive = active === c.id;
        return (
          <button
            key={c.id}
            onClick={() => onChange(c.id as Crop | "all")}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition-all shadow-chip border",
              isActive
                ? "bg-accent text-accent-foreground border-accent scale-105"
                : "bg-background/40 text-primary-foreground border-primary-foreground/30 backdrop-blur-md hover:bg-background/60"
            )}
          >
            <span className="text-base leading-none">{c.emoji}</span>
            <span>{c.label[lang]}</span>
          </button>
        );
      })}
    </div>
  );
}
