// Summarize a PDF for farming relevance using Lovable AI Gateway (Gemini multimodal).
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const { base64, filename } = await req.json();
    if (!base64 || typeof base64 !== "string" || base64.length > 12_000_000) {
      return new Response(JSON.stringify({ error: "Invalid PDF payload (max ~9MB)" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const prompt = `You are an agricultural advisor. The user uploaded a PDF named "${filename ?? "document.pdf"}".
Read its content and produce a SHORT structured summary focused ONLY on farming-relevant information.
Reply with this exact markdown structure (no extra preamble):

## 📄 Summary
2-3 sentence overview.

## 🌾 Key Farming Insights
- bullet 1
- bullet 2
- bullet 3 (3-6 bullets total)

## ✅ Action Points for Farmers
- practical step 1
- practical step 2

If the PDF has nothing related to farming, agriculture, soil, crops, livestock, weather, or rural economy, reply:
"This document does not appear to contain farming-related information."`;

    const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [{
          role: "user",
          content: [
            { type: "text", text: prompt },
            { type: "file", file: { filename: filename ?? "document.pdf", file_data: `data:application/pdf;base64,${base64}` } },
          ],
        }],
      }),
    });

    if (!resp.ok) {
      const t = await resp.text();
      console.error("AI gateway error:", resp.status, t);
      if (resp.status === 429) return new Response(JSON.stringify({ error: "Rate limit reached." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      if (resp.status === 402) return new Response(JSON.stringify({ error: "AI credits exhausted." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      return new Response(JSON.stringify({ error: "AI gateway error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const data = await resp.json();
    const summary = data?.choices?.[0]?.message?.content ?? "";
    return new Response(JSON.stringify({ summary }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("summarize-pdf error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
