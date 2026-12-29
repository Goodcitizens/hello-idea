# hello idea — APPROVED DESIGN LOCK

**Status: LOCKED. Nik approved this. Do not redesign.**

This file is the source of truth. Small tweak requests (spacing, one line of copy, one pixel) must NOT change anything listed here unless Nik explicitly asks to change that specific item.

## Palette (locked)

| Token | Value | Use |
| --- | --- | --- |
| `--page-bg` | `#fcf9f4` | Cream / light brown paper |
| `--ink` | `#675446` | Body text, links, burger, hint |
| `--accent` | `#FF5C28` | Headline, wordmark, CTA underline/arrow, footer tagline |
| `--font` | Greycliff CF | UI + body |
| `--font-bold` | Greycliff CF Bold | Homepage and Learn more headlines, wordmark, footer tagline, bold words within body text, “Got the notebook?”, tool page headings |
| `--font-typewriter` | hint mono / Greycliff as specified | Password hint and the bracketed words after Purpose, Progress and Perspective — clean slab mono matching approved landing |

Never return to pink-on-white (`#FF5C28` on `#fbfbfb`) for the public site.

## Landing structure (locked)

- `hello idea.` wordmark (Bold, accent), top left, aligned with the headline
- Two-line burger (ink), top right, icon flush with the right content edge
- Headline, accent, **Greycliff CF Bold (700)** using the real Bold font file (`--font-bold`), with even line spacing (line-height 1.06), display size (`--headline-display` ~46–104px desktop, scaled to the viewport, width-fitted up to 44px mobile)
- The same headline on the Learn more (What?) page is also accent and **Greycliff CF Bold (700)**, set smaller on two lines: “Everyone has ideas. Not everyone” / “knows what to do with them.” (`--headline-sheet`, up to 40px, width-fitted on smaller screens)
- On phones, “them.” wraps onto its own fourth line; on wider screens the headline stays on three lines
- Intro: “Get clarity and four simple steps to get your idea going. Instantly.”
- Actions side by side: “Start here →” (solid accent button, white text, minimal corners, no shadow) and “Learn more” (underlined, ink)
- “Start here” reveals the notebook section inline beneath the actions:
- “Got the notebook?” Bold, ink
- Password: **0.75px accent underline** (~440px) + stroked SVG arrow flush with the underline’s right end (not a boxed Go button)
- Hint in **system mono / hint mono / Greycliff as specified**, one single line: “Hint: Page 48. First word of the quote, beginning with K.”
- “Don’t have the notebook?” underlined link only (no notebook icon)
- Footer **stacked, left-aligned on all breakpoints**: accent tagline (Bold), then ink credit (Regular)

## Layout rules (locked)

- One shared left edge for wordmark, content, and footer (`--content-inset` / `--pad-content-left`)
- Footer must stay `align-items: flex-start` + `text-align: left` on mobile and desktop
- Do not invent a second right-aligned footer for mobile

## Agent rules

1. If the request is a small tweak, edit only that property.
2. Before shipping, diff against this lock list. If an unrelated lock item changed, revert it.
3. Do not “improve” type, colour, password UI, burger, or footer alignment while doing spacing work.

## Tool page (after login)

- **Your idea / Purpose / Progress / Perspective** — Greycliff Bold, brown (`--ink`)
- Parentheticals — same font as the password hint (`--font-typewriter`), bright orange (`--accent`)
- Save-warning banner — solid brown (`--ink`) background, white type
