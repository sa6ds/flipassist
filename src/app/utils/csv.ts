import { v4 as uuidv4 } from "uuid";
import type { Product, ProductCategory, ProductStatus } from "@/app/types";
import { PRODUCT_CATEGORIES, PRODUCT_STATUSES } from "@/app/constants";
import { formatDate, normalizeDate } from "./dateUtils";

const HEADERS = [
  "Name",
  "Size",
  "SKU",
  "Status",
  "Platform",
  "Category",
  "Purchase Price",
  "Sale Price",
  "Purchase Date",
  "Sale Date",
  "Notes",
  "Fees",
  "Shipping Cost",
];

/** Quotes a field when it contains a comma, quote or newline (RFC 4180). */
function escapeField(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function rowsToCSV(rows: string[][]): string {
  return rows.map((row) => row.map(escapeField).join(",")).join("\n");
}

export function productsToCSV(products: Product[]): string {
  const rows = products.map((p) => [
    p.name,
    p.size ?? "",
    p.sku ?? "",
    p.status ?? "",
    p.platform ?? "",
    p.category ?? "",
    String(p.purchasePrice),
    p.salePrice != null ? String(p.salePrice) : "",
    p.purchaseDate,
    p.saleDate ?? "",
    p.notes ?? "",
    p.fees != null ? String(p.fees) : "",
    p.shippingCost != null ? String(p.shippingCost) : "",
  ]);
  return rowsToCSV([HEADERS, ...rows]);
}

/** Splits CSV text into rows of fields, handling quoted fields. */
function parseRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (inQuotes) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

const asStatus = (value: string): ProductStatus =>
  (PRODUCT_STATUSES as string[]).includes(value)
    ? (value as ProductStatus)
    : "Unlisted";

const asCategory = (value: string): ProductCategory =>
  (PRODUCT_CATEGORIES as readonly string[]).includes(value)
    ? (value as ProductCategory)
    : null;

function optionalNumber(value?: string): number | null {
  const n = value ? parseFloat(value) : NaN;
  return Number.isNaN(n) ? null : n;
}

/** Parses a CSV in the export format (header row first) into new products. */
export function parseProductsCSV(text: string): Product[] {
  const today = formatDate(new Date());

  return parseRows(text)
    .slice(1)
    .filter((row) => row.some((field) => field.trim()))
    .map((row) => {
      const [
        name,
        size,
        sku,
        status,
        platform,
        category,
        purchase,
        sale,
        purchaseDate,
        saleDate,
        notes,
        fees,
        shipping,
      ] = row.map((field) => field.trim());
      const salePrice = sale ? parseFloat(sale) : NaN;

      return {
        id: uuidv4(),
        name: name ?? "",
        size: size ?? "",
        sku: sku ?? "",
        status: asStatus(status ?? ""),
        platform: platform || null,
        category: asCategory(category ?? ""),
        purchasePrice: parseFloat(purchase) || 0,
        salePrice: isNaN(salePrice) ? null : salePrice,
        purchaseDate: normalizeDate(purchaseDate) || today,
        saleDate: normalizeDate(saleDate) || null,
        dateAdded: today,
        notes: notes || null,
        // Older exports don't have these columns; leave fees to be estimated.
        fees: optionalNumber(fees),
        shippingCost: optionalNumber(shipping),
      };
    });
}

/** Triggers a browser download of `content` as a file. */
export function downloadFile(
  content: string,
  filename: string,
  type = "text/csv;charset=utf-8;",
) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
