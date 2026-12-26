export type Severity = "Low" | "Medium" | "High";
export type Status =
  | "Pending review"
  | "Notice sent"
  | "Proof submitted"
  | "Appealed"
  | "Closed"
  | "Fined"
  | "Dismissed";
export type Role = "Manager" | "Inspector" | "Resident";

export interface Rule {
  id: string;
  section: string;
  title: string;
  keywords: string[];
  severity: Severity;
  cureDays: number;
  fines: number[]; // first, second, subsequent
}

export interface Property {
  id: string;
  number: string;
  street: string;
  owner: string;
  email: string;
}

export interface TimelineEntry {
  at: string;
  actor: Role | "System";
  action: string;
}

export interface Fine {
  id: string;
  amount: number;
  issuedAt: string;
  paidAt?: string;
  method?: string;
}

export interface Case {
  id: string;
  propertyId: string;
  ruleId: string;
  status: Status;
  severity: Severity;
  confidence: number;
  reason: string;
  source: "Rule-based suggestion" | "AI suggestion";
  aiDraft?: string;
  sample?: string; // ruleId of the sample illustration shown for seeded cases
  note: string;
  photo?: string;
  proofPhoto?: string;
  proofNote?: string;
  appealText?: string;
  createdAt: string;
  cureDate?: string;
  noticeText?: string;
  fines: Fine[];
  timeline: TimelineEntry[];
}

export const COMMUNITY = {
  name: "Willow Creek Commons HOA",
  city: "Apex, NC 27523",
  manager: "Dana Whitfield, Community Manager",
};

export const RULES: Rule[] = [
  { id: "r-lawn", section: "CC&R 7.2", title: "Lawn not maintained", keywords: ["lawn", "grass", "weeds", "overgrown", "mow", "unmowed", "dead grass"], severity: "Low", cureDays: 14, fines: [50, 100, 150] },
  { id: "r-trash", section: "CC&R 7.5", title: "Trash bins visible from street", keywords: ["trash", "bin", "garbage", "recycling", "can", "cans", "dumpster"], severity: "Low", cureDays: 7, fines: [25, 50, 100] },
  { id: "r-paint", section: "CC&R 8.1", title: "Exterior paint or siding in disrepair", keywords: ["paint", "peeling", "siding", "faded", "chipped", "rot", "shutter"], severity: "Medium", cureDays: 30, fines: [100, 200, 300] },
  { id: "r-vehicle", section: "CC&R 9.3", title: "Unauthorized vehicle parking", keywords: ["boat", "rv", "trailer", "camper", "inoperable", "vehicle", "car", "truck", "parked"], severity: "Medium", cureDays: 7, fines: [75, 150, 250] },
  { id: "r-arch", section: "CC&R 10.1", title: "Unapproved architectural change", keywords: ["fence", "shed", "addition", "pergola", "deck", "unapproved", "without approval", "structure"], severity: "High", cureDays: 30, fines: [200, 400, 600] },
  { id: "r-signs", section: "CC&R 11.4", title: "Prohibited signage", keywords: ["sign", "banner", "signage", "flag", "advertis"], severity: "Low", cureDays: 7, fines: [25, 50, 75] },
  { id: "r-debris", section: "CC&R 7.7", title: "Debris or junk stored in view", keywords: ["debris", "junk", "furniture", "couch", "mattress", "pile", "storage", "clutter", "lumber"], severity: "Medium", cureDays: 10, fines: [75, 150, 225] },
  { id: "r-pet", section: "CC&R 12.2", title: "Pet waste or nuisance animal", keywords: ["dog", "pet", "waste", "barking", "animal", "leash"], severity: "Low", cureDays: 7, fines: [50, 100, 150] },
];

export function ruleById(id: string) {
  return RULES.find((r) => r.id === id) ?? RULES[0];
}

export interface Suggestion {
  ruleId: string | null;
  severity: Severity;
  confidence: number;
  reason: string;
  source: Case["source"];
  matched: string[];
  aiDraft?: string;
}

