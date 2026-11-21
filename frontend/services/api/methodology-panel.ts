import {getJson} from './api-client'

type Status = 'done' | 'iterating' | 'waiting'
type Item = {title: string; did: string; pages: string[]; evidence: string[]; status: Status; next?: string}
type Step = {id: string; name: string; question: string; items: Item[]}
type Phase = Step & {semma?: Step[]}
type Methodology = {framework: string; recorded: string; phases: Phase[]; loops: {from: string; to: string; why: string; evidence: string}[]
  counts: Record<Status, number>; notes: string}

const PAGE_NAME: Record<string, string> = {overview: 'Overview', revenue: 'Sales Diagnostic', products: 'Product Prioritization', territory: 'Area Prioritization',
  forecast: 'Forecast Modeling', inventory: 'Prescriptive Planning', data: 'Data Source', 'sales-data': 'View Sales Data'}
const STATUS: Record<Status, {label: string; icon: string}> = {done: {label: 'Done', icon: '✓'}, iterating: {label: 'Going back a step', icon: '↻'}, waiting: {label: 'Waiting on a decision or data', icon: '…'}}
const RANK: Record<Status, number> = {done: 0, iterating: 1, waiting: 2}
const STYLE = `.mt-panel ol{list-style:none;margin:0;padding:0}
  .mt-panel .mt-strip{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:var(--space-2,8px);margin:var(--space-3,12px) 0}
  .mt-panel .mt-step{display:block;width:100%;white-space:normal;text-align:left;padding:var(--space-2,8px) var(--space-3,12px);border:1px solid var(--border-color,#d6dbe1);border-radius:8px;background:var(--surface,#fff);color:inherit;font:inherit;cursor:pointer}
  .medshield-root .content .mt-panel button.mt-step{height:auto !important;min-height:52px !important;padding-block:var(--space-2,8px) !important}
  .mt-panel .mt-step[aria-pressed="true"]{border-color:#1E3A5F;box-shadow:inset 0 0 0 1px #1E3A5F}
  .mt-panel .mt-step b{display:block;font-size:13px}.mt-panel .mt-step span{display:block;font-size:11px;color:var(--text-secondary)}
  .mt-panel .mt-num{font-size:11px;color:var(--text-secondary)}
  .mt-panel .mt-chip{display:inline-flex;gap:4px;align-items:center;padding:1px 8px;border-radius:999px;font-size:11px;font-weight:600;border:1px solid currentColor}
  .mt-panel .mt-chip.done{color:#276749}.mt-panel .mt-chip.iterating{color:#975A16}.mt-panel .mt-chip.waiting{color:#4A5568}
  .mt-panel .mt-item{border-top:1px solid var(--border-color,#e2e8f0);padding:var(--space-3,12px) 0}.mt-panel .mt-item h4{margin:0 0 4px;font-size:14px}
  .mt-panel .mt-item p{margin:4px 0;font-size:13px}.mt-panel code{font-size:11px;word-break:break-all}
  .mt-panel .mt-links{display:flex;flex-wrap:wrap;gap:var(--space-2,8px);margin-top:6px}
  .mt-panel .mt-links button{min-height:36px;padding:4px 10px;font:inherit;font-size:12px;border:1px solid #1E3A5F;border-radius:6px;background:transparent;color:#1E3A5F;cursor:pointer}
  .mt-panel h3{font-size:14px;margin:var(--space-4,16px) 0 var(--space-2,8px)}.mt-panel .mt-loops li{font-size:13px;margin:6px 0}`

