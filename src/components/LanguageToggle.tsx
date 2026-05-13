import { Languages } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

export function LanguageToggle({ variant = "default" }: { variant?: "default" | "overlay" }) {
  const { lang, setLang } = useI18n();
  const isOverlay = variant === "overlay";
  return (
    <Button
      onClick={() => setLang(lang === "en" ? "kn" : "en")}
      size="sm"
      variant="ghost"
      className={
        isOverlay
          ? "h-9 gap-1.5 rounded-full bg-background/30 px-3 text-primary-foreground backdrop-blur-md hover:bg-background/40 border border-primary-foreground/20"
          : "h-9 gap-1.5 rounded-full bg-secondary px-3 text-secondary-foreground hover:bg-secondary/80"
      }
      aria-label="Toggle language"
    >
      <Languages className="h-4 w-4" />
      <span className="text-xs font-bold tracking-wide">
        {lang === "en" ? "ಕನ್ನಡ" : "EN"}
      </span>
    </Button>
  );
}
