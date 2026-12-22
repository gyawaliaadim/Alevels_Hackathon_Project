import { ImagePlus, Loader2, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

const formats = ["image/jpeg", "image/png", "image/webp"];

export function LocalPhoto({ file, preview = false, onLoad, onError }: {
  file: File;
  preview?: boolean;
  onLoad?: () => void;
  onError?: () => void;
}) {
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    image.current!.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  // The browser owns this temporary blob URL.
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={image} alt={preview ? "Attachment preview" : file.name}
    onLoad={onLoad} onError={onError}
    className={preview ? "size-16 rounded-lg object-cover" : "max-h-60 max-w-full rounded-xl object-contain"} />;
}

export default function Composer({
  send,
  isSending = false,
}: {
  send: (text: string, image?: File) => Promise<boolean> | boolean | void;
  isSending?: boolean;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [image, setImage] = useState<File>();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const disabled = isSending || (image ? !ready : !text.trim());

  function select(file?: File) {
    setReady(false);
    setError("");
    setImage(undefined);
    if (!file) return;
    if (!formats.includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError("Choose a JPEG, PNG or WebP image up to 5 MB.");
      return;
    }
    setImage(file);
  }

  return (
    <form className="shrink-0 border-t border-black/5 bg-white p-3 dark:border-white/10 dark:bg-[#0d1610] sm:p-5"
      onSubmit={async event => {
        event.preventDefault();
        if (disabled) return;
        const result = await send(text.trim(), image);
        if (result !== false) {
          setText("");
          select();
        }
      }}>
      {error && <p role="alert" className="mb-2 text-sm text-red-700 dark:text-red-400">{error}</p>}
      {image && (
        <div className="mb-3 flex items-center gap-3">
          <LocalPhoto file={image} preview onLoad={() => setReady(true)}
            onError={() => { select(); setError("This photo could not be opened. Try another image."); }} />
          <span className="flex-1 truncate text-sm text-stone-900 dark:text-[#FAF8ED]">{image.name}</span>
          <button type="button" aria-label="Remove image" disabled={isSending}
            className="rounded-full bg-stone-100 p-2 text-stone-700 hover:bg-stone-200 disabled:opacity-50 dark:bg-white/10 dark:text-stone-200 dark:hover:bg-white/15"
            onClick={() => select()}><X size={18} /></button>
        </div>
      )}
      <div className="flex items-end gap-2 rounded-3xl border border-green-950/15 p-1.5 focus-within:border-green-700 dark:border-white/15 dark:bg-[#17231b] dark:focus-within:border-[#AEF058]">
        <input hidden type="file" ref={picker} accept={formats.join(",")} disabled={isSending}
          onChange={event => {
            const file = event.target.files?.[0];
            if (file) select(file);
            event.target.value = "";
          }} />
        <button type="button" aria-label="Attach image" title="JPEG, PNG or WebP up to 5 MB" disabled={isSending}
          className="rounded-full p-2.5 text-[#08671E] hover:bg-green-50 disabled:opacity-50 dark:text-[#AEF058] dark:hover:bg-white/10"
          onClick={() => picker.current?.click()}>
          <ImagePlus size={20} />
        </button>
        <textarea aria-label="Message" rows={1} placeholder="Write a message…" disabled={isSending}
          className="field-sizing-content max-h-24 min-h-10 min-w-0 flex-1 resize-none border-0 bg-transparent px-0 py-2 leading-6 text-stone-900 outline-none placeholder:text-stone-500 focus:ring-0 disabled:opacity-60 dark:text-[#FAF8ED] dark:placeholder:text-stone-400"
          value={text} onChange={event => setText(event.target.value)}
          onKeyDown={event => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }} />
        <Button type="submit" disabled={disabled} aria-label="Send message"
          className="size-10 rounded-full bg-[#08671E] text-white hover:bg-green-900 dark:bg-emerald-700 dark:hover:bg-emerald-600">
          {isSending ? <Loader2 className="animate-spin" /> : <Send />}
        </Button>
      </div>
    </form>
  );
}
