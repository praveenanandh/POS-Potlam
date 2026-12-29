# POS Potlam

A touch-friendly restaurant POS prototype for Dimitri’s Diner. Open index.html in a current browser. The HTML contains the complete application, CSS, JavaScript, menu snapshot, address ranges, fonts and icons. No build or package installation is required.

## Try the demo

- Use terminal 101 or arthur@example.com, or terminal 102 or william@example.com. Both start with the demo password Diner123.
- Select a dish, choose its options and add it. Use the quantity controls to repeat or remove a dish.
- Choose Checkout and select Dine-in, Takeaway or Online. Use fictional contact details only.
- Review the order. Choose Cash or expand Use a test card to simulate payment.
- Track the ticket under Orders.

## Scope

This is a client-side demonstration. Sign-in, staff accounts, payment, email and SMS are simulated. Browser storage retains demo orders, drafts and session data. Never enter real passwords, customer information or card numbers. Tax, preparation time and delivery fees are illustrative. A production deployment requires a secure backend, payment integration and restaurant-specific configuration.

Street search sends the typed street query to Photon for US address suggestions. Offline estimates use selected Connecticut ZIP codes. Distances are approximate straight-line distances. Address matches do not establish delivery eligibility.

See [Questions.md](Questions.md) for working assumptions and the backlog.

## Sources

- [Dimitri’s Diner](https://www.dimitrisdiner.com/) for menu details and category photos
- [Photon](https://photon.komoot.io/) and [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) for address suggestions
- [US Census TIGER/Line](https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.html) for local street ranges
- Inter, Lucide and payment-icons, with license notices embedded in index.html
