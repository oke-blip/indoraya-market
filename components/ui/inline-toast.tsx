export function InlineToast({
  message,
  variant = "success",
}: {
  message: string;
  variant?: "success" | "error";
}) {
  const styles =
    variant === "success"
      ? "border-[#00FF00]/30 bg-[#00FF00]/10 text-slate-800"
      : "border-red-200 bg-red-50 text-red-800";

  return (
    <div className={`rounded-lg border px-4 py-3 text-sm font-semibold ${styles}`}>
      {message}
    </div>
  );
}

