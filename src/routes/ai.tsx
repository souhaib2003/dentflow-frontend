import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, Send, Users, Stethoscope, TrendingUp, CalendarPlus } from "lucide-react";
import { AppShell, PageHeader } from "@/components/dental/AppShell";

export const Route = createFileRoute("/ai")({
  head: () => ({
    meta: [
      { title: "AI Assistant — DentFlow" },
      { name: "description", content: "AI-powered clinical assistant, patient search, financial insights and appointment suggestions." },
      { property: "og:title", content: "AI Assistant — DentFlow" },
      { property: "og:description", content: "Your always-on co-pilot for the clinic." },
    ],
  }),
  component: AIAssistantPage,
});

const capabilities = [
  { icon: Users, title: "AI Patient Search", desc: "Ask questions like 'patients with pending root canals'." },
  { icon: Stethoscope, title: "Clinical Assistant", desc: "Suggest treatments based on history and symptoms." },
  { icon: TrendingUp, title: "Financial Insights", desc: "Spot revenue trends and collection risks." },
  { icon: CalendarPlus, title: "Appointment Suggestions", desc: "Recommend optimal recall dates and follow-ups." },
];

type Msg = { role: "user" | "ai"; text: string };

const seed: Msg[] = [
  { role: "ai", text: "Hi Dr. Smaili — I'm your DentFlow assistant. I can summarize a patient, suggest treatments, or find records. What would you like to do?" },
];

function AIAssistantPage() {
  const [messages, setMessages] = useState<Msg[]>(seed);
  const [input, setInput] = useState("");

  const send = () => {
    if (!input.trim()) return;
    setMessages((m) => [
      ...m,
      { role: "user", text: input },
      { role: "ai", text: "Here's a starting point — connect Lovable AI to enable full assistant responses tailored to your clinic." },
    ]);
    setInput("");
  };

  return (
    <AppShell>
      <PageHeader
        title="AI Assistant"
        description="Your clinical, financial and scheduling co-pilot"
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {capabilities.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.title}
              className="group rounded-2xl border border-border bg-card p-5 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Icon className="h-4 w-4" />
              </span>
              <div className="mt-4 text-sm font-semibold">{c.title}</div>
              <div className="mt-1 text-xs text-muted-foreground">{c.desc}</div>
            </div>
          );
        })}
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-primary/15 bg-gradient-to-br from-primary-soft via-card to-card shadow-soft">
        <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative flex items-center gap-2 border-b border-border/70 px-6 py-4">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-glow">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <div className="text-sm font-semibold">DentFlow AI</div>
            <div className="text-[11px] text-muted-foreground">Trained on your clinic's data</div>
          </div>
          <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" /> Live
          </span>
        </div>

        <div className="relative max-h-[420px] space-y-4 overflow-y-auto px-6 py-6">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                  m.role === "user"
                    ? "bg-primary text-primary-foreground shadow-glow"
                    : "border border-border bg-card"
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
        </div>

        <div className="relative border-t border-border/70 p-4">
          <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Ask about a patient, treatment, revenue…"
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            <button
              onClick={send}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-glow hover:bg-primary/90"
              aria-label="Send"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-muted-foreground">
            {["Summarize Yassine's file", "Who owes the most?", "Suggest recalls this week"].map((s) => (
              <button
                key={s}
                onClick={() => setInput(s)}
                className="rounded-full border border-border bg-surface px-2.5 py-1 hover:text-foreground"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
