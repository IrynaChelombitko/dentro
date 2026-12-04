# Inside Dental

A dental clinic concept where you see inside your teeth before treatment starts: a 3D scan at the first visit, a plan with a fixed price, and treatment step by step in the patient app.

Personal Behance case by Iryna Chelombitko. Inside Dental is not a real clinic: names, prices, contacts and X-rays are invented. The clinic is set in DUMBO, Brooklyn: prices in US dollars before insurance, US dates and times, and Universal tooth numbers (1 to 32) as US dentists use them.

**Open the app:** https://irynachelombitko.github.io/dentro/app/
**Clinic website:** https://irynachelombitko.github.io/dentro/
**Clinic workspace (CRM):** https://irynachelombitko.github.io/dentro/crm/ (every case is listed in [crm/FLOWS.md](crm/FLOWS.md))
**Both side by side, live:** https://irynachelombitko.github.io/dentro/demo/

![Inside Dental app screens](assets/screens/home.webp)

## The patient app

A clickable prototype that works like a real app. On a phone, open the link and choose "Add to Home Screen": it opens full screen with its own icon and remembers where you stopped.

What you can do in it:

- **Home:** the next visit with the clinic name, address and a call button. Confirm or change the time.
- **Teeth:** a map of all 32 teeth. Tap tooth 19 twice and it lifts out of the arch as a glass tooth with labels. Row and Smile views show the teeth around it and the smile before and after the plan.
- **What if I wait?** On tooth 19, drag the timeline from Now to 2 years: the decay grows toward the nerve and the price changes from $220 to $2,700.
- **Plan:** six visits from November to February, what is paid and what is next.
- **Clinic:** map of DUMBO, phone and text line, opening hours and the care team.
- **Chat with Dr. Koval:** saved answers to common questions and messages to the dentist.
- **X-rays:** the panoramic X-ray with a lens you drag over the teeth and what the dentist found.
- **Dental insurance:** scan the card and every price turns into what you pay: a typical PPO covers cleanings 100%, fillings 80%, crowns 50% up to $1,500 a year. The app shows the refund for visits paid before the card was added and that the crown in January costs $216 less, because benefits reset on January 1.
- **Payments:** receipts after each visit and what is left in the plan.
- **Visit day:** a Live Activity on the lock screen from "Leave in 15 min" to "Eat after 11:40 AM", and the Dynamic Island in the app.

On a computer, the Moments panel next to the phone switches between moments: first launch, before the visit, confirmed, Live Activity, visit day, after the visit and the What if I wait timeline. On a phone, the same panel opens from the button in the corner.

## The clinic side

The front desk works in a separate workspace that shares data with the patient app. Open the side-by-side demo: tap Confirm, write to the dentist or press Running late in the app, and the request lands in the clinic inbox; mark the patient arrived or reply in the workspace, and the app updates.

- **Today:** the morning huddle in numbers: scheduled production against the goal, unconfirmed visits, open requests, insurance to check, unscheduled treatment, and signals from the app (who watched "What if I wait", who opened a plan).
- **Inbox:** one queue for the app, texts, website bookings, reviews and system alerts, each with the action it needs: hold the chair, offer a slot, check eligibility, resubmit a claim.
- **Schedule:** a day by room and provider, with statuses from Unconfirmed to Done and the slots the app offers patients.
- **Patients:** Marta's full record: activity from the app, tooth chart in Universal numbering, panoramic X-ray with AI findings, treatment plan with CDT codes and insurance share, eligibility, claims and ledger, and the same conversation as in the app.
- **Treatment plans:** case acceptance as a pipeline from Presented to Completed, with app engagement on each card.
- **Insurance & billing and Reports:** eligibility for the day, claims, refunds, production, no-shows and how patients confirm.

## Files

- `crm/`: the clinic workspace: front desk, dentist and billing, 28 scenarios
- `demo/`: the app and the workspace side by side
- `app/`: the patient app (`index.html`, images in `app/assets/`, install icons in `app/pwa/`)
- `index.html`: clinic homepage
- `CONCEPT.md`: concept, site structure and patient app (in Ukrainian)
- `assets/screens/`: app screens used on the homepage
- `assets/img/`: 3D images
