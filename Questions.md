# Questions

Dimitri’s Diner · POS decision log

These provisional answers guide design and testing. They describe intended behavior, including future work. Replace each answer with the confirmed decision, owner and date when available.

## Staff and permissions

**01 · Who uses the POS on a typical shift?** Walk through one busy order from greeting to handoff. Who owns each step, and where does responsibility change?

**Working answer** — The cashier takes counter and phone orders, confirms details and collects payment. A server owns seated tables. The kitchen prepares tickets, the expediter checks them and the cashier, server or driver confirms handoff. The shift lead handles exceptions.

**02 · Which actions belong in the main navigation beyond Menu, Dine-in and Orders?** Which actions must stay one tap away for each role?

**Working answer** — Keep Menu, Dine-in and Orders. Put table assignment under Dine-in and lookup, reprint and fulfillment under Orders. Keep shift close and exception approvals available to leads only.

**03 · What does a terminal ID identify?** If several staff share one device, how should the system identify the person signing in and switching shifts?

**Working answer** — A terminal identifies a device. Require individual credentials even at a shared register. The two demo terminal numbers are aliases for individual accounts. Production should identify the device separately and require staff sign-in on handoff.

**04 · What can each role see and change?** Cover other staff’s orders, voids, refunds, discounts, price changes, manual card entry and manager approval.

**Working answer** — Cashiers and servers edit their unsent tickets and see assigned orders. Kitchen staff see preparation details. Leads can transfer orders, approve voids, discounts, refunds and price overrides with a logged reason. Disable manual card entry until the payment provider enables it for an authorized role.

**05 · What should happen on inactivity, sign-out or a device change?** Specify what happens to open orders, unsent changes, session history and password recovery.

**Working answer** — Lock the screen after five idle minutes. On sign-out, preserve assigned drafts and active tickets. Require authentication to resume or transfer. Record staff, terminal, sign-in and duration. Route password recovery through the administrator.

## Service and fulfillment

**06 · What does Dine-in need to support?** Does staff assign a table, book a future reservation, manage a floor plan, or open and transfer checks?

**Working answer** — Start with table assignment and one open check per table. Add transfer, merge and split for seated service. Defer floor plans and future reservations until the host workflow is confirmed.

**07 · When must staff choose the service type?** Can it change after items are added, sent to the kitchen or paid for?

**Working answer** — Require explicit selection by checkout. Assigning a table chooses dine-in. Recalculate charges on changes before payment. After kitchen submission, issue a correction ticket. Paid changes require a lead.

**08 · How do online orders arrive?** Are they entered manually or imported, already paid or unpaid, and who accepts or rejects them?

**Working answer** — Start with manual online pickup and delivery. In production, import channel order IDs and paid status once, have the expediter accept or decline, and never collect a prepaid balance twice.

**09 · Which customer fields are required for each service type?** For dine-in, takeaway, online pickup and delivery, confirm name, phone, email, customer address, delivery address and billing address. Can guests remain anonymous?

**Working answer** — Require name, US phone, email, street, ZIP code and city for all order types. For delivery, use the delivery address. Default billing to the same address and require all three billing fields if different. Use Photon street suggestions with local street ranges as fallback.

**10 · What sends an order to the kitchen?** Confirm whether items can be sent in batches, edited or canceled afterward, and how each station receives changes.

**Working answer** — Send paid counter orders once payment succeeds. For table service add an explicit Send to kitchen action before payment. Route drinks and food to separate stations. Send additions and cancellations as clearly marked changes.

**11 · What moves an order from In progress to Complete?** Who can mark it ready, handed off, delivered or reopened? Where do failed and canceled orders appear?

**Working answer** — Keep accepted orders In progress until handoff. The cashier, server or dispatcher marks Complete after pickup, service or delivery. Declines remain unpaid. Preserve canceled tickets and require lead approval to reopen.

**12 · Who supplies prep and delivery estimates?** Should estimates reflect kitchen load, delivery zones or a fixed time per service type?

**Working answer** — Start with 15–20 minutes for preparation and 35–45 for delivery. Let the shift lead adjust estimates for kitchen load. Use estimated straight-line distance for the demo fee of $2.99 through 3 km and $0.75 per additional started km. Confirm the delivery boundary and pricing before launch.

## Menu and money

**13 · Which admin settings govern the in-store menu?** Confirm differences from online pricing, catering, time restrictions, sold-out items, included extras and repeated choices. What is the correct price for Camarone Ala Carbon, currently listed at $0.00?

**Working answer** — Use admin-published prices, availability, modifier limits and schedules by location and channel. Exclude catering initially. Disable unavailable items and keep Camarone Ala Carbon unavailable until its price is supplied.

**14 · How are totals calculated at each location?** Confirm taxes, tips, service fees, discounts, rounding and exemptions with a sample receipt.

**Working answer** — Use integer cents. Add modifiers before quantity, apply discounts before tax, then add delivery and optional tips. Demo example for a $10 order delivered 4 km away uses $0.80 sample tax and $3.74 delivery for $14.54 total. Confirm local rates, taxable fees and exemptions before deployment.

**15 · When do guests pay and which tenders are supported?** Confirm split checks, partial payments, gift cards, cash, refunds and what happens after a decline or timeout.

**Working answer** — Collect counter payments before preparation and table payments after service. Start with one cash or card tender. Later support splitting by seat or amount. Keep the unpaid balance on decline. Verify uncertain transactions with the processor before retrying. Refund to the original tender with approval.

**16 · Which payment provider and terminals are used?** Which card networks and entry methods are enabled, and who can key in a card when a reader is unavailable?

**Working answer** — Assume a paired US chip and contactless terminal. Choose the provider and supported networks with the merchant. Use processor-controlled entry for exceptions. The prototype accepts test numbers only.

**17 · What must receipts show and how are they delivered?** Identify printers, email and SMS providers, customer consent, reprint permissions and failure handling.

**Working answer** — Include restaurant, order ID, timestamp, items, discounts, fees, tax, payment, total and change. Offer print, email or SMS on request. Log reprints and allow retry without charging again. Use simulated messaging until providers are connected.

**18 · How should the POS handle outages and customer data?** Identify what must work offline, how duplicate orders are prevented, and who can access stored guest details and for how long.

**Working answer** — Cache the menu and preserve work locally during outages. Queue approved cash transactions with unique IDs. Pause cards unless the provider supports offline authorization. Restrict customer contacts to fulfillment and receipt staff. Define a retention schedule before storing real guest data.

## Decision record

| ID | Confirmed change | Owner | Date |
| --- | --- | --- | --- |
| | | | |

## Product backlog

- [ ] **Mobile and responsive design review** — Review the full ordering flow on phones and tablets, including portrait and landscape layouts, virtual keyboard behavior, drawer gestures, touch targets, long menus, address lookup and payment. Test on physical devices. Preserve heading back arrows, inline edit links and a single bottom primary action.
