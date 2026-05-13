import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Send, Loader2, Smile, Pencil, Trash2, Check, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

interface Msg {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  edited_at?: string | null;
}

interface Reaction {
  id: string;
  message_id: string;
  user_id: string;
  emoji: string;
}

const QUICK_EMOJIS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

export default function DirectChat() {
  const { otherId } = useParams<{ otherId: string }>();
  const { user, loading } = useAuth();
  const nav = useNavigate();
  const [convId, setConvId] = useState<string | null>(null);
  const [other, setOther] = useState<{ username: string | null; display_name: string | null; avatar_url: string | null } | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [reactions, setReactions] = useState<Reaction[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user || !otherId) return;
    if (otherId === user.id) { nav("/messages", { replace: true }); return; }
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, otherId]);

  const init = async () => {
    if (!user || !otherId) return;
    const { data: prof } = await supabase
      .from("profiles")
      .select("username, display_name, avatar_url")
      .eq("user_id", otherId)
      .maybeSingle();
    setOther(prof);

    const { data: cid, error } = await supabase.rpc("get_or_create_conversation", { _other: otherId });
    if (error || !cid) { toast({ title: "Could not open chat", description: error?.message, variant: "destructive" }); return; }
    setConvId(cid as string);
  };

  useEffect(() => {
    if (!convId || !user) return;
    loadMsgs();
    loadReactions();
    markRead();
    const ch = supabase
      .channel(`msgs-${convId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${convId}` }, (payload) => {
        const m = payload.new as Msg;
        setMsgs((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
        if (m.sender_id !== user.id) markRead();
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "messages", filter: `conversation_id=eq.${convId}` }, (payload) => {
        const m = payload.new as Msg;
        setMsgs((prev) => prev.map((x) => (x.id === m.id ? { ...x, ...m } : x)));
      })
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "messages", filter: `conversation_id=eq.${convId}` }, (payload) => {
        const m = payload.old as Msg;
        setMsgs((prev) => prev.filter((x) => x.id !== m.id));
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "message_reactions" }, () => {
        loadReactions();
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [convId, user]);

  const loadMsgs = async () => {
    if (!convId) return;
    const { data } = await supabase
      .from("messages")
      .select("*")
      .eq("conversation_id", convId)
      .order("created_at", { ascending: true });
    setMsgs(data ?? []);
  };

  const loadReactions = async () => {
    if (!convId) return;
    const { data: ms } = await supabase.from("messages").select("id").eq("conversation_id", convId);
    const ids = (ms ?? []).map((m: any) => m.id);
    if (ids.length === 0) { setReactions([]); return; }
    const { data } = await supabase.from("message_reactions").select("*").in("message_id", ids);
    setReactions((data as Reaction[]) ?? []);
  };

  const markRead = async () => {
    if (!convId || !user) return;
    await supabase
      .from("messages")
      .update({ read: true })
      .eq("conversation_id", convId)
      .eq("read", false)
      .neq("sender_id", user.id);
  };

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs]);

  const send = async () => {
    if (!user || !convId || !text.trim()) return;
    setBusy(true);
    const content = text.trim();
    setText("");
    const { error } = await supabase.from("messages").insert({
      conversation_id: convId,
      sender_id: user.id,
      content,
    });
    setBusy(false);
    if (error) { toast({ title: "Failed to send", description: error.message, variant: "destructive" }); setText(content); }
  };

  const startEdit = (m: Msg) => { setEditingId(m.id); setEditText(m.content); };
  const cancelEdit = () => { setEditingId(null); setEditText(""); };
  const saveEdit = async () => {
    if (!editingId || !editText.trim()) return;
    const { error } = await supabase
      .from("messages")
      .update({ content: editText.trim(), edited_at: new Date().toISOString() })
      .eq("id", editingId);
    if (error) { toast({ title: "Edit failed", description: error.message, variant: "destructive" }); return; }
    setMsgs((prev) => prev.map((x) => (x.id === editingId ? { ...x, content: editText.trim(), edited_at: new Date().toISOString() } : x)));
    cancelEdit();
  };

  const deleteMsg = async (id: string) => {
    const { error } = await supabase.from("messages").delete().eq("id", id);
    if (error) { toast({ title: "Delete failed", description: error.message, variant: "destructive" }); return; }
    setMsgs((prev) => prev.filter((x) => x.id !== id));
  };

  const toggleReaction = async (messageId: string, emoji: string) => {
    if (!user) return;
    const existing = reactions.find((r) => r.message_id === messageId && r.user_id === user.id && r.emoji === emoji);
    if (existing) {
      await supabase.from("message_reactions").delete().eq("id", existing.id);
      setReactions((prev) => prev.filter((r) => r.id !== existing.id));
    } else {
      const { data, error } = await supabase
        .from("message_reactions")
        .insert({ message_id: messageId, user_id: user.id, emoji })
        .select()
        .single();
      if (error) { toast({ title: "Reaction failed", description: error.message, variant: "destructive" }); return; }
      if (data) setReactions((prev) => [...prev, data as Reaction]);
    }
  };

  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background overflow-x-hidden">
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur-md border-b border-border px-3 py-2 flex items-center gap-2">
        <button onClick={() => nav(-1)} className="p-2 -ml-2"><ArrowLeft className="h-5 w-5" /></button>
        <Link to={`/profile/${otherId}`} className="flex items-center gap-2 flex-1 min-w-0">
          <Avatar className="h-9 w-9">
            <AvatarImage src={other?.avatar_url ?? undefined} />
            <AvatarFallback>{(other?.display_name ?? other?.username ?? "U")[0].toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="font-bold text-sm truncate">{other?.display_name ?? other?.username ?? "Farmer"}</p>
            <p className="text-[11px] text-muted-foreground truncate">@{other?.username ?? "user"}</p>
          </div>
        </Link>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
        {msgs.length === 0 ? (
          <p className="text-center text-muted-foreground text-sm py-12">Send the first message 🌱</p>
        ) : (
          msgs.map((m) => {
            const mine = m.sender_id === user.id;
            const msgReactions = reactions.filter((r) => r.message_id === m.id);
            const grouped = msgReactions.reduce<Record<string, { count: number; mine: boolean }>>((acc, r) => {
              const cur = acc[r.emoji] ?? { count: 0, mine: false };
              cur.count += 1;
              if (r.user_id === user.id) cur.mine = true;
              acc[r.emoji] = cur;
              return acc;
            }, {});
            const isEditing = editingId === m.id;

            return (
              <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div className={`flex flex-col ${mine ? "items-end" : "items-start"} max-w-[85%]`}>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        className={`text-left rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap break-words ${mine ? "bg-primary text-primary-foreground rounded-br-md" : "bg-muted text-foreground rounded-bl-md"}`}
                      >
                        {isEditing ? (
                          <div className="flex flex-col gap-2 min-w-[180px]">
                            <Textarea
                              value={editText}
                              onChange={(e) => setEditText(e.target.value)}
                              rows={2}
                              className="resize-none rounded-lg text-foreground bg-background"
                              onClick={(e) => e.stopPropagation()}
                            />
                            <div className="flex gap-1 justify-end">
                              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); cancelEdit(); }}>
                                <X className="h-4 w-4" />
                              </Button>
                              <Button size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); saveEdit(); }}>
                                <Check className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <>
                            {m.content}
                            {m.edited_at && <span className="ml-1 text-[10px] opacity-70">(edited)</span>}
                          </>
                        )}
                      </button>
                    </DropdownMenuTrigger>
                    {!isEditing && (
                      <DropdownMenuContent align={mine ? "end" : "start"} className="w-48">
                        <div className="flex gap-1 px-2 py-1.5">
                          {QUICK_EMOJIS.map((e) => (
                            <button
                              key={e}
                              onClick={() => toggleReaction(m.id, e)}
                              className="text-lg hover:scale-125 transition-transform"
                            >
                              {e}
                            </button>
                          ))}
                        </div>
                        {mine && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => startEdit(m)}>
                              <Pencil className="h-4 w-4 mr-2" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => deleteMsg(m.id)} className="text-destructive focus:text-destructive">
                              <Trash2 className="h-4 w-4 mr-2" /> Delete
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    )}
                  </DropdownMenu>

                  {Object.keys(grouped).length > 0 && (
                    <div className={`flex flex-wrap gap-1 mt-1 ${mine ? "justify-end" : "justify-start"}`}>
                      {Object.entries(grouped).map(([emoji, info]) => (
                        <button
                          key={emoji}
                          onClick={() => toggleReaction(m.id, emoji)}
                          className={`text-xs rounded-full px-2 py-0.5 border ${info.mine ? "bg-primary/15 border-primary/40" : "bg-muted border-border"}`}
                        >
                          {emoji} {info.count}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="border-t border-border bg-background px-3 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
        <div className="flex items-end gap-2">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder="Message…"
            rows={1}
            className="resize-none min-h-10 max-h-32 rounded-2xl flex-1 min-w-0"
            maxLength={4000}
          />
          <Button onClick={send} disabled={busy || !text.trim() || !convId} size="icon" className="h-10 w-10 rounded-full flex-shrink-0">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
