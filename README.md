# Campus Lane — Interactive Prototype

**Swiggy Food for Thought 2.0** case-study prototype by **Team Pixel Pirates** (Ansika Singh, Bishnu Kumar Sardar — Cambridge Institute of Technology, Bengaluru).

> **Important:** This is a **simulated** student concept prototype. There are no real logins, no real payments, and no real orders. It is not an official Swiggy product.

---

## Features & Screens

| Screen | What it shows |
|---|---|
| **S1 — Campus mode** | Simulated `College ID verified` badge, campus gate selector (default `Main gate`), survey evidence (`25%` under ₹250, `15%` skip/delay, `30%` 8–10 PM), CTA **See tonight's Gate Drops** |
| **S2 — Gate Drop board** | Six 20-minute windows (`8:00–9:40 PM`), countdowns, progress dots, live fee per order (`8:20 PM` seeded at `2/6` → `₹20`) |
| **S3 — Eateries & menu** | 6 sample eateries with FSSAI badge, student rating, `Veg`/`Non-veg` filters, **`Under ₹250`** on by default, cart controls |
| **S4 — True cost compare** | Animated fee meter + 3-column comparison (**Standard** vs **Gate Drop** vs **Dine-in**) with live savings badge |
| **S5 — Checkout (simulated)** | Explicit `Simulated payment` label, fee share breakdown, fake UPI success state |
| **S6 — Pickup code + status** | Pickup code, countdown to drop, 4-step timeline (`Preparing` → `Rider picked up batch` → `Arrived at gate` → `Collected`) |
| **S7 — Student Bites** | Small eateries near campus with `₹100–250` student meals, FSSAI badge, off-peak slot, **Show student pass** modal |
| **S8 — Ops view** | Student/Ops toggle, KPI tiles (batch fill rate, avg fee/order, repeat orders), trips saved, batch breakdown table |
| **Demo Controls** | Floating panel (beside phone frame on desktop, drawer on mobile): `+1 Student`, `Auto-fill window`, `+5 min clock`, `Reset demo`, screen jumper |

---

## Fee Logic (Illustrative Assumptions)

All fee constants live in `src/lib/config.ts` and are unit-tested in `src/lib/fees.test.ts`:

- `TRIP_COST = ₹40` (assumed rider cost per trip, illustrative)
- `PLATFORM_FEE = ₹10`
- `MIN_FEE = ₹7`
- `MAX_BATCH = 6`
- `gate_drop_fee(n) = max(MIN_FEE, ceil(TRIP_COST / min(n, MAX_BATCH)))`

| Orders in window | Delivery fee / order | Example ₹150 meal total |
|---|---|---|
| 1 | ₹40 | ₹200 |
| 2 | ₹20 | ₹180 |
| 4 | ₹10 | ₹170 |
| 6 | ₹7 | ₹167 |

---

## Run Locally

```bash
npm install
npm test        # runs Vitest unit tests for the fee engine
npm run build   # production build check
npm run dev     # http://localhost:3000
```

## Reset the Demo

Click **Reset demo** in the **Demo Controls** panel (beside the phone frame on desktop, or tap the **Demo** pill on mobile). This restores the exact seeded state (`8:20 PM: 2/6`, `8:40 PM: 3/6`, `9:00 PM: 1/6`, others empty) and clears the cart.

---

## Swiggy MCP Adapter (Optional)

The data layer lives in `src/lib/swiggy.ts` and exposes `getEateries()`, `getMenu(eateryId)`, and `buildCart(items)`.

- By default, with no MCP env vars set, it cleanly falls back to `src/data/*.json` and displays **`Data: sample`** honestly on every data-backed screen.
- When you receive the Swiggy MCP server details from the competition materials, copy `.env.example` to `.env.local` and fill in:
  - `SWIGGY_MCP_URL`
  - `SWIGGY_MCP_TOKEN` (if required)
  - `SWIGGY_MCP_TOOL_EATERIES`
  - `SWIGGY_MCP_TOOL_MENU`
  - `SWIGGY_MCP_TOOL_CART`
- The adapter blocks any tool names containing `place_order`, `checkout`, or `pay` so it can only make read-only and cart-building calls.
- When MCP responds successfully, the badge automatically switches to **`Data: Swiggy MCP`**.

---

## Privacy & Unlisted Deployment (Vercel)

- `<meta name="robots" content="noindex,nofollow">` is configured in `src/app/layout.tsx`.
- `public/robots.txt` disallows all crawlers (`Disallow: /`).
- Optional access-code protection: set `ACCESS_CODE` in your Vercel project environment variables to prompt reviewers for a code before showing the app.
- Keep the GitHub repository **private** and share demo videos only as unlisted links, in line with Swiggy's competition rules.
