type McdaState = {
  salesWeight: number
  coverageWeight: number
}

const DEFAULT_WEIGHTS: McdaState = { salesWeight: 60, coverageWeight: 40 }

function applyWeightsToAreaRanking(state: McdaState) {
  const apply = (window as any).setAreaPriorityWeights
  if (typeof apply === 'function') apply(state.salesWeight, state.coverageWeight)
}

function removeAdvancedRankingPanel(root: HTMLElement) {
  const targets = new Set<HTMLElement>()
  const legacyPanel = root.querySelector('#mcdaWeightSurge')?.closest<HTMLElement>('.chart-card')
  if (legacyPanel) {
    const details = legacyPanel.closest<HTMLElement>('details')
    targets.add(details ?? legacyPanel)
  }
  const advanced = root.querySelector<HTMLElement>('#areaAdvancedSettings')
  if (advanced) targets.add(advanced)

  for (const el of targets) {
    const parent = el.parentElement
    el.remove()
    if (parent && parent.classList.contains('dashboard-supporting-evidence') && !parent.children.length) {
      parent.remove()
    }
  }
}

export function renderMcdaSensitivity(_root: HTMLElement) {
  applyWeightsToAreaRanking(DEFAULT_WEIGHTS)
}

export function installMcdaSensitivity(root: HTMLElement, _activeListeners: any[]) {
  removeAdvancedRankingPanel(root)
  ;(window as any).updateMcdaWeights = () => applyWeightsToAreaRanking(DEFAULT_WEIGHTS)
  ;(window as any).resetMcdaWeights = () => applyWeightsToAreaRanking(DEFAULT_WEIGHTS)
  applyWeightsToAreaRanking(DEFAULT_WEIGHTS)
}
