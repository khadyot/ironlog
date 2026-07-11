# Design Aesthetics — IronLog

This skill governs all visual design decisions for IronLog (working name, formerly "Strong App" / Version B). It exists so every future agent task defaults to the correct visual language without needing the instruction repeated. Read this before touching any screen, component, or style file.

## Reference images

Four inspiration images live in `references/`. They are inspiration for **color, typography, and component shape only**. None of their workflows, features, or information architecture should be copied.

- `ref-01-dark-hero-stat-grid.png` — use for: dark hero card pattern, segmented circular progress ring, bold black display numbers, rounded 2-column stat cards, pill-shaped FAB/buttons. Do not copy: the specific metrics shown, the map/route screen, the food/nutrition tab icon.
- `ref-02-purple-lime-onboarding.png` — use for: color pairing reference only (how a bright accent sits against a dark or saturated background). Do not copy: the illustration/mascot style, and critically, do not copy the "Continue with Google / Continue with Apple" onboarding screen. IronLog has no login screen, ever.
- `ref-03-blixby-editorial-dark.png` — use for: typography treatment. Light-weight large display headlines contrasted against bold numeric data, dark mode as a legitimate primary surface (not just a settings toggle), muted restrained accent usage, generous whitespace. Do not copy: the specific "Daily Activities" / heart rate zone workflow.
- `ref-04-orange-white-social.png` — use for: rounded-top bar chart shape, soft color glow behind large stat numbers, clean white card style, rounded corner radius language. Do not copy: the "Friends activity" social block, the applaud/message buttons, any social or multi-user concept.

## Locked palette

- **Base (light):** off-white / light gray surfaces. `#F7F7F5` background, `#FFFFFF` card surfaces.
- **Base (dark, contextual only):** near-black, reserved for the active workout / in-session screen and any screen where the user is mid-set. Not a global dark mode toggle. `#0A0A0A` background, `#151515` card surfaces.
- **Accent:** lime/chartreuse, used as the single hard accent color. `#C6F135` (adjust slightly during implementation for contrast, but stay in this chartreuse family). Text and icons placed on top of the accent color should be near-black (`#0A0A0A`), not white, this keeps it sharp rather than looking like a neon sticker.
- **Neutral text:** near-black on light surfaces, off-white on dark surfaces. No pure `#000000` or pure `#FFFFFF`.
- Do not introduce a second or third accent color (no blue AND lime, no purple AND lime). One accent, used sparingly, is the entire point.

## Typography

- Large numeric stats (today's volume, current set weight, streak count) get bold, heavy-weight display treatment, this is the single most important visual element on any screen that shows it.
- Section headers and screen titles get a lighter weight than the numbers they sit above, creating deliberate contrast between "heavy data" and "light editorial text."
- Body copy and labels stay small and muted (gray, not black) so numbers stay the visual focus.

## Components

- **Stat cards:** rounded corners (16-20px radius), 2-column grid on dashboard, soft shadow not hard border.
- **Progress indicator:** one circular/arc gauge as the dashboard centerpiece. This is IronLog's equivalent of Expense Tracker's Safe-to-Spend speedometer, it should be the single most visually prominent element on the home screen. Bind it to something like weekly volume vs. a rolling target, or sets completed today, decide the exact metric during the dashboard implementation step, not here.
- **Charts:** rounded-top bar charts for weight/volume progression, per `ref-04`.
- **Buttons:** pill-shaped, both primary CTAs and bottom nav.
- **Icons:** simple line icons, single weight, no gradients or skeuomorphic detail.

## Hard requirements — non-negotiable

These carry the same weight as the ₹-only rule did on Expense Tracker. Any agent execution that introduces one of these should be treated as a bug, not a style preference:

1. **No login or account screen of any kind.** No "Continue with Google", no "Continue with Apple", no email/password form, anywhere in the app, at any point.
2. **No social features.** No friends list, no feed, no "applaud" or "message" buttons, no leaderboards involving other users.
3. **No illustration/mascot characters.** Line icons and data visualization only.
4. **No gamification cruft by default** (badges, XP bars, streak fire emoji, confetti). If a future task explicitly asks for one of these, treat it as a deliberate scope decision to confirm, not a default to reach for.
5. **No decorative blur/glow effects** unless a specific implementation reads clean rather than decorative, when in doubt, leave it flat.
