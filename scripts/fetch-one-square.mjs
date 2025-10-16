// scripts/fetch-one-square.mjs
// Node 20+ (ESM). Fetch exactly ONE item from Square and write data/item.json.
// Requires env: SQUARE_ACCESS_TOKEN, SQUARE_ENVIRONMENT (sandbox|production),
// SQUARE_LOCATION_ID (for image base), ITEM_ID (Square Catalog Item ID),
// OUTPUT_PATH (default: data/item.json)

import fs from "node:fs/promises";
import path from "node:path";
import squareMod from "square";

const { Client, Environment } = squareMod;

const ACCESS_TOKEN = process.env.SQUARE_ACCESS_TOKEN;
const RAW_ENV = (process.env.SQUARE_ENVIRONMENT || "sandbox").toLowerCase();
const LOCATION_ID = process.env.SQUARE_LOCATION_ID;
const ITEM_ID = process.env.ITEM_ID;
const OUTPUT_PATH = process.env.OUTPUT_PATH || "data/item.json";

if (!ACCESS_TOKEN || !ITEM_ID) {
  console.error("Missing ACCESS_TOKEN or ITEM_ID.");
  process.exit(1);
}

const env = RAW_ENV === "production" ? Environment.Production : Environment.Sandbox;
const client = new Client({ accessToken: ACCESS_TOKEN, environment: env });

function moneyObj(m) {
  if (!m) return null;
  return { amount: m.amount, currency: m.currency };
}

try {
  // Pull the item and its related objects (variations, images)
  const { result } = await client.catalogApi.retrieveCatalogObject(ITEM_ID, true);
  const item = result.object;
  const related = result.relatedObjects || [];

  if (!item || item.type !== "ITEM") {
    console.error("ITEM_ID does not reference a Catalog ITEM.");
    process.exit(1);
  }

  const variations = related
    .filter(o => o.type === "ITEM_VARIATION" && o.itemVariationData?.itemId === ITEM_ID)
    .map(v => ({
      id: v.id,
      name: v.itemVariationData?.name || "Variation",
      price_money: moneyObj(v.itemVariationData?.priceMoney) || null
    }));

  // Find image on item or related
  let imageUrl = "";
  const imageId = (item.itemData?.imageIds || [])[0];
  if (imageId) {
    const imgObj = related.find(o => o.id === imageId || o.type === "IMAGE");
    if (imgObj?.imageData?.url) imageUrl = imgObj.imageData.url;
  }

  // Fallback price for display
  const defaultPrice = moneyObj(item.itemData?.variations?.[0]?.itemVariationData?.priceMoney) ||
                       (variations[0]?.price_money || null);

  const data = {
    name: item.itemData?.name || "Item",
    description_html: item.itemData?.description || "",
    image_url: imageUrl,
    default_price_money: defaultPrice,
    variations
  };

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, JSON.stringify(data, null, 2));
  console.log("Wrote", OUTPUT_PATH);
} catch (err) {
  console.error("Fetch failed:", err?.response?.body || err);
  process.exit(1);
}
