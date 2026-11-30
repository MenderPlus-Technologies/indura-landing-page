# Indura Health: static prototype for Next.js migration

- `index.html`: the full prototype (13 views switched by `data-page`: home, platform, programmes, lhf, impact, about, insights, faq, press, contact, privacy, terms). CSS and JS are inline.
- `public/images/`: all embedded images extracted from the original base64 data URIs. Copy this folder into your Next.js `public/` directory; `index.html` already references them as `/images/...`.

## Suggested Cursor prompt

Convert `index.html` into a Next.js (App Router) + Tailwind CSS project:
- One route per `data-page` view (`/`, `/platform`, `/programmes`, `/lhf`, `/impact`, `/about`, `/insights`, `/faq`, `/press`, `/contact`, `/privacy`, `/terms`) with a shared layout for the nav and footer.
- Move the CSS variables (light/dark tokens, `data-theme`, `prefers-color-scheme`) into `globals.css` and the Tailwind theme.
- Load Plus Jakarta Sans with `next/font/google`.
- Replace `<img>` with `next/image`, and the inline JS (theme toggle, nav, accordions) with client components.
- Keep the copy, layout and design exactly as they are.
