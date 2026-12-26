"use client";
import Link from "next/link";
import { Case, cureState, fmtDate, Property, ruleById } from "@/lib/data";
import { Illustration } from "@/components/illustration";

export function Plaque({ number, size = "md" }: { number: string; size?: "sm" | "md" | "xl" }) {
  const cls = size === "xl" ? "text-8xl md:text-9xl px-5 py-1" : size === "md" ? "text-4xl px-3 py-0.5" : "text-2xl px-2";
  return <span className={`font-cond inline-block rounded-[4px] border-2 border-[#17231D] bg-white font-bold leading-none tabular-nums ${cls}`}>{number}</span>;
}

export function CureTag({ c }: { c: Case }) {
  const s = cureState(c);
  if (!s || !c.cureDate) return null;
  if (s === "overdue") return <span className="rounded-[4px] bg-[#B3261E] px-2 py-0.5 text-xs font-semibold text-white">Overdue · {fmtDate(c.cureDate)}</span>;
  if (s === "due") return <span className="rounded-[4px] bg-[#F2B705] px-2 py-0.5 text-xs font-semibold text-[#17231D]">Due soon · {fmtDate(c.cureDate)}</span>;
  return <span className="rounded-[4px] border border-[#8A9A8E] px-2 py-0.5 text-xs">Cure by {fmtDate(c.cureDate)}</span>;
}

export function StatusTag({ status }: { status: Case["status"] }) {
  return <span className="rounded-[4px] bg-[#E9EFE7] px-2 py-0.5 text-xs font-semibold text-[#17231D]">{status}</span>;
}

export function CaseRow({ c, p, extra }: { c: Case; p?: Property; extra?: React.ReactNode }) {
  return (
    <Link href={`/cases/${c.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#C9D3C6] py-3 hover:bg-[#E9EFE7] px-2">
      <Plaque number={p?.number ?? "?"} size="sm" />
      <Thumb c={c} number={p?.number ?? ""} />
      <div className="min-w-0 flex-1 basis-48">
        <div className="truncate font-semibold">{ruleById(c.ruleId).title}</div>
        <div className="truncate text-sm text-[#45554B]">{p ? `${p.street} · ${p.owner}` : "Unknown property"} · {c.id.toUpperCase()}</div>
      </div>
      <div className="ml-auto flex flex-wrap items-end justify-end gap-1 sm:flex-col">
        <StatusTag status={c.status} />
        <CureTag c={c} />
        {extra}
      </div>
    </Link>
  );
}

export function Loading() {
  return <p className="py-12 text-center text-[#45554B]">Loading records…</p>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-[4px] border-2 border-dashed border-[#8A9A8E] p-8 text-center text-[#45554B]">{children}</div>;
}

export function H1({ children }: { children: React.ReactNode }) {
  return <h1 className="font-cond text-4xl font-bold uppercase tracking-wide">{children}</h1>;
}

export function Thumb({ c, number }: { c: Case; number: string }) {
  if (c.photo) return <img src={c.photo} alt="" className="h-12 w-16 shrink-0 rounded-[4px] border border-[#C9D3C6] object-cover" />;
  if (c.sample) return <Illustration ruleId={c.sample} number={number} className="h-12 w-16 shrink-0 rounded-[4px] border border-[#C9D3C6]" />;
  return null;
}
