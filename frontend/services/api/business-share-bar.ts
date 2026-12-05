/** A percentage of an explicit whole; unavailable is never painted as zero. */
export function businessShareBar(value: number | null, color: string) {
  const valid = typeof value === 'number' && Number.isFinite(value)
  const within = valid && value >= 0 && value <= 100
  return `<div class="business-share"><span>Large-order share of this item's sales</span><strong>${valid ? value.toFixed(1) + '%' : 'Unavailable'}</strong>${within ? `<div class="business-share-track" role="meter" aria-label="Large-order share of this item's sales" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${value}"><i style="width:${value}%;background:${color}"></i></div><small>0%<span>100%</span></small>` : '<small>No valid 0–100% basis for a bar</small>'}</div>`
}
