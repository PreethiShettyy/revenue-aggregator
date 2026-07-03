// logic.mjs
// Pure, framework-free functions. Loaded as a native ES module in the
// browser (index.html) AND required by the Node test runner (logic.test.mjs)
// so the exact same code that ships is the code that's tested.

/**
 * Merge sales records from any number of branches into one alphabetically
 * sorted list of { product, revenue } totals.
 *
 * @param {Array<Array<{product: string, revenue: number}>>} branches
 * @returns {Array<{product: string, revenue: number}>}
 */
export function mergeAndAggregate(branches) {
  const totals = new Map();

  for (const branch of branches) {
    for (const { product, revenue } of branch) {
      totals.set(product, (totals.get(product) || 0) + revenue);
    }
  }

  return Array.from(totals, ([product, revenue]) => ({ product, revenue })).sort(
    (a, b) => a.product.localeCompare(b.product, undefined, { sensitivity: "base" })
  );
}

/**
 * Case-insensitive substring filter by product name.
 *
 * @param {Array<{product: string, revenue: number}>} products
 * @param {string} query
 * @returns {Array<{product: string, revenue: number}>}
 */
export function filterProducts(products, query) {
  const needle = query.trim().toLowerCase();
  if (!needle) return products;
  return products.filter((p) => p.product.toLowerCase().includes(needle));
}

/**
 * Sum the revenue of a list of products.
 *
 * @param {Array<{product: string, revenue: number}>} products
 * @returns {number}
 */
export function sumRevenue(products) {
  return products.reduce((sum, p) => sum + p.revenue, 0);
}

/**
 * Format a number as GBP currency, e.g. 1234.5 -> "£1,234.50".
 *
 * @param {number} value
 * @returns {string}
 */
export function formatNumber(value) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 2,
  }).format(value);
}
