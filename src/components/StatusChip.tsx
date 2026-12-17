const STYLES: Record<string, { label: string; cls: string }> = {
  pending: { label: "Awaiting payment", cls: "border-amber-400/30 bg-amber-950/40 text-amber-200" },
  paid: { label: "Paid", cls: "border-emerald-400/30 bg-emerald-950/40 text-emerald-200" },
  shipped: { label: "Shipped", cls: "border-sky-400/30 bg-sky-950/40 text-sky-200" },
  delivered: { label: "Delivered", cls: "border-cream/20 bg-cream/10 text-cream" },
  cancelled: { label: "Cancelled", cls: "border-red-400/30 bg-red-950/40 text-red-200" },
  failed: { label: "Failed", cls: "border-red-400/30 bg-red-950/40 text-red-200" },
};

export function StatusChip({ status }: { status: string }) {
  const s = STYLES[status] ?? { label: status, cls: "border-cream/20 text-cream" };
  return (
    <span className={`inline-block rounded-full border px-3 py-1 text-xs font-medium ${s.cls}`}>
      {s.label}
    </span>
  );
}
