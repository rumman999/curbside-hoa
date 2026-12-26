"use client";
import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { Property, uid } from "@/lib/data";
import { Empty, H1, Loading, Plaque } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const blank: Property = { id: "", number: "", street: "", owner: "", email: "" };

export default function Properties() {
  const { properties, cases, ready, saveProperty, deleteProperty, role } = useStore();
  const [q, setQ] = useState("");
  const [form, setForm] = useState<Property | null>(null);
  const [err, setErr] = useState<string>();
  if (!ready) return <Loading />;
  const list = properties.filter((p) => `${p.number} ${p.street} ${p.owner}`.toLowerCase().includes(q.toLowerCase()));
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    if (!/^\d{1,6}$/.test(form.number)) return setErr("House number must be 1–6 digits.");
    if (form.street.trim().length < 3) return setErr("Street is required.");
    if (form.owner.trim().length < 2) return setErr("Owner name is required.");
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setErr("Enter a valid email.");
    saveProperty({ ...form, id: form.id || uid("p") });
    setForm(null); setErr(undefined);
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2"><H1>Properties</H1>{role === "Manager" && <Button size="lg" className="h-11" onClick={() => setForm(blank)}>Add property</Button>}</div>
      {form && (
        <form onSubmit={submit} className="grid gap-3 rounded-[4px] bg-[#E9EFE7] p-5 sm:grid-cols-2" data-testid="property-form" noValidate>
          {(["number", "street", "owner", "email"] as const).map((k) => (
            <div key={k}><Label htmlFor={`f-${k}`} className="capitalize">{k === "number" ? "House number" : k}</Label><Input id={`f-${k}`} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="mt-1 rounded-[4px] bg-white" /></div>
          ))}
          {err && <p role="alert" className="font-semibold text-[#B3261E] sm:col-span-2">{err}</p>}
          <div className="flex gap-2"><Button type="submit">{form.id ? "Save property" : "Create property"}</Button><Button type="button" variant="outline" onClick={() => { setForm(null); setErr(undefined); }}>Cancel</Button></div>
        </form>
      )}
      <Input aria-label="Search properties" placeholder="Search number, street, owner…" value={q} onChange={(e) => setQ(e.target.value)} className="h-10 max-w-sm rounded-[4px]" />
      {list.length ? (
        <ul>{list.map((p) => {
          const n = cases.filter((c) => c.propertyId === p.id).length;
          return (
            <li key={p.id} className="flex flex-wrap items-center gap-4 border-b border-[#C9D3C6] py-3">
              <Plaque number={p.number} size="sm" />
              <div className="min-w-0 flex-1"><div className="font-semibold">{p.street}</div><div className="text-sm text-[#45554B]">{p.owner} · {p.email}</div></div>
              <Link href={`/cases?q=${p.number}`} className="text-sm underline">{n} case{n === 1 ? "" : "s"}</Link>
              <Link href={`/inspect?property=${p.id}`} className="text-sm font-semibold text-[#1F5C3F] underline">Inspect</Link>
              {role === "Manager" && <>
                <Button variant="outline" size="sm" onClick={() => setForm(p)}>Edit</Button>
                <Button variant="destructive" size="sm" onClick={() => { if (confirm(`Delete ${p.number} ${p.street} and its ${n} cases?`)) deleteProperty(p.id); }}>Delete</Button>
              </>}
            </li>
          );
        })}</ul>
      ) : <Empty>No properties match “{q}”.</Empty>}
    </div>
  );
}
