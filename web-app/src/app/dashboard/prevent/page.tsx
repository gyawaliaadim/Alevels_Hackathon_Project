"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import dynamic from "next/dynamic";
import { Bot, MapPin, Send, ShieldCheck, Sparkles } from "lucide-react";
import type { Coordinates } from "@/components/LocationMap";

const LocationMap = dynamic(() => import("@/components/LocationMap"), {
  ssr: false,
  loading: () => (
            <div className="flex h-[340px] w-full items-center justify-center rounded-xl border border-emerald-900/10 bg-emerald-50/60 text-sm text-emerald-900/70 dark:border-emerald-400/15 dark:bg-emerald-950/30 dark:text-emerald-200/70">
      Loading map…
    </div>
  ),
});

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
};

function formatTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function renderInlineMarkdown(text: string, keyPrefix: string): ReactNode[] {
  const pattern = /(\[[^\]]+\]\([^)]+\)|\*\*[^*\n]+\*\*|__[^_\n]+__|~~[^~\n]+~~|`[^`\n]+`|\*[^*\n]+\*|_[^_\n]+_)/g;
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let index = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${index++}`;
    const link = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      try {
        const url = new URL(link[2].trim());
        if (["http:", "https:", "mailto:"].includes(url.protocol)) {
          nodes.push(
            <a
              key={key}
              href={url.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-700 underline underline-offset-2 dark:text-emerald-300"
            >
              {link[1]}
            </a>,
          );
        } else {
          nodes.push(link[1]);
        }
      } catch {
        nodes.push(link[1]);
      }
    } else if (token.startsWith("**") || token.startsWith("__")) {
      nodes.push(<strong key={key}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("~~")) {
      nodes.push(<del key={key}>{token.slice(2, -2)}</del>);
    } else if (token.startsWith("`")) {
      nodes.push(
        <code key={key} className="rounded bg-black/5 px-1 py-0.5 font-mono text-[0.9em] dark:bg-white/10">
          {token.slice(1, -1)}
        </code>,
      );
    } else {
      nodes.push(<em key={key}>{token.slice(1, -1)}</em>);
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

function markdownCells(line: string) {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
}

function MarkdownText({ text }: { text: string }) {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let lineIndex = 0;

  while (lineIndex < lines.length) {
    const line = lines[lineIndex];
    if (!line.trim()) {
      lineIndex += 1;
      continue;
    }

    const blockKey = `block-${lineIndex}`;
    const fence = line.match(/^\s*```/);
    if (fence) {
      lineIndex += 1;
      const codeLines: string[] = [];
      while (lineIndex < lines.length && !/^\s*```/.test(lines[lineIndex])) {
        codeLines.push(lines[lineIndex++]);
      }
      if (lineIndex < lines.length) lineIndex += 1;
      blocks.push(
        <pre key={blockKey} className="my-2 overflow-x-auto rounded-lg bg-black/5 p-3 text-xs dark:bg-black/25">
          <code>{codeLines.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (heading) {
      const depth = heading[1].length;
      const className = depth <= 2 ? "mt-3 text-base font-bold" : "mt-2 text-sm font-semibold";
      blocks.push(
        <p key={blockKey} className={className}>
          {renderInlineMarkdown(heading[2], blockKey)}
        </p>,
      );
      lineIndex += 1;
      continue;
    }

    if (/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(line)) {
      blocks.push(<hr key={blockKey} className="my-3 border-emerald-900/15 dark:border-emerald-300/15" />);
      lineIndex += 1;
      continue;
    }

    const isTable = line.includes("|") && lineIndex + 1 < lines.length &&
      markdownCells(lines[lineIndex + 1]).every((cell) => /^:?-{3,}:?$/.test(cell));
    if (isTable) {
      const headers = markdownCells(line);
      lineIndex += 2;
      const rows: string[][] = [];
      while (lineIndex < lines.length && lines[lineIndex].includes("|") && lines[lineIndex].trim()) {
        rows.push(markdownCells(lines[lineIndex++]));
      }
      blocks.push(
        <div key={blockKey} className="my-2 overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-xs">
            <thead>
              <tr>
                {headers.map((cell, cellIndex) => (
                  <th key={cellIndex} className="border border-emerald-900/15 bg-emerald-600/10 px-2 py-1.5 font-semibold dark:border-emerald-300/15">
                    {renderInlineMarkdown(cell, `${blockKey}-head-${cellIndex}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {headers.map((_, cellIndex) => (
                    <td key={cellIndex} className="border border-emerald-900/15 px-2 py-1.5 align-top dark:border-emerald-300/15">
                      {renderInlineMarkdown(row[cellIndex] ?? "", `${blockKey}-${rowIndex}-${cellIndex}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    const unordered = line.match(/^\s*[-*+]\s+(.+)$/);
    const ordered = line.match(/^\s*\d+[.)]\s+(.+)$/);
    if (unordered || ordered) {
      const isOrdered = Boolean(ordered);
      const items: string[] = [];
      while (lineIndex < lines.length) {
        const item = isOrdered
          ? lines[lineIndex].match(/^\s*\d+[.)]\s+(.+)$/)
          : lines[lineIndex].match(/^\s*[-*+]\s+(.+)$/);
        if (!item) break;
        items.push(item[1]);
        lineIndex += 1;
      }
      const List = isOrdered ? "ol" : "ul";
      blocks.push(
        <List key={blockKey} className={`my-2 space-y-1 pl-5 ${isOrdered ? "list-decimal" : "list-disc"}`}>
          {items.map((item, itemIndex) => (
            <li key={itemIndex}>{renderInlineMarkdown(item, `${blockKey}-${itemIndex}`)}</li>
          ))}
        </List>,
      );
      continue;
    }

    if (/^\s*>/.test(line)) {
      const quoteLines: string[] = [];
      while (lineIndex < lines.length && /^\s*>/.test(lines[lineIndex])) {
        quoteLines.push(lines[lineIndex++].replace(/^\s*>\s?/, ""));
      }
      blocks.push(
        <blockquote key={blockKey} className="my-2 border-l-2 border-emerald-600/40 pl-3 text-slate-600 dark:text-slate-300">
          {renderInlineMarkdown(quoteLines.join(" "), blockKey)}
        </blockquote>,
      );
      continue;
    }

    const paragraphLines = [line];
    lineIndex += 1;
    while (lineIndex < lines.length && lines[lineIndex].trim() &&
      !/^\s*```/.test(lines[lineIndex]) &&
      !/^(#{1,6})\s+/.test(lines[lineIndex]) &&
      !/^\s*[-*+]\s+/.test(lines[lineIndex]) &&
      !/^\s*\d+[.)]\s+/.test(lines[lineIndex]) &&
      !/^\s*>/.test(lines[lineIndex])) {
      paragraphLines.push(lines[lineIndex++]);
    }
    blocks.push(
      <p key={blockKey} className="my-1.5">
        {renderInlineMarkdown(paragraphLines.join(" "), blockKey)}
      </p>,
    );
  }

  return <div className="[&>:first-child]:mt-0 [&>:last-child]:mb-0">{blocks}</div>;
}

export default function PreventPage() {
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<Coordinates | null>({
    latitude: 27.7172,
    longitude: 85.324,
  });
  const [crop, setCrop] = useState("");
  const [prompt, setPrompt] = useState("");
  const [isReplying, setIsReplying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Choose your field on the map, enter a crop, and ask for region-aware prevention guidance.",
      timestamp: formatTime(),
    },
  ]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isReplying]);

  const sendMessage = async (rawText: string, isCropRequest = false) => {
    const text = rawText.trim();
    const selectedCrop = crop.trim();
    if (!text || !selectedCrop || !coords || isReplying) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text,
      timestamp: formatTime(),
    };
    const history = messages
      .filter((message) => message.id !== "welcome")
      .slice(-10)
      .map(({ role, text: messageText }) => ({ role, text: messageText }));
    history.push({ role: "user", text });

    setMessages((previous) => [...previous, userMessage]);
    if (isCropRequest) setCrop(selectedCrop);
    setPrompt("");
    setError(null);
    setIsReplying(true);

    try {
      const response = await fetch("/api/prevent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ crop: selectedCrop, coordinates: coords, history }),
      });
      const data = (await response.json()) as { reply?: string; error?: string };
      const reply = data.reply;
      if (!response.ok || !reply) {
        throw new Error(data.error ?? "Could not get prevention guidance. Please try again.");
      }

      setMessages((previous) => [
        ...previous,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          text: reply,
          timestamp: formatTime(),
        },
      ]);
    } catch (requestError) {
      setMessages((previous) => previous.filter((message) => message.id !== userMessage.id));
      setPrompt(isCropRequest ? "" : text);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not get prevention guidance. Please try again.",
      );
    } finally {
      setIsReplying(false);
    }
  };

  return (
    <section className="flex min-h-full w-full max-w-none flex-col gap-4 p-3 sm:p-5">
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
              Get crop prevention guidance for your selected field.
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

      <div className="grid w-full flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-7">
          <div className="flex flex-col gap-3 rounded-2xl border border-emerald-900/10 bg-gradient-to-b from-emerald-50/60 to-background p-4 dark:border-emerald-400/15 dark:from-emerald-950/35">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-emerald-950 dark:text-emerald-50">
                Plot Location
              </h2>
              <span className="text-[11px] text-muted-foreground">Click or drag pin</span>
            </div>
            <div className="[&_.leaflet-container]:h-[320px] sm:[&_.leaflet-container]:h-[360px]">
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

          <form
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage(`Give me prevention guidance for ${crop.trim()}.`, true);
            }}
            className="flex flex-col gap-3 rounded-2xl border border-emerald-900/10 bg-background p-4 dark:border-emerald-400/15"
          >
            <label
              htmlFor="crop-name"
              className="text-sm font-semibold text-emerald-950 dark:text-emerald-50"
            >
              Crop(s) to protect
            </label>
            <div className="flex flex-col gap-2">
              <textarea
                id="crop-name"
                value={crop}
                onChange={(event) => setCrop(event.target.value)}
                placeholder="List crops and any details that may help, e.g. tomatoes at the flowering stage"
                maxLength={200}
                rows={4}
                className="min-h-28 w-full resize-y rounded-xl border border-emerald-900/15 bg-background px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus:border-emerald-600/50"
              />
              <button
                type="submit"
                disabled={!crop.trim() || !coords || isReplying}
                className="self-start rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Get prevention guidance
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              The selected coordinates and crop are shared with Gemini to tailor its advice.
            </p>
          </form>
        </div>

        <section className="flex min-h-[650px] min-w-0 flex-col overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm dark:bg-[#17231b] lg:col-span-5 xl:sticky xl:top-[90px] xl:h-[calc(100vh-115px)] xl:min-h-[650px]">
          <div className="flex items-center justify-between border-b border-emerald-900/10 p-4">
            <div className="flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-xl bg-emerald-700 text-white">
                <Bot size={22} />
              </div>
              <div>
                <h3 className="text-sm font-bold">Agro AI Assistant</h3>
                <p className="flex items-center gap-1 text-[11px] text-emerald-600">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  Gemini crop guidance
                </p>
              </div>
            </div>
            <Sparkles size={18} className="text-emerald-600" />
          </div>

          <div className="border-b border-emerald-900/10 bg-emerald-50/70 px-4 py-3 dark:bg-emerald-950/20">
            <p className="text-xs leading-relaxed text-muted-foreground">
              Enter a crop and select its field first. Then ask about diseases, prevention, or crop care.
            </p>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4 select-text">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-2 ${message.role === "user" ? "flex-row-reverse" : "flex-row"}`}
              >
                <div
                  className={`grid size-8 shrink-0 place-items-center rounded-lg ${
                    message.role === "assistant"
                      ? "bg-emerald-700 text-white"
                      : "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-white"
                  }`}
                >
                  {message.role === "assistant" ? <Bot size={17} /> : <span className="text-xs font-bold">You</span>}
                </div>
                <div
                  className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-3 text-sm leading-relaxed ${
                    message.role === "assistant"
                      ? "rounded-tl-sm bg-emerald-50 text-slate-800 dark:bg-emerald-950/40 dark:text-slate-200"
                      : "rounded-tr-sm bg-emerald-700 text-white"
                  }`}
                  title={message.timestamp}
                >
                  {message.role === "assistant" ? (
                    <MarkdownText text={message.text} />
                  ) : (
                    message.text
                  )}
                </div>
              </div>
            ))}

            {isReplying && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Sparkles className="size-4 animate-pulse text-emerald-600" />
                Gemini is preparing guidance...
              </div>
            )}
            {error && (
              <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-700 dark:text-red-300">
                {error}
              </p>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="p-4">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage(prompt);
              }}
              className="flex items-center gap-2 rounded-xl border border-emerald-900/15 bg-background p-2 focus-within:border-emerald-600/50"
            >
              <input
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder={crop.trim() ? "Ask a crop care question..." : "Enter a crop first..."}
                maxLength={2000}
                disabled={!crop.trim() || !coords}
                className="min-w-0 flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
              />
              <button
                type="submit"
                disabled={!prompt.trim() || !crop.trim() || !coords || isReplying}
                aria-label="Send message"
                className="grid size-9 shrink-0 place-items-center rounded-lg bg-emerald-700 text-white transition hover:bg-emerald-800 disabled:opacity-40"
              >
                <Send size={16} />
              </button>
            </form>
            <p className="mt-2 text-center text-[10px] text-muted-foreground">
              AI advice can be incomplete. Confirm disease and treatment choices with a local agricultural expert.
            </p>
          </div>
        </section>
      </div>
    </section>
  );
}
