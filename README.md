# POS Potlam

A touch-friendly restaurant POS prototype for Dimitri’s Diner. Clone the repository or extract the complete ZIP, then open `index.html` in a current browser. Keep the folders next to the HTML file. No build or package installation is required.

## Project layout

- `index.html` contains the page structure and loads styles, data and scripts.
- `css/styles.css` contains the layout, components, typography and responsive rules.
- `js/` separates authentication, navigation, menu, cart, orders, checkout, address lookup, payments and feedback. Shared state and helpers live in `core.js`. The last script, `app.js`, initializes the interface.
- `data/` contains the menu snapshot, offline address ranges and card logo map.
- `assets/` contains category photographs, card logos and Inter fonts.
- `licenses/` contains notices for bundled third-party assets.

The scripts use the load order in `index.html` so local file access works without a server. Keep menu IDs, modifier keys and array positions stable when editing the catalog because saved orders use them. Browser data can differ between the original standalone file and this workspace.

Run `node --test` with Node.js 22 or newer to check scripts, asset references and menu structure. Node.js is only needed for these development checks.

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
- Inter, Lucide and payment-icons, with notices in [licenses](licenses/)
