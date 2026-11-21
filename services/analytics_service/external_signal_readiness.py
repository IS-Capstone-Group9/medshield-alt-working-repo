"""Offline WS2/WS3 external signal readiness & issue-time vintage validator.

Enforces publication-lag gating (`available_on <= issue_date`), approved territory mapping,
and explicit provenance (`Observed`, `Proxy`, `Outlook`) for cyclone proximity, climate
outlooks, and DOH weekly surveillance without filling absent periods as zero.
"""
from __future__ import annotations

from datetime import date
import math
import re

PROVIDERS = {
    'PAGASA': 'Observed',
    'DOH_WEEKLY': 'Observed',
    'NASA_POWER': 'Proxy',
    'OPEN_METEO': 'Proxy',
    'IBTRACS': 'Observed',
    'NOAA_ONI': 'Outlook',
    'PAGASA_OUTLOOK': 'Outlook',
}
MONTH_RE = re.compile(r'^\d{4}-(0[1-9]|1[0-2])$')


def build_readiness_registry(records: list[dict], *, origin_period: str, issue_date: str) -> list[dict]:
    """Prepare offline P7 metadata from versioned monthly signal records."""
    registry = {}
    for record in records:
        provider, territory, signal, period = (
            record.get(field) for field in ('provider', 'territory', 'signal', 'period')
        )
        if not all(isinstance(field, str) and field.strip() for field in (provider, territory, signal, period)):
            raise ValueError('Readiness row requires provider, territory, signal and period')
        availability = evaluate_signal_readiness(
            [record], provider=provider, territory=territory, origin_period=origin_period, issue_date=issue_date,
        )
        reasons = list(availability['blocked_reasons'])
        if availability['future_or_unreleased_skipped']:
            reasons.append('UNAVAILABLE_AT_ISSUE')
        if not record.get('vintage'):
            reasons.append('MISSING_VINTAGE_VERSION')
        if not record.get('mapping_version'):
            reasons.append('MISSING_MAPPING_VERSION')
        review = record.get('join_status', 'not_reviewed')
        if review not in ('not_reviewed', 'review_candidate', 'approved'):
            raise ValueError('Unknown join review status')
        if review == 'approved' and not record.get('join_evidence_ref'):
            reasons.append('JOIN_APPROVAL_EVIDENCE_MISSING')
        key = (provider, territory, signal, period, str(record.get('vintage') or ''))
        if key in registry:
            raise ValueError('Duplicate signal-period vintage')
        registry[key] = {
            'provider': provider, 'territory': territory, 'signal': signal, 'period': period,
            'provenance': availability['evidence_label'],
            'vintage': record.get('vintage'), 'mapping_version': record.get('mapping_version'),
            'available_at': record.get('available_on'), 'issue_date': availability['issue_date'],
            'join_status': 'not_reviewed' if reasons else review,
            'reason': '; '.join(sorted(set(reasons))) if reasons else record.get('reason') or 'Issue-time evidence checked',
            'forecast_approved': False,
        }
    return [registry[key] for key in sorted(registry)]


def evaluate_signal_readiness(
    records: list[dict],
    *,
    provider: str,
    territory: str,
    origin_period: str,
    issue_date: str,
    max_cyclone_km: float = 200.0,
) -> dict:
    """Validate issue-time external observations/outlooks and report explicit join readiness."""
    if provider not in PROVIDERS:
        raise ValueError(f'Unsupported external provider: {provider}')
    if not MONTH_RE.fullmatch(origin_period):
        raise ValueError('origin_period must be YYYY-MM')
    if max_cyclone_km <= 0 or not math.isfinite(max_cyclone_km):
        raise ValueError('max_cyclone_km must be positive and finite')
    issue = date.fromisoformat(issue_date)

    matched = [
        r for r in records
        if r.get('provider') == provider and r.get('territory') == territory
    ]
    available_months: dict[str, dict] = {}
    blocked_reasons: set[str] = set()
    unmapped_count = 0
    future_vintage_count = 0

    for rec in matched:
        period = str(rec.get('period') or '')
        if not MONTH_RE.fullmatch(period):
            raise ValueError(f'Invalid period in external record: {period}')
        if period > origin_period:
            future_vintage_count += 1
            continue
        avail_raw = rec.get('available_on')
        if not avail_raw:
            blocked_reasons.add('MISSING_AVAILABLE_ON_VINTAGE')
            continue
        if date.fromisoformat(str(avail_raw)) > issue:
            future_vintage_count += 1
            continue
        if rec.get('mapping_status') != 'approved':
            unmapped_count += 1
            blocked_reasons.add('EXTERNAL_MAPPING_PENDING')
            continue
        val = rec.get('value')
        if val is not None and (isinstance(val, bool) or not isinstance(val, (int, float)) or not math.isfinite(val)):
            raise ValueError('Nonfinite external signal value')
        if provider == 'IBTRACS':
            dist = rec.get('distance_km')
            if dist is None or isinstance(dist, bool) or not isinstance(dist, (int, float)) or not math.isfinite(dist) or dist < 0:
                raise ValueError('IBTRACS record requires finite nonnegative distance_km')
            if dist <= max_cyclone_km:
                entry = available_months.setdefault(period, {'cyclone_count_le_200km': 0, 'min_distance_km': dist})
                entry['cyclone_count_le_200km'] += 1
                entry['min_distance_km'] = min(entry['min_distance_km'], float(dist))
        else:
            if val is not None:
                available_months[period] = {'value': float(val), 'available_on': str(avail_raw)}

    if not available_months:
        blocked_reasons.add('NO_ELIGIBLE_OBSERVATIONS_AT_ISSUE')
    join_ready = len(available_months) > 0 and not (blocked_reasons - {'NO_ELIGIBLE_OBSERVATIONS_AT_ISSUE'})

    return {
        'provider': provider,
        'evidence_label': PROVIDERS[provider],
        'territory': territory,
        'origin_period': origin_period,
        'issue_date': issue.isoformat(),
        'eligible_months_count': len(available_months),
        'future_or_unreleased_skipped': future_vintage_count,
        'unmapped_skipped': unmapped_count,
        'join_ready': join_ready,
        'blocked_reasons': sorted(blocked_reasons),
        'monthly_values': available_months,
        'publication_approved': False,
    }
