import { parseCsvRecords, normalizeCsvHeader, extractCsvYear } from '@/lib/utils/csv-parser'

export const CSV_TABLE_PAGE_SIZE = 25
export const CSV_TABLE_MAX_BYTES = 10 * 1024 * 1024
export const CSV_TABLE_MAX_ROWS = 50_000
export const CSV_TABLE_MAX_COLUMNS = 50

export type CsvTableRow = {
  values: string[]
  year: string | null
}

export type CsvTableState = {
  fileName: string
  headers: string[]
  rows: CsvTableRow[]
  selectedYear: string
  search: string
  page: number
}

export function renderUploadedDataTable(root: HTMLElement, state: CsvTableState) {
  const table = root.querySelector<HTMLTableElement>('#uploadedDataTable')
  const status = root.querySelector<HTMLElement>('#uploadedDataStatus')
  const pageLabel = root.querySelector<HTMLElement>('#uploadedDataPage')
  const previous = root.querySelector<HTMLButtonElement>('#uploadedDataPrevious')
  const next = root.querySelector<HTMLButtonElement>('#uploadedDataNext')
  if (!table || !status || !pageLabel || !previous || !next) return

  const search = state.search.trim().toLowerCase()
  const filteredRows = state.rows.filter((row) => {
    if (state.selectedYear !== 'all' && row.year !== state.selectedYear) return false
    return !search || row.values.some((value) => value.toLowerCase().includes(search))
  })
  const pageCount = Math.max(1, Math.ceil(filteredRows.length / CSV_TABLE_PAGE_SIZE))
  state.page = Math.min(Math.max(state.page, 1), pageCount)
  const firstIndex = (state.page - 1) * CSV_TABLE_PAGE_SIZE
  const pageRows = filteredRows.slice(firstIndex, firstIndex + CSV_TABLE_PAGE_SIZE)

  table.replaceChildren()
  const head = table.createTHead()
  const headerRow = head.insertRow()
  for (const header of state.headers) {
    const cell = document.createElement('th')
    cell.scope = 'col'
    cell.textContent = header
    headerRow.appendChild(cell)
  }

  const body = table.createTBody()
  if (!pageRows.length) {
    const row = body.insertRow()
    const cell = row.insertCell()
    cell.colSpan = state.headers.length
    cell.className = 'uploaded-data-empty'
    cell.textContent = 'No rows match the selected year and search.'
  } else {
    for (const csvRow of pageRows) {
      const row = body.insertRow()
      for (const value of csvRow.values) {
        const cell = row.insertCell()
        cell.textContent = value || '-'
      }
    }
  }

  const visibleStart = filteredRows.length ? firstIndex + 1 : 0
  const visibleEnd = Math.min(firstIndex + CSV_TABLE_PAGE_SIZE, filteredRows.length)
  status.style.color = ''
  status.textContent = `Showing ${visibleStart}-${visibleEnd} of ${filteredRows.length.toLocaleString()} rows.`
  pageLabel.textContent = `Page ${filteredRows.length ? state.page : 0} of ${filteredRows.length ? pageCount : 0}`
  previous.disabled = state.page <= 1 || !filteredRows.length
  next.disabled = state.page >= pageCount || !filteredRows.length
}

export async function loadUploadedCsvTable(root: HTMLElement, file: File, state: CsvTableState, signal?: AbortSignal) {
  if (file.size > CSV_TABLE_MAX_BYTES) {
    const size = (file.size / (1024 * 1024)).toLocaleString('en-PH', { maximumFractionDigits: 2 })
    throw new Error(`File size: ${size} MiB (${file.size.toLocaleString('en-PH')} bytes). Preview accepts up to 10 MiB. Keep the downloaded file or narrow the sales filters and download a smaller CSV.`)
  }

  const content = await file.text()
  signal?.throwIfAborted()
  const records = parseCsvRecords(content)
  if (records.length < 2) throw new Error('CSV must contain a header and at least one data row.')

  const headers = records[0].map(normalizeCsvHeader)
  if (headers.length > CSV_TABLE_MAX_COLUMNS) {
    throw new Error(`CSV has more than ${CSV_TABLE_MAX_COLUMNS} columns.`)
  }

  const dataRecords = records.slice(1)
  if (dataRecords.length > CSV_TABLE_MAX_ROWS) {
    throw new Error(`CSV has more than ${CSV_TABLE_MAX_ROWS.toLocaleString()} rows.`)
  }

  state.fileName = file.name
  state.headers = headers
  state.rows = dataRecords.map((record) => {
    const values = headers.map((_, index) => record[index] ?? '')
    return { values, year: extractCsvYear(headers, values) }
  })
  state.selectedYear = 'all'
  state.search = ''
  state.page = 1

  const years = Array.from(
    new Set(state.rows.map((row) => row.year).filter((year): year is string => Boolean(year))),
  ).sort((left, right) => Number(right) - Number(left))
  
  const yearSelect = root.querySelector<HTMLSelectElement>('#uploadedDataYear')
  const searchInput = root.querySelector<HTMLInputElement>('#uploadedDataSearch')
  const fileLabel = root.querySelector<HTMLElement>('#uploadedDataFile')

  if (yearSelect) {
    yearSelect.replaceChildren(new Option('All Years', 'all'))
    for (const year of years) yearSelect.add(new Option(year, year))
    yearSelect.disabled = false
    yearSelect.value = 'all'
  }
  if (searchInput) {
    searchInput.disabled = false
    searchInput.value = ''
  }
  if (fileLabel) fileLabel.textContent = `${file.name} - ${state.rows.length.toLocaleString()} rows`

  renderUploadedDataTable(root, state)
}

