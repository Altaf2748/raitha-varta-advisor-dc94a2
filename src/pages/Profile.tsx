import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Camera, LogOut, MessageSquare, Settings as SettingsIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "@/hooks/use-toast";

interface Profile {
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
}

export default function ProfilePage() {
  const { userId: routeUserId } = useParams<{ userId: string }>();
  const { user, loading, signOut } = useAuth();
  const { t, lang, setLang } = useI18n();
  const nav = useNavigate();

  const isOwnRoute = !routeUserId || routeUserId === user?.id;
  const targetId = isOwnRoute ? user?.id : routeUserId!;

  const [profile, setProfile] = useState<Profile>({ username: "", display_name: "", avatar_url: null, bio: "" });
  const [postCount, setPostCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!targetId) return;
    (async () => {
      const { data } = await supabase.from("profiles").select("username, display_name, avatar_url, bio").eq("user_id", targetId).maybeSingle();
      if (data) setProfile(data as Profile);
      const { count } = await supabase.from("posts").select("*", { count: "exact", head: true }).eq("user_id", targetId);
      setPostCount(count ?? 0);
    })();
  }, [targetId]);

  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;

  const save = async () => {
    setBusy(true);
    try {
      const { error } = await supabase.from("profiles").update({
        username: profile.username?.trim() || null,
        display_name: profile.display_name?.trim() || null,
        bio: profile.bio?.trim() || null,
      }).eq("user_id", user.id);
      if (error) throw error;
      toast({ title: t("saved") });
      setEditing(false);
    } catch (e: any) {
      toast({ title: "Save failed", description: e.message, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const uploadAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) { toast({ title: "Max 2MB", variant: "destructive" }); return; }
    setBusy(true);
    try {
      const ext = f.name.split(".").pop() ?? "jpg";
      const path = `${user.id}/avatar-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("avatars").upload(path, f, { upsert: true });
      if (upErr) throw upErr;
      const { data } = supabase.storage.from("avatars").getPublicUrl(path);
      const url = data.publicUrl;
      const { error } = await supabase.from("profiles").update({ avatar_url: url }).eq("user_id", user.id);
      if (error) throw error;
      setProfile((p) => ({ ...p, avatar_url: url }));
      toast({ title: "Avatar updated" });
    } catch (e: any) {
      toast({ title: "Upload failed", description: e.message, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    nav("/auth");
  };

  return (
    <div className="min-h-[100dvh] bg-background">
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur-md border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {!isOwnRoute && (
            <button onClick={() => nav(-1)} className="p-1 -ml-1"><ArrowLeft className="h-5 w-5" /></button>
          )}
          <h1 className="text-lg font-extrabold">@{profile.username || (isOwnRoute ? "you" : "user")}</h1>
        </div>
        {isOwnRoute && (
          <Button variant="ghost" size="icon" onClick={handleSignOut} aria-label="Sign out">
            <LogOut className="h-5 w-5" />
          </Button>
        )}
      </header>

      <div className="px-5 py-5">
        <div className="flex items-center gap-5">
          {isOwnRoute ? (
            <button onClick={() => fileRef.current?.click()} className="relative" disabled={busy}>
              <Avatar className="h-20 w-20 ring-2 ring-border">
                <AvatarImage src={profile.avatar_url ?? undefined} />
                <AvatarFallback className="text-2xl">{(profile.display_name ?? profile.username ?? "U")[0]?.toUpperCase()}</AvatarFallback>
              </Avatar>
              <span className="absolute bottom-0 right-0 h-7 w-7 bg-primary rounded-full flex items-center justify-center border-2 border-background">
                <Camera className="h-3.5 w-3.5 text-primary-foreground" />
              </span>
            </button>
          ) : (
            <Avatar className="h-20 w-20 ring-2 ring-border">
              <AvatarImage src={profile.avatar_url ?? undefined} />
              <AvatarFallback className="text-2xl">{(profile.display_name ?? profile.username ?? "U")[0]?.toUpperCase()}</AvatarFallback>
            </Avatar>
          )}
          <input ref={fileRef} type="file" accept="image/*" onChange={uploadAvatar} className="hidden" />
          <div className="flex-1">
            <div className="flex items-center gap-6">
              <div className="text-center">
                <p className="text-xl font-extrabold">{postCount}</p>
                <p className="text-xs text-muted-foreground">Posts</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <h2 className="font-bold text-base">{profile.display_name || profile.username || "Farmer"}</h2>
          {profile.bio && <p className="text-sm text-muted-foreground mt-1 whitespace-pre-wrap">{profile.bio}</p>}
        </div>

        {isOwnRoute ? (
          <>
            <Button variant="secondary" className="w-full mt-4" onClick={() => setEditing((v) => !v)}>
              <SettingsIcon className="h-4 w-4" />
              {editing ? "Close" : t("editProfile")}
            </Button>

            {editing && (
              <div className="mt-5 space-y-4 bg-card p-4 rounded-2xl border">
                <h3 className="font-bold text-sm">{t("settings")}</h3>
                <div>
                  <Label>{t("username")}</Label>
                  <Input value={profile.username ?? ""} onChange={(e) => setProfile({ ...profile, username: e.target.value })} maxLength={40} />
                </div>
                <div>
                  <Label>{t("displayName")}</Label>
                  <Input value={profile.display_name ?? ""} onChange={(e) => setProfile({ ...profile, display_name: e.target.value })} maxLength={80} />
                </div>
                <div>
                  <Label>{t("bio")}</Label>
                  <Textarea value={profile.bio ?? ""} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} rows={3} maxLength={300} />
                </div>
                <div>
                  <Label>{t("language")}</Label>
                  <div className="flex gap-2 mt-1">
                    <Button size="sm" variant={lang === "en" ? "default" : "outline"} onClick={() => setLang("en")} className="flex-1">English</Button>
                    <Button size="sm" variant={lang === "kn" ? "default" : "outline"} onClick={() => setLang("kn")} className="flex-1 font-kannada">ಕನ್ನಡ</Button>
                  </div>
                </div>
                <Button onClick={save} disabled={busy} className="w-full">{busy ? "…" : t("saveChanges")}</Button>
              </div>
            )}

            <Button variant="outline" className="w-full mt-3" onClick={() => nav("/recommend")}>
              🌾 Crop Recommender
            </Button>
          </>
        ) : (
          <Button asChild className="w-full mt-4">
            <Link to={`/messages/${targetId}`}>
              <MessageSquare className="h-4 w-4" /> Message
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
