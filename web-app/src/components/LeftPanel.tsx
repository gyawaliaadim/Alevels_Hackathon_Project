"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { DEFAULT_FARMER_ID, deleteItem, fetchItems } from "@/lib/api";
import { useNavigation } from "@/store/NavigationContext";
import { Button } from "@/components/ui/button";
import { UploadCloud, Trash2, Loader2, FileImage, Sprout } from "lucide-react";
import { usePathname } from "next/navigation";

export default function LeftPanel({ onNavigate }: { onNavigate?: () => void }) {
  const { navigate } = useNavigation();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const { data: items = [], isLoading, isError } = useQuery({
    queryKey: ["items", DEFAULT_FARMER_ID],
    queryFn: () => fetchItems(DEFAULT_FARMER_ID),
  });

  const handleDelete = async (itemId: string) => {
    setDeletingId(itemId);
    setDeleteError(null);
    try {
      await deleteItem(itemId, DEFAULT_FARMER_ID);
      await queryClient.invalidateQueries({
        queryKey: ["items", DEFAULT_FARMER_ID],
      });
      if (pathname === `/dashboard/diagnose/${itemId}`) {
        navigate("/dashboard/diagnose");
      }
    } catch {
      setDeleteError("Could not delete the item. Try again.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <aside className="flex h-full flex-col gap-4 border-r border-emerald-900/10 bg-gradient-to-b from-emerald-50 to-background p-3 dark:border-emerald-400/15 dark:from-emerald-950/40">
      <Button
        className="w-full gap-2 bg-emerald-700 text-white shadow-sm hover:bg-emerald-800"
        onClick={() => {
          onNavigate?.();
          navigate("/dashboard/diagnose");
        }}
      >
        <UploadCloud className="h-4 w-4" />
        New upload
      </Button>

      <div className="flex items-center justify-between px-1 text-xs font-medium text-muted-foreground">
        <span>Processed items</span>
        <span className="rounded-full bg-emerald-600/10 px-2 py-0.5 tabular-nums text-emerald-800 dark:text-emerald-300">
          {items.length}
        </span>
      </div>

      {deleteError && <p className="px-1 text-xs text-red-500">{deleteError}</p>}

      <div className="flex-1 space-y-1.5 overflow-y-auto">
        {isLoading && (
          <div className="flex justify-center py-6">
            <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
          </div>
        )}

        {isError && (
          <p className="px-1 text-sm text-red-500">Could not load your items.</p>
        )}

        {!isLoading && !isError && items.length === 0 && (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-emerald-600/30 px-3 py-6 text-center">
            <Sprout className="h-6 w-6 text-emerald-600" />
            <p className="text-sm text-muted-foreground">
              Upload an image to see it here.
            </p>
          </div>
        )}

        {items.map((item) => {
          const active = pathname === `/dashboard/diagnose/${item.item_id}`;
          return (
            <div
              key={item.item_id}
              className={`group flex items-center gap-1 rounded-lg border pr-1 text-sm transition-colors ${
                active
                  ? "border-emerald-600/50 bg-emerald-100/70 dark:bg-emerald-900/40"
                  : "border-transparent bg-background/70 hover:border-emerald-600/30 hover:bg-emerald-50 dark:hover:bg-emerald-950/50"
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  onNavigate?.();
                  navigate(`/dashboard/diagnose/${item.item_id}`);
                }}
                aria-current={active ? "page" : undefined}
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2.5 text-left focus-visible:outline-2 focus-visible:outline-emerald-600"
              >
                <FileImage
                  className={`h-4 w-4 shrink-0 ${
                    active ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"
                  }`}
                />
                <span className="truncate">{item.filename}</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item.item_id)}
                disabled={deletingId === item.item_id}
                aria-label={`Delete ${item.filename}`}
                className="cursor-pointer rounded-md p-1.5 opacity-60 hover:bg-red-500/10 hover:text-red-500 hover:opacity-100 focus-visible:opacity-100"
              >
                {deletingId === item.item_id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </aside>
  );
}