/** Guidance and early field feedback only. The gateway remains the authority for validation and allocation. */
export function installPlanningGuidance(page: HTMLElement, scenario: HTMLElement, stock: HTMLElement) {
  const style = document.createElement('style')
  style.textContent = `#page-inventory[data-planning-task="scenario"]>#planningSummary{display:none!important}
    #planningIntroBar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 16px;margin:8px 0 10px;padding:10px 14px;border:1px solid #e2e8f0;border-radius:10px;background:#f8fafc}
    #planningSteps{margin:0;padding-left:18px;display:flex;flex-wrap:wrap;gap:4px 20px;font-size:12.5px;line-height:1.5;color:#0f2a44;font-weight:500}
    #planningHelpDetails{font-size:12px;color:var(--text-secondary)}
    #planningHelpDetails summary{cursor:pointer;font-weight:600;color:#0f2a44}
    #planningInputHelp,#planningNextStep,#planningStockPurpose{font-size:12.5px;line-height:1.5;color:var(--text-secondary);margin:6px 0 0}#planningStockPurpose{color:inherit}
    #planningScenarioPanel table th:first-child,#planningScenarioPanel table td:first-child{position:sticky;left:0;background:var(--bg-card,#fff);z-index:1;box-shadow:1px 0 0 #e2e8f0}
    #planningInputErrors{margin:14px 0;padding:12px 16px;border:1px solid #c47878;border-radius:8px;background:#fff6f6;color:#7d2929;overflow-wrap:anywhere}
    #planningInputErrors[hidden],#planningReloadSource[hidden]{display:none!important}
    #planningInputErrors p{margin:0 0 8px;font-weight:600}#planningInputErrors ul{margin:0;padding-left:20px}
    #planningInputErrors button{background:transparent;border:0;padding:4px 0;font:inherit;color:inherit;text-align:left;text-decoration:underline;cursor:pointer}
    #planningScenarioPanel [aria-invalid="true"]{border-color:#a83c3c;outline:1px solid #a83c3c}
    #planningScenarioPanel .planning-field-error{display:block;max-width:24ch;font-size:12px;font-weight:400;line-height:1.5;color:#8b3030;margin-top:4px}
    #planningScenarioPanel button:focus-visible{outline:2px solid var(--accent);outline-offset:3px}`
  page.append(style)
  const introduction = document.createElement('div')
  introduction.id = 'planningIntroBar'
  introduction.innerHTML = '<ol id="planningSteps"><li>Set scope &amp; spending limit</li><li>Enter product demand, stock &amp; pack costs</li><li>Confirm assumptions &amp; calculate</li></ol><details id="planningHelpDetails"><summary>Input rules &amp; blank vs. zero help</summary><p id="planningInputHelp">All six product fields are required. Enter 0 for no stock, no reserve or no supplier packs; a blank is treated as unknown. Use the same unit for demand, stock and pack size. The starting spending limit is an editable example.</p></details>'
  scenario.querySelector('.chart-header')?.after(introduction)
  const stockPurpose = document.createElement('p'); stockPurpose.id = 'planningStockPurpose'
  stockPurpose.textContent = 'Review estimates from past sales. Amounts are in pesos; pack and unit references have their own review status.'
  stock.querySelector('h2')?.after(stockPurpose)
  const errors = document.createElement('div'); errors.id = 'planningInputErrors'; errors.hidden = true; errors.setAttribute('role', 'alert')
  scenario.querySelector('#planSolve')?.closest('.plan-controls')?.before(errors)
  const next = document.createElement('p'); next.id = 'planningNextStep'; next.setAttribute('role', 'status')
  const retry = document.createElement('button'); retry.id = 'planningReloadSource'; retry.type = 'button'; retry.className = 'btn btn-secondary'; retry.textContent = 'Reload product list'; retry.hidden = true
  scenario.querySelector('#planSourceStatus')?.after(next, retry)
  const reload = () => window.dispatchEvent(new CustomEvent('medshield:planning-change'))
  retry.addEventListener('click', reload)

  const marked = new Map<HTMLInputElement, {description: string | null; invalid: string | null}>()
  const clear = () => {
    for (const [input, previous] of marked) {
      const errorId = input.id + '-error'; scenario.querySelector('#' + CSS.escape(errorId))?.remove()
      for (const [attribute, value] of [['aria-describedby', previous.description], ['aria-invalid', previous.invalid]]) {
        if (value === null) input.removeAttribute(attribute!)
        else input.setAttribute(attribute!, value!)
      }
    }
    marked.clear(); errors.replaceChildren(); errors.hidden = true
  }
  const focus = (input: HTMLInputElement) => {
    for (let details = input.closest('details:not([open])'); details; details = input.closest('details:not([open])')) (details as HTMLDetailsElement).open = true
    input.focus(); input.scrollIntoView({block: 'center', inline: 'center'})
  }
  const validate = () => {
    clear()
    const issues: Array<{input: HTMLInputElement; label: string; message: string}> = []
    const add = (input: HTMLInputElement, label: string, message: string) => {
      if (!issues.some(issue => issue.input === input)) issues.push({input, label, message})
    }
    const numeric = (input: HTMLInputElement | null, label: string, minimum: number, maximum: number, integer = false) => {
      if (!input) return
      const number = Number(input.value)
      if (!input.value.trim() || input.validity.badInput || !Number.isFinite(number)) add(input, label, 'Enter a number; a blank is unknown.')
      else if (number < minimum || number > maximum || (integer && !Number.isSafeInteger(number))) add(input, label, `Enter ${integer ? 'a whole number' : 'a number'} from ${minimum.toLocaleString('en-PH')} to ${maximum.toLocaleString('en-PH')}.`)
    }
    numeric(scenario.querySelector('#planBudget'), 'Spending limit', 0, 1_000_000_000)
    const minimum = scenario.querySelector<HTMLInputElement>('#planMinimum')
    if (minimum?.value.trim()) numeric(minimum, 'Minimum demand covered', 0, 100)
    const fields: Record<string, [string, number, number, boolean]> = {
      demand: ['Demand for selected months', 1, 1_000_000_000, true], stock: ['Usable stock', 0, 1_000_000_000, true],
      reserve: ['Stock to keep in reserve', 0, 1_000_000_000, true], pack: ['Units per pack', 1, 1_000_000_000, true],
      pack_cost: ['Cost per pack', 0.01, 1_000_000_000, false], max_packs: ['Supplier limit', 0, 100_000, true],
    }
    for (const input of scenario.querySelectorAll<HTMLInputElement>('[data-plan-field]')) {
      const rule = fields[input.dataset.planField ?? '']
      if (rule) numeric(input, input.getAttribute('aria-label') ?? rule[0], rule[1], rule[2], rule[3])
    }
    for (const reserve of scenario.querySelectorAll<HTMLInputElement>('[data-plan-field="reserve"]')) {
      const stockInput = scenario.querySelector<HTMLInputElement>(`[data-plan-index="${reserve.dataset.planIndex}"][data-plan-field="stock"]`)
      if (reserve.value && stockInput?.value && Number(reserve.value) > Number(stockInput.value)) add(reserve, reserve.getAttribute('aria-label')!, 'Reserve cannot be more than usable stock.')
    }
    if (scenario.querySelector<HTMLSelectElement>('#planAllocationMethod')?.value === 'weighted') {
      const weights = ['Revenue', 'Growth', 'Outbreak'].map(name => scenario.querySelector<HTMLInputElement>('#plan' + name + 'Weight')!)
      weights.forEach((input, index) => numeric(input, ['Sales', 'Growth', 'Outbreak'][index] + ' priority weight', 0, 100, true))
      if (weights.every(input => input.value.trim() && !issues.some(issue => issue.input === input)) && weights.reduce((sum, input) => sum + Number(input.value), 0) !== 100) add(weights[0], 'Priority weights', 'Adjust the three weights so they add to 100%.')
      for (const [index, criterion] of ['revenue', 'growth', 'outbreak'].entries()) {
        for (const input of scenario.querySelectorAll<HTMLInputElement>(`[data-plan-field="${criterion}_score"]`)) {
          if (Number(weights[index].value) > 0 || input.value.trim()) numeric(input, input.getAttribute('aria-label')!, 0, 100, true)
        }
      }
    }
    const capacity = scenario.querySelector<HTMLInputElement>('#planPurchaseCapacity')!
    if (capacity.value.trim()) {
      numeric(capacity, 'Shared purchase cap', 0, 1_000_000_000, true)
      const unit = scenario.querySelector<HTMLInputElement>('#planCapacityUnit')!
      if (!unit.value.trim()) add(unit, 'Common unit label', 'Enter the shared product unit, such as ampoules.')
      for (const input of scenario.querySelectorAll<HTMLInputElement>('[data-plan-field="unit_label"]')) if (!input.value.trim() || input.value !== unit.value) add(input, input.getAttribute('aria-label')!, 'Use exactly the same unit label as the shared cap.')
    }
    const acknowledgment = scenario.querySelector<HTMLInputElement>('#planAcknowledged')!
    if (!acknowledgment.checked) add(acknowledgment, 'Confirm your assumptions', 'Review the inputs and tick the acknowledgment before calculating.')
    return issues
  }
  const captureSolve = (event: Event) => {
    if (!(event.target instanceof Element) || !event.target.closest('#planSolve')) return
    const issues = validate()
    if (!issues.length) return
    event.preventDefault(); event.stopImmediatePropagation()
    ;(window as unknown as {invalidatePlan?: () => void}).invalidatePlan?.()
    const title = document.createElement('p'); title.textContent = 'Check these inputs before calculating:'
    const list = document.createElement('ul')
    for (const [index, issue] of issues.entries()) {
      const input = issue.input; if (!input.id) input.id = 'planning-field-' + input.dataset.planIndex + '-' + input.dataset.planField
      marked.set(input, {description: input.getAttribute('aria-describedby'), invalid: input.getAttribute('aria-invalid')})
      const error = document.createElement('span'); error.id = input.id + '-error'; error.className = 'planning-field-error'; error.textContent = issue.message
      input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', [input.getAttribute('aria-describedby'), error.id].filter(Boolean).join(' ')); input.after(error)
      const row = document.createElement('li'), button = document.createElement('button'); button.type = 'button'; button.textContent = issue.label + ': ' + issue.message
      button.addEventListener('click', () => focus(input)); row.append(button); list.append(row)
      if (index === 0) focus(input)
    }
    errors.replaceChildren(title, list); errors.hidden = false
  }
  const refresh = () => {
    const state = scenario.querySelector<HTMLElement>('#planSummary')?.dataset.state
    if (marked.size && (state === 'loading' || state === 'unavailable' || [...marked.keys()].some(input => !input.isConnected))) clear()
    const solved = scenario.querySelector<HTMLButtonElement>('#planExport')?.disabled === false
    const message = state === 'unavailable' ? 'Reload the product list to continue. No scenario can be calculated without its source.'
      : state === 'loading' ? 'Loading the product list…'
      : solved ? 'Review the result, then export the scenario CSV. Editing an input clears this result.'
      : 'Enter the required inputs and confirm your assumptions, then calculate. Export becomes available after a valid result.'
    if (next.textContent !== message) next.textContent = message
    retry.hidden = state !== 'unavailable'
  }
  scenario.addEventListener('click', captureSolve, true)
  scenario.addEventListener('input', clear); scenario.addEventListener('change', clear)
  const observer = new MutationObserver(refresh)
  observer.observe(scenario, {childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'data-state']}); refresh()
  return () => {
    clear(); observer.disconnect(); scenario.removeEventListener('click', captureSolve, true)
    scenario.removeEventListener('input', clear); scenario.removeEventListener('change', clear); retry.removeEventListener('click', reload)
    introduction.remove(); stockPurpose.remove(); next.remove(); retry.remove(); errors.remove(); style.remove()
  }
}
