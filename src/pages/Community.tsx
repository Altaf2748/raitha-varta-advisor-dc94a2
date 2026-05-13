import { useEffect, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { ImagePlus, Send, X, Sprout, Heart, MessageCircle, MessageSquare } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "@/hooks/use-toast";
import CommentsSheet from "@/components/CommentsSheet";

interface Post {
  id: string;
  user_id: string;
  caption: string;
  image_url: string | null;
  created_at: string;
  profile?: { username: string | null; display_name: string | null; avatar_url: string | null };
  like_count: number;
  comment_count: number;
  liked_by_me: boolean;
}

function timeAgo(iso: string) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
}

export default function Community() {
  const { user, loading } = useAuth();
  const { t } = useI18n();
  const [posts, setPosts] = useState<Post[]>([]);
  const [caption, setCaption] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // Realtime: refresh on like/comment changes
  useEffect(() => {
    const ch = supabase
      .channel("community-feed")
      .on("postgres_changes", { event: "*", schema: "public", table: "post_likes" }, () => loadPosts())
      .on("postgres_changes", { event: "*", schema: "public", table: "comments" }, () => loadPosts())
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "posts" }, () => loadPosts())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const loadPosts = async () => {
    const { data: postsData, error } = await supabase
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) { console.error(error); return; }
    if (!postsData?.length) { setPosts([]); return; }

    const userIds = [...new Set(postsData.map((p) => p.user_id))];
    const postIds = postsData.map((p) => p.id);

    const [{ data: profiles }, { data: likes }, { data: comments }, myLikesRes] = await Promise.all([
      supabase.from("profiles").select("user_id, username, display_name, avatar_url").in("user_id", userIds),
      supabase.from("post_likes").select("post_id").in("post_id", postIds),
      supabase.from("comments").select("post_id").in("post_id", postIds),
      user
        ? supabase.from("post_likes").select("post_id").eq("user_id", user.id).in("post_id", postIds)
        : Promise.resolve({ data: [] as { post_id: string }[] }),
    ]);

    const profileMap = new Map((profiles ?? []).map((p) => [p.user_id, p]));
    const likeCounts = new Map<string, number>();
    (likes ?? []).forEach((l) => likeCounts.set(l.post_id, (likeCounts.get(l.post_id) ?? 0) + 1));
    const commentCounts = new Map<string, number>();
    (comments ?? []).forEach((c) => commentCounts.set(c.post_id, (commentCounts.get(c.post_id) ?? 0) + 1));
    const mineSet = new Set((myLikesRes.data ?? []).map((l) => l.post_id));

    setPosts(postsData.map((p) => ({
      ...p,
      profile: profileMap.get(p.user_id),
      like_count: likeCounts.get(p.id) ?? 0,
      comment_count: commentCounts.get(p.id) ?? 0,
      liked_by_me: mineSet.has(p.id),
    })));
  };

  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) { toast({ title: "Image too large", description: "Max 5MB", variant: "destructive" }); return; }
    setImageFile(f);
    setImagePreview(URL.createObjectURL(f));
  };

  const submit = async () => {
    if (!caption.trim() || caption.length > 1000) {
      toast({ title: "Add a caption (max 1000 chars)", variant: "destructive" });
      return;
    }
    setBusy(true);
    try {
      let image_url: string | null = null;
      if (imageFile) {
        const ext = imageFile.name.split(".").pop() ?? "jpg";
        const path = `${user.id}/${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage.from("post-images").upload(path, imageFile);
        if (upErr) throw upErr;
        const { data } = supabase.storage.from("post-images").getPublicUrl(path);
        image_url = data.publicUrl;
      }
      const { error } = await supabase.from("posts").insert({ user_id: user.id, caption: caption.trim(), image_url });
      if (error) throw error;
      setCaption("");
      setImageFile(null);
      setImagePreview(null);
      if (fileRef.current) fileRef.current.value = "";
      await loadPosts();
      toast({ title: "Posted!" });
    } catch (e: any) {
      toast({ title: "Could not post", description: e.message, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const toggleLike = async (p: Post) => {
    if (!user) return;
    // Optimistic
    setPosts((prev) => prev.map((x) => x.id === p.id ? { ...x, liked_by_me: !x.liked_by_me, like_count: x.like_count + (x.liked_by_me ? -1 : 1) } : x));
    if (p.liked_by_me) {
      await supabase.from("post_likes").delete().eq("post_id", p.id).eq("user_id", user.id);
    } else {
      await supabase.from("post_likes").insert({ post_id: p.id, user_id: user.id });
    }
  };

  const openComments = (postId: string) => {
    setActivePostId(postId);
    setSheetOpen(true);
  };

  return (
    <div className="min-h-[100dvh] bg-background">
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur-md border-b border-border px-4 py-3 flex items-center gap-2">
        <Sprout className="h-5 w-5 text-primary" />
        <h1 className="text-lg font-extrabold">{t("community")}</h1>
      </header>

      <div className="px-4 py-3 border-b border-border bg-card">
        <Textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder={t("whatsHappening")}
          className="resize-none border-0 bg-transparent focus-visible:ring-0 px-0 text-base"
          maxLength={1000}
        />
        {imagePreview && (
          <div className="relative mt-2 rounded-xl overflow-hidden">
            <img src={imagePreview} alt="preview" className="w-full max-h-64 object-cover" />
            <button
              onClick={() => { setImageFile(null); setImagePreview(null); if (fileRef.current) fileRef.current.value = ""; }}
              className="absolute top-2 right-2 bg-background/80 rounded-full p-1"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
        <div className="flex items-center justify-between mt-2">
          <button onClick={() => fileRef.current?.click()} className="text-primary text-sm font-semibold flex items-center gap-1">
            <ImagePlus className="h-5 w-5" />
            {t("addImage")}
          </button>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleImage} className="hidden" />
          <Button onClick={submit} disabled={busy || !caption.trim()} size="sm" className="rounded-full px-5">
            <Send className="h-4 w-4" />
            {busy ? t("posting") : t("post")}
          </Button>
        </div>
      </div>

      <div>
        {posts.length === 0 ? (
          <p className="text-center text-muted-foreground py-12 text-sm">{t("noPosts")}</p>
        ) : (
          posts.map((p) => (
            <article key={p.id} className="border-b border-border py-3 px-4">
              <header className="flex items-center gap-2 mb-2">
                <Link to={`/profile/${p.user_id}`}>
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={p.profile?.avatar_url ?? undefined} />
                    <AvatarFallback>{(p.profile?.display_name ?? p.profile?.username ?? "U")[0].toUpperCase()}</AvatarFallback>
                  </Avatar>
                </Link>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold truncate">{p.profile?.display_name ?? p.profile?.username ?? "Farmer"}</p>
                  <p className="text-xs text-muted-foreground">@{p.profile?.username ?? "user"} · {timeAgo(p.created_at)}</p>
                </div>
                {p.user_id !== user.id && (
                  <Link
                    to={`/messages/${p.user_id}`}
                    className="text-xs font-semibold text-primary border border-primary/30 rounded-full px-3 py-1 flex items-center gap-1 hover:bg-primary/10"
                  >
                    <MessageSquare className="h-3.5 w-3.5" /> Message
                  </Link>
                )}
              </header>
              <p className="text-[15px] leading-snug whitespace-pre-wrap">{p.caption}</p>
              {p.image_url && (
                <img src={p.image_url} alt="" className="mt-2 w-full rounded-xl object-cover max-h-[480px]" loading="lazy" />
              )}
              <div className="flex items-center gap-5 mt-2 -ml-1">
                <button
                  onClick={() => toggleLike(p)}
                  className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground p-1"
                  aria-label="Like"
                >
                  <Heart
                    className={`h-5 w-5 transition-transform active:scale-125 ${p.liked_by_me ? "text-red-500" : ""}`}
                    fill={p.liked_by_me ? "currentColor" : "none"}
                  />
                  <span className="tabular-nums">{p.like_count}</span>
                </button>
                <button
                  onClick={() => openComments(p.id)}
                  className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground p-1"
                  aria-label="Comment"
                >
                  <MessageCircle className="h-5 w-5" />
                  <span className="tabular-nums">{p.comment_count}</span>
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      <CommentsSheet
        postId={activePostId}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        onCountChange={(n) => {
          if (!activePostId) return;
          setPosts((prev) => prev.map((x) => x.id === activePostId ? { ...x, comment_count: n } : x));
        }}
      />
    </div>
  );
}
