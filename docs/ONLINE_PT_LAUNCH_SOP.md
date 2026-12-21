# Endure Fitness — Online PT Operations SOP & Launch Guide

This guide covers the complete **Endure Fitness Online Personal Training System** built directly into your mobile-first PWA web app (installable on iPhone & Android home screens with zero App Store fees).

---

## 1. Portal Map (5 Core Forms Built In)

| System Form | Client PWA Route | Coach Hub Route | Frequency |
|---|---|---|---|
| **Form 01 & 02:** Initial Assessment + PAR-Q+ & PDPA Consent | `/client/onboarding` | `/coach` *(Intake & PAR-Q+ modal)* | Once before Week 1 |
| **Master Dashboard & 3/6/12-Month Phases** | `/client` *(Program Roadmap card)* | `/coach` | Ongoing |
| **Form 03:** Weekly Check-in & 4-Step Coach Review | `/client/checkin` | `/coach/checkins` | Every Sunday evening |
| **Form 04:** Monthly Assessment & Client Progress Report | `/client/metrics` | `/coach/reports` | Every 4 weeks |
| **Form 05:** Program Feedback, Testimonials & 1-Click Renewal | `/client/review` | `/coach/reviews` | Week 12 / 24 / 52 |
| **Operations SOP & Pre-Launch QA Checklist** | — | `/coach/sop` | Reference / QA |

---

## 2. Weekly & Monthly Operating Rhythm

### Staff / Admin Responsibilities
- Respond to enquiries and explain the **3-Month (12w)**, **6-Month (24w)**, and **12-Month (52w)** coaching programs.
- Register new clients on `/coach` (**Add Online PT Client**) so each client receives a unique `EF-00X` Client ID and automatic end date.
- Send the client their `/client/onboarding` link and mobile **Add to Home Screen** instructions.
- Track `Paid / Outstanding` payment status and send friendly Sunday evening Weekly Check-in reminders.
- **Never** mark a client's Health Status as `Cleared` — only the coach reviews and clears health flags.

### Coach Yondy Responsibilities
- Review every client's **Intake & PAR-Q+** before Week 1. If any health flag is raised (`Review Required`), discuss during the 30–45 min consultation and advise medical clearance where appropriate.
- Set personalised daily **Calories, Protein, Carbs, Fat, Daily Steps**, and **Weekly Training Split** in `/coach`.
- Every Monday, work through `/coach/checkins` using the **4-Step Review Protocol**:
  1. Review trends & biofeedback (don't react to single-day scale fluctuations).
  2. Tag adherence or recovery blockers (sleep, stress, steps, pain).
  3. Send personalised coaching feedback.
  4. Decide whether to `Keep Plan As-Is` or adjust calories/steps/training **only when justified**.
- Every 4 weeks, review `/coach/reports` and publish the client's branded **Monthly Progress Report** (clients can save it as a PDF straight from their phone).
- At Week 12 / 24 / 52, review `/coach/reviews` and use **1-Click Renew** for continuing clients.

---

## 3. Deploying for iPhone & Android "Add to Home Screen" (Free PWA)

To let clients install **EndurePT** on their iPhone and Android home screens without paying Apple/Google App Store fees:

1. **Apply Database Schema:** Run `supabase/schema.sql` in your Supabase project's SQL Editor (enables all 11 tables + strict Malaysia PDPA Row Level Security).
2. **Set Environment Variables** on Vercel or Cloudflare Pages:
   - `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
   - `GEMINI_API_KEY` (for the AI Meal Scanner)
   - `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` (if using online Stripe checkout)
3. **Deploy over HTTPS:** Once deployed on HTTPS (e.g., `https://app.endurefitness.my`), the PWA manifest & service worker activate automatically:
   - **Android Chrome:** Clients tap **Install** on the in-app banner.
   - **iPhone Safari:** Clients tap **How To** on the in-app banner → **Share** → **Add to Home Screen**.
