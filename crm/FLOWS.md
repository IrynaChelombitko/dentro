# Inside Dental clinic workspace: every case

The workspace has three roles. Switch between them with the name in the bottom left corner.

- **Emma Clarke**, front desk: the schedule, requests, check-in, checkout.
- **Dr. Olivia Koval**, general dentist: her day, clinical notes, questions from patients, plans, X-ray findings.
- **Nora Patel**, billing and insurance: eligibility, claims, payments, balances, refunds.

Today is Fri, Dec 4, 2026. The demo clock follows Marta's moment in the patient app (visit day, "I'm here", visit done). You can also set it in the top bar.

The patient app at `/dentro/app/` and this workspace share the same browser storage. What Marta does in the app shows up here within a second or two. What the clinic does here shows up in her app.

Open **Scenarios** in the sidebar to run any case below. Each step ticks itself when it really happens, here or in the app. A step stays ticked once it is done.

---

## Front desk

### 1. Morning huddle and reminders
1. Today shows four things: what needs attention, who is in which room right now, signals from the app and the huddle notes.
2. "Remind N unconfirmed" texts everyone who has not confirmed, this week. App users get a push instead of a text.
3. Replies come back. "C" confirms the visit automatically (Settings → Patient app → Confirm automatically).
4. Fatima asks for Monday morning instead. Move her from the request.

### 2. Marta confirms in the app
1. Marta's filling shows as Unconfirmed, with the reminder the app sent at 8:05 AM.
2. She taps Confirm in the app, or the desk calls her and marks it confirmed. Either way both screens agree.
3. She moves the visit in the app. The schedule moves her block, frees the old time and logs it in her timeline.
4. The desk can move her too, but only into the times the app offers, because her visit lives in the app.

### 3. Reschedule by text
1. Daniel needs his Monday cleaning after 5 PM.
2. Offer Tue, Dec 8, 5:30 PM. The text says "Reply YES".
3. He replies YES. Move the cleaning. Monday 2:30 PM is free again.
4. "Pick another time" opens the move form with every free time instead.

### 4. Same-day cancellation, filled from the ASAP list
1. Zoe writes in the app chat: fever, can't come at 1:30 PM.
2. Cancel with a reason. Less than 24 hours: the late fee applies, except for illness, which the policy waives.
3. The open time appears with matching people: the ASAP list first, then patients due for a cleaning.
4. Text the offer to Leo. He replies "Yes! I'll take it". Book him from the reply.
5. Cancelled visits disappear from the grid. "Show cancelled" brings them back as crossed-out ghosts.

### 5. No-show
1. At 9:20 AM Ruth is flagged "Not here yet". Unconfirmed visits that have started and have no check-in get this status.
2. Text "on your way?" from her appointment.
3. Mark the no-show. The form shows how many visits she missed this year. The first one is forgiven by policy, so the $50 fee is off by default.
4. "We missed you" goes out with a link to rebook. Rebook from the same form.

### 6. Marta is running late
1. She taps "Running late" in the app and picks the minutes.
2. The inbox shows the new arrival time. Up to 15 minutes late, hold the chair. Later than that, the first action offers 3:00 PM instead.
3. She taps "I'm here" at the door, or the desk marks her arrived.

### 7. New patient with a toothache (website)
1. Aisha writes before opening.
2. Create the patient from the request. Name, phone and email are already filled in. Duplicate phone numbers are flagged.
3. Health history and consent forms go out by text. She completes them online, and her allergy to penicillin lands in her alerts.
4. Book the emergency slot at 12:30 PM: limited exam and a periapical X-ray, 40 min, Dr. Koval.
5. Check in, seat, check out. She is self-pay, so the full fee is due.

### 8. New patient asks about insurance (text)
1. Mei asks if her HMO is accepted. Reply: yes, in network.
2. She answers: evenings next week. Create the patient, book a new patient exam.

### 9. Missed call before opening
1. 7:58 AM, no voicemail. The auto text-back answered within a minute (Settings → Patient app → Missed calls).
2. She replied by text. Log the call back with the outcome, create the patient, book a cleaning.

### 10. From check-in to checkout
1. Lucia arrives for a filling with $120 left from September.
2. Check in, then seat her in Room 3.
3. Checkout: tick what was done (add a procedure if needed), see the insurance estimate, add the old balance, pick a method: card on file, tap, cash with change, HSA or FSA, in the app, pay link, monthly plan or bill later.
4. A claim is drafted for the insurance part. The receipt goes by text or in the app.
5. Next visit: book it now, or set a 6-month recall.

### 11. Marta's visit, end to end
1. "I'm here" in the app shows her as Arrived. Seat her.
2. Dr. Koval writes the note from a template and signs it. Signed notes are locked.
3. Checkout: $220 filling, $176 insurance, $44 for Marta. The receipt and the claim number go to the app.
4. Book the crown prep for January right in checkout. It appears in her app.
5. If the visit is finished from the app side instead, the payment the app shows is recorded here automatically.