/** Deterministic keyword engine; confidence reflects how many rule keywords matched. */
export function ruleEngine(note: string): Suggestion {
  const text = note.toLowerCase();
  let best: { rule: Rule; hits: string[] } | null = null;
  for (const rule of RULES) {
    const hits = rule.keywords.filter((k) => text.includes(k));
    if (hits.length && (!best || hits.length > best.hits.length)) best = { rule, hits };
  }
  if (!best) {
    return { ruleId: null, severity: "Low", confidence: 0, reason: "No community rule keyword found in the note. Pick a rule manually.", source: "Rule-based suggestion", matched: [] };
  }
  const urgent = /(again|repeat|still|unsafe|hazard|blocking)/.test(text);
  const sev: Severity = urgent && best.rule.severity !== "High" ? (best.rule.severity === "Low" ? "Medium" : "High") : best.rule.severity;
  const confidence = Math.min(95, 50 + best.hits.length * 15);
  return {
    ruleId: best.rule.id,
    severity: sev,
    confidence,
    reason: `Note mentions ${best.hits.map((h) => `"${h}"`).join(", ")}, which matches ${best.rule.section} (${best.rule.title}).${urgent ? " Wording suggests a repeat or hazard, so severity was raised." : ""}`,
    source: "Rule-based suggestion",
    matched: best.hits,
  };
}

export function draftNotice(c: Pick<Case, "ruleId" | "note" | "cureDate" | "aiDraft">, p: Property): string {
  const r = ruleById(c.ruleId);
  return `Dear ${p.owner},

During a routine inspection of ${p.number} ${p.street}, our inspector observed a condition that does not comply with ${r.section}: ${r.title}.

Inspector note: "${c.note}"${c.aiDraft ? `\n\n${c.aiDraft}` : ""}

Please correct this condition by ${c.cureDate ? fmtDate(c.cureDate) : "the cure date"}. If it is not corrected, a fine of ${usd(r.fines[0])} may be assessed under the published fine schedule. You may upload proof of correction or file an appeal in the resident portal.

${COMMUNITY.manager}
${COMMUNITY.name}`;
}

