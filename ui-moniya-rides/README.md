# UIRide — UI → Moniya Train Station

A mobile-first Progressive Web App (PWA) built with **React**, **Vite**, and **Tailwind CSS** to help **University of Ibadan** students share Bolt rides to **Moniya Train Station** (maximum **4 riders** per trip).

## What’s included

- **UI-only onboarding** (`@stu.ui.edu.ng` / `.ui.edu.ng` email check, plus an Invite Code fallback: `UI-MONIYA-26` for demos).
- **Upcoming Rides Feed** sorted by departure date & time with filters for Day (Today/Tomorrow), campus pickup spot, open seats only, and *"Female riders only"*.
- **4-Seat Limit Enforcement** with visual seat indicators, optional "+1 / +2 friends already with host", auto-closing at `4/4`, and reopening if someone leaves.
- **Privacy-Gated WhatsApp Contacts** — phone numbers are hidden until you join the ride, then unlocked with one-tap `wa.me/234...` links, call links, and copy buttons.
- **Travel Day Alerts & Notifications** — subscribe to specific dates to get notified when matching rides are posted (plus browser push notification support and unread badges).
- **Bolt Fare Splitter** — enter an estimated Bolt fare (e.g., `₦6,000`) to see each student's equal share for 2, 3, or 4 riders.
- **Safety Tools** — verified badge, hall/department display, luggage space indicator, and a Report Ride modal.
- **PWA Ready** — `manifest.webmanifest`, service worker (`public/sw.js`), and SVG app icon so students can install it to their phone's home screen.
- **Production Supabase Schema** — ready-to-run SQL in [`supabase/schema.sql`](./supabase/schema.sql) with Row Level Security (RLS), atomic `join_ride` / `leave_ride` RPCs (prevents race conditions past 4 riders), `get_ride_contacts` privacy RPC, and automatic `day_alerts` notification triggers.

## Run locally

```powershell
cd ui-moniya-rides
npm.cmd run dev
```

*(If PowerShell allows npm scripts on your machine, `npm run dev` also works.)*

Out of the box, the app runs in **Local Demo Mode** using `localStorage` with realistic pre-seeded UI → Moniya trips. Switch between demo users (**Tunde**, **Amina**, **Chinedu**, **Blessing**, **Damilola**, **Kemi**) under **Profile** to test contact privacy and day alerts right away.

## Connect Supabase (when ready to go live)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run [`supabase/schema.sql`](./supabase/schema.sql).
3. Copy `.env.example` to `.env` and add your `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Install the SDK (`npm install @supabase/supabase-js`) and wire the async calls in `src/lib/store.js` to your Supabase client (replacing the local demo helpers).
5. Push to GitHub and deploy to **Vercel** or **Netlify** (free tier).
