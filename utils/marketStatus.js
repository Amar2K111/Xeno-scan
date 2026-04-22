/**
 * Market "Status" row: combine occasion/neuf-style status with limited-production
 * info for high-end cars when the analysis provides numbers or text.
 */

/** Largest numeric chunk in a price string (handles ranges like "80 000€ - 120 000€"). */
export function parsePriceUpperBound(priceStr) {
  if (priceStr == null) return null;
  const s = String(priceStr);
  const matches = [...s.matchAll(/(\d[\d\s.,]*)/g)];
  const values = [];
  for (const m of matches) {
    const n = parseInt(m[1].replace(/[^\d]/g, ""), 10);
    if (!Number.isNaN(n) && n > 0) values.push(n);
  }
  if (!values.length) return null;
  return Math.max(...values);
}

export function isVeryExpensiveSegment(rarity, priceStr) {
  const tier = (rarity || "common").toLowerCase();
  if (tier === "epic" || tier === "legendary") return true;
  const maxPrice = parsePriceUpperBound(priceStr);
  if (maxPrice != null && maxPrice >= 150000) return true;
  if (tier === "rare" && maxPrice != null && maxPrice >= 90000) return true;
  return false;
}

function coerceLimitedProduction(raw) {
  if (raw == null || raw === "") return null;
  if (typeof raw === "number" && raw > 0) return { type: "count", value: raw };
  if (typeof raw === "object") {
    const u = raw.units ?? raw.count ?? raw.total ?? raw.production_units;
    if (u != null) return coerceLimitedProduction(u);
  }
  const s = String(raw).trim();
  if (!s) return null;
  const plainNum = s.match(/^(\d[\d\s.,]*)\s*$/);
  if (plainNum) {
    const n = parseInt(plainNum[1].replace(/[^\d]/g, ""), 10);
    if (!Number.isNaN(n) && n > 0) return { type: "count", value: n };
  }
  return { type: "text", value: s };
}

/**
 * @param {function(string): string} t - i18n.t
 * @param {object} p
 */
export function buildMarketStatusDisplay(t, p) {
  const {
    identity_status,
    identity_limited_production,
    rarity,
    identity_price,
    estimated_price,
  } = p;
  const priceStr = `${identity_price ?? ""} ${estimated_price ?? ""}`.trim();
  const base = (identity_status || "").trim();

  if (!isVeryExpensiveSegment(rarity, priceStr)) return base;

  const lim = coerceLimitedProduction(identity_limited_production);
  if (!lim) return base;

  let limitedStr = "";
  if (lim.type === "count") {
    limitedStr = t("market_status_limited_units").replace("${count}$", String(lim.value));
  } else {
    limitedStr = lim.value;
  }

  if (!limitedStr) return base;
  if (base) return `${base} · ${limitedStr}`;
  return limitedStr;
}
