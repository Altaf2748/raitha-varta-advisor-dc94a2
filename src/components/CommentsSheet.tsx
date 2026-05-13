import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { toast } from "@/hooks/use-toast";
import { Send, Loader2 } from "lucide-react";

interface CommentRow {
  id: string;
  post_id: string;
  user_id: string;
  parent_id: string | null;
  content: string;
  created_at: string;
  profile?: { username: string | null; display_name: string | null; avatar_url: string | null };
}

function timeAgo(iso: string) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
}

interface Props {
  postId: string | null;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onCountChange?: (count: number) => void;
}

export default function CommentsSheet({ postId, open, onOpenChange, onCountChange }: Props) {
  const { user } = useAuth();
  const [comments, setComments] = useState<CommentRow[]>([]);
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<CommentRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !postId) return;
    load();
    const ch = supabase
      .channel(`comments-${postId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "comments", filter: `post_id=eq.${postId}` }, () => load())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, postId]);

  const load = async () => {
    if (!postId) return;
    setLoading(true);
    const { data: rows } = await supabase
      .from("comments")
      .select("*")
      .eq("post_id", postId)
      .order("created_at", { ascending: true });
    if (!rows) { setLoading(false); return; }
    const ids = [...new Set(rows.map((r) => r.user_id))];
    const { data: profs } = await supabase
      .from("profiles")
      .select("user_id, username, display_name, avatar_url")
      .in("user_id", ids);
    const map = new Map((profs ?? []).map((p) => [p.user_id, p]));
    const merged = rows.map((r) => ({ ...r, profile: map.get(r.user_id) }));
    setComments(merged);
    onCountChange?.(merged.length);
    setLoading(false);
  };

  const submit = async () => {
    if (!user || !postId || !text.trim()) return;
    setBusy(true);
    const { error } = await supabase.from("comments").insert({
      post_id: postId,
      user_id: user.id,
      parent_id: replyTo?.id ?? null,
      content: text.trim(),
    });
    setBusy(false);
    if (error) { toast({ title: "Could not comment", description: error.message, variant: "destructive" }); return; }
    setText("");
    setReplyTo(null);
  };

  // Build threaded structure
  const top = comments.filter((c) => !c.parent_id);
  const childrenOf = (id: string) => comments.filter((c) => c.parent_id === id);

  const renderComment = (c: CommentRow, depth = 0) => (
    <div key={c.id} className={depth > 0 ? "ml-8 mt-2" : "mt-3"}>
      <div className="flex gap-2">
        <Link to={`/profile/${c.user_id}`}>
          <Avatar className="h-8 w-8">
            <AvatarImage src={c.profile?.avatar_url ?? undefined} />
            <AvatarFallback>{(c.profile?.display_name ?? c.profile?.username ?? "U")[0].toUpperCase()}</AvatarFallback>
          </Avatar>
        </Link>
        <div className="flex-1 min-w-0">
          <div className="bg-muted rounded-2xl px-3 py-2">
            <p className="text-xs font-bold">{c.profile?.display_name ?? c.profile?.username ?? "Farmer"}</p>
            <p className="text-sm whitespace-pre-wrap break-words">{c.content}</p>
          </div>
          <div className="flex gap-3 mt-1 text-xs text-muted-foreground px-2">
            <span>{timeAgo(c.created_at)}</span>
            {depth === 0 && (
              <button onClick={() => setReplyTo(c)} className="font-semibold hover:text-foreground">Reply</button>
            )}
          </div>
          {childrenOf(c.id).map((ch) => renderComment(ch, depth + 1))}
        </div>
      </div>
    </div>
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[85dvh] p-0 flex flex-col rounded-t-2xl">
        <SheetHeader className="px-4 py-3 border-b border-border">
          <SheetTitle className="text-base">Comments</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-3 pb-3">
          {loading && comments.length === 0 ? (
            <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
          ) : top.length === 0 ? (
            <p className="text-center text-muted-foreground py-10 text-sm">Be the first to comment</p>
          ) : (
            top.map((c) => renderComment(c))
          )}
        </div>
        <div className="border-t border-border p-3 bg-background">
          {replyTo && (
            <div className="text-xs text-muted-foreground mb-1 flex items-center justify-between">
              <span>Replying to <b>{replyTo.profile?.display_name ?? "user"}</b></span>
              <button className="text-primary font-semibold" onClick={() => setReplyTo(null)}>Cancel</button>
            </div>
          )}
          <div className="flex items-end gap-2">
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={user ? "Add a comment…" : "Sign in to comment"}
              disabled={!user || busy}
              rows={1}
              className="resize-none min-h-10 max-h-32 rounded-2xl"
              maxLength={1000}
            />
            <Button onClick={submit} disabled={!user || busy || !text.trim()} size="icon" className="h-10 w-10 rounded-full">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
