# Inside Dental

A dental clinic concept where you see inside your teeth before treatment starts: a 3D scan at the first visit, a plan with a fixed price, and treatment step by step in the patient app.

Personal Behance case by Iryna Chelombitko. Inside Dental is not a real clinic: names, prices, contacts and X-rays are invented. The clinic is set in DUMBO, Brooklyn: prices in US dollars before insurance, US dates and times, and Universal tooth numbers (1 to 32) as US dentists use them.

**Open the app:** https://irynachelombitko.github.io/dentro/app/
**Clinic website:** https://irynachelombitko.github.io/dentro/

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

## Files

- `app/`: the patient app (`index.html`, images in `app/assets/`, install icons in `app/pwa/`)
- `index.html`: clinic homepage
- `CONCEPT.md`: concept, site structure and patient app (in Ukrainian)
- `assets/screens/`: app screens used on the homepage
- `assets/img/`: 3D images
