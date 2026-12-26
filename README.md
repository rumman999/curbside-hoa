# Curbside — HOA & Property Violation Management

Live demo for the fictional **Willow Creek Commons HOA (Apex, NC)**. Inspectors log a photo and note, the app matches it to a community rule and suggests violation, severity, confidence and reason; a manager approves or edits; a door-hanger notice with a cure date goes to the resident; the resident uploads proof or appeals; re-inspection closes the case or assesses a fine by schedule; payments are recorded. Every step is written to an audit timeline.

- `/` dashboard (overdue cures, unpaid fines, repeat properties)
- `/inspect`, `/cases`, `/cases/[id]`, `/properties`, `/resident`, `/rules`, `/features`

## Stack
Next.js (App Router) · TypeScript · Tailwind v4 · shadcn/ui restyled per `DESIGN.md`. Builds with `next build --webpack` (Turbopack builds hung in the original build environment).

## Defaults chosen (no questions asked)
- **Storage:** no `DATABASE_URL` was set, so data lives in browser `localStorage` (per browser). Photos are compressed client-side to ≤800px JPEG and stored inside the case record. **Reset demo** restores the seed (28 properties, 27 cases).
- **AI:** clicking **Suggest violation** sends the note and one compressed photo (≤800px) from the server to OpenRouter. The model is set in `src/lib/ai.ts`: `anthropic/claude-haiku-5.5`, with `google/gemini-3.1-flash-lite` as backup. It returns rule ID, severity, confidence, reason and a draft notice paragraph as JSON. The server validates the JSON, rejects unknown rule IDs, caps output at 500 tokens, times out after 20 s, and limits calls per visitor (5 per browser session, 5 per IP per hour per server instance). Results are labeled **"AI suggestion"**. On any failure, timeout, spending limit or bad JSON, the keyword rules engine runs instead, labeled **"Rule-based suggestion"**. A person approves every suggestion. AI is never called on page load or for seeded data.
- **Sample illustrations:** seeded cases have no real photos, so each shows an original SVG drawing of its violation type, labeled **"Sample illustration"**. The storage key was bumped to `curbside-v2` so returning visitors get the new seed.
- **Access:** no login. The header switcher changes role (Manager / Inspector / Resident); the role controls which actions are shown. This is a demo convenience, not security.
- **Fines:** each rule has a 1st / 2nd / 3rd+ schedule; the offense number counts prior fines for the same property and rule.
- Dates are US format, amounts in USD.

## Run
```
npm install && npm run dev
```
