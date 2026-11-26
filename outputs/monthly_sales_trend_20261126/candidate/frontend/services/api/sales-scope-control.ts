import type {User} from '@/lib/auth-tokens'
import type {ListenerRecord} from './dashboard-engine'
import {selectFinancialScope} from './financial-scope'

/** Decision 026: contract lines are NDA extra sales and are excluded everywhere; the scope is fixed, not selectable. */
export const SALES_SCOPE_LABEL='Sales'
const SCOPE_GUIDANCE='Recorded sales. NDA contract lines and lines without a product are excluded (decisions 026 and 029).'

/** Keep both presentations and the persistent KPI context on the same request state. */
export function updateSalesScopeStatus(root:HTMLElement,message:string,state:'loading'|'ready'|'unavailable'='ready') {
  root.querySelectorAll<HTMLElement>('[data-financial-scope-description]').forEach(node=>{node.textContent=message;node.dataset.scopeState=state})
  const status=root.querySelector<HTMLElement>('#salesScopeContextStatus')
  if(status) status.textContent=state==='loading'?'Loading…':state==='unavailable'?'Unavailable':''
}

/** Fixed scope label beside the filters and on the ledger page; there is no contract option to choose. */
export function installSalesScopeControl(root:HTMLElement,_listeners:ListenerRecord[],_user:User|null) {
  const content=root.querySelector('.content')
  const filters=root.querySelector('#filterBar')
  if(!content||!filters||root.querySelector('#salesScopeContext')) return
  selectFinancialScope('itemized')

  const ledger=document.createElement('div');ledger.className='sales-scope-control sales-scope-ledger dashboard-filter-panel'
  const description=document.createElement('p');description.id='salesScopeLedgerDescription'
  description.setAttribute('data-financial-scope-description','');description.setAttribute('role','status')
  description.textContent=SCOPE_GUIDANCE;description.dataset.scopeState='guidance'
  ledger.append(description)
  root.querySelector('#page-sales-data')?.prepend(ledger)

  // A sibling of the filters stays visible when those controls are collapsed.
  const context=document.createElement('div');context.id='salesScopeContext';context.className='financial-scope-context'
  context.setAttribute('role','group')
  context.setAttribute('aria-label','Sales scope')
  const status=document.createElement('span');status.id='salesScopeContextStatus';status.setAttribute('role','status')
  context.append(status);filters.after(context)
}
