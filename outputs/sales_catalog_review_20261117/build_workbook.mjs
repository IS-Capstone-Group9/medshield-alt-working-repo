import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const folder = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(await fs.readFile(path.join(folder, "workbook_data.json"), "utf8"));
const workbook = Workbook.create();
const overview = workbook.worksheets.add("Overview");
const products = workbook.worksheets.add("Products");
const prices = workbook.worksheets.add("Price comparisons");
const navy = "#17324A";
const blue = "#245174";
const slate = "#465E71";
const pale = "#EAF2F9";
const font = "Arial";
const integer = "#,##0;(#,##0);0";
const peso = "#,##0.00;(#,##0.00);0.00";

function cells(sheet, row, column, matrix) {
  sheet.getRangeByIndexes(row, column, matrix.length, matrix[0].length).values =
    matrix.map((line) => line.map((value) => {
      if (typeof value === "string" && value.startsWith("=")) return "'" + value;
      return value;
    }));
}

function setWidths(sheet, widths) {
  widths.forEach((width, index) => {
    sheet.getRangeByIndexes(0, index, 1, 1).format.columnWidth = width;
  });
}

function styleHeader(range) {
  range.format = {
    fill: navy,
    font: { name: font, size: 10, bold: true, color: "#FFFFFF" },
    verticalAlignment: "center",
    wrapText: true,
    rowHeight: 29,
  };
}

function table(sheet, section, name, widths, numeric, formats = {}) {
  const matrix = [section.headers, ...section.rows];
  sheet.showGridLines = false;
  const range = sheet.getRangeByIndexes(0, 0, matrix.length, matrix[0].length);
  range.format.font = { name: font, size: 10, color: navy };
  range.format.rowHeight = 16;
  cells(sheet, 0, 0, matrix);
  const excelTable = sheet.tables.add(range.address.split("!").at(-1), true, name);
  excelTable.style = "TableStyleMedium2";
  excelTable.showFilterButton = true;
  styleHeader(sheet.getRangeByIndexes(0, 0, 1, matrix[0].length));
  setWidths(sheet, widths);
  for (const index of numeric) {
    const cellRange = sheet.getRangeByIndexes(1, index, matrix.length - 1, 1);
    cellRange.setNumberFormat(formats[index] ?? integer);
  }
  sheet.freezePanes.freezeRows(1);
}

table(products, data.products, "MedShieldProductReview",
  [45, 18, 44, 27, 24, 34, 22, 18, 22, 38, 36, 15, 14, 15, 14, 16, 16, 50, 63, 27, 70, 46, 27, 17],
  [7, 11, 12, 13, 14]);
table(prices, data.prices, "MedShieldPriceComparisons",
  [46, 26, 27, 17, 23, 43, 16, 13, 18, 16, 16, 17, 26, 56],
  [3, 4, 6, 7, 8, 9, 10, 11],
  { 4: peso, 8: peso, 9: peso });
products.tabColor = blue;
prices.tabColor = slate;

overview.showGridLines = false;
overview.tabColor = navy;
setWidths(overview, [47, 16, 6, 44, 12, 16, 21, 19]);
overview.getRange("A1:H43").format.font = { name: font, size: 11, color: navy };
overview.getRange("A1:H43").format.rowHeight = 19;
cells(overview, 1, 0, [["MedShield sales catalog review"]]);
overview.getRange("A2").format.font = { name: font, size: 23, bold: true, color: navy };
overview.getRange("A2:H2").format.rowHeight = 34;
cells(overview, 2, 0, [["2017 through September 2026"]]);
overview.getRange("A3:H3").format.font = { name: font, size: 11, color: slate };
overview.getRange("A3:H3").format.borders = { bottom: { style: "thin", color: blue } };

