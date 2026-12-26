"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { Case, Property, Role, TimelineEntry, seed } from "./data";

const KEY = "curbside-v2"; // bumped so returning visitors load the seed with sample illustrations
interface State { properties: Property[]; cases: Case[] }
interface Store extends State {
  ready: boolean;
  role: Role;
  setRole: (r: Role) => void;
  saveCase: (c: Case) => void;
  deleteCase: (id: string) => void;
  saveProperty: (p: Property) => void;
  deleteProperty: (id: string) => void;
  log: (c: Case, actor: TimelineEntry["actor"], action: string) => Case;
  reset: () => void;
  error: string | null;
}
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>({ properties: [], cases: [] });
  const [ready, setReady] = useState(false);
  const [role, setRoleState] = useState<Role>("Manager");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      setState(raw ? JSON.parse(raw) : seed());
      const r = localStorage.getItem(KEY + "-role") as Role | null;
      if (r) setRoleState(r);
    } catch {
      setState(seed());
    }
    setReady(true);
  }, []);

  const persist = useCallback((next: State) => {
    setState(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      setError(null);
    } catch {
      setError("Browser storage is full. Delete old cases or reset the demo to save more photos.");
    }
  }, []);

  const store: Store = {
    ...state,
    ready,
    role,
    error,
    setRole: (r) => { setRoleState(r); try { localStorage.setItem(KEY + "-role", r); } catch {} },
    saveCase: (c) => {
      const exists = state.cases.some((x) => x.id === c.id);
      persist({ ...state, cases: exists ? state.cases.map((x) => (x.id === c.id ? c : x)) : [c, ...state.cases] });
    },
    deleteCase: (id) => persist({ ...state, cases: state.cases.filter((c) => c.id !== id) }),
    saveProperty: (p) => {
      const exists = state.properties.some((x) => x.id === p.id);
      persist({ ...state, properties: exists ? state.properties.map((x) => (x.id === p.id ? p : x)) : [...state.properties, p] });
    },
    deleteProperty: (id) => persist({ properties: state.properties.filter((p) => p.id !== id), cases: state.cases.filter((c) => c.propertyId !== id) }),
    log: (c, actor, action) => ({ ...c, timeline: [...c.timeline, { at: new Date().toISOString(), actor, action }] }),
    reset: () => persist(seed()),
  };
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("StoreProvider missing");
  return s;
}

/** Downscale an image file to a JPEG data URL (max 800px, ~70% quality). */
export function compressImage(file: File, max = 800): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) return reject(new Error("Please choose an image file."));
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.7));
    };
    img.onerror = () => reject(new Error("That image could not be read."));
    img.src = url;
  });
}
