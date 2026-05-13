import { useEffect, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2, MessageSquare } from "lucide-react";

interface ConvRow {
  id: string;
  user_a: string;
  user_b: string;
  last_message_at: string;
  other_id: string;
  other?: { username: string | null; display_name: string | null; avatar_url: string | null };
  preview?: string;
  unread?: number;
}

function timeAgo(iso: string) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
}

const PULL_THRESHOLD = 70;
const MAX_PULL = 110;

export default function Messages() {
  const { user, loading } = useAuth();
  const [convs, setConvs] = useState<ConvRow[]>([]);
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef<number | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const onTouchStart = (e: React.TouchEvent) => {
    if ((scrollerRef.current?.scrollTop ?? 0) <= 0 && !refreshing) {
      startY.current = e.touches[0].clientY;
    }
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (startY.current == null) return;
    const dy = e.touches[0].clientY - startY.current;
    if (dy > 0) {
      e.preventDefault?.();
      setPull(Math.min(MAX_PULL, dy * 0.5));
    }
  };
  const onTouchEnd = async () => {
    if (startY.current == null) return;
    startY.current = null;
    if (pull >= PULL_THRESHOLD) {
      setRefreshing(true);
      setPull(MAX_PULL / 2);
      await load();
      setRefreshing(false);
    }
    setPull(0);
  };

  useEffect(() => {
    if (!user) return;
    load();
    const ch = supabase
      .channel("conv-list")
      .on("postgres_changes", { event: "*", schema: "public", table: "conversations" }, () => load())
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, () => load())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const load = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("conversations")
      .select("*")
      .or(`user_a.eq.${user.id},user_b.eq.${user.id}`)
      .order("last_message_at", { ascending: false });
    if (!data) return;
    const others = data.map((c) => (c.user_a === user.id ? c.user_b : c.user_a));
    const { data: profs } = await supabase
      .from("profiles")
      .select("user_id, username, display_name, avatar_url")
      .in("user_id", others);
    const map = new Map((profs ?? []).map((p) => [p.user_id, p]));

    // Last message preview per conv
    const ids = data.map((c) => c.id);
    const { data: lastMsgs } = await supabase
      .from("messages")
      .select("conversation_id, content, created_at")
      .in("conversation_id", ids)
      .order("created_at", { ascending: false });
    const previewMap = new Map<string, string>();
    (lastMsgs ?? []).forEach((m) => {
      if (!previewMap.has(m.conversation_id)) previewMap.set(m.conversation_id, m.content);
    });

    // Unread counts per conv (messages not from me, unread)
    const { data: unreadRows } = await supabase
      .from("messages")
      .select("conversation_id, sender_id, read")
      .in("conversation_id", ids)
      .eq("read", false);
    const unreadMap = new Map<string, number>();
    (unreadRows ?? []).forEach((m) => {
      if (m.sender_id !== user.id) {
        unreadMap.set(m.conversation_id, (unreadMap.get(m.conversation_id) ?? 0) + 1);
      }
    });

    setConvs(
      data.map((c) => {
        const other_id = c.user_a === user.id ? c.user_b : c.user_a;
        return {
          ...c,
          other_id,
          other: map.get(other_id),
          preview: previewMap.get(c.id),
          unread: unreadMap.get(c.id) ?? 0,
        };
      })
    );
  };

  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;

  return (
    <div className="min-h-[100dvh] bg-background">
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur-md border-b border-border px-4 py-3 flex items-center gap-2">
        <MessageSquare className="h-5 w-5 text-primary" />
        <h1 className="text-lg font-extrabold">Messages</h1>
      </header>
      <div
        ref={scrollerRef}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        className="relative overflow-y-auto"
        style={{ height: "calc(100dvh - 53px - 56px)" }}
      >
        {/* Pull indicator */}
        <div
          className="flex items-center justify-center overflow-hidden text-muted-foreground transition-[height] duration-150"
          style={{ height: pull }}
        >
          {(pull > 0 || refreshing) && (
            <Loader2
              className={`h-5 w-5 ${refreshing ? "animate-spin" : ""}`}
              style={{ transform: refreshing ? undefined : `rotate(${(pull / PULL_THRESHOLD) * 360}deg)` }}
            />
          )}
        </div>

        {convs.length === 0 ? (
          <div className="text-center py-16 px-6 text-muted-foreground">
            <p className="font-semibold">No conversations yet</p>
            <p className="text-sm mt-1">Tap a farmer's avatar in the Community feed to start chatting.</p>
          </div>
        ) : (
          <ul>
            {convs.map((c) => (
              <li key={c.id}>
                <Link to={`/messages/${c.other_id}`} className="flex items-center gap-3 px-4 py-3 border-b border-border hover:bg-muted/50">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={c.other?.avatar_url ?? undefined} />
                    <AvatarFallback>{(c.other?.display_name ?? c.other?.username ?? "U")[0].toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-sm truncate">{c.other?.display_name ?? c.other?.username ?? "Farmer"}</p>
                      <span className="text-[11px] text-muted-foreground shrink-0">{timeAgo(c.last_message_at)}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p className={`text-xs truncate ${c.unread ? "text-foreground font-semibold" : "text-muted-foreground"}`}>
                        {c.preview ?? "Say hi 👋"}
                      </p>
                      {c.unread ? (
                        <span className="shrink-0 inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
                          {c.unread}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