### 12. Chat with Marta
1. Her messages go to Dr. Koval (Settings → Patient app → Chat).
2. Anyone can leave an internal note. Marta never sees it.
3. Reply as Dr. Koval or as the front desk. The app shows who answered.

### 13. Booking with conflict checks
Click free time on the schedule or use "New appointment". The form warns when:
- the room is busy at that time (blocks, unless "Book anyway" is ticked),
- it is outside office hours or in the past (blocks),
- it overlaps lunch (warns),
- the patient already has a visit that day (warns),
- the time is one the app offers to patients (warns). Booking it removes that time from the app.

It also shows the fee, the insurance estimate and what the patient pays.

### 14. Lab case at risk
1. A crown is due one day before the seat appointment. The case is flagged on Today and in Lab cases.
2. Ask the lab for an update. The answer is saved on the case: ships Monday, arrives by noon.

### 15. Recall
1. Patients 6 months past their cleaning with nothing booked are listed by how overdue they are.
2. Text them all, or one by one. Emily answers; book her from the reply.
3. "Open time this week" lists every gap of 50 minutes or more with ASAP matches, to offer or book.

---

## Dentist

### 16. Dr. Koval's day
Her Today: her patients with alerts (Marta is anxious, Isaac takes a blood thinner), notes to sign, questions for her, plans waiting, AI findings to review.
1. Isaac asks if he should stop apixaban before the exam. The desk assigns the question to her; she answers by text.
2. She signs the notes for the morning's patients before she leaves.

### 17. Review an AI finding on an X-ray
The AI marks a possible early decay on tooth 14 at 58%. She decides: watch it and recheck in 6 months, or reject it. Only confirmed findings reach the patient.

### 18. Present a plan by text
1. Isaac does not use the app. "Send the plan by text" sends a link with prices after insurance.
2. He accepts and asks for one visit. Book both fillings together.
3. Any healthy tooth on the chart can be added to a plan ("Add to treatment plan"), then presented.

### 19. Crown prep to the lab
1. After Carlos's crown prep, "Lab prescription" on the appointment.
2. Material, shade, lab, 3D scan. Save, then send.
3. The lab confirms production. The case moves through: sent, in production, shipped, received, seated.

---

## Billing and insurance

### 20. Eligibility for today
1. Check all of today's patients in one go.
2. Kevin's coverage ended on Nov 30: switch him to self-pay and text him the $90 price.
3. Jordan's cleaning is less than 6 months after the last one, so insurance pays only from Dec 9. Move the visit or text him the $160 price.

### 21. Insurance from the app, claims and a refund
1. Marta scans her card in the app. It arrives in the billing inbox.
2. Check eligibility: active, deductible met on the Nov 20 claim.
3. Submit claims for Nov 12 and Nov 20. She paid both in full.
4. The payer accepts, then pays. Post both payments.
5. $815 is now a credit. Refund it to her card and tell her in the app.

### 22. Fix a denied claim
1. The crown claim was denied: missing pre-op X-ray.
2. Attach the periapical image (and a narrative), resubmit, post the payment when it arrives.

### 23. Post insurance payments
Two remittances arrived. One has a $12 contractual write-off. Post them one by one or all at once.

### 24. Collect a balance
Text Isaac a secure pay link for $540. He pays from his phone and the payment posts itself.

### 25. Monthly payments for a crown
Ben accepted a $1,500 crown as self-pay. Offer 3, 6 or 12 months at 0%, with or without a down payment. He signs, book the crown.

### 26. Pre-authorization for Marta's crown
Send the pre-authorization to Harbor Dental. When it is approved, tell Marta the exact price in the app. A crown in January also saves her money because her 2027 benefits start fresh.

### 27. Close the day
Visits done, no-shows, cancellations, production, money by method, cash in the drawer. It warns about visits not checked out, draft claims and unsigned notes.

---

## Settings

### 28. Rules for the app and the team
- **Practice:** hours, lunch, late hold (15 min), cancellation notice (24 h), no-show fee ($50, first one forgiven), deposit for new patients.
- **Patient app:** which times patients can book, auto-confirm, reminders 2 days, 24 hours and 2 hours before, who answers the chat, missed-call text-back.
- **Messages:** every template the workspace sends, with {first}, {when}, {who}, {time}, {amount}.
- **Fees:** the fee schedule. New estimates use the new fees at once.
- **Team:** who sees what.

---

## Also in the workspace

- **Inbox:** filter by channel, open, snoozed or done, and "Mine". Assign to anyone on the team, snooze until later (it comes back on its own), leave internal notes, reply with templates. Cmd+Enter sends.
- **Search:** patients by name, phone or email, people who are not patients yet, claim numbers, lab cases. Enter opens the first result.
- **Notifications:** forms completed, coverage ended, insurance paid, Marta's moves, check-ins and messages.
- **Patient record:** overview with the timeline, tooth chart, X-rays, treatment plan with estimates, insurance and account, forms and documents, messages.
- **Reset demo** on the Scenarios page puts the clinic and Marta's app back to the start.