/** Inspect a local file separately from the Gold ledger and Databricks intake. */
export function installLocalCsvPreview(root: HTMLElement) {
  const ledger = root.querySelector('#salesDataEvidence')
  if (!ledger) return () => {}

  const panel = document.createElement('details')
  panel.className = 'sales-evidence-details'
  panel.innerHTML = `<summary>Preview a downloaded CSV</summary>
    <div class="sales-evidence-body">
      <p>Files stay in this browser. The preview is separate from the sales ledger and accepts files up to 10 MiB.</p>
      <button type="button" id="localCsvLedger" class="sales-secondary-button">Return to sales transactions</button>
      <div class="uploaded-data-field"><label for="localCsvFile">CSV file</label><input id="localCsvFile" type="file" accept=".csv,text/csv"></div>
      <p id="uploadedDataStatus" role="status"></p>
      <div id="localCsvResult" hidden>
        <p id="uploadedDataFile"></p>
        <div class="uploaded-data-toolbar">
          <div class="uploaded-data-field"><label for="uploadedDataYear">Preview year</label><select id="uploadedDataYear"></select></div>
          <div class="uploaded-data-field"><label for="uploadedDataSearch">Search preview</label><input id="uploadedDataSearch" type="search"></div>
        </div>
        <div class="uploaded-data-table-wrap" tabindex="0" role="region" aria-label="Local CSV preview"><table class="uploaded-data-table" id="uploadedDataTable"></table></div>
        <div class="uploaded-data-pagination">
          <button type="button" id="uploadedDataPrevious" class="uploaded-data-page-button">Previous preview page</button>
          <span id="uploadedDataPage"></span>
          <button type="button" id="uploadedDataNext" class="uploaded-data-page-button">Next preview page</button>
        </div>
      </div>
    </div>`
  ledger.after(panel)

  const fileInput = panel.querySelector<HTMLInputElement>('#localCsvFile')!
  const result = panel.querySelector<HTMLElement>('#localCsvResult')!
  const status = panel.querySelector<HTMLElement>('#uploadedDataStatus')!
  const year = panel.querySelector<HTMLSelectElement>('#uploadedDataYear')!
  const search = panel.querySelector<HTMLInputElement>('#uploadedDataSearch')!
  const state: CsvTableState = { fileName: '', headers: [], rows: [], selectedYear: 'all', search: '', page: 1 }
  let request: AbortController | undefined
  fileInput.onchange = async () => {
    request?.abort()
    const file = fileInput.files?.[0]
    result.hidden = true
    panel.querySelector('#uploadedDataTable')?.replaceChildren()
    state.rows = []
    status.textContent = ''
    if (!file) return
    const controller = new AbortController()
    request = controller
    status.textContent = 'Reading the local CSV…'
    try {
      await loadUploadedCsvTable(panel, file, state, controller.signal)
      if (!controller.signal.aborted) result.hidden = false
    } catch (error) {
      if (!controller.signal.aborted) status.textContent = error instanceof Error ? error.message : 'The CSV could not be read.'
    }
  }
  const applyFilters = () => {
    state.search = search.value
    state.selectedYear = year.value
    state.page = 1
    renderUploadedDataTable(panel, state)
  }
  year.onchange = applyFilters
  search.oninput = applyFilters
  for (const [id, delta] of [['uploadedDataPrevious', -1], ['uploadedDataNext', 1]] as const) {
    panel.querySelector<HTMLButtonElement>('#' + id)!.onclick = () => {
      state.page += delta
      renderUploadedDataTable(panel, state)
    }
  }
  panel.querySelector<HTMLButtonElement>('#localCsvLedger')!.onclick = () => {
    root.querySelector<HTMLButtonElement>('#salesRecordsTab-transactions')?.click()
    root.querySelector<HTMLElement>('#salesDataTableWrap')?.focus()
  }
  return () => {
    request?.abort()
    panel.remove()
  }
}
