"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  MapPin,
  Send,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import type { Coordinates } from "@/components/LocationMap";
import { Button } from "@/components/ui/button";

const LocationMap = dynamic(() => import("@/components/LocationMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[460px] w-full items-center justify-center rounded-xl border border-emerald-900/10 bg-emerald-50/60 text-sm text-emerald-900/70 dark:border-emerald-400/15 dark:bg-emerald-950/30 dark:text-emerald-200/70">
      Loading map…
    </div>
  ),
});

type DetectionResult = {
  plant: string;
  disease: string;
  confidence: string;
  riskLevel: "Moderate";
};

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
};

const STATIC_DETECTION: DetectionResult = {
  plant: "Apple",
  disease: "XYZ disease",
  confidence: "94.2%",
  riskLevel: "Moderate",
};

const STATIC_BOT_REPLY = "do this for this and all bs, i'll chagne that later";

function formatTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function PreventPage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scanTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const [fileName, setFileName] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [coords, setCoords] = useState<Coordinates | null>({
    latitude: 27.7172,
    longitude: 85.324,
  });

  const [isScanning, setIsScanning] = useState(false);
  const [detection, setDetection] = useState<DetectionResult | null>(null);

  const [prompt, setPrompt] = useState("");
  const [isReplying, setIsReplying] = useState(false);
  const [selectedText, setSelectedText] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Select a plot on the map and upload a leaf image to run a preventive check, or ask about early-stage diseases for your location.",
      timestamp: formatTime(),
    },
  ]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (replyTimeoutRef.current) clearTimeout(replyTimeoutRef.current);
      if (scanTimeoutRef.current) clearTimeout(scanTimeoutRef.current);
    };
  }, [previewUrl]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isReplying]);

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);

    const nextUrl = URL.createObjectURL(file);
    setFileName(file.name);
    setPreviewUrl(nextUrl);
    setDetection(null);
    setIsScanning(true);

    if (scanTimeoutRef.current) clearTimeout(scanTimeoutRef.current);
    scanTimeoutRef.current = setTimeout(() => {
      setDetection(STATIC_DETECTION);
      setIsScanning(false);
    }, 1100);
  };

  const handleTextSelection = () => {
    const text = window.getSelection()?.toString().trim() ?? "";
    if (text.length >= 2) {
      setSelectedText(text.slice(0, 180));
    }
  };

  const askAboutSelection = (text: string) => {
    const contextualPrompt =
      text.toLowerCase() === "use abc fertilizer"
        ? "Use ABC fertilizer"
        : `Regarding "${text}" for Apple near ${
            coords
              ? `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`
              : "this plot"
          }, how should I prevent it?`;

    setSelectedText(null);
    window.getSelection()?.removeAllRanges();
    sendMessage(contextualPrompt);
  };

  const clearUpload = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFileName(null);
    setPreviewUrl(null);
    setDetection(null);
    setIsScanning(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const sendMessage = (rawText?: string) => {
    const text = (rawText ?? prompt).trim();
    if (!text || isReplying) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text,
      timestamp: formatTime(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!rawText) setPrompt("");
    setIsReplying(true);

    if (replyTimeoutRef.current) clearTimeout(replyTimeoutRef.current);
    replyTimeoutRef.current = setTimeout(() => {
      const botMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        text: STATIC_BOT_REPLY,
        timestamp: formatTime(),
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsReplying(false);
    }, 1800);
  };

  return (
    <section className="flex min-h-full w-full max-w-none flex-col gap-4 p-3 sm:p-5">
      {/* Compact page header (stays well clear of DashboardNav) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-900/10 bg-gradient-to-r from-emerald-50/90 via-background to-emerald-50/50 px-4 py-3 dark:border-emerald-400/15 dark:from-emerald-950/50 dark:via-background dark:to-emerald-950/30">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-[#000C06] text-[#AEF058]">
            <ShieldCheck className="size-5" />
          </span>
          <div>
            <h1 className="text-base font-bold tracking-tight text-emerald-950 dark:text-emerald-50 sm:text-lg">
              Preventive Shield
            </h1>
            <p className="text-xs text-muted-foreground">
              Upload crop imagery, pin your field coordinates, and preview regional disease guidance.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-emerald-700/20 bg-emerald-600/10 px-3 py-1 text-xs font-medium text-emerald-900 dark:text-emerald-200">
          <MapPin className="size-3.5 text-emerald-700 dark:text-emerald-400" />
          {coords ? (
            <span className="tabular-nums">
              {coords.latitude.toFixed(4)}° N, {coords.longitude.toFixed(4)}° E
            </span>
          ) : (
            <span>No pin selected</span>
          )}
        </div>
      </div>

      {/* Main single-page workspace */}
      <div className="grid w-full flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left column: Large map + upload/detection + prevention notes */}
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-8">
          {/* Expanded Plot Location map card */}
          <div className="flex flex-col gap-3 rounded-2xl border border-emerald-900/10 bg-gradient-to-b from-emerald-50/60 to-background p-4 dark:border-emerald-400/15 dark:from-emerald-950/35">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-emerald-950 dark:text-emerald-50">
                Plot Location
              </h2>
              <span className="text-[11px] text-muted-foreground">
                Click or drag pin
              </span>
            </div>

            <div className="[&_.leaflet-container]:h-[440px] sm:[&_.leaflet-container]:h-[500px]">
              <LocationMap value={coords} onChange={setCoords} />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-emerald-900/10 bg-background/90 px-3 py-2 text-xs dark:border-emerald-400/15">
              <span className="text-muted-foreground">Active coordinates</span>
              <span className="font-medium tabular-nums text-emerald-950 dark:text-emerald-100">
                {coords
                  ? `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`
                  : "None"}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            {/* Upload & Detection card */}
            <div className="flex flex-col gap-3 rounded-2xl border border-emerald-900/10 bg-gradient-to-b from-emerald-50/60 to-background p-4 xl:col-span-6 dark:border-emerald-400/15 dark:from-emerald-950/35">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-emerald-950 dark:text-emerald-50">
                  Sample Upload
                </h2>
                {fileName && (
                  <button
                    type="button"
                    onClick={clearUpload}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs text-muted-foreground transition hover:bg-red-500/10 hover:text-red-600"
                  >
                    <X className="size-3.5" />
                    Clear
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0])}
              />

              {!previewUrl ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleFileChange(e.dataTransfer.files?.[0]);
                  }}
                  className="flex min-h-[190px] flex-1 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-600/35 bg-background/80 p-4 text-center transition hover:border-emerald-600 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/40"
                >
                  <span className="grid size-11 place-items-center rounded-full bg-emerald-600/10 text-emerald-700 dark:text-emerald-400">
                    <UploadCloud className="size-5" />
                  </span>
                  <span className="text-sm font-medium text-emerald-950 dark:text-emerald-100">
                    Drop a leaf photo or click to browse
                  </span>
                  <span className="text-xs text-muted-foreground">
                    PNG, JPG, or WEBP
                  </span>
                </button>
              ) : (
                <div className="relative overflow-hidden rounded-xl border border-emerald-900/10 bg-black/5">
                  <img
                    src={previewUrl}
                    alt={fileName ?? "Uploaded crop sample"}
                    className="h-[190px] w-full object-cover"
                  />
                  <div className="flex items-center justify-between bg-[#000C06]/85 px-3 py-1.5 text-xs text-[#FAF8ED]">
                    <span className="truncate">{fileName}</span>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="ml-2 shrink-0 text-[#AEF058] hover:underline"
                    >
                      Replace
                    </button>
                  </div>
                </div>
              )}

              {/* Static detection output */}
              <div className="rounded-xl border border-emerald-900/10 bg-background/90 p-3 dark:border-emerald-400/15">
                {isScanning && (
                  <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    <Sparkles className="size-4 animate-pulse" />
                    Running preventive scan…
                  </div>
                )}

                {!isScanning && !detection && (
                  <p className="text-xs text-muted-foreground">
                    Upload an image to generate a preliminary plant and risk readout.
                  </p>
                )}

                {!isScanning && detection && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                        <CheckCircle2 className="size-4" />
                        Detected: {detection.plant}
                      </span>
                      <span className="rounded-full bg-emerald-600/10 px-2 py-0.5 text-[11px] font-medium tabular-nums text-emerald-900 dark:text-emerald-200">
                        {detection.confidence}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 rounded-lg bg-amber-500/10 px-2.5 py-1.5 text-xs font-medium text-amber-900 dark:text-amber-200">
                      <AlertTriangle className="size-3.5 shrink-0 text-amber-600" />
                      <span>Flagged: {detection.disease}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Regional watchlist strip */}
            <div className="flex flex-col justify-between rounded-2xl border border-emerald-900/10 bg-background p-4 xl:col-span-6 dark:border-emerald-400/15">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-emerald-950 dark:text-emerald-50">
                  Early Prevention Notes
                </h2>
                <span className="text-xs text-muted-foreground">Static preview</span>
              </div>
              <div className="grid grid-cols-1 gap-2.5">
                {[
                  ["Canopy Airflow", "Prune dense inner shoots before humid spells."],
                  ["Soil Drainage", "Avoid standing water around root collars."],
                  ["Scout Cadence", "Inspect undersides of leaves twice weekly."],
                ].map(([title, note]) => (
                  <div
                    key={title}
                    className="rounded-xl border border-emerald-900/10 bg-emerald-50/40 p-3 dark:border-emerald-400/10 dark:bg-emerald-950/25"
                  >
                    <p className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                      {title}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">{note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Prevention assistant chatbot */}
        <section
          onMouseUp={handleTextSelection}
          onKeyUp={handleTextSelection}
          className="flex min-h-[650px] min-w-0 flex-col overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm dark:bg-[#17231b] lg:col-span-4 xl:sticky xl:top-[90px] xl:h-[calc(100vh-115px)] xl:min-h-[650px]"
        >
          <div className="flex items-center justify-between border-b border-emerald-900/10 p-4">
            <div className="flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-xl bg-emerald-700 text-white">
                <Bot size={22} />
              </div>
              <div>
                <h3 className="text-sm font-bold">Agro AI Assistant</h3>
                <p className="flex items-center gap-1 text-[11px] text-emerald-600">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  Demo assistant
                </p>
              </div>
            </div>
            <Sparkles size={18} className="text-emerald-600" />
          </div>

          <div className="border-b border-emerald-900/10 bg-emerald-50/70 px-4 py-3 dark:bg-emerald-950/20">
            <p className="text-xs leading-relaxed text-muted-foreground">
              Ask about plant diseases, prevention, symptoms, and crop care. Highlight any
              text to ask AI directly. Responses are currently simulated.
            </p>
          </div>

          {/* Selected text quick-action bar */}
          {selectedText && (
            <div className="flex items-center justify-between gap-2 border-b border-emerald-600/20 bg-emerald-50/90 px-4 py-2 text-xs dark:bg-emerald-950/50">
              <p className="min-w-0 truncate text-emerald-950 dark:text-emerald-100">
                Selected: <span className="font-medium">&ldquo;{selectedText}&rdquo;</span>
              </p>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  disabled={isReplying}
                  onClick={() => askAboutSelection(selectedText)}
                  className="cursor-pointer rounded-full bg-emerald-700 px-3 py-1 text-[11px] font-medium text-white transition hover:bg-emerald-800 disabled:opacity-40"
                >
                  Ask AI
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedText(null)}
                  className="cursor-pointer rounded-full px-2 py-1 text-[11px] text-muted-foreground hover:bg-black/5 dark:hover:bg-white/10"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4 select-text">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-2 ${
                  message.role === "user" ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <div
                  className={`grid size-8 shrink-0 place-items-center rounded-lg ${
                    message.role === "assistant"
                      ? "bg-emerald-700 text-white"
                      : "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-white"
                  }`}
                >
                  {message.role === "assistant" ? (
                    <Bot size={17} />
                  ) : (
                    <span className="text-xs font-bold">You</span>
                  )}
                </div>

                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-3 text-sm leading-relaxed ${
                    message.role === "assistant"
                      ? "rounded-tl-sm bg-emerald-50 text-slate-800 dark:bg-emerald-950/40 dark:text-slate-200"
                      : "rounded-tr-sm bg-emerald-700 text-white"
                  }`}
                >
                  {message.text}
                </div>
              </div>
            ))}

            {isReplying && (
              <div className="flex gap-2">
                <div className="grid size-8 place-items-center rounded-lg bg-emerald-700 text-white">
                  <Bot size={17} />
                </div>
                <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm bg-emerald-50 px-4 py-3 dark:bg-emerald-950/40">
                  <span className="size-1.5 animate-bounce rounded-full bg-emerald-600" />
                  <span className="size-1.5 animate-bounce rounded-full bg-emerald-600 [animation-delay:150ms]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-emerald-600 [animation-delay:300ms]" />
                  <span className="text-xs text-muted-foreground">
                    Agro AI is thinking...
                  </span>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Suggested prompts */}
          <div className="space-y-2 border-t border-emerald-900/10 px-4 pt-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Suggested questions
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                "How can I prevent this?",
                "What is ABC fertilizer?",
                "Explain the symptoms",
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setPrompt(suggestion)}
                  className="rounded-full border border-emerald-600/20 px-3 py-1.5 text-[11px] text-emerald-800 transition hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div className="p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-2 rounded-xl border border-emerald-900/15 bg-background p-2 focus-within:border-emerald-600/50"
            >
              <input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask Agro AI anything..."
                className="min-w-0 flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-muted-foreground"
              />
              <button
                type="submit"
                disabled={!prompt.trim() || isReplying}
                className="grid size-9 shrink-0 place-items-center rounded-lg bg-emerald-700 text-white transition hover:bg-emerald-800 disabled:opacity-40"
              >
                <Send size={16} />
              </button>
            </form>
            <p className="mt-2 text-center text-[10px] text-muted-foreground">
              AI-generated demo content may be inaccurate.
            </p>
          </div>
        </section>
      </div>
    </section>
  );
}