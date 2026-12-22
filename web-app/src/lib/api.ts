const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

export const DEFAULT_FARMER_ID = "farmer-1";
export const DEFAULT_DOCTOR_ID = "doctor-1";

export type UserRole = "farmer" | "doctor";

export type UserRecord = {
  user_id: string;
  name: string;
  role: UserRole;
  specialty?: string | null;
  created_at?: string | null;
};

export type ItemSummary = {
  item_id: string;
  user_id?: string;
  filename: string;
  disease?: string | null;
  confidence?: number | null;
  created_at?: string | null;
  status?: string;
  message?: string;
};

export type ChatMessage = {
  id?: string | number;
  user_id?: string;
  item_id?: string;
  role: "user" | "assistant" | "ai";
  content: string;
  created_at?: string | null;
  contexts?: unknown;
};

export type ConsultationMessage = {
  id: number;
  farmer_id: string;
  doctor_id: string;
  sender_id: string;
  sender_name: string;
  sender_role: UserRole;
  content?: string | null;
  has_image: boolean;
  image_filename?: string | null;
  image_url?: string | null;
  created_at?: string | null;
};

export type ItemAssetKind = "original" | "disease";

async function parseError(res: Response, fallback: string): Promise<never> {
  const err = await res.json().catch(() => null);
  throw new Error(err?.detail || err?.message || fallback);
}

export async function fetchUsers(): Promise<UserRecord[]> {
  const res = await fetch(`${BASE_URL}/v1/users/`, { cache: "no-store" });
  if (!res.ok) await parseError(res, "Failed to fetch users");
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function fetchItems(
  userId: string = DEFAULT_FARMER_ID
): Promise<ItemSummary[]> {
  const params = new URLSearchParams({ user_id: userId });
  const res = await fetch(`${BASE_URL}/v1/items/?${params.toString()}`, {
    cache: "no-store",
  });
  if (!res.ok) await parseError(res, "Failed to fetch items");
  const data = await res.json();
  return Array.isArray(data) ? data : data.items ?? [];
}

export async function fetchItem(
  itemId: string,
  userId: string = DEFAULT_FARMER_ID
): Promise<ItemSummary> {
  const params = new URLSearchParams({ user_id: userId });
  const res = await fetch(
    `${BASE_URL}/v1/items/${itemId}?${params.toString()}`,
    { cache: "no-store" }
  );
  if (!res.ok) await parseError(res, "Failed to fetch item");
  return res.json();
}

export async function uploadItem(
  file: File,
  userId: string = DEFAULT_FARMER_ID
): Promise<ItemSummary> {
  const formData = new FormData();
  formData.append("user_id", userId);
  formData.append("file", file);

  const res = await fetch(`${BASE_URL}/v1/items/`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) await parseError(res, "Failed to upload leaf image");
  return res.json();
}

export async function deleteItem(
  itemId: string,
  userId: string = DEFAULT_FARMER_ID
): Promise<void> {
  const params = new URLSearchParams({ user_id: userId });
  const res = await fetch(
    `${BASE_URL}/v1/items/${itemId}?${params.toString()}`,
    { method: "DELETE" }
  );
  if (!res.ok) await parseError(res, "Failed to delete item");
}

export function getItemDownloadUrl(
  itemId: string,
  kind: ItemAssetKind = "original",
  userId: string = DEFAULT_FARMER_ID
): string {
  const params = new URLSearchParams({ kind, user_id: userId });
  return `${BASE_URL}/v1/items/${itemId}/download?${params.toString()}`;
}

export async function fetchChat(
  itemId: string,
  userId: string = DEFAULT_FARMER_ID
): Promise<ChatMessage[]> {
  const params = new URLSearchParams({ user_id: userId });
  const res = await fetch(
    `${BASE_URL}/v1/chat/${itemId}?${params.toString()}`,
    { cache: "no-store" }
  );
  if (!res.ok) await parseError(res, "Failed to fetch chat history");
  const data = await res.json();
  return Array.isArray(data) ? data : data.messages ?? [];
}

export async function sendChatMessage(
  itemId: string,
  question: string,
  userId: string = DEFAULT_FARMER_ID
): Promise<{ status?: string; answer: string; disease?: string | null }> {
  const res = await fetch(`${BASE_URL}/v1/chat/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: userId, item_id: itemId, question }),
  });
  if (!res.ok) await parseError(res, "Failed to send message");
  return res.json();
}

export async function fetchConsultationMessages(
  farmerId: string = DEFAULT_FARMER_ID,
  doctorId: string = DEFAULT_DOCTOR_ID
): Promise<ConsultationMessage[]> {
  const params = new URLSearchParams({
    farmer_id: farmerId,
    doctor_id: doctorId,
  });
  const res = await fetch(
    `${BASE_URL}/v1/consultations/?${params.toString()}`,
    { cache: "no-store" }
  );
  if (!res.ok) await parseError(res, "Failed to fetch consultation messages");
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function sendConsultationMessage({
  farmerId = DEFAULT_FARMER_ID,
  doctorId = DEFAULT_DOCTOR_ID,
  senderId,
  content,
  image,
}: {
  farmerId?: string;
  doctorId?: string;
  senderId: string;
  content?: string;
  image?: File;
}): Promise<ConsultationMessage> {
  const formData = new FormData();
  formData.append("farmer_id", farmerId);
  formData.append("doctor_id", doctorId);
  formData.append("sender_id", senderId);
  if (content && content.trim()) {
    formData.append("content", content.trim());
  }
  if (image) {
    formData.append("image", image);
  }

  const res = await fetch(`${BASE_URL}/v1/consultations/`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) await parseError(res, "Failed to send message");
  return res.json();
}

export function getConsultationImageUrl(imageUrl: string): string {
  if (/^https?:\/\//i.test(imageUrl)) return imageUrl;
  return `${BASE_URL}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
}

// Compatibility with the home scan components. The item API returns one prediction.
export type Scan = {
  scan_id: string;
  plant?: string;
  disease: string;
  confidence: number;
  low_confidence: boolean;
  is_healthy: boolean;
  top_predictions: { label: string; confidence: number }[];
};

export async function uploadScan(
  file: File,
  userId: string = DEFAULT_FARMER_ID
): Promise<Scan> {
  const item = await uploadItem(file, userId);
  const label = item.disease ?? "";
  const [plant, condition] = label.split("___");
  const confidence = item.confidence ?? 0;
  return {
    scan_id: item.item_id,
    plant: condition ? plant : undefined,
    disease: condition || label,
    confidence,
    low_confidence: !label || item.confidence == null,
    is_healthy: /healthy$/i.test(label),
    top_predictions: label ? [{ label, confidence }] : [],
  };
}

export async function askAssistant(
  itemId: string,
  question: string,
  userId: string = DEFAULT_FARMER_ID
) {
  return (await sendChatMessage(itemId, question, userId)).answer;
}
