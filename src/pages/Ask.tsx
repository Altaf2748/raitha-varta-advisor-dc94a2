import { useRef, useState } from "react";
import { Camera, Upload, Loader2, RotateCcw, Stethoscope, FlaskConical, Sprout, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Diagnosis {
  disease: { en: string; kn: string };
  solution: { en: string; kn: string };
  growthTip: { en: string; kn: string };
}

export default function Ask() {
  const { t, lang } = useI18n();
  const [image, setImage] = useState<string | null>(null);
  const [imageData, setImageData] = useState<{ mime: string; base64: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Diagnosis | null>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (file?: File) => {
    if (!file) return;
    setResult(null);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setImage(dataUrl);
      const [meta, b64] = dataUrl.split(",");
      const mime = meta.match(/data:(.*?);/)?.[1] ?? "image/jpeg";
      setImageData({ mime, base64: b64 });
    };
    reader.readAsDataURL(file);
  };

  const reset = () => {
    setImage(null);
    setImageData(null);
    setResult(null);
  };

  const analyze = async () => {
    if (!imageData) return;
    setLoading(true);
    setResult(null);
    try {
      const { data, error } = await supabase.functions.invoke("diagnose-crop", {
        body: { mime: imageData.mime, base64: imageData.base64 },
      });
      if (error) throw error;
      if (!data?.disease) throw new Error("Bad response");
      setResult(data as Diagnosis);
    } catch (e) {
      console.error(e);
      toast.error(t("errorAnalyze"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-background pb-28 overflow-x-hidden">
      <header className="sticky top-0 z-20 glass border-b border-border/60">
        <div className="flex items-center justify-between px-4 py-3">
          <div>
            <h1 className={cn("text-xl font-extrabold text-foreground", lang === "kn" && "font-kannada")}>
              {t("askTitle")}
            </h1>
            <p className={cn("text-xs text-muted-foreground", lang === "kn" && "font-kannada")}>{t("askSub")}</p>
          </div>
          <LanguageToggle />
        </div>
      </header>

      <div className="space-y-5 p-4">
        {/* Image preview / capture area */}
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border-2 border-dashed border-border bg-secondary/40 shadow-card">
          {image ? (
            <>
              <img src={image} alt="Crop leaf" className="h-full w-full object-cover" />
              <button
                onClick={reset}
                className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-background/80 px-3 py-1.5 text-xs font-bold text-foreground backdrop-blur-md"
              >
                <RotateCcw className="h-3.5 w-3.5" /> {t("retake")}
              </button>
            </>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-primary shadow-glow">
                <Stethoscope className="h-8 w-8 text-primary-foreground" />
              </div>
              <p className={cn("max-w-xs text-sm font-medium text-muted-foreground", lang === "kn" && "font-kannada")}>
                {lang === "en"
                  ? "Capture or upload a clear photo of the affected leaf"
                  : "ಪೀಡಿತ ಎಲೆಯ ಸ್ಪಷ್ಟ ಫೋಟೋ ಸೆರೆಹಿಡಿಯಿರಿ ಅಥವಾ ಅಪ್ಲೋಡ್ ಮಾಡಿ"}
              </p>
            </div>
          )}
        </div>

        {/* Capture buttons */}
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

        {!image ? (
          <div className="grid grid-cols-2 gap-3">
            <Button onClick={() => cameraRef.current?.click()} size="lg" className="h-14 gap-2 rounded-2xl bg-gradient-primary text-primary-foreground shadow-glow font-bold">
              <Camera className="h-5 w-5" /> {t("takePhoto")}
            </Button>
            <Button onClick={() => fileRef.current?.click()} size="lg" variant="secondary" className="h-14 gap-2 rounded-2xl font-bold">
              <Upload className="h-5 w-5" /> {t("uploadPhoto")}
            </Button>
          </div>
        ) : (
          <Button
            onClick={analyze}
            disabled={loading}
            size="lg"
            className="h-14 w-full gap-2 rounded-2xl bg-gradient-primary text-base font-extrabold text-primary-foreground shadow-glow animate-pulse-glow"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" /> {t("analyzing")}
              </>
            ) : (
              <>
                <Stethoscope className="h-5 w-5" /> {t("analyze")}
              </>
            )}
          </Button>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-3 animate-fade-up">
            <ResultCard
              icon={<AlertCircle className="h-5 w-5" />}
              tone="destructive"
              title={t("disease")}
              en={result.disease.en}
              kn={result.disease.kn}
              lang={lang}
            />
            <ResultCard
              icon={<FlaskConical className="h-5 w-5" />}
              tone="primary"
              title={t("solution")}
              en={result.solution.en}
              kn={result.solution.kn}
              lang={lang}
            />
            <ResultCard
              icon={<Sprout className="h-5 w-5" />}
              tone="accent"
              title={t("growthTip")}
              en={result.growthTip.en}
              kn={result.growthTip.kn}
              lang={lang}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function ResultCard({
  icon,
  title,
  en,
  kn,
  lang,
  tone,
}: {
  icon: React.ReactNode;
  title: string;
  en: string;
  kn: string;
  lang: "en" | "kn";
  tone: "primary" | "destructive" | "accent";
}) {
  const tones = {
    primary: "bg-gradient-primary text-primary-foreground",
    destructive: "bg-destructive text-destructive-foreground",
    accent: "bg-gradient-warm text-accent-foreground",
  };
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <div className={cn("flex items-center gap-2 px-4 py-2.5 font-extrabold uppercase tracking-wide text-sm", tones[tone])}>
        {icon}
        {title}
      </div>
      <div className="space-y-2 p-4">
        <p className="text-base font-bold leading-snug text-card-foreground">{en}</p>
        <p className="font-kannada text-base leading-snug text-muted-foreground">{kn}</p>
      </div>
    </div>
  );
}
