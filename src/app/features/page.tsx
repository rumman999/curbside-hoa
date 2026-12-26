import Link from "next/link";
import { H1 } from "@/components/bits";

const CLAIMS = [
  { t: "Dashboard shows overdue notices, fined cases past cure, unpaid fines and repeat properties", href: "/", test: "Open the dashboard as Manager; the red number counts overdue notices, fined cases past cure are counted separately, and each row shows a thumbnail and links to its case." },
  { t: "AI reads the photo and note and suggests a rule, with a rules-engine fallback", href: "/inspect", test: "Pick 114 Sweetbay Ln, add a photo, type \"Boat on trailer parked in driveway\", click Suggest violation: an AI suggestion with CC&R 9.3, severity, confidence, reason and a draft notice paragraph. If AI is unavailable it says so and shows a Rule-based suggestion." },
  { t: "A person approves or edits the suggestion before anything is sent", href: "/cases?status=Pending+review", test: "Open a Pending review case, click Edit rule or severity, change it, save; the timeline records the edit." },
  { t: "Approval issues a door-hanger notice with a cure date", href: "/cases?status=Pending+review", test: "On a Pending review case click Approve & send notice; a printed-style notice appears with the cure date." },
  { t: "Residents see their door-hanger notice and upload proof or appeal", href: "/resident", test: "Open My notices (the switcher changes to Resident), pick 100 Willow Creek Dr, read the next step on the door hanger, click Open notice & respond, type a fix note and click Upload proof." },
  { t: "Re-inspection closes the case or fines by schedule", href: "/cases?status=Notice+sent", test: "As Inspector open a Notice sent case and click Failed — assess fine; the fine amount follows the rule's schedule on /rules." },
  { t: "Payments are recorded against fines", href: "/cases?status=Fined", test: "As Manager open a Fined case, enter \"Check #1234\", click Record payment; unpaid total drops." },
  { t: "Every case shows evidence and an audit timeline", href: "/cases", test: "Open any seeded case: a large picture labeled Sample illustration shows the violation, and the Audit timeline lists each action with date, time and role." },
  { t: "Search and filter cases", href: "/cases", test: "Type \"Sweetbay\" in search, or choose status Fined / cure Overdue; the count updates and empty filters show a message." },
  { t: "Properties can be created, edited and deleted with validation", href: "/properties", test: "As Manager click Add property, submit empty to see an error, fill it in and create; then Edit or Delete it. Reset demo restores the seed." },
];

export default function Features() {
  return (
    <div className="max-w-3xl space-y-4">
      <H1>Features</H1>
      <p className="text-sm text-[#45554B]">Each claim below was tested on this live site. No login needed; use the role switcher in the header. Data lives in your browser; Reset demo restores it.</p>
      <ol className="space-y-3">
        {CLAIMS.map((c, i) => (
          <li key={i} className="flex gap-4 border-b border-[#C9D3C6] pb-3">
            <span className="font-cond w-10 shrink-0 text-4xl font-bold leading-none tabular-nums">{i + 1}</span>
            <div><Link href={c.href} className="font-semibold text-[#1F5C3F] underline">{c.t}</Link><p className="text-sm">{c.test}</p></div>
          </li>
        ))}
      </ol>
    </div>
  );
}
