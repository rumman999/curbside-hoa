# Curbside — HOA & Property Violation Management

Live demo for the fictional **Willow Creek Commons HOA (Apex, NC)**. Inspectors log a photo and note, the app matches it to a community rule and suggests violation, severity, confidence and reason; a manager approves or edits; a door-hanger notice with a cure date goes to the resident; the resident uploads proof or appeals; re-inspection closes the case or assesses a fine by schedule; payments are recorded. Every step is written to an audit timeline.

- `/` dashboard (overdue cures, unpaid fines, repeat properties)
- `/inspect`, `/cases`, `/cases/[id]`, `/properties`, `/resident`, `/rules`, `/features`

## Stack
Next.js (App Router) · TypeScript · Tailwind v4 · shadcn/ui restyled per `DESIGN.md`.

## Defaults chosen (no questions asked)
- **Storage:** no `DATABASE_URL` was set, so data lives in browser `localStorage` (per browser). Photos are compressed client-side to ≤800px JPEG and stored inside the case record. **Reset demo** restores the seed (28 properties, 27 cases).
- **AI:** no `ANTHROPIC_API_KEY` was set, so suggestions come from a deterministic keyword rules engine and are labeled **"Rule-based suggestion"**. If the key is set on the server, `/api/analyze` sends the photo and note to Claude and labels results **"AI analysis (Claude)"**. Notices are drafted from a template.
- **Access:** no login. The header switcher changes role (Manager / Inspector / Resident); the role controls which actions are shown. This is a demo convenience, not security.
- **Fines:** each rule has a 1st / 2nd / 3rd+ schedule; the offense number counts prior fines for the same property and rule.
- Dates are US format, amounts in USD.

## Run
```
npm install && npm run dev
```
