"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";
import { Role } from "@/lib/data";

const NAV: { href: string; label: string; roles: Role[] }[] = [
  { href: "/", label: "Dashboard", roles: ["Manager", "Inspector"] },
  { href: "/inspect", label: "New inspection", roles: ["Manager", "Inspector"] },
  { href: "/cases", label: "Cases", roles: ["Manager", "Inspector"] },
  { href: "/properties", label: "Properties", roles: ["Manager", "Inspector"] },
  { href: "/resident", label: "My notices", roles: ["Resident"] },
  { href: "/rules", label: "Rules & fines", roles: ["Manager", "Inspector", "Resident"] },
  { href: "/features", label: "Features", roles: ["Manager", "Inspector", "Resident"] },
];

export function Header() {
  const { role, setRole, reset, error } = useStore();
  const path = usePathname();
  return (
    <header className="border-b-2 border-[#17231D] bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 md:px-8">
        <Link href="/" className="font-cond text-2xl font-bold uppercase tracking-wide">
          Curbside <span className="font-medium text-[#1F5C3F]">Willow Creek Commons</span>
        </Link>
        <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
          <span className="sr-only text-sm font-medium sm:not-sr-only" id="role-label">Viewing as</span>
          <div role="radiogroup" aria-labelledby="role-label" className="flex rounded-[4px] border border-[#17231D]">
            {(["Manager", "Inspector", "Resident"] as Role[]).map((r) => (
              <button
                key={r}
                role="radio"
                aria-checked={role === r}
                data-testid={`role-${r}`}
                onClick={() => setRole(r)}
                className={`px-3 py-1.5 text-sm font-semibold ${role === r ? "bg-[#17231D] text-white" : "bg-white hover:bg-[#E9EFE7]"}`}
              >
                {r}
              </button>
            ))}
          </div>
          <button
            className="rounded-[4px] border border-[#8A9A8E] px-3 py-1.5 text-sm hover:bg-[#E9EFE7]"
            onClick={() => { if (confirm("Reset all demo data to the original seed?")) reset(); }}
          >
            Reset demo
          </button>
        </div>
        <nav className="flex w-full flex-wrap gap-1 pb-1 text-sm font-semibold">
          {NAV.filter((n) => n.roles.includes(role)).map((n) => {
            const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} className={`whitespace-nowrap rounded-[4px] px-3 py-1.5 ${active ? "bg-[#E9EFE7] text-[#1F5C3F] underline underline-offset-4" : "hover:bg-[#E9EFE7]"}`}>
                {n.label}
              </Link>
            );
          })}
        </nav>
      </div>
      {error && <p role="alert" className="bg-[#B3261E] px-4 py-2 text-center text-sm text-white">{error}</p>}
    </header>
  );
}
