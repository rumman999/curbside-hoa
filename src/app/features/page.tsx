import Link from "next/link";
import { H1 } from "@/components/bits";

const CLAIMS = [
  { t: "Dashboard shows overdue cures, unpaid fines and repeat properties", href: "/", test: "Open the dashboard as Manager; the red number counts overdue cures and each row links to its case." },
  { t: "Inspection matches a photo and note to a community rule", href: "/inspect", test: "Pick 112 Sweetbay Ln, add any photo, type \"boat on trailer in driveway\", click Suggest violation: CC&R 9.3 with severity, confidence and reason, labeled Rule-based suggestion." },
  { t: "A person approves or edits the suggestion before anything is sent", href: "/cases?status=Pending+review", test: "Open a Pending review case, click Edit rule or severity, change it, save; the timeline records the edit." },
  { t: "Approval issues a door-hanger notice with a cure date", href: "/cases?status=Pending+review", test: "On a Pending review case click Approve & send notice; a printed-style notice appears with the cure date." },
  { t: "Residents upload proof or appeal", href: "/resident", test: "Switch to Resident, pick 100 Willow Creek Dr, open the lawn notice, type a fix note and click Upload proof (or file an appeal)." },
  { t: "Re-inspection closes the case or fines by schedule", href: "/cases?status=Notice+sent", test: "As Inspector open a Notice sent case and click Failed — assess fine; the fine amount follows the rule's schedule on /rules." },
  { t: "Payments are recorded against fines", href: "/cases?status=Fined", test: "As Manager open a Fined case, enter \"Check #1234\", click Record payment; unpaid total drops." },
  { t: "Every step goes into an audit timeline", href: "/cases", test: "Open any case; the Audit timeline lists each action with date, time and role." },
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
