import '../../backend/node_modules/dotenv/config'
import {readActiveIngredientDemand} from '../../backend/src/activeIngredientDemand'
readActiveIngredientDemand().then(d => console.log(JSON.stringify({resolved_all: d.resolved_pct_all_years.toFixed(1), resolved_latest: d.resolved_pct_latest_year.toFixed(1), latest: d.latest_year, n: d.distinct_ingredients,
  top: d.ingredients.slice(0, 8).map(i => `${i.generic_inn} ${(i.net_php_all_years / 1e6).toFixed(1)}M`)}, null, 1))).catch(e => { console.error('ERR', e.message); process.exit(1) })
