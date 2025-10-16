# One‑Item Square Site

A tiny, one‑page website that displays a single item from your Square catalog and routes checkout to Square using a **Payment Link (Buy Button)**.

## Quick Start (no backend)
1. In your Square Dashboard, create a **Payment Link** for the item you want to sell.
2. Open `index.html` and replace `SQUARE_PAYMENT_LINK` with your link.
3. (Optional) Edit `data/item.json` to customize the name, description, price, and variations for on‑page display.
4. Host the folder on GitHub Pages, Netlify, or any static host.

> Square hosts the checkout and processes the order. Variations and quantity can be selected on the Square page itself.

## Auto‑sync the item details (optional)
Use the included GitHub Action to keep `data/item.json` in sync with your Square item.

### Setup
- In your repo, add the following:
  - **Repository secret**: `SQUARE_ACCESS_TOKEN`
  - **Repository variables**: `SQUARE_ENVIRONMENT` (`production` or `sandbox`), `SQUARE_LOCATION_ID`, `ITEM_ID` (the Catalog Item ID)
- Commit this project and enable GitHub Pages.
- Run the workflow “Sync One Square Item” manually the first time (Actions tab).

This writes `data/item.json` with: `name`, `description_html`, `image_url`, `default_price_money`, and an array of `variations` (name + price).

## Why this architecture?
- Calling Square APIs directly from the browser exposes secrets and usually fails with CORS. The **Payment Link** keeps checkout secure and on Square.
- The optional GitHub Action runs server‑side to safely read your Square catalog and publish a tiny JSON file your site can read.

## Files
- `index.html` — One‑page site (Tailwind via CDN). Plug in your Payment Link and it just works.
- `data/item.json` — Product info used for display (autofilled by the workflow or edited manually).
- `scripts/fetch-one-square.mjs` — Node script to fetch one item from Square.
- `.github/workflows/sync-item.yml` — Action to update `data/item.json` every 6 hours.

## Notes
- Payment Links can represent a single item that may include **variations**; customers pick the variant on Square’s hosted page.
- All orders, taxes, and inventory updates happen in Square.
