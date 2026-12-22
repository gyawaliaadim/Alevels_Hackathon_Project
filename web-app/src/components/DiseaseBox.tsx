type Props = {
  disease?: string | null;
  confidence?: number | null;
};

const clean = (text: string) => text.replace(/_/g, " ").replace(/\s+/g, " ").trim();

export default function DiseaseBox({ disease, confidence }: Props) {
  if (!disease) return null;

  // Model labels look like "Tomato___Late_blight"
  const [first, second] = disease.split("___");
  const crop = second ? clean(first) : null;
  const name = clean(second ?? first);
  const healthy = name.toLowerCase() === "healthy";

  return (
    <div
      className={`mt-3 w-full rounded-lg border-2 p-4 ${
        healthy
          ? "border-green-600 bg-green-50 text-green-900 dark:bg-green-950 dark:text-green-100"
          : "border-amber-600 bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-100"
      }`}
    >
      <p className="text-xl font-semibold">{healthy ? "Healthy leaf" : name}</p>
      {crop && <p className="text-sm">Crop: {crop}</p>}
      {confidence != null && (
        <p className="text-sm">Model confidence: {(confidence * 100).toFixed(1)}%</p>
      )}
    </div>
  );
}