export const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" });
export const fmtDateTime = (iso: string) => new Date(iso).toLocaleString("en-US", { month: "2-digit", day: "2-digit", year: "numeric", hour: "numeric", minute: "2-digit" });
export const addDays = (iso: string, d: number) => new Date(new Date(iso).getTime() + d * 864e5).toISOString();
export const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 8)}`;

export function cureState(c: Case): "overdue" | "due" | "ok" | null {
  if (!c.cureDate || !["Notice sent", "Appealed", "Proof submitted", "Fined"].includes(c.status)) return null;
  const days = (new Date(c.cureDate).getTime() - Date.now()) / 864e5;
  if (days < 0) return "overdue";
  if (days <= 5) return "due";
  return "ok";
}

export const unpaid = (c: Case) => c.fines.filter((f) => !f.paidAt).reduce((s, f) => s + f.amount, 0);

const STREETS = ["Willow Creek Dr", "Sweetbay Ln", "Heron Pond Ct", "Bramble Way"];
const OWNERS = ["Marcus & Tina Reyes", "Priya Natarajan", "James Okafor", "Linda Kowalski", "Robert Chen", "Angela Brooks", "Tom & Sara Lindqvist", "Hector Alvarez", "Megan O'Neill", "Darnell Washington", "Susan Park", "Kevin Murphy", "Fatima Haddad", "Greg Hollis", "Yuki Tanaka", "Brian & Kelly Ford", "Olivia Grant", "Samuel Adeyemi", "Rachel Stein", "Carlos Mendoza", "Heather Price", "Dev Patel", "Janet Sullivan", "Owen Fitzgerald", "Monica Vega", "Paul Henderson", "Aisha Rahman", "Victor Novak"];

export function seed(): { properties: Property[]; cases: Case[] } {
  const properties: Property[] = OWNERS.map((owner, i) => ({
    id: `p-${i + 1}`,
    number: String(100 + i * 12 + (i % 3) * 2),
    street: STREETS[i % STREETS.length],
    owner,
    email: owner.split(" ")[0].toLowerCase().replace(/[^a-z]/g, "") + "@example.com",
  }));
  const now = Date.now();
  const ago = (d: number) => new Date(now - d * 864e5).toISOString();
  const notes: [number, string, string, Status, number][] = [
    // propertyIdx, ruleId, note, status, daysAgo
    [0, "r-lawn", "Front lawn overgrown, grass over 8 inches with weeds along the curb.", "Notice sent", 20],
    [0, "r-trash", "Trash bins left at curb two days after pickup.", "Closed", 60],
    [1, "r-trash", "Recycling and garbage cans stored beside garage, visible from street.", "Notice sent", 4],
    [2, "r-vehicle", "Boat on trailer parked in driveway for over a week.", "Fined", 40],
    [3, "r-paint", "Peeling paint on front shutters and faded siding.", "Notice sent", 26],
    [4, "r-arch", "New backyard shed built without approval from the ARC.", "Appealed", 18],
    [5, "r-signs", "Advertising banner for a contractor on front fence.", "Closed", 35],
    [6, "r-debris", "Old couch and pile of lumber left beside the driveway.", "Notice sent", 12],
    [6, "r-debris", "Debris pile still beside driveway, mattress added.", "Pending review", 1],
    [7, "r-pet", "Pet waste not picked up in front yard near sidewalk.", "Proof submitted", 9],
    [8, "r-lawn", "Dead grass and weeds across front yard.", "Pending review", 0],
    [9, "r-vehicle", "Inoperable car with flat tires parked on street.", "Fined", 50],
    [10, "r-paint", "Chipped paint on garage door trim.", "Closed", 45],
    [11, "r-trash", "Garbage can visible from street on non-collection day.", "Notice sent", 3],
    [12, "r-arch", "Unapproved pergola added over back deck.", "Notice sent", 33],
    [13, "r-lawn", "Lawn unmowed, overgrown beds.", "Fined", 38],
    [14, "r-signs", "Political sign larger than allowed size in yard.", "Dismissed", 22],
    [15, "r-debris", "Junk and clutter stored on front porch.", "Notice sent", 8],
    [16, "r-vehicle", "RV parked on driveway overnight repeatedly.", "Notice sent", 9],
    [17, "r-pet", "Dog off leash and barking, neighbor complaints.", "Pending review", 2],
    [18, "r-paint", "Wood rot on fascia, paint peeling.", "Notice sent", 15],
    [2, "r-vehicle", "Trailer parked again in driveway.", "Notice sent", 5],
    [19, "r-lawn", "Weeds in front beds, grass not mowed.", "Closed", 70],
    [20, "r-trash", "Bins visible from street.", "Fined", 30],
    [21, "r-arch", "Fence installed without approval, exceeds 6 ft.", "Notice sent", 28],
    [22, "r-debris", "Furniture and storage boxes left in driveway.", "Proof submitted", 11],
    [23, "r-lawn", "Overgrown grass along side yard.", "Notice sent", 6],
  ];
  const cases: Case[] = notes.map(([pi, ruleId, note, status, d], i) => {
    const rule = ruleById(ruleId);
    const createdAt = ago(d);
    const p = properties[pi];
    const sug = ruleEngine(note);
    const cureDate = status === "Pending review" ? undefined : addDays(createdAt, rule.cureDays);
    const timeline: TimelineEntry[] = [
      { at: createdAt, actor: "Inspector", action: `Inspection logged with note. ${sug.source}: ${rule.title} (${sug.confidence}% confidence).` },
    ];
    const c: Case = {
      id: `c-${1001 + i}`,
      propertyId: p.id,
      ruleId,
      status,
      severity: sug.severity,
      confidence: sug.confidence,
      reason: sug.reason,
      source: "Rule-based suggestion",
      note,
      sample: ruleId,
      createdAt,
      cureDate,
      fines: [],
      timeline,
    };
    if (status !== "Pending review") {
      timeline.push({ at: addDays(createdAt, 0.1), actor: "Manager", action: "Suggestion approved." });
      c.noticeText = draftNotice(c, p);
      timeline.push({ at: addDays(createdAt, 0.11), actor: "System", action: `Notice issued. Cure by ${fmtDate(cureDate!)}.` });
    }
    if (status === "Appealed") {
      c.appealText = "The shed is under 100 sq ft and I believed it did not need approval. Requesting a hearing.";
      timeline.push({ at: addDays(createdAt, 3), actor: "Resident", action: "Appeal filed." });
    }
    if (status === "Proof submitted") {
      c.proofNote = "Cleaned up this weekend, see attached.";
      timeline.push({ at: addDays(createdAt, 4), actor: "Resident", action: "Proof of correction uploaded." });
    }
    if (status === "Closed") timeline.push({ at: addDays(createdAt, rule.cureDays), actor: "Inspector", action: "Re-inspection passed. Case closed." });
    if (status === "Dismissed") timeline.push({ at: addDays(createdAt, 5), actor: "Manager", action: "Case dismissed after review." });
    if (status === "Fined") {
      const at = addDays(createdAt, rule.cureDays + 1);
      timeline.push({ at, actor: "Inspector", action: "Re-inspection failed." });
      c.fines.push({ id: uid("f"), amount: rule.fines[0], issuedAt: at, ...(i % 3 === 0 ? { paidAt: addDays(at, 6), method: "Check #4471" } : {}) });
      timeline.push({ at, actor: "System", action: `Fine of ${usd(rule.fines[0])} assessed (1st offense).` });
      if (i % 3 === 0) timeline.push({ at: addDays(at, 6), actor: "Manager", action: `Payment of ${usd(rule.fines[0])} recorded (Check #4471).` });
    }
    return c;
  });
  return { properties, cases };
}
