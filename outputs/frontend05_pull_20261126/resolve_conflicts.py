"""Resolve reviewed stash overlaps without discarding either feature set."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[2]
BLOCK = re.compile(r"^<<<<<<< Updated upstream\n(.*?)^=======\n(.*?)^>>>>>>> Stashed changes\n", re.M | re.S)


def resolve(name, count, choose):
    path = ROOT / name
    original = path.read_bytes()
    text = original.decode("utf-8").replace("\r\n", "\n")
    blocks = list(BLOCK.finditer(text))
    assert len(blocks) == count, (name, len(blocks), count)
    index = iter(range(count))
    result = BLOCK.sub(lambda match: choose(next(index), *match.groups()), text)
    assert not re.search(r"^(<<<<<<<|=======|>>>>>>>)", result, re.M), name
    newline = "\r\n" if b"\r\n" in original else "\n"
    path.write_bytes(result.replace("\n", newline).encode("utf-8"))
    print(f"Resolved {name}: {count} reviewed blocks")


resolve("docs/CURRENT_STATE.md", 1, lambda i, upstream, local: local + "\n" + upstream)
# Each side adds an independent media query at the same old closing brace.
resolve("frontend/app/overrides.css", 1, lambda i, upstream, local: upstream + "}\n\n" + local)


def planning_test(index, upstream, local):
    wait = "  await expect(page.locator('#planInputs tbody tr')).toHaveCount(1)\n"
    if index == 0:
        anchor = "  await page.locator('[data-dashboard-page=\"inventory\"]').click()\n}\n"
        assert anchor in upstream
        return upstream.replace(anchor, anchor[:-2] + wait + "}\n", 1)
    return upstream + wait


resolve("frontend/e2e/planning-workspace.spec.ts", 2, planning_test)
resolve("frontend/e2e/product-page-layout.spec.ts", 1,
        lambda i, upstream, local: local.replace(".pp-kpi dd').nth(1)", ".pp-kpi dd:not(.pp-note)').nth(1)"))
# Keep the incoming page identity and its newly added planning features.
resolve("frontend/services/api/dashboard-enhancement-listeners.ts", 1, lambda i, upstream, local: upstream)
resolve("frontend/services/api/delivery-area-panel.ts", 1,
        lambda i, upstream, local: upstream.replace("<details><summary>Coverage across all delivery areas", '<details id="deliveryAreaCoverageDetails"><summary>Coverage across all delivery areas')
        .replace("Compare recorded sales in pesos by delivery area.</p>", "Compare recorded sales in pesos by delivery area. All buyers; independent area and period controls. PHP sales are not medicine-unit demand.</p>"))
resolve("frontend/services/api/planning-summary-panel.ts", 1,
        lambda i, upstream, local: upstream.replace("page.querySelector('.planning-task-tabs') ?? page.querySelector('#stockPolicy')", "page.querySelector('#stockPolicy') ?? page.querySelector('.planning-task-tabs')"))


def movement(index, upstream, local):
    # Preserve the local finding and the new upstream parent layout.
    return local.split("    const comparison =", 1)[0] + "    const trend =" + upstream.split("    const trend =", 1)[1]


resolve("frontend/services/api/sales-diagnostics-runtime.ts", 1, movement)
resolve("frontend/services/api/sales-growth-layout.ts", 1,
        lambda i, upstream, local: local.replace("[scopeLabel, period].filter(Boolean).join(' · ')", "period")
        .replace("'All buyers · ' + (baselineYear || 'All available history') + ' · Separate area and year controls'", "'Recorded deliveries · All buyers · Separate area and year controls'")
        .replace("    const baselineYear = page.querySelector<HTMLSelectElement>('#so1Year')?.selectedOptions[0]?.textContent\n", ""))


def stl(index, upstream, local):
    if index == 0:
        return upstream.replace("Sales patterns across the full history", "Historical sales patterns")
    if index == 1:
        return "    methodologyText.textContent += ' Breaks separate missing months or independently fitted segments; no change across a break is inferred.'\n" + upstream.replace(
            "trendNote.className = 'chart-subtitle'", "trendNote.className = 'chart-subtitle analytical-finding'"
        ).replace(
            "trendNote.textContent = 'Fitted from past sales in the latest segment. Missing months stay blank.'",
            "trendNote.textContent = `Fitted sales trend moved from ${money(view.first.trend)} to ${money(view.latest.trend)} in the latest continuous history. Missing months stay blank.`"
        )
    if index == 2:
        return local
    return upstream.replace(
        "? 'Above zero adds to the fitted trend. Below zero subtracts from it.'",
        "? `Monthly pattern ranges from ${money(view.low.seasonal)} (${view.low.period}) to ${money(view.high.seasonal)} (${view.high.period}). Above zero adds to the fitted trend. Below zero subtracts from it.`"
    )


resolve("frontend/services/api/stl-panel.ts", 4, stl)
