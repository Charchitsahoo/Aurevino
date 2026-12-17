import { requireAdmin } from "@/lib/admin";
import { AdminNav } from "./AdminNav";

export const metadata = { title: "Admin · Aurevino", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="mx-auto max-w-6xl px-6 pb-8 pt-32">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-crema">Admin</p>
          <h1 className="mt-2 font-display text-4xl">Store dashboard</h1>
        </div>
        <p className="text-sm text-latte">Signed in as {admin.email}</p>
      </div>
      <AdminNav />
      <div className="mt-8">{children}</div>
    </div>
  );
}
