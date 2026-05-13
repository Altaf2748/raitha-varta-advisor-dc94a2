import { useEffect, useRef, useState } from "react";
import { Navigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { Send, FileText, Bot, User as UserIcon, Loader2, Paperclip } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";

type Msg = { role: "user" | "assistant"; content: string };

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/farm-chat`;

export default function Chat() {
  const { user, loading } = useAuth();
  const { t } = useI18n();
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: "👋 Hi! I'm **KrishiBot**. Ask me about crops, weather, market prices, or upload a PDF and I'll summarize the farming insights." },
  ]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streaming]);

  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;

  const send = async () => {
    const text = input.trim();
    if (!text || streaming) return;
    const userMsg: Msg = { role: "user", content: text };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    setStreaming(true);

    try {
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ messages: next.filter((m) => m.role !== "assistant" || messages.indexOf(m) > 0).map((m) => ({ role: m.role, content: m.content })) }),
      });

      if (resp.status === 429) { toast({ title: "Rate limit", description: "Try again shortly", variant: "destructive" }); setStreaming(false); return; }
      if (resp.status === 402) { toast({ title: "AI credits exhausted", description: "Add credits in workspace settings", variant: "destructive" }); setStreaming(false); return; }
      if (!resp.ok || !resp.body) throw new Error("Stream failed");

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let assistantText = "";
      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      let done = false;
      while (!done) {
        const { done: d, value } = await reader.read();
        if (d) break;
        buffer += decoder.decode(value, { stream: true });
        let idx;
        while ((idx = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6).trim();
          if (json === "[DONE]") { done = true; break; }
          try {
            const parsed = JSON.parse(json);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              assistantText += delta;
              setMessages((prev) => prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: assistantText } : m)));
            }
          } catch {
            buffer = line + "\n" + buffer;
            break;
          }
        }
      }
    } catch (e: any) {
      toast({ title: "Chat error", description: e.message, variant: "destructive" });
    } finally {
      setStreaming(false);
    }
  };

  const handlePdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.type !== "application/pdf") { toast({ title: "PDF only", variant: "destructive" }); return; }
    if (f.size > 8 * 1024 * 1024) { toast({ title: "Max 8MB PDF", variant: "destructive" }); return; }

    setMessages((prev) => [...prev, { role: "user", content: `📄 Uploaded: **${f.name}**` }]);
    setPdfBusy(true);
    try {
      const buf = await f.arrayBuffer();
      const bytes = new Uint8Array(buf);
      let bin = "";
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      const base64 = btoa(bin);

      const { data, error } = await supabase.functions.invoke("summarize-pdf", {
        body: { base64, filename: f.name },
      });
      if (error) throw error;
      const summary = (data as any)?.summary ?? "Sorry, no summary returned.";
      setMessages((prev) => [...prev, { role: "assistant", content: summary }]);
    } catch (e: any) {
      toast({ title: "PDF summary failed", description: e.message, variant: "destructive" });
      setMessages((prev) => [...prev, { role: "assistant", content: "❌ Could not read this PDF. Please try a different file." }]);
    } finally {
      setPdfBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background overflow-x-hidden">
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur-md border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-full bg-gradient-primary flex items-center justify-center">
            <Bot className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-base font-extrabold leading-tight">{t("chatTitle")}</h1>
            <p className="text-[11px] text-muted-foreground">{t("chatSub")}</p>
          </div>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-2 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
            <div className={`h-7 w-7 rounded-full flex-shrink-0 flex items-center justify-center ${m.role === "user" ? "bg-secondary" : "bg-gradient-primary"}`}>
              {m.role === "user" ? <UserIcon className="h-4 w-4" /> : <Bot className="h-4 w-4 text-primary-foreground" />}
            </div>
            <div className={`max-w-[80%] min-w-0 rounded-2xl px-3 py-2 text-sm break-words ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>
              <div className="prose prose-sm max-w-none break-words prose-headings:my-1 prose-p:my-1 prose-ul:my-1 prose-li:my-0.5 prose-pre:whitespace-pre-wrap prose-pre:break-words dark:prose-invert">
                <ReactMarkdown>{m.content || "…"}</ReactMarkdown>
              </div>
            </div>
          </div>
        ))}
        {pdfBusy && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground px-2">
            <Loader2 className="h-4 w-4 animate-spin" /> {t("summarizing")}
          </div>
        )}
      </div>

      <div className="border-t border-border bg-background px-3 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
        <div className="flex items-end gap-2">
          <button
            onClick={() => fileRef.current?.click()}
            disabled={pdfBusy}
            className="h-10 w-10 flex-shrink-0 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary disabled:opacity-50"
            aria-label={t("uploadPdf")}
            title={t("uploadPdf")}
          >
            <Paperclip className="h-5 w-5" />
          </button>
          <input ref={fileRef} type="file" accept="application/pdf" onChange={handlePdf} className="hidden" />
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder={t("typeMessage")}
            rows={1}
            className="resize-none min-h-10 max-h-32 rounded-2xl flex-1 min-w-0"
          />
          <Button onClick={send} disabled={streaming || !input.trim()} size="icon" className="h-10 w-10 flex-shrink-0 rounded-full">
            {streaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
        <p className="text-[10px] text-muted-foreground text-center mt-1 flex items-center justify-center gap-1">
          <FileText className="h-3 w-3" /> Tip: upload a PDF to get a farming-focused summary
        </p>
      </div>
    </div>
  );
}
