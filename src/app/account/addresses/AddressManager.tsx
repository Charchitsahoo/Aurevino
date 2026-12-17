"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Home, Loader2, MapPin, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { startTransition, useActionState, useEffect, useState } from "react";
import { INDIAN_STATES } from "@/lib/validation";
import {
  deleteAddressAction,
  saveAddressAction,
  setDefaultAddressAction,
  type AddressActionState,
} from "./actions";

export interface SavedAddress {
  id: string;
  label: string;
  name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

const inputCls =
  "w-full rounded-2xl border border-cream/15 bg-espresso px-4 py-3 outline-none transition-colors placeholder:text-latte/50 focus:border-caramel";

function AddressForm({
  initial,
  onClose,
}: {
  initial: SavedAddress | null;
  onClose: () => void;
}) {
  const [state, action, pending] = useActionState<AddressActionState, FormData>(
    saveAddressAction,
    { ok: false },
  );
  useEffect(() => {
    if (state.ok) onClose();
  }, [state.ok, onClose]);

  // Controlled fields: React 19 resets uncontrolled forms after a server action,
  // which would wipe everything the user typed whenever validation fails.
  const [v, setV] = useState({
    label: initial?.label ?? "Home",
    name: initial?.name ?? "",
    phone: initial?.phone ?? "",
    line1: initial?.line1 ?? "",
    line2: initial?.line2 ?? "",
    city: initial?.city ?? "",
    state: initial?.state ?? "",
    pincode: initial?.pincode ?? "",
    makeDefault: initial?.isDefault ?? false,
  });
  const bind = (k: "name" | "phone" | "line1" | "line2" | "city" | "state" | "pincode") => ({
    name: k,
    value: v[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setV((p) => ({ ...p, [k]: e.target.value })),
  });

  // Send what React holds, not what the DOM holds: after a server action React 19
  // resets the form's DOM state (selects, radios and checkboxes fall back to their
  // defaults), which could silently submit the wrong state or label.
  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    if (initial) fd.set("id", initial.id);
    for (const [k, val] of Object.entries(v)) {
      if (k === "makeDefault") {
        if (val) fd.set("makeDefault", "on");
      } else {
        fd.set(k, String(val));
      }
    }
    startTransition(() => action(fd));
  };

  return (
    <motion.form
      onSubmit={onSubmit}
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      className="overflow-hidden"
    >
      <div className="mt-4 space-y-4 rounded-3xl border border-caramel/30 bg-roast p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl">{initial ? "Edit address" : "New address"}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-latte hover:text-cream">
            <X size={18} />
          </button>
        </div>
        {initial && <input type="hidden" name="id" value={initial.id} />}

        <div className="flex gap-2" role="radiogroup" aria-label="Label">
          {["Home", "Work", "Other"].map((l) => (
            <label key={l} className="cursor-pointer">
              <input
                type="radio"
                name="label"
                value={l}
                checked={v.label === l}
                onChange={() => setV((p) => ({ ...p, label: l }))}
                className="peer sr-only"
              />
              <span className="block rounded-full border border-cream/15 px-4 py-1.5 text-sm text-latte transition-colors peer-checked:border-caramel peer-checked:bg-caramel peer-checked:text-espresso">
                {l}
              </span>
            </label>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <input className={inputCls} {...bind("name")} required placeholder="Full name" autoComplete="name" />
          <input className={inputCls} {...bind("phone")} required inputMode="tel" placeholder="Mobile number" autoComplete="tel" />
        </div>
        <input className={inputCls} {...bind("line1")} required placeholder="House no., building, street" autoComplete="address-line1" />
        <input className={inputCls} {...bind("line2")} placeholder="Landmark, area (optional)" autoComplete="address-line2" />
        <div className="grid gap-4 sm:grid-cols-3">
          <input className={inputCls} {...bind("city")} required placeholder="City" autoComplete="address-level2" />
          <select className={inputCls} {...bind("state")} required autoComplete="address-level1">
            <option value="" disabled>State</option>
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <input className={inputCls} {...bind("pincode")} required inputMode="numeric" maxLength={6} placeholder="Pincode" autoComplete="postal-code" />
        </div>

        <label className="flex items-center gap-2 text-sm text-latte">
          <input
            type="checkbox"
            name="makeDefault"
            checked={v.makeDefault}
            onChange={(e) => setV((p) => ({ ...p, makeDefault: e.target.checked }))}
            className="accent-[#d4934a]"
          />
          Make this my default address
        </label>

        {state.error && (
          <p role="alert" className="flex items-start gap-2 rounded-2xl border border-red-400/30 bg-red-950/40 px-4 py-3 text-sm text-red-200">
            <AlertCircle size={16} className="mt-0.5 shrink-0" /> {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="flex items-center gap-2 rounded-full bg-caramel px-7 py-3 text-sm font-semibold text-espresso hover:bg-crema disabled:opacity-60"
        >
          {pending && <Loader2 size={16} className="animate-spin" />}
          Save address
        </button>
      </div>
    </motion.form>
  );
}

export function AddressManager({ addresses }: { addresses: SavedAddress[] }) {
  // null = closed, "new" = adding, otherwise the id being edited
  const [editing, setEditing] = useState<string | null>(null);
  const close = () => setEditing(null);
  const editTarget = addresses.find((a) => a.id === editing) ?? null;

  return (
    <div className="mt-10">
      {addresses.length === 0 && editing !== "new" && (
        <div className="rounded-3xl border border-dashed border-cream/15 p-10 text-center text-latte">
          <MapPin className="mx-auto mb-3" />
          No saved addresses yet.
        </div>
      )}

      <ul className="space-y-4">
        <AnimatePresence initial={false}>
          {addresses.map((a) => (
            <motion.li
              key={a.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 40 }}
              className="rounded-3xl border border-cream/10 bg-roast p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Home size={15} className="text-crema" />
                    <span className="font-medium">{a.label}</span>
                    {a.isDefault && (
                      <span className="rounded-full bg-caramel px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-espresso">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm">{a.name} · {a.phone}</p>
                  <p className="text-sm text-latte">
                    {a.line1}{a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} {a.pincode}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {!a.isDefault && (
                    <form action={setDefaultAddressAction}>
                      <input type="hidden" name="id" value={a.id} />
                      <button aria-label="Make default" title="Make default" className="grid h-9 w-9 place-items-center rounded-full text-latte hover:bg-cream/10 hover:text-crema">
                        <Star size={16} />
                      </button>
                    </form>
                  )}
                  <button onClick={() => setEditing(a.id)} aria-label="Edit address" title="Edit" className="grid h-9 w-9 place-items-center rounded-full text-latte hover:bg-cream/10 hover:text-crema">
                    <Pencil size={16} />
                  </button>
                  <form action={deleteAddressAction}>
                    <input type="hidden" name="id" value={a.id} />
                    <button aria-label="Delete address" title="Delete" className="grid h-9 w-9 place-items-center rounded-full text-latte hover:bg-red-950/50 hover:text-red-300">
                      <Trash2 size={16} />
                    </button>
                  </form>
                </div>
              </div>
              <AnimatePresence>
                {editing === a.id && editTarget && <AddressForm key={a.id} initial={editTarget} onClose={close} />}
              </AnimatePresence>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      <AnimatePresence>
        {editing === "new" && <AddressForm key="new" initial={null} onClose={close} />}
      </AnimatePresence>

      {editing !== "new" && (
        <button
          onClick={() => setEditing("new")}
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-cream/20 px-6 py-3 text-sm font-medium transition-colors hover:border-crema hover:text-crema"
        >
          <Plus size={16} /> Add a new address
        </button>
      )}
    </div>
  );
}