cells(overview, 4, 0, [["Product coverage", "Count", "", "Unit evidence", "Labels"]]);
styleHeader(overview.getRange("A5:B5"));
styleHeader(overview.getRange("D5:E5"));
cells(overview, 5, 0, data.overview.coverage);
cells(overview, 5, 3, data.overview.units);
overview.getRange("B6:B16").setNumberFormat(integer);
overview.getRange("E6:E16").setNumberFormat(integer);
const finalProductRow = data.products.rows.length + 1;
overview.getRange("B6").formulas = [[`=COUNTA(Products!A2:A${finalProductRow})`]];
overview.getRange("B7").formulas = [[`=SUM(Products!M2:M${finalProductRow})`]];
overview.getRange("B8").formulas = [[`=SUM(Products!N2:N${finalProductRow})`]];
overview.getRange("B9").formulas = [[`=SUM(Products!O2:O${finalProductRow})`]];
overview.getRange("B6:B9").format.fill = pale;
overview.getRange("D6:E16").format.wrapText = true;
overview.getRange("D6:E16").format.rowHeight = 24;

cells(overview, 17, 0, [["Generic evidence", "Labels", "", "2026 List price check", "Count"]]);
styleHeader(overview.getRange("A18:B18"));
styleHeader(overview.getRange("D18:E18"));
cells(overview, 18, 0, data.overview.generics);
cells(overview, 18, 3, data.overview.catalog);
overview.getRange("B19:B31").setNumberFormat(integer);
overview.getRange("E19:E31").setNumberFormat(integer);
overview.getRange("D19:E31").format.wrapText = true;
overview.getRange("D19:E31").format.rowHeight = 24;

const yearStart = 33;
cells(overview, yearStart, 0, [["Delivery year", "Itemized lines", "Eligible lines", "Recorded net (₱)", "Observed months"]]);
styleHeader(overview.getRangeByIndexes(yearStart, 0, 1, 5));
cells(overview, yearStart + 1, 0, data.overview.years);
overview.getRangeByIndexes(yearStart + 1, 1, data.overview.years.length, 2).setNumberFormat(integer);
overview.getRangeByIndexes(yearStart + 1, 3, data.overview.years.length, 1).setNumberFormat(peso);
overview.getRangeByIndexes(yearStart + 1, 4, data.overview.years.length, 1).setNumberFormat(integer);

const notesStart = yearStart + data.overview.years.length + 3;
cells(overview, notesStart, 0, [["How to read the evidence"]]);
styleHeader(overview.getRangeByIndexes(notesStart, 0, 1, 5));
for (const [index, note] of data.overview.notes.entries()) {
  const current = notesStart + index + 1;
  // A single long cell can flow into empty columns for the short guidance notes.
  cells(overview, current, 0, [[note]]);
  overview.getRangeByIndexes(current, 0, 1, 8).format.rowHeight = 20;
}

workbook.recalculate();
const metrics = overview.getRange("B6:B9").values.map(([value]) => value);
if (metrics.some((value, index) => value !== data.overview.coverage[index][1])) {
  throw new Error("Overview coverage formulas do not reconcile to source controls.");
}

const workbookPath = path.join(folder, "MedShield Sales Catalog Review 2017-2026.xlsx");
const exported = await SpreadsheetFile.exportXlsx(workbook);
await exported.save(workbookPath);
for (const [sheetName, range, file] of [
  ["Overview", "A1:E26", "preview_overview.png"],
  ["Products", "A1:F9", "preview_products.png"],
  ["Price comparisons", "A1:F9", "preview_prices.png"],
]) {
  try {
    const preview = await workbook.render({ sheetName, range, scale: 1, format: "png" });
    await fs.writeFile(path.join(folder, file), new Uint8Array(await preview.arrayBuffer()));
  } catch (error) {
    console.error(`Render ${sheetName}: ${error.message}`);
    process.exitCode = 1;
  }
}
console.log(`Verified overview totals and exported ${data.products.rows.length} product labels and ${data.prices.rows.length} catalog price comparisons.`);
