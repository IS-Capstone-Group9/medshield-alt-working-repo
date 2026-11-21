import json

data = json.load(open('outputs/wp4_new_tournament_20261030/results.json'))
reports = data.get('reports', [])

# Lead 1 development
lead1_dev = [r for r in reports if r.get('lead_months') == 1 and r.get('stage') == 'development' and r.get('scored')]
lead1_dev.sort(key=lambda x: x['scored']['wape'])

print(f"=== LEAD 1 (1-MONTH AHEAD) DEVELOPMENT TOURNAMENT RESULTS (N=19) ===")
print(f"{'Model ID':<26} | {'WAPE (%)':<10} | {'MAE (PHP)':<15} | {'RMSE (PHP)':<15} | {'MASE':<8} | {'Bias (PHP)':<14}")
print("-" * 105)
for r in lead1_dev:
    s = r['scored']
    mase = r.get('common_scaled_error', {}).get('mase', 0)
    print(f"{r['model_id']:<26} | {s['wape']:<10.2f} | PHP {s['mae']:<10,.0f} | PHP {s['rmse']:<10,.0f} | {mase:<8.2f} | PHP {s['bias']:<10,.0f}")

# Lead 3 development
lead3_dev = [r for r in reports if r.get('lead_months') == 3 and r.get('stage') == 'development' and r.get('scored')]
lead3_dev.sort(key=lambda x: x['scored']['wape'])

print(f"\n=== LEAD 3 (3-MONTH AHEAD) DEVELOPMENT TOURNAMENT RESULTS (N=19) ===")
print(f"{'Model ID':<26} | {'WAPE (%)':<10} | {'MAE (PHP)':<15} | {'RMSE (PHP)':<15}")
print("-" * 75)
for r in lead3_dev[:8]:
    s = r['scored']
    print(f"{r['model_id']:<26} | {s['wape']:<10.2f} | PHP {s['mae']:<10,.0f} | PHP {s['rmse']:<10,.0f}")

# Lead 6 development
lead6_dev = [r for r in reports if r.get('lead_months') == 6 and r.get('stage') == 'development' and r.get('scored')]
lead6_dev.sort(key=lambda x: x['scored']['wape'])

print(f"\n=== LEAD 6 (6-MONTH AHEAD) DEVELOPMENT TOURNAMENT RESULTS (N=19) ===")
print(f"{'Model ID':<26} | {'WAPE (%)':<10} | {'MAE (PHP)':<15} | {'RMSE (PHP)':<15}")
print("-" * 75)
for r in lead6_dev[:8]:
    s = r['scored']
    print(f"{r['model_id']:<26} | {s['wape']:<10.2f} | PHP {s['mae']:<10,.0f} | PHP {s['rmse']:<10,.0f}")


