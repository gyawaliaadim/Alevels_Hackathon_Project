"use client";

import { useQuery } from "@tanstack/react-query";
import { DEFAULT_FARMER_ID, fetchItem, getItemDownloadUrl } from "@/lib/api";
import DiseaseBox from "@/components/DiseaseBox";

type Props = {
  itemId: string;
};

export default function MediaModule({ itemId }: Props) {
  const imageUrl = getItemDownloadUrl(itemId, "original", DEFAULT_FARMER_ID);
  const { data: item } = useQuery({
    queryKey: ["item", DEFAULT_FARMER_ID, itemId],
    queryFn: () => fetchItem(itemId, DEFAULT_FARMER_ID),
  });

  return (
    <div className="border rounded-lg p-3 bg-muted/30">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt={`Leaf image for item ${itemId}`}
        className="w-full max-h-[520px] object-contain rounded bg-background"
      />
      <DiseaseBox disease={item?.disease} />
    </div>
  );
}
