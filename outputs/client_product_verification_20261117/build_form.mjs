import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Workbook, SpreadsheetFile } from "@oai/artifact-tool";

const dir = path.dirname(fileURLToPath(import.meta.url));
const original = JSON.parse(await fs.readFile(path.join(dir, "unit_labels.json"), "utf8"));
const workbook = Workbook.create();
const start = workbook.worksheets.add("Start here");
const units = workbook.worksheets.add("Billed units");
const generic = workbook.worksheets.add("Generic names");
const navy = "#17324A";
const slate = "#45647B";
const editFill = "#FFF4CE";
const font = "Arial";

function formatSheet(sheet, widths) {
  sheet.showGridLines = false;
  widths.forEach((width, index) => {
    sheet.getRangeByIndexes(0, index, 1, 1).format.columnWidth = width;
  });
}

function createForm(sheet, headers, rows, widths, inputStart, tableName) {
  formatSheet(sheet, widths);
  const grid = sheet.getRangeByIndexes(0, 0, rows.length + 1, headers.length);
  grid.values = [headers, ...rows];
  grid.format.font = { name: font, size: 11, color: navy };
  grid.format.verticalAlignment = "center";
  grid.format.wrapText = true;
  grid.format.rowHeight = 30;
  const table = sheet.tables.add(grid.address.split("!").at(-1), true, tableName);
  table.style = "TableStyleLight1";
  table.showFilterButton = true;
  const inputGrid = sheet.getRangeByIndexes(1, inputStart, rows.length, headers.length - inputStart);
  inputGrid.format.fill = editFill;
  sheet.getRangeByIndexes(0, 0, 1, headers.length).format = {
    fill: navy,
    font: { name: font, size: 11, bold: true, color: "#FFFFFF" },
    verticalAlignment: "center",
    wrapText: true,
    rowHeight: 34,
  };
  sheet.freezePanes.freezeRows(1);
}

formatSheet(start, [103]);
start.tabColor = navy;
const startTitle = start.getRange("A2");
startTitle.values = [["MedShield product verification"]];
startTitle.format.font = { name: font, size: 23, bold: true, color: navy };
startTitle.format.rowHeight = 36;
const instructions = [
  ["For MedShield Sales, Finance and Catalog"],
  ["Please confirm how selected products were described and billed on your records. Partial replies are welcome."],
  ["Billed units"],
  ["Write what one recorded quantity counted. For a box, pack, kit or set, enter how many items it contained and what those items were."],
  ["Use a separate row or a note if the answer changed by presentation, period or channel. Include the period covered by your evidence."],
  ["A redacted invoice or delivery line can show the product and unit. Please remove customer names, addresses and prices from any copies."],
  ["Generic names"],
  ["Use the active ingredient, strength, form and manufacturer printed on the pack. Add the Philippine FDA registration number if available."],
  ["The pale yellow columns are for your reply. If two labels describe the same presentation, you can refer to the other row. Enter Unknown if you cannot confirm a field."],
];
const guide = start.getRangeByIndexes(3, 0, instructions.length, 1);
guide.values = instructions;
guide.format.font = { name: font, size: 11, color: slate };
guide.format.rowHeight = 32;
guide.format.wrapText = true;
guide.format.verticalAlignment = "center";
for (const address of ["A4", "A6", "A10"]) {
  start.getRange(address).format.font = { name: font, size: 12, bold: true, color: navy };
}

const unitRows = [
  ["LACTAMOX", "LACTAMOX 125MG/31.25MG/5ML", "CAM SUR, 17 and 30 Aug 2018. Please enter the billed unit for each date.", ...Array(6).fill(null)],
  ["TRIVASC", "TRIVASC 35MG MR", "QUEZON, Jan 2021–Jun 2023. Please confirm tablets per box for this period.", ...Array(6).fill(null)],
  ...original.map(([family, label]) => [
    family, label,
    family === "BUPIRIGHT" ? "HOSPITAL on file as one ampoule per box. Reply only if you can confirm a different period or channel." : null,
    ...Array(6).fill(null),
  ]),
];
createForm(
  units,
  ["Product family", "Recorded product label", "Scope to check", "Billed unit", "Items per pack",
   "Item inside the pack", "Period or channel covered", "Evidence reference", "Notes"],
  unitRows, [22, 51, 54, 19, 18, 20, 24, 26, 30], 3, "UnitReplies",
);
units.tabColor = "#315B7D";
units.getRange(`D2:D${unitRows.length + 1}`).dataValidation = {
  rule: { type: "list", values: [
    "Piece", "Tablet", "Capsule", "Vial", "Ampoule", "Bottle", "Syringe", "Pair",
    "Box", "Pack", "Kit", "Set", "Roll", "Case", "Varies", "Other", "Unknown",
  ] },
};
units.getRange(`E2:E${unitRows.length + 1}`).setNumberFormat("0");
units.getRange("A2:I3").format.rowHeight = 35;

const genericRows = [
  ["CEPROTRON", "CEPROTRON 500MG"],
  ["CEPROTRON", "CEPROTRON 500MG TAB"],
  ["CEFZIME", "CEFZIME 750MG"],
  ["CEFZIME", "CEFZIME 750MG IM/IV"],
  ["SYVIR", "SYVIR 200MG"],
  ["SYVIR", "SYVIR 400"],
].map(row => [...row, ...Array(6).fill(null)]);
createForm(
  generic,
  ["Product family", "Recorded product label", "Active ingredient", "Strength", "Dosage form",
   "Manufacturer", "PH FDA registration number", "Pack photo or evidence reference"],
  genericRows, [22, 34, 34, 22, 24, 29, 27, 34], 2, "ProductNameReplies",
);
generic.tabColor = "#59758B";

const target = path.join(dir, "MedShield Product Verification.xlsx");
const out = await SpreadsheetFile.exportXlsx(workbook);
await out.save(target);
for (const [sheetName, range, file] of [
  ["Start here", "A1:A13", "preview_start.png"],
  ["Billed units", "A1:G7", "preview_units.png"],
  ["Generic names", "A1:G7", "preview_generic.png"],
]) {
  const preview = await workbook.render({ sheetName, range, scale: 1, format: "png" });
  await fs.writeFile(path.join(dir, file), new Uint8Array(await preview.arrayBuffer()));
}
console.log(`Saved form with ${unitRows.length} unit questions and ${genericRows.length} exact-label generic checks.`);
