// logic.test.mjs
// Run with: node --test
// Uses Node's built-in test runner + assert module only — no npm packages.

import test from "node:test";
import assert from "node:assert/strict";
import {
  mergeAndAggregate,
  filterProducts,
  sumRevenue,
  formatNumber,
} from "./logic.mjs";

test("mergeAndAggregate sums revenue for a product sold in one branch", () => {
  const result = mergeAndAggregate([[{ product: "Mug", revenue: 10 }]]);
  assert.deepEqual(result, [{ product: "Mug", revenue: 10 }]);
});

test("mergeAndAggregate merges the same product across multiple branches", () => {
  const branch1 = [{ product: "Mug", revenue: 10 }];
  const branch2 = [{ product: "Mug", revenue: 5 }];
  const branch3 = [{ product: "Mug", revenue: 2.5 }];
  const result = mergeAndAggregate([branch1, branch2, branch3]);
  assert.deepEqual(result, [{ product: "Mug", revenue: 17.5 }]);
});

test("mergeAndAggregate sums repeated entries for the same product within a single branch", () => {
  const branch1 = [
    { product: "Mug", revenue: 10 },
    { product: "Mug", revenue: 4 },
  ];
  const result = mergeAndAggregate([branch1]);
  assert.deepEqual(result, [{ product: "Mug", revenue: 14 }]);
});

test("mergeAndAggregate sorts products alphabetically by name", () => {
  const branch1 = [
    { product: "Zebra Cup", revenue: 1 },
    { product: "Apple Jar", revenue: 1 },
    { product: "mango Tray", revenue: 1 },
  ];
  const result = mergeAndAggregate([branch1]);
  assert.deepEqual(
    result.map((p) => p.product),
    ["Apple Jar", "mango Tray", "Zebra Cup"]
  );
});

test("mergeAndAggregate returns an empty list for no data", () => {
  assert.deepEqual(mergeAndAggregate([]), []);
  assert.deepEqual(mergeAndAggregate([[], []]), []);
});

test("filterProducts matches case-insensitively", () => {
  const products = [
    { product: "Espresso Machine", revenue: 100 },
    { product: "Bean Grinder", revenue: 50 },
  ];
  assert.deepEqual(filterProducts(products, "espresso"), [
    { product: "Espresso Machine", revenue: 100 },
  ]);
  assert.deepEqual(filterProducts(products, "ESPRESSO"), [
    { product: "Espresso Machine", revenue: 100 },
  ]);
  assert.deepEqual(filterProducts(products, "EsPrEsSo"), [
    { product: "Espresso Machine", revenue: 100 },
  ]);
});

test("filterProducts matches substrings anywhere in the name", () => {
  const products = [
    { product: "Espresso Machine", revenue: 100 },
    { product: "Bean Grinder", revenue: 50 },
  ];
  assert.deepEqual(filterProducts(products, "machine"), [
    { product: "Espresso Machine", revenue: 100 },
  ]);
});

test("filterProducts with an empty query returns everything unfiltered", () => {
  const products = [
    { product: "Espresso Machine", revenue: 100 },
    { product: "Bean Grinder", revenue: 50 },
  ];
  assert.deepEqual(filterProducts(products, ""), products);
  assert.deepEqual(filterProducts(products, "   "), products);
});

test("filterProducts with no matches returns an empty list", () => {
  const products = [{ product: "Espresso Machine", revenue: 100 }];
  assert.deepEqual(filterProducts(products, "kettle"), []);
});

test("sumRevenue totals a list of products", () => {
  const products = [
    { product: "A", revenue: 10.5 },
    { product: "B", revenue: 4.25 },
  ];
  assert.equal(sumRevenue(products), 14.75);
});

test("sumRevenue returns 0 for an empty list", () => {
  assert.equal(sumRevenue([]), 0);
});

test("formatNumber formats whole and fractional GBP amounts with grouping", () => {
  assert.equal(formatNumber(0), "£0.00");
  assert.equal(formatNumber(1234.5), "£1,234.50");
  assert.equal(formatNumber(1234.567), "£1,234.57");
  assert.equal(formatNumber(1000000), "£1,000,000.00");
});

test("formatNumber handles negative values", () => {
  assert.equal(formatNumber(-12.3), "-£12.30");
});
