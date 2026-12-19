# FeastPlan Catering

A complete catering-service website for the fictional original brand **FeastPlan Catering Co.** — weddings, corporate events, private parties and drop-off catering. Static HTML/CSS/JS, GitHub Pages compatible, no build step.

## Pages (17)
`index.html` home · `menus.html` searchable/filterable dish catalogue (24 dishes) · `packages.html` 9 packages with side-by-side compare · `package.html` package detail with add-ons and guest-count estimator · `quote.html` 4-step quote builder with itemised estimate (service charge, travel, tax, deposit) · `events.html` event types · `gallery.html` filterable gallery with lightbox · `venues.html` service areas, travel fees and postcode checker · `tasting.html` tasting booking · `dashboard.html` account area (quotes with status timeline, tastings, saved items, profile) · `login.html` / `signup.html` / `forgot.html` · `about.html` · `contact.html` · `faq.html` · `policies.html`

## Working front-end systems (localStorage)
- Accounts: signup/login/logout; passwords stored only as a salted hash in the browser, never sent anywhere.
- Quote basket: add dishes/packages with per-item guest counts, persisted across pages.
- Quote submission creates a booking with a reference code; dashboard shows status timeline, reschedule and cancel.
- Tasting bookings, saved/wishlist items, newsletter and contact messages persist locally.
- Dark/light theme toggle, toasts, form validation, mobile navigation.

## Images
38 real photographs from Pexels (free license), stored in `images/` with sources in `images/SOURCES.md`. No hotlinking.

## Design
Original identity: deep olive and forest green with cream and brass, serif display type. Built for MD Tamim Hasan's professional-websites pipeline (site #73).
