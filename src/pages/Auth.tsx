import { useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { z } from "zod";
import { Sprout } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";

const schema = z.object({
  email: z.string().trim().email("Invalid email").max(255),
  password: z.string().min(6, "Min 6 characters").max(100),
  username: z.string().trim().min(2).max(40).regex(/^[a-z0-9_]+$/i, "Letters, numbers, _ only").optional(),
});

type Mode = "in" | "up";

export default function Auth() {
  const { user, loading } = useAuth();
  const { t } = useI18n();
  const [mode, setMode] = useState<Mode>("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);

  if (loading) return null;
  if (user) return <Navigate to="/" replace />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(
      mode === "up" ? { email, password, username } : { email, password }
    );
    if (!parsed.success) {
      toast({ title: "Check your input", description: parsed.error.issues[0].message, variant: "destructive" });
      return;
    }
    setBusy(true);
    try {
      if (mode === "up") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/`,
            data: { username, display_name: username },
          },
        });
        if (error) throw error;
        toast({ title: "Welcome!", description: "Account created. You're signed in." });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err: any) {
      toast({ title: "Auth failed", description: err.message ?? "Try again", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center px-6 bg-gradient-to-br from-background via-background to-secondary">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-gradient-primary shadow-glow mb-4">
            <Sprout className="h-8 w-8 text-primary-foreground" strokeWidth={2.5} />
          </div>
          <h1 className="text-3xl font-extrabold text-foreground">{t("appName")}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t("tagline")}</p>
        </div>

        <form onSubmit={submit} className="space-y-4 bg-card rounded-2xl p-6 shadow-card border">
          <h2 className="text-xl font-bold">{mode === "in" ? t("signIn") : t("signUp")}</h2>

          {mode === "up" && (
            <div>
              <Label htmlFor="username">{t("username")}</Label>
              <Input id="username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="ramesh_farmer" autoComplete="username" />
            </div>
          )}

          <div>
            <Label htmlFor="email">{t("email")}</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
          </div>

          <div>
            <Label htmlFor="password">{t("password")}</Label>
            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "up" ? "new-password" : "current-password"} />
          </div>

          <Button type="submit" disabled={busy} className="w-full h-11 text-base">
            {busy ? "…" : mode === "in" ? t("signIn") : t("signUp")}
          </Button>

          <button
            type="button"
            onClick={() => setMode(mode === "in" ? "up" : "in")}
            className="block w-full text-center text-sm text-muted-foreground hover:text-foreground"
          >
            {mode === "in" ? t("noAccount") : t("haveAccount")}{" "}
            <span className="font-semibold text-primary">{mode === "in" ? t("signUp") : t("signIn")}</span>
          </button>
        </form>

        <Link to="/" className="block text-center mt-4 text-xs text-muted-foreground hover:text-foreground">
          ← Continue browsing tips
        </Link>
      </div>
    </div>
  );
}
