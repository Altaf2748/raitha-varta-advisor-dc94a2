import { useState } from "react";
import { Leaf, Sparkles, Droplets, Sun, Mountain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Soil = "red" | "black" | "sandy" | "clay";
type Water = "low" | "medium" | "high";
type Climate = "hot" | "tropical" | "temperate" | "monsoon";

interface Reco {
  crop: { en: string; kn: string };
  emoji: string;
  why: { en: string; kn: string };
}

function recommend(soil: Soil, water: Water, climate: Climate): Reco {
  const k = `${soil}-${water}-${climate}`;
  // small rules table — fall back to defaults
  const map: Record<string, Reco> = {
    "red-low-hot": { crop: { en: "Ragi (Finger Millet)", kn: "ರಾಗಿ" }, emoji: "🌾", why: { en: "Drought-tolerant; thrives in red soil with minimal water and high temperatures.", kn: "ಬರ-ಸಹಿಷ್ಣು; ಕೆಂಪು ಮಣ್ಣಿನಲ್ಲಿ ಕಡಿಮೆ ನೀರು ಮತ್ತು ಬಿಸಿ ತಾಪಮಾನದಲ್ಲಿ ಚೆನ್ನಾಗಿ ಬೆಳೆಯುತ್ತದೆ." } },
    "black-medium-tropical": { crop: { en: "Cotton", kn: "ಹತ್ತಿ" }, emoji: "🌿", why: { en: "Black cotton soil retains moisture perfectly for cotton's long growing season.", kn: "ಕಪ್ಪು ಮಣ್ಣು ಹತ್ತಿಗೆ ಬೇಕಾದ ತೇವಾಂಶವನ್ನು ಚೆನ್ನಾಗಿ ಹಿಡಿದಿಡುತ್ತದೆ." } },
    "clay-high-monsoon": { crop: { en: "Paddy (Rice)", kn: "ಭತ್ತ" }, emoji: "🌾", why: { en: "Clay soil holds standing water — ideal for flooded paddy cultivation in monsoon.", kn: "ಜೇಡಿ ಮಣ್ಣು ನೀರನ್ನು ಹಿಡಿದಿಡುತ್ತದೆ — ಮಾನ್ಸೂನ್‌ನಲ್ಲಿ ಭತ್ತಕ್ಕೆ ಸೂಕ್ತ." } },
    "sandy-low-hot": { crop: { en: "Groundnut", kn: "ಶೇಂಗಾ" }, emoji: "🥜", why: { en: "Sandy soil's drainage suits groundnut pegging; tolerates dry heat well.", kn: "ಮರಳು ಮಣ್ಣಿನ ನೀರಿನ ಹರಿವು ಶೇಂಗಾಕ್ಕೆ ಸೂಕ್ತ; ಒಣ ಬಿಸಿಯನ್ನು ಸಹಿಸುತ್ತದೆ." } },
    "red-medium-tropical": { crop: { en: "Tomato", kn: "ಟೊಮೆಟೊ" }, emoji: "🍅", why: { en: "Well-drained red soil with steady water gives healthy tomato fruits.", kn: "ಚೆನ್ನಾಗಿ ಹರಿಯುವ ಕೆಂಪು ಮಣ್ಣು + ಸ್ಥಿರ ನೀರು = ಆರೋಗ್ಯಕರ ಟೊಮೆಟೊ." } },
    "red-high-monsoon": { crop: { en: "Areca nut", kn: "ಅಡಿಕೆ" }, emoji: "🌴", why: { en: "Areca thrives in red lateritic soil with abundant rainfall and humidity.", kn: "ಅಡಿಕೆ ಕೆಂಪು ಲ್ಯಾಟರೈಟ್ ಮಣ್ಣು ಮತ್ತು ಸಾಕಷ್ಟು ಮಳೆಯಲ್ಲಿ ಚೆನ್ನಾಗಿ ಬೆಳೆಯುತ್ತದೆ." } },
    "sandy-high-tropical": { crop: { en: "Coconut", kn: "ತೆಂಗು" }, emoji: "🥥", why: { en: "Coconut palms love sandy coastal soil with high water table and warmth.", kn: "ತೆಂಗಿನ ಮರಗಳು ಮರಳು ಕರಾವಳಿ ಮಣ್ಣು + ಹೆಚ್ಚು ನೀರು + ಬೆಚ್ಚಗಿನ ವಾತಾವರಣವನ್ನು ಇಷ್ಟಪಡುತ್ತವೆ." } },
    "black-high-monsoon": { crop: { en: "Sugarcane", kn: "ಕಬ್ಬು" }, emoji: "🎋", why: { en: "Heavy black soil + abundant water = top sugarcane yields.", kn: "ಭಾರೀ ಕಪ್ಪು ಮಣ್ಣು + ಹೇರಳ ನೀರು = ಅತ್ಯುತ್ತಮ ಕಬ್ಬು ಇಳುವರಿ." } },
  };
  if (map[k]) return map[k];
  // fallback by water
  if (water === "low") return map["red-low-hot"];
  if (water === "high") return map["clay-high-monsoon"];
  return map["red-medium-tropical"];
}

export default function Recommend() {
  const { t, lang } = useI18n();
  const [soil, setSoil] = useState<Soil>("red");
  const [water, setWater] = useState<Water>("medium");
  const [climate, setClimate] = useState<Climate>("tropical");
  const [reco, setReco] = useState<Reco | null>(null);

  return (
    <div className="min-h-[100dvh] bg-background pb-28">
      <header className="sticky top-0 z-20 glass border-b border-border/60">
        <div className="flex items-center justify-between px-4 py-3">
          <div>
            <h1 className={cn("text-xl font-extrabold text-foreground", lang === "kn" && "font-kannada")}>
              {t("recoTitle")}
            </h1>
            <p className={cn("text-xs text-muted-foreground", lang === "kn" && "font-kannada")}>{t("recoSub")}</p>
          </div>
          <LanguageToggle />
        </div>
      </header>

      <div className="space-y-5 p-4">
        <Field icon={<Mountain className="h-4 w-4" />} label={t("soilType")}>
          <SegGroup
            value={soil}
            onChange={(v) => setSoil(v as Soil)}
            options={[
              { v: "red", label: t("red") },
              { v: "black", label: t("black") },
              { v: "sandy", label: t("sandy") },
              { v: "clay", label: t("clay") },
            ]}
          />
        </Field>

        <Field icon={<Droplets className="h-4 w-4" />} label={t("water")}>
          <SegGroup
            value={water}
            onChange={(v) => setWater(v as Water)}
            options={[
              { v: "low", label: t("low") },
              { v: "medium", label: t("medium") },
              { v: "high", label: t("high") },
            ]}
          />
        </Field>

        <Field icon={<Sun className="h-4 w-4" />} label={t("weather")}>
          <SegGroup
            value={climate}
            onChange={(v) => setClimate(v as Climate)}
            options={[
              { v: "hot", label: t("hot") },
              { v: "tropical", label: t("tropical") },
              { v: "temperate", label: t("temperate") },
              { v: "monsoon", label: t("monsoon") },
            ]}
          />
        </Field>

        <Button
          onClick={() => setReco(recommend(soil, water, climate))}
          size="lg"
          className="h-14 w-full gap-2 rounded-2xl bg-gradient-primary text-base font-extrabold text-primary-foreground shadow-glow"
        >
          <Sparkles className="h-5 w-5" />
          {t("getReco")}
        </Button>

        {reco && (
          <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-card animate-scale-in">
            <div className="bg-gradient-primary p-6 text-center text-primary-foreground">
              <p className="text-xs font-bold uppercase tracking-widest opacity-90">{t("bestCrop")}</p>
              <div className="mt-2 text-6xl">{reco.emoji}</div>
              <h3 className={cn("mt-2 text-3xl font-extrabold", lang === "kn" && "font-kannada")}>{reco.crop[lang]}</h3>
            </div>
            <div className="space-y-2 p-5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-accent/20 px-3 py-1 text-xs font-extrabold uppercase text-accent-foreground">
                <Leaf className="h-3.5 w-3.5" /> {t("why")}
              </div>
              <p className={cn("text-base font-medium leading-relaxed text-card-foreground", lang === "kn" && "font-kannada")}>
                {reco.why[lang]}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-muted-foreground">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary">{icon}</span>
        {label}
      </div>
      {children}
    </div>
  );
}

function SegGroup({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: { v: string; label: string }[] }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {options.map((o) => {
        const active = o.v === value;
        return (
          <button
            key={o.v}
            onClick={() => onChange(o.v)}
            className={cn(
              "rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all",
              active
                ? "border-primary bg-primary text-primary-foreground shadow-glow scale-[1.02]"
                : "border-border bg-card text-card-foreground hover:border-primary/40"
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
