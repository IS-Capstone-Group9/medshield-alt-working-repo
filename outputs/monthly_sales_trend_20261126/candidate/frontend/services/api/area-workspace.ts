const installations = new WeakMap<HTMLElement, () => void>()

/** Separate confirmed sales, interpreted history and seasonal planning without copying live nodes. */
export function installAreaWorkspace(root: HTMLElement) {
  installations.get(root)?.()
  const page = root.querySelector<HTMLElement>('#page-territory')
  const sales = page?.querySelector<HTMLElement>('#confirmedAreaReview')
  const history = page?.querySelector<HTMLElement>('#acWhere')
  const seasonal = page?.querySelector<HTMLElement>('#ewWarning')
  if (!page || !sales || !history || !seasonal) return () => {}

  const moves: Array<{ node: HTMLElement; marker: Comment }> = []
  const move = (node: HTMLElement, parent: HTMLElement) => {
    const marker = document.createComment('area workspace position')
    node.before(marker)
    moves.push({ node, marker })
    parent.append(node)
  }
  const tabs = document.createElement('div')
  tabs.className = 'dashboard-task-tabs area-task-tabs'
  tabs.setAttribute('role', 'tablist')
  tabs.setAttribute('aria-label', 'Area Prioritization views')
  const panels = ['summary', 'history', 'seasonal'].map(name => {
    const panel = document.createElement('section')
    panel.id = 'areaPanel-' + name
    panel.className = 'area-task-panel'
    panel.setAttribute('role', 'tabpanel')
    panel.setAttribute('aria-labelledby', 'areaTab-' + name)
    panel.tabIndex = 0
    return panel
  })
  const buttons = ['Sales summary', 'Sales history', 'Seasonal context'].map((label, index) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.id = panels[index].getAttribute('aria-labelledby')!
    button.textContent = label
    button.setAttribute('role', 'tab')
    button.setAttribute('aria-controls', panels[index].id)
    tabs.append(button)
    return button
  })
  const hub = page.querySelector(':scope > .analytics-output-hub')
  if (hub) hub.after(tabs)
  else page.prepend(tabs)
  page.append(...panels)
  move(sales, panels[0]); move(history, panels[1]); move(seasonal, panels[2])
  const advanced = page.querySelector<HTMLElement>('#areaAdvancedSettings')
  if (advanced) {
    const wrapper = advanced.parentElement
    move(wrapper?.parentElement === page && wrapper.classList.contains('dashboard-supporting-evidence') ? wrapper : advanced, panels[0])
  }

  let selected = 0, frame = 0, disposed = false
  const select = (index: number, focus = false) => {
    selected = index
    panels.forEach((panel, i) => { panel.hidden = i !== index })
    buttons.forEach((button, i) => {
      button.setAttribute('aria-selected', String(i === index))
      button.tabIndex = i === index ? 0 : -1
    })
    if (focus) buttons[index].focus()
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => window.dispatchEvent(new Event('resize')))
  }
  const click = (event: Event) => {
    const index = buttons.indexOf(event.target as HTMLButtonElement)
    if (index >= 0) select(index)
  }
  const keydown = (event: KeyboardEvent) => {
    if (!buttons.includes(event.target as HTMLButtonElement) || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    select(event.key === 'Home' ? 0 : event.key === 'End' ? 2 : (selected + (event.key === 'ArrowRight' ? 1 : 2)) % 3, true)
  }
  tabs.addEventListener('click', click)
  tabs.addEventListener('keydown', keydown)
  page.classList.add('area-workspace')
  select(0)
  const dispose = () => {
    if (disposed) return
    disposed = true
    cancelAnimationFrame(frame)
    tabs.removeEventListener('click', click)
    tabs.removeEventListener('keydown', keydown)
    moves.forEach(({ node, marker }) => marker.replaceWith(node))
    panels.forEach(panel => panel.remove())
    tabs.remove()
    page.classList.remove('area-workspace')
    if (installations.get(root) === dispose) installations.delete(root)
  }
  installations.set(root, dispose)
  return dispose
}
