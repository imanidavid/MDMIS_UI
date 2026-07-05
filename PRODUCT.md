# Product

## Register

product

## Users

Three distinct portals sharing one design system:

**Mining Company Portal** — geologists, mine managers, operations staff. Deep technical expertise, desktop-first, long sessions (4–10 hrs), data-dense workflows. Need rapid pattern recognition across many simultaneous signals.

**Government/Regulator Portal (RMB)** — Rwanda Mines Board compliance officers and auditors. Report-centric, trust-signaling, formal register. Moderate technical literacy. Need immutable record views, digital signature workflows, and exportable evidence packages.

**Field App** — site workers on rugged Android devices, outdoors in equatorial sunlight, wearing gloves, intermittent/no connectivity. Non-technical users. Need near-instant task completion, extreme legibility, offline resilience, and always-visible sync state.

## Product Purpose

MDMIS (Mineral Detection & Mining Intelligence System) is a unified intelligence platform for artisanal and small-scale mining (ASM) in Rwanda. It:

1. Ingests drone photogrammetry and ground-sensor data
2. Uses AI to classify minerals underground (coltan, cassiterite, wolframite, gold) and estimate grade BEFORE extraction
3. Tracks every gram from pit to export with tamper-evident chain-of-custody
4. Auto-generates OECD due-diligence and RMB compliance reports

**Key differentiator**: Every competitor (iTSCi, Farmonaut, RMB databases) starts tracking AFTER extraction. MDMIS starts before the first shovel hits the ground. The UI must communicate this "we see underground" superpower — the earth is transparent to us.

Success looks like: a mine manager can see what's underground, a geologist can trust the AI confidence scores, a field worker can log a sample in under 90 seconds offline, and an RMB auditor can generate a compliant report without calling anyone.

## Brand Personality

Precision. Depth. Authority.

Voice: instrument-grade, not chatty. Every word earns its pixel. Numbers are shown, not rounded into words. Trust is built through transparency, not reassurance copy.

Emotional goals: confidence in data, calm in complexity, pride in compliance. The system should feel like it knows more than you — and proves it.

## Anti-references

- Generic SaaS dashboards (ChartMogul, Baremetrics, any cream-background analytics tool)
- Any Tailwind/shadcn starter template in default colors
- Bright-accent "dashboard kits" (Tremor, Chakra Admin, Material Dashboard)
- Mining websites that look like 1998 corporate brochures
- Esri/ArcGIS in its default state (before deep customization)
- Dark mode that's just "light mode but gray" — no lifted surfaces, no soul
- Confidence scores hidden behind tooltips or rendered as progress bars alone

## Design Principles

1. **The earth is transparent** — the UI should always suggest that MDMIS sees through surface to what's beneath. Depth, layering, and vertical hierarchy are not decoration; they carry meaning.
2. **Confidence is a material, not a label** — uncertainty must be visually encoded in the data itself (opacity, texture density, grain) — never summarized away.
3. **Each portal has its own register** — the data model is shared; the vocabulary, density, and formality are not. A field worker and an auditor cannot read the same screen.
4. **Numbers are the truth** — grades, weights, coordinates, and confidence scores are always shown to their full precision. Rounding is a lie. Tabular figures, SI units, no exceptions.
5. **Offline is a first-class state** — connectivity loss is expected, not an error. The system gracefully acknowledges what it knows, what it has cached, and what it cannot confirm until sync.

## Accessibility & Inclusion

- WCAG 2.1 AA minimum for all portals; target AAA for critical data text
- Full keyboard navigation on all 2D interfaces
- ARIA labels and roles throughout; 3D explorer has a data-table alternative
- Keyboard camera controls in the 3D explorer
- Minimum 48×48px touch targets in the Field App (glove use)
- `prefers-reduced-motion` respected for all animations (instant transitions as fallback)
- Color-blindness safe: confidence encoding uses opacity + texture, not color alone
- Language: English + Kinyarwanda string structure (i18n-ready); no text baked into canvases
