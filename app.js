// app.js
// Plain React (no JSX/Babel — React.createElement directly) so the app
// runs as static files with zero build step and zero npm dependencies.
import { mergeAndAggregate, filterProducts, sumRevenue, formatNumber } from "./logic.mjs";

const h = React.createElement;
const { useState, useEffect, useMemo } = React;

// Hardcoded per the task's "helpful notes" — no need for dynamic branch loading.
const BRANCH_FILES = ["api/branch1.json", "api/branch2.json", "api/branch3.json"];

function useBranchData(files) {
  const [status, setStatus] = useState(
    Object.fromEntries(files.map((f) => [f, "loading"]))
  );
  const [products, setProducts] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    Promise.all(
      files.map((file) =>
        fetch(file)
          .then((res) => {
            if (!res.ok) throw new Error(`${file} responded with ${res.status}`);
            return res.json();
          })
          .then((data) => {
            if (!cancelled) setStatus((s) => ({ ...s, [file]: "loaded" }));
            return data;
          })
          .catch((err) => {
            if (!cancelled) setStatus((s) => ({ ...s, [file]: "error" }));
            throw err;
          })
      )
    )
      .then((branches) => {
        if (!cancelled) setProducts(mergeAndAggregate(branches));
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Failed to load branch data");
      });

    return () => {
      cancelled = true;
    };
  }, [files]);

  return { status, products, error };
}

function BranchTags({ files, status }) {
  return h(
    "div",
    { className: "branch-tags" },
    files.map((file) =>
      h(
        "span",
        { className: "branch-tag", "data-status": status[file], key: file },
        h("span", { className: "branch-tag__dot" }),
        file.replace("api/", "").replace(".json", "")
      )
    )
  );
}

function SearchField({ value, onChange, resultCount }) {
  return h(
    "div",
    { className: "search-row" },
    h("label", { htmlFor: "product-search" }, "Search"),
    h(
      "div",
      { className: "search-field" },
      h(
        "svg",
        {
          className: "search-icon",
          viewBox: "0 0 16 16",
          fill: "none",
          "aria-hidden": "true",
        },
        h("circle", { cx: "7", cy: "7", r: "5", stroke: "currentColor", strokeWidth: "1.5" }),
        h("line", {
          x1: "10.8",
          y1: "10.8",
          x2: "14",
          y2: "14",
          stroke: "currentColor",
          strokeWidth: "1.5",
          strokeLinecap: "round",
        })
      ),
      h("input", {
        id: "product-search",
        type: "text",
        placeholder: "Filter by product name…",
        value,
        onChange: (e) => onChange(e.target.value),
        autoComplete: "off",
      })
    ),
    h(
      "span",
      { className: "result-count" },
      resultCount === 1 ? "1 product" : `${resultCount} products`
    )
  );
}

function LedgerTable({ products }) {
  if (products.length === 0) {
    return h(
      "table",
      { className: "ledger-table" },
      h(
        "thead",
        null,
        h(
          "tr",
          null,
          h("th", { className: "col-product" }, "Product"),
          h("th", { className: "col-revenue" }, "Revenue")
        )
      ),
      h(
        "tbody",
        null,
        h(
          "tr",
          { className: "empty-row" },
          h("td", { colSpan: 2 }, "No products match your search.")
        )
      )
    );
  }

  return h(
    "table",
    { className: "ledger-table" },
    h(
      "thead",
      null,
      h(
        "tr",
        null,
        h("th", { className: "col-product" }, "Product"),
        h("th", { className: "col-revenue" }, "Revenue")
      )
    ),
    h(
      "tbody",
      null,
      products.map((p) =>
        h(
          "tr",
          { key: p.product },
          h("td", { className: "col-product" }, p.product),
          h("td", { className: "col-revenue" }, formatNumber(p.revenue))
        )
      )
    )
  );
}

function LoadingState() {
  return h(
    "div",
    { className: "state-block" },
    h("div", { className: "spinner" }),
    h("p", null, "Merging branch receipts…")
  );
}

function ErrorState({ message }) {
  return h(
    "div",
    { className: "state-block error-block" },
    h("p", null, `Couldn't load branch data: ${message}`)
  );
}

function App() {
  const { status, products, error } = useBranchData(BRANCH_FILES);
  const [query, setQuery] = useState("");

  const filtered = useMemo(
    () => (products ? filterProducts(products, query) : []),
    [products, query]
  );
  const total = useMemo(() => sumRevenue(filtered), [filtered]);

  return h(
    "div",
    { className: "page" },
    h(
      "div",
      { className: "receipt" },
      h("div", { className: "perforation" }),
      h(
        "div",
        { className: "receipt__body" },
        h("p", { className: "eyebrow" }, "Revenue Ledger"),
        h("h1", { className: "title" }, "All Branches, One Total"),
        h(
          "p",
          { className: "subtitle" },
          "Sales from every branch, merged and summed by product."
        ),
        h(BranchTags, { files: BRANCH_FILES, status }),

        error && h(ErrorState, { message: error }),
        !error && !products && h(LoadingState),
        !error &&
          products &&
          h(
            React.Fragment,
            null,
            h(SearchField, {
              value: query,
              onChange: setQuery,
              resultCount: filtered.length,
            }),
            h(LedgerTable, { products: filtered }),
            h(
              "div",
              { className: "total-row" },
              h("span", { className: "total-label" }, "Total revenue shown"),
              h("span", { className: "stamp" }, formatNumber(total))
            )
          )
      )
    ),
    h(
      "p",
      { className: "footer-note" },
      "★ 3 branches merged · sorted A–Z · filter updates the total ★"
    )
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(h(App));
