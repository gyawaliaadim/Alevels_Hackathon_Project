"use client";

import { useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Leaf, Loader2, MessagesSquare, RefreshCw } from "lucide-react";
import {
  DEFAULT_DOCTOR_ID,
  DEFAULT_FARMER_ID,
  fetchConsultationMessages,
  fetchUsers,
  getConsultationImageUrl,
  sendConsultationMessage,
  type ConsultationMessage,
  type UserRole,
} from "@/lib/api";
import Composer from "./Composer";

function getInitials(name: string): string {
  const parts = name
    .replace(/^Dr\.\s*/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatTime(iso?: string | null): string {
  if (!iso) return "";
  const normalized = /[zZ]|[+-]\d{2}:\d{2}$/.test(iso) ? iso : `${iso}Z`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function Avatar({ name }: { name: string }) {
  return (
    <span
      aria-hidden
      className="grid size-11 shrink-0 place-items-center rounded-full bg-[#AEF058] font-bold text-[#0F1F14]"
    >
      {getInitials(name)}
    </span>
  );
}

function Sidebar({
  role,
  counterpartName,
  counterpartSubtitle,
  counterpartBio,
  latest,
}: {
  role: UserRole;
  counterpartName: string;
  counterpartSubtitle: string;
  counterpartBio: string;
  latest?: ConsultationMessage;
}) {
  const previewText = latest
    ? `${latest.sender_role === role ? "You: " : ""}${latest.content || "Photo"}`
    : "No messages yet";

  return (
    <aside className="hidden w-72 shrink-0 overflow-auto border-r border-black/5 bg-white p-5 dark:border-white/10 dark:bg-[#0d1610] md:block lg:w-80">
      <h1 className="mb-6 flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 dark:text-[#FAF8ED]">
        <Leaf className="text-[#08671E] dark:text-[#AEF058]" />
        {role === "doctor" ? "Doctor Portal" : "PlantDoctor"}
      </h1>
      <div className="rounded-2xl bg-[#073B24] p-5 text-[#FAF8ED] dark:border dark:border-emerald-400/15 dark:bg-[#112a1c]">
        <Avatar name={counterpartName} />
        <h2 className="mt-4 text-lg font-semibold">{counterpartName}</h2>
        <p className="text-sm text-[#AEF058]">{counterpartSubtitle}</p>
        <p className="my-4 text-sm leading-relaxed text-[#FAF8ED]/90">
          {counterpartBio}
        </p>
        <p className="flex items-center gap-2 text-xs text-[#FAF8ED]/80">
          <span className="size-2 rounded-full bg-[#68D848]" />
          Active conversation
        </p>
      </div>
      <h2 className="mt-8 mb-3 text-sm font-semibold text-stone-900 dark:text-[#FAF8ED]">
        Conversation
      </h2>
      <div className="flex items-center gap-3 rounded-xl bg-[#EFF8E8] p-3 dark:bg-emerald-950/50 dark:ring-1 dark:ring-emerald-400/15">
        <MessagesSquare
          className="shrink-0 text-[#08671E] dark:text-[#AEF058]"
          size={20}
        />
        <div className="min-w-0 text-sm">
          <strong className="block truncate text-stone-900 dark:text-emerald-50">
            {counterpartName}
          </strong>
          <p className="truncate text-stone-600 dark:text-stone-400">
            {previewText}
          </p>
        </div>
      </div>
    </aside>
  );
}

function Bubble({
  message,
  isSelf,
  scroll,
}: {
  message: ConsultationMessage;
  isSelf: boolean;
  scroll: () => void;
}) {
  const imageSrc =
    message.has_image && message.image_url
      ? getConsultationImageUrl(message.image_url)
      : null;

  return (
    <div className={isSelf ? "ml-auto w-fit max-w-[85%]" : "w-fit max-w-[85%]"}>
      <span className="sr-only">{isSelf ? "You" : message.sender_name}</span>
      <div
        className={`space-y-2 rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
          isSelf
            ? "rounded-br-sm bg-[#08671E] text-white dark:bg-emerald-700"
            : "rounded-bl-sm bg-white text-stone-900 dark:border dark:border-white/10 dark:bg-[#17231b] dark:text-[#FAF8ED]"
        }`}
      >
        {imageSrc && (
          <a href={imageSrc} target="_blank" rel="noreferrer" className="block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageSrc}
              alt={message.image_filename || "Consultation attachment"}
              onLoad={scroll}
              className="max-h-72 max-w-full rounded-xl object-contain"
            />
          </a>
        )}
        {message.content && (
          <p className="max-w-lg whitespace-pre-wrap wrap-anywhere">
            {message.content}
          </p>
        )}
      </div>
      <time
        className={`mt-1 block px-1 text-[11px] text-stone-600 dark:text-stone-400 ${
          isSelf ? "text-right" : ""
        }`}
      >
        {isSelf ? "You" : message.sender_name}
        {message.created_at ? ` · ${formatTime(message.created_at)}` : ""}
      </time>
    </div>
  );
}

export default function Consultation({ role = "farmer" }: { role?: UserRole }) {
  const queryClient = useQueryClient();
  const log = useRef<HTMLDivElement>(null);

  const { data: users = [] } = useQuery({
    queryKey: ["users"],
    queryFn: fetchUsers,
  });

  const farmer = users.find((u) => u.role === "farmer");
  const doctor = users.find((u) => u.role === "doctor");

  const farmerId = farmer?.user_id ?? DEFAULT_FARMER_ID;
  const doctorId = doctor?.user_id ?? DEFAULT_DOCTOR_ID;
  const activeUserId = role === "doctor" ? doctorId : farmerId;

  const farmerName = farmer?.name ?? "Ramesh Thapa";
  const doctorName = doctor?.name ?? "Dr. Anjali Sharma";
  const doctorSpecialty = doctor?.specialty ?? "Plant Pathology";

  const counterpartName = role === "doctor" ? farmerName : doctorName;
  const counterpartSubtitle = role === "doctor" ? "Farmer" : doctorSpecialty;
  const counterpartBio =
    role === "doctor"
      ? "Review messages and leaf photos shared by the farmer and reply with guidance."
      : "Share crop questions and leaf photos directly with a plant pathology expert.";

  const queryKey = ["consultations", farmerId, doctorId] as const;

  const {
    data: messages = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey,
    queryFn: () => fetchConsultationMessages(farmerId, doctorId),
  });

  const sendMutation = useMutation({
    mutationFn: ({ content, image }: { content: string; image?: File }) =>
      sendConsultationMessage({
        farmerId,
        doctorId,
        senderId: activeUserId,
        content,
        image,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey });
    },
  });

  const latest = messages[messages.length - 1];

  function scroll() {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }

  useEffect(scroll, [messages]);

  return (
    <div className="mx-auto flex h-full overflow-hidden bg-[#F4F6EE] shadow-sm dark:bg-[#080f0b] sm:rounded-3xl sm:border sm:border-black/10 sm:dark:border-white/10">
      <Sidebar
        role={role}
        counterpartName={counterpartName}
        counterpartSubtitle={counterpartSubtitle}
        counterpartBio={counterpartBio}
        latest={latest}
      />
      <section
        aria-label={
          role === "doctor"
            ? "Doctor consultation chat"
            : "PlantDoctor conversation"
        }
        className="flex min-w-0 flex-1 flex-col"
      >
        <header className="flex items-center gap-3 border-b border-black/5 bg-white p-3 dark:border-white/10 dark:bg-[#0d1610] sm:px-6 sm:py-4">
          <Avatar name={counterpartName} />
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-semibold text-stone-900 dark:text-[#FAF8ED]">
              {counterpartName}
            </h2>
            <p className="truncate text-xs text-stone-600 dark:text-stone-400">
              {counterpartSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            aria-label="Refresh messages"
            title="Refresh messages"
            className="inline-flex items-center gap-1.5 rounded-full border border-black/10 px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-black/5 disabled:opacity-50 dark:border-white/15 dark:text-stone-200 dark:hover:bg-white/10"
          >
            <RefreshCw size={14} className={isFetching ? "animate-spin" : ""} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </header>

        <div
          ref={log}
          role="log"
          aria-label="Messages"
          className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6"
        >
          {isLoading && (
            <div className="flex h-full items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#08671E] dark:text-[#AEF058]" />
            </div>
          )}

          {isError && (
            <p
              role="alert"
              className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-950/30 dark:text-red-300"
            >
              {error instanceof Error
                ? error.message
                : "Could not load messages."}
            </p>
          )}

          {!isLoading && !isError && messages.length === 0 && (
            <div className="flex h-full items-center justify-center">
              <p className="max-w-sm rounded-2xl border border-dashed border-emerald-700/25 bg-white/60 px-6 py-5 text-center text-sm text-stone-600 dark:border-emerald-400/20 dark:bg-[#0d1610] dark:text-stone-400">
                {role === "doctor"
                  ? "No messages from the farmer yet. Send a greeting or wait for their question."
                  : "Start a conversation with Dr. Anjali Sharma. You can send text and leaf photos."}
              </p>
            </div>
          )}

          {messages.map((message) => (
            <Bubble
              key={message.id}
              message={message}
              isSelf={message.sender_id === activeUserId}
              scroll={scroll}
            />
          ))}

          {sendMutation.isError && (
            <p
              role="alert"
              className="rounded-xl border border-red-300 bg-red-50 px-4 py-2 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-950/30 dark:text-red-300"
            >
              {sendMutation.error instanceof Error
                ? sendMutation.error.message
                : "Failed to send message."}
            </p>
          )}
        </div>

        <Composer
          isSending={sendMutation.isPending}
          send={async (text, image) => {
            try {
              await sendMutation.mutateAsync({ content: text, image });
              return true;
            } catch {
              return false;
            }
          }}
        />
      </section>
    </div>
  );
}
