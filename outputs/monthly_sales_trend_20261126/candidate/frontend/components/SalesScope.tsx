'use client'

import styles from './ItemizedPreview.module.css'

/** Decision 026: contracts are excluded everywhere, so the scope is a fixed label. */
export default function SalesScope(_props:{value?:'itemized';disabled?:boolean}) {
  return <div className={styles.scopeControl}>
    <strong>Itemized sales — contracts excluded</strong>
    <p id="salesScopeHelp">Contract lines are NDA extra sales and are excluded from all totals and analyses.</p>
  </div>
}