/** Data Source page: the analysis mapped onto CRISP-DM with SEMMA inside Modeling (documentation registry, no analytical values). */
export function installMethodologyPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-data')
  if (!page) return () => {}
  const panel = document.createElement('section'); panel.className = 'chart-card mt-panel'; panel.id = 'methodologyPanel'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><h2 class="chart-title">How this analysis was built: CRISP-DM with SEMMA</h2>
    <p id="mtStatus" role="status">Open Data Source to load the methodology.</p>
    <div id="mtResult" hidden>
    <p class="analytical-finding" id="mtFinding"></p>
    <ol class="mt-strip" id="mtPhases" aria-label="CRISP-DM phases"></ol>
    <div id="mtSemmaWrap" hidden><h3>SEMMA steps inside Modeling</h3><ol class="mt-strip" id="mtSemma" aria-label="SEMMA steps"></ol></div>
    <div id="mtDetail" aria-live="polite"></div>
    <h3>Where the analysis went back a step</h3><ul class="mt-loops" id="mtLoops"></ul>
    <p class="chart-subtitle" id="mtNote"></p></div>`
  const lead = page.querySelector(':scope > .analytics-output-hub')
  if (lead) lead.after(panel); else page.prepend(panel)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const controller = new AbortController(); let disposed = false
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, ...kids: (Node | string)[]) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e }
  const chip = (s: Status) => el('span', {className: `mt-chip ${s}`}, el('span', {ariaHidden: 'true'}, STATUS[s].icon), STATUS[s].label)
  const worst = (items: Item[]) => items.reduce<Status>((w, i) => RANK[i.status] > RANK[w] ? i.status : w, 'done')

  const render = (d: Methodology) => {
    const phaseName = Object.fromEntries(d.phases.map(p => [p.id, p.name]))
    const showItems = (step: Step) => {
      const box = q('mtDetail'); box.replaceChildren(el('h3', {}, `${step.name}: ${step.question}`))
      for (const i of step.items) {
        const links = el('div', {className: 'mt-links'}, ...i.pages.map(p => { const b = el('button', {type: 'button'}, `Open ${PAGE_NAME[p] ?? p}`)
          b.addEventListener('click', () => root.querySelector<HTMLElement>(`[data-dashboard-page="${p}"]`)?.click()); return b }))
        box.append(el('div', {className: 'mt-item'}, el('h4', {}, i.title, ' ', chip(i.status)), el('p', {}, i.did),
          ...(i.next ? [el('p', {}, el('strong', {}, 'Next: '), i.next)] : []),
          el('p', {}, 'Evidence: ', ...i.evidence.flatMap((e, k) => [k ? ', ' : '', el('code', {}, e)])), links))
      }
    }
    const strip = (list: HTMLElement, steps: Step[], onPick: (s: Step, btn: HTMLButtonElement) => void, itemsOf: (s: Step) => Item[]) => {
      list.replaceChildren(...steps.map((s, k) => { const b = el('button', {type: 'button', className: 'mt-step'}, el('span', {className: 'mt-num'}, String(k + 1)), el('b', {}, s.name), el('span', {}, STATUS[worst(itemsOf(s))].icon + ' ' + STATUS[worst(itemsOf(s))].label))
        b.setAttribute('aria-pressed', 'false'); b.dataset.step = s.id
        b.addEventListener('click', () => { list.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); onPick(s, b) }); return el('li', {}, b) }))
    }
    const phaseItems = (p: Phase) => [...p.items, ...(p.semma ?? []).flatMap(s => s.items)]
    strip(q('mtPhases'), d.phases, s => {
      const p = s as Phase; q('mtSemmaWrap').hidden = !p.semma
      if (p.semma) { strip(q('mtSemma'), p.semma, st => showItems(st), st => st.items); q('mtSemma').querySelector<HTMLButtonElement>('button')?.click() }
      else showItems(p)
    }, s => phaseItems(s as Phase))
    q('mtLoops').replaceChildren(...d.loops.map(l => el('li', {}, el('strong', {}, `${phaseName[l.from]} → ${phaseName[l.to]}: `), l.why, ' ', el('code', {}, l.evidence))))
    const n = d.counts
    q('mtFinding').textContent = `The analysis follows the six CRISP-DM phases, with SEMMA's five steps inside Modeling. ${n.done} of ${n.done + n.iterating + n.waiting} parts are done; ${n.iterating} ${n.iterating === 1 ? 'is' : 'are'} going back a step and ${n.waiting} ${n.waiting === 1 ? 'is' : 'are'} waiting on a decision or data.`
    q('mtNote').textContent = `${d.framework}. ${d.notes} Recorded ${d.recorded}.`
    q('mtPhases').querySelector<HTMLButtonElement>('button')?.click()
    q('mtStatus').textContent = 'Methodology registry · documentation, not analytical results'
  }
  const load = () => {
    const s = q('mtStatus'); if (s.dataset.loaded === 'true' || s.dataset.loading === 'true') return
    s.dataset.loading = 'true'; s.textContent = 'Loading the methodology…'
    getJson<Methodology>('/api/methodology', {signal: controller.signal})
      .then(d => { if (disposed) return; render(d); q('mtResult').hidden = false; s.dataset.loaded = 'true' })
      .catch(() => { if (disposed || controller.signal.aborted) return; q('mtResult').hidden = true; s.textContent = 'Methodology unavailable. Reopen Data Source to retry.' })
      .finally(() => { delete s.dataset.loading })
  }
  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    if ((event.target as HTMLElement)?.closest?.('[data-dashboard-page]')?.getAttribute('data-dashboard-page') === 'data') load()
  }
  root.addEventListener('click', activate); root.addEventListener('keydown', activate)
  if (page.classList.contains('active')) load()
  return () => { disposed = true; controller.abort(); root.removeEventListener('click', activate); root.removeEventListener('keydown', activate); panel.remove() }
}
