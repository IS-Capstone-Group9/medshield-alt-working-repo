import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Workbook, SpreadsheetFile } from '@oai/artifact-tool';

const out = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(?:([A-Za-z]:))/, '$1'));
const root = path.resolve(out, '../..');
const sourcePath = path.join(root, 'outputs/routine_error_diagnosis_20261118/results.json');
const raw = await fs.readFile(sourcePath);
const source = JSON.parse(raw);
const header = (await fs.readFile(path.join(root, 'outputs/surge_signal_investigation_20261101/advance_events.csv'), 'utf8')).trim();
assert.equal(header.split(',').length, 12);
assert.equal(source.all_case_errors.length, 33);
const wb = Workbook.create();
const review = wb.worksheets.add('Forecast review');
const log = wb.worksheets.add('Order log');
const ink = '#19344C', amber = '#FFF2CC', muted = '#52697C';
const php = '#,##0.00;(#,##0.00);0.00';
const checks = [];
function check(label, actual, expected) { assert.equal(actual, expected, label); checks.push(label); }
function near(label, actual, expected, tolerance = 0.00001) { assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: ${actual} != ${expected}`); checks.push(label); }
function value(sheet, cell, v) { sheet.getRange(cell).values = [[v]]; }
function formula(sheet, cell, f) { sheet.getRange(cell).formulas = [[f]]; }
function row(sheet, at, values) { sheet.getRange(`A${at}`).writeValues([values]); }
function style(sheet, range, fill) { const r = sheet.getRange(range); r.format.fill = fill; r.format.font = { name: 'Arial', size: 10, color: '#FFFFFF', bold: true }; r.format.wrapText = true; r.format.horizontalAlignment = 'center'; }
for (const [s, range] of [[review, 'A1:H91'], [log, 'A1:M32']]) {
  s.showGridLines = false;
  s.getRange(range).format.font = { name: 'Arial', size: 10, color: ink };
  s.getRange(range).format.rowHeight = 24;
  s.getRange(range).format.verticalAlignment = 'center';
}
const reviewWidths = [110, 240, 155, 185, 130, 120, 170, 390];
reviewWidths.forEach((width, i) => review.getRangeByIndexes(0, i, 91, 1).format.columnWidthPx = width);
review.tabColor = ink;
value(review, 'A2', 'Routine sales forecast review');
review.getRange('A2').format.font = { name: 'Arial', size: 15, bold: true, color: ink };
value(review, 'A3', '33 one-month targets, Jan 2024–Sep 2026. Net PHP. mean_6 uses the preceding six recorded months.');
review.getRange('A3').format.font = { name: 'Arial', size: 10, italic: true, color: muted };
value(review, 'A5', 'WAPE'); formula(review, 'B5', '=SUM(E49:E81)/SUM(B49:B81)');
value(review, 'D5', 'Top-five share of all error'); formula(review, 'E5', '=SUM(D9:D13)/SUM(E49:E81)');
review.getRange('B5').setNumberFormat('0.00%'); review.getRange('E5').setNumberFormat('0.00%');
review.getRange('A5:H5').format.font.bold = true;
row(review, 8, ['Month', 'Actual PHP', 'mean_6 PHP', 'Absolute error PHP', 'Share of all error', 'Documents', 'Largest recorded day', 'Day share of routine sales']);
style(review, 'A8:H8', ink); review.getRange('A8:H8').format.rowHeight = 38;
source.findings.forEach((f, i) => {
  const r = i + 9;
  row(review, r, [new Date(`${f.period}-01T00:00:00Z`), Number(f.actual_php), Number(f.prediction_php), null, null, Number(f.routine_document_summary.documents), new Date(`${f.period}-${String(f.top_routine_delivery_days[0].delivery_day).padStart(2, '0')}T00:00:00Z`), Number(f.top_day_share_of_routine_pct) / 100]);
  formula(review, `D${r}`, `=ABS(B${r}-C${r})`);
  formula(review, `E${r}`, `=D${r}/SUM($E$49:$E$81)`);
  near(`${f.period} source error`, Math.abs(Number(f.actual_php) - Number(f.prediction_php)), Number(f.absolute_error_php));
  near(`${f.period} signed buyer reconciliation`, f.buyer_contributions.reduce((s, x) => s + Number(x.contribution_to_underforecast_php), 0), Number(f.underforecast_php));
});
review.getRange('A9:A13').setNumberFormat('mmm-yy');
review.getRange('B9:D14').setNumberFormat(php); review.getRange('E9:E14').setNumberFormat('0.0%');
review.getRange('G9:G13').setNumberFormat('yyyy-mm-dd'); review.getRange('H9:H13').setNumberFormat('0.0%');
value(review, 'A14', 'Five months');
for (const c of ['B', 'C', 'D', 'E']) formula(review, `${c}14`, `=SUM(${c}9:${c}13)`);
review.getRange('A14:H14').format.font.bold = true;
value(review, 'A15', 'Government/Hospital buyer-label increases account for nearly all five net misses, with offsets elsewhere. These labels are not customer IDs.');
value(review, 'A16', 'Routine means recorded documents below ₱500,000. It does not establish steady or repeat demand. Standalone contracts are excluded.');
value(review, 'A17', 'All sales spikes remain in evaluation. Source status and date concentration are review clues, not proof of errors or advance knowledge.');
row(review, 19, ['Month', 'Source question', 'Answer', 'Evidence ID', 'Reviewer', 'Reviewed on', 'Review status', 'Observed cue / follow-up']);
style(review, 'A19:H19', ink); review.getRange('A19:H19').format.rowHeight = 34;
const questions = ['Genuine recorded sales?', 'Correct delivery month?', 'Consistent export coverage?', 'Known before forecast issue?'];
const rows = [];
source.findings.forEach((f, i) => {
  const top = f.top_routine_delivery_days[0];
  const cues = [
    `${f.routine_document_summary.documents} documents vs ${Number(f.reference_mean_routine_documents).toFixed(1)} prior-six average. Check source records.`,
    `${Number(f.top_day_share_of_routine_pct).toFixed(1)}% on ${f.period}-${String(top.delivery_day).padStart(2, '0')}. Confirm delivery vs posting date.`,
    `${f.unreviewed_routine_lines}/${f.routine_lines} lines unreviewed. Status alone does not prove incomplete coverage.`,
    'No issue-time order archive found. A later recollection cannot establish earlier forecast access.'
  ];
  questions.forEach((q, j) => rows.push([new Date(`${f.period}-01T00:00:00Z`), q, null, null, null, null, null, cues[j]]));
});
review.getRange('A20:H39').values = rows;
review.getRange('A20:A39').setNumberFormat('mmm-yy'); review.getRange('F20:F39').setNumberFormat('yyyy-mm-dd');
review.getRange('C20:F39').format.fill = amber;
review.getRange('C20:F39').format.font.color = '#2059A6';
review.getRange('H20:H39').format.wrapText = true;
review.getRange('A20:H39').format.rowHeight = 42;
review.getRange('C20:C39').dataValidation = { rule: { type: 'list', values: ['Yes', 'No', 'Unknown'] } };
for (let r = 20; r <= 39; r++) formula(review, `G${r}`, `=IF(OR(C${r}="",C${r}="Unknown",D${r}="",E${r}="",F${r}=""),"Pending",IF(OR(AND(C${r}<>"Yes",C${r}<>"No"),NOT(ISNUMBER(F${r}))),"Check entry",IF(AND(C${r}="No",B${r}<>"Known before forecast issue?"),"Needs follow-up","Reviewed")))`);
review.getRange('G20:G39').conditionalFormats.add('containsText', { text: 'Needs follow-up', format: { fill: '#FCE4D6', font: { color: '#9C2B21' } } });
value(review, 'A41', 'Amber cells need Sales / source-steward replies. Use anonymous evidence references. Retain originals and record corrections through the controlled pipeline.');
value(review, 'A42', 'A reviewed answer is not approval to alter data. New forecasts need matching issue-time evidence, registration and untouched outcomes.');
value(review, 'A44', 'Source');
value(review, 'B44', 'Read-only Gold diagnosis captured 18 Nov 2026. Delivery records establish recorded sales, not order availability.');
value(review, 'A45', 'Dataset ID'); value(review, 'B45', source.source.dataset_id);
value(review, 'A46', 'Fact table v0'); value(review, 'B46', source.source.fact_table);
row(review, 48, ['Month', 'Actual PHP', 'mean_6 PHP', 'Actual − forecast PHP', 'Absolute error PHP']);
style(review, 'A48:E48', '#52697C'); review.getRange('A48:E48').format.rowHeight = 36;
source.all_case_errors.forEach((f, i) => {
  const r = i + 49;
  row(review, r, [new Date(`${f.period}-01T00:00:00Z`), Number(f.actual_php), Number(f.prediction_php)]);
  formula(review, `D${r}`, `=B${r}-C${r}`); formula(review, `E${r}`, `=ABS(D${r})`);
});
review.getRange('A49:A81').setNumberFormat('mmm-yy'); review.getRange('B49:E84').setNumberFormat(php);
value(review, 'A84', 'All 33 months');
for (const c of ['B', 'C', 'D', 'E']) formula(review, `${c}84`, `=SUM(${c}49:${c}81)`);
value(review, 'A86', 'Source policy'); value(review, 'B86', source.source.policy_version);
value(review, 'A87', 'Open replies'); formula(review, 'B87', '=20-COUNTIFS(G20:G39,"Reviewed")');
review.freezePanes.freezeRows(8);

const logWidths = [155, 75, 200, 200, 135, 330, 150, 190, 120, 120, 130, 160, 180];
logWidths.forEach((width, i) => log.getRangeByIndexes(0, i, 32, 1).format.columnWidthPx = width);
value(log, 'A2', 'Dated aggregate order log');
log.getRange('A2').format.font = { name: 'Arial', size: 15, bold: true, color: ink };
formula(log, 'A3', '=IF(B5=0,"No order records supplied. Blank log means unknown order availability, not zero orders.","Entries captured. Archive coverage and operator receipt still require separate verification.")');
value(log, 'A5', 'Entry count'); formula(log, 'B5', '=COUNTA(A13:A32)');
value(log, 'C5', 'Verify source coverage and operator receipt separately before model use.');
value(log, 'A6', 'Use a stable anonymous event ID. Append a higher revision for every change. Do not overwrite earlier revisions.');
value(log, 'A7', 'Enter known_at and captured_at as real dates/times in Asia/Manila (+08:00). Never backdate captured_at.');
value(log, 'A8', 'Reschedule: append a confirmed revision with the new planned month. Cancellation: append a cancelled revision.');
value(log, 'A9', 'Amount must match net itemized PHP. No customer names or confidential product details are needed. Keep evidence under source-owner custody.');
value(log, 'A10', 'Existing CSV scope: original_itemized_sales_contracts_excluded. A routine-only test needs separately verified compatible scope and coverage.');
const fields = header.split(',');
row(log, 12, [...fields, 'Entry review']); style(log, 'A12:M12', ink); log.getRange('A12:M12').format.rowHeight = 44;
log.getRange('A13:L32').format.fill = amber; log.getRange('A13:L32').format.font.color = '#2059A6';
log.getRange('A13:A32').setNumberFormat('@'); log.getRange('H13:H32').setNumberFormat('@');
log.getRange('B13:B32').setNumberFormat('0'); log.getRange('C13:D32').setNumberFormat('yyyy-mm-dd hh:mm:ss"+08:00"');
log.getRange('E13:E32').setNumberFormat('yyyy-mm'); log.getRange('L13:L32').setNumberFormat(php);
for (const c of ['I', 'J']) log.getRange(`${c}13:${c}32`).dataValidation = { rule: { type: 'list', values: ['true', 'false'] } };
log.getRange('G13:G32').dataValidation = { rule: { type: 'list', values: ['confirmed_order'] } };
log.getRange('K13:K32').dataValidation = { rule: { type: 'list', values: ['confirmed', 'cancelled'] } };
for (let r = 13; r <= 32; r++) formula(log, `M${r}`, `=IF(COUNTA(A${r}:L${r})=0,"",IF(COUNTBLANK(A${r}:L${r})>0,"Incomplete",IF(COUNTIFS($A$13:$A$32,A${r},$B$13:$B$32,B${r})>1,"Duplicate revision",IF(OR(NOT(ISNUMBER(B${r})),NOT(ISNUMBER(C${r})),NOT(ISNUMBER(D${r})),NOT(ISNUMBER(E${r})),NOT(ISNUMBER(L${r}))),"Check values",IF(OR(B${r}<1,B${r}<>INT(B${r}),C${r}<1,D${r}<1,E${r}<1,C${r}>2958465,D${r}>2958465,E${r}>2958465),"Check values",IF(OR(D${r}<C${r},DAY(E${r})<>1,L${r}<0),"Check values",IF(OR(G${r}<>"confirmed_order",I${r}<>"true",J${r}<>"true",AND(K${r}<>"confirmed",K${r}<>"cancelled")),"Verify evidence",IF(F${r}<>"original_itemized_sales_contracts_excluded","Scope review","Record captured"))))))))`);
log.getRange('M13:M32').conditionalFormats.add('containsText', { text: 'Duplicate', format: { fill: '#FCE4D6', font: { color: '#9C2B21' } } });
log.tables.add('A12:M32', true, 'AdvanceOrderLog');
log.freezePanes.freezeRows(12); log.freezePanes.freezeColumns(2);

// Disposable edits exercise the workflow, then restore every input before export.
check('empty log count', log.getRange('B5').values[0][0], 0);
check('empty log status', log.getRange('M13').values[0][0], '');
check('pending Sales review', review.getRange('G20').values[0][0], 'Pending');
value(review, 'C20', 'Yes'); check('answer alone stays pending', review.getRange('G20').values[0][0], 'Pending');
review.getRange('D20:F20').values = [['TEST_EVIDENCE', 'TEST_REVIEWER', new Date('2026-11-18T00:00:00Z')]];
check('complete source response', review.getRange('G20').values[0][0], 'Reviewed');
check('remaining responses update', review.getRange('B87').values[0][0], 19);
value(review, 'C20', 'No'); check('source discrepancy visible', review.getRange('G20').values[0][0], 'Needs follow-up');
review.getRange('C20:F20').clear({ applyTo: 'contents' });
review.getRange('C23:F23').values = [['No', 'TEST_EVIDENCE', 'TEST_REVIEWER', new Date('2026-11-18T00:00:00Z')]];
check('no advance knowledge is a valid reviewed answer', review.getRange('G23').values[0][0], 'Reviewed');
review.getRange('C23:F23').clear({ applyTo: 'contents' });
const fixture = ['TEST_EVENT', 1, new Date('2026-11-18T02:00:00Z'), new Date('2026-11-18T03:00:00Z'), new Date('2027-01-01T00:00:00Z'), 'original_itemized_sales_contracts_excluded', 'confirmed_order', 'TEST_SOURCE', 'true', 'true', 'confirmed', 0];
log.getRange('A13:L13').values = [fixture];
check('genuine zero preserved', log.getRange('M13').values[0][0], 'Record captured');
check('entry guidance responds to input', log.getRange('A3').values[0][0].startsWith('Entries captured.'), true);
value(log, 'B13', 'not-a-revision'); check('text revision exposed without formula error', log.getRange('M13').values[0][0], 'Check values');
log.getRange('A13:L13').values = [fixture];
value(log, 'E13', 'not-a-date'); check('text month exposed without formula error', log.getRange('M13').values[0][0], 'Check values');
log.getRange('A13:L13').values = [fixture];
value(log, 'L13', null); check('missing amount not zero', log.getRange('M13').values[0][0], 'Incomplete');
log.getRange('A13:L13').values = [fixture]; log.getRange('A14:L14').values = [fixture];
check('duplicate revision first row', log.getRange('M13').values[0][0], 'Duplicate revision');
check('duplicate revision second row', log.getRange('M14').values[0][0], 'Duplicate revision');
value(log, 'B14', 2); value(log, 'K14', 'cancelled'); check('cancellation revision retained', log.getRange('M14').values[0][0], 'Record captured');
value(log, 'D13', new Date('2026-11-18T01:00:00Z')); check('backdated capture rejected', log.getRange('M13').values[0][0], 'Check values');
log.getRange('A13:L14').clear({ applyTo: 'contents' });
wb.recalculate();
near('WAPE recomputation', review.getRange('B5').values[0][0] * 100, Number(source.wape_pct));
near('top-five share recomputation', review.getRange('E5').values[0][0] * 100, Number(source.top_five_absolute_error_share_pct));
check('all Sales responses restored', review.getRange('B87').values[0][0], 20);
check('order log restored blank', log.getRange('B5').values[0][0], 0);
const errors = await wb.inspect({ kind: 'match', searchTerm: '#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!|#SPILL!|#CALC!', options: { useRegex: true, maxResults: 30 }, maxChars: 2000 });
await fs.writeFile(path.join(out, 'formula-scan.ndjson'), errors.ndjson);
console.log(errors.ndjson);
await fs.writeFile(path.join(out, 'inspection.ndjson'), (await wb.inspect({ kind: 'table', range: "'Forecast review'!A5:H14", include: 'values,formulas', tableMaxRows: 10, tableMaxCols: 8, maxChars: 6000 })).ndjson);
for (const [sheetName, range, name] of [['Forecast review', 'A1:H17', 'review_summary'], ['Forecast review', 'A19:H27', 'review_responses'], ['Forecast review', 'A44:E55', 'review_source'], ['Order log', 'A1:F17', 'orders_dates'], ['Order log', 'G12:M17', 'orders_evidence']]) {
  const preview = await wb.render({ sheetName, range, scale: 1, format: 'png' });
  await fs.writeFile(path.join(out, `${name}.png`), new Uint8Array(await preview.arrayBuffer()));
}
const filename = 'Forecast review and dated order log.xlsx';
await (await SpreadsheetFile.exportXlsx(wb)).save(path.join(out, filename));
await fs.writeFile(path.join(out, 'advance_events.csv'), header + '\n');
await fs.writeFile(path.join(out, 'verification.json'), JSON.stringify({ status: 'passed', assertions: checks.length, checks, source_sha256: createHash('sha256').update(raw).digest('hex'), source: source.source, sales_responses_entered: 0, order_records_entered: 0, archive_complete: false, forecast_fitted: false, runtime_changed: false, native_excel_verified: false, future_validation_performed: false }, null, 2) + '\n');
console.log(JSON.stringify({ workbook: filename, assertions: checks.length, wape_pct: review.getRange('B5').values[0][0] * 100, top_five_error_share_pct: review.getRange('E5').values[0][0] * 100, sales_questions: 20, order_records: 0 }));
