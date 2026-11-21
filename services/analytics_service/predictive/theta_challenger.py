"""One fixed nonseasonal Theta adapter. Offline only; no forecast activation."""
from __future__ import annotations
import hashlib
import json
import math
import warnings

MIN_HISTORY=24

def consecutive_tail(history):
    """Only the last uninterrupted recorded-calendar run; never compress gaps."""
    tail=[]
    for value in history:
        if value is None:tail=[]
        elif isinstance(value,bool) or not isinstance(value,(int,float)) or not math.isfinite(value):
            raise ValueError('Invalid recorded observation')
        else:tail.append(float(value))
    return tail

def fit_one(history):
    import numpy as np
    from statsmodels.tools.sm_exceptions import ConvergenceWarning
    from statsmodels.tsa.forecasting.theta import ThetaModel
    values=consecutive_tail(history)
    trace={'prediction':None,'reason':None,'warnings':[], 'training_calendar_months':len(history),
      'training_contiguous_months':len(values),'training_sha256':hashlib.sha256(json.dumps(history,allow_nan=False).encode()).hexdigest()}
    if len(values)<MIN_HISTORY:
        trace['reason']='Fewer than 24 contiguous origin-known calendar months';return trace
    if max(values)==min(values):
        trace.update(prediction=values[0],alpha=1.0,b0_scaled=0.0,scale=max(abs(values[0]),1.0),
          ses_scaled=values[0]/max(abs(values[0]),1.0),analytic_constant=True)
        return trace
    scale=float(np.std(values)) or max(map(abs,values)) or 1.0
    captured=[]
    try:
        with warnings.catch_warnings(record=True) as captured:
            warnings.simplefilter('always')
            result=ThetaModel(np.asarray(values)/scale,deseasonalize=False,use_test=False).fit(use_mle=False,disp=False)
            alpha,b0=float(result.params['alpha']),float(result.params['b0'])
            prediction=float(result.forecast(1,theta=2).iloc[0])*scale
            ses=float(result.forecast_components(1).ses.iloc[0])
        trace.update(alpha=alpha,b0_scaled=b0,scale=scale,ses_scaled=ses,analytic_constant=False)
        if any(issubclass(w.category,ConvergenceWarning) for w in captured):trace['reason']='Optimizer convergence warning'
        elif not all(math.isfinite(x) for x in [alpha,b0,prediction,ses]) or not 0<alpha<=1:trace['reason']='Nonfinite output or invalid smoothing parameter'
        else:trace['prediction']=prediction
    except Exception as error:trace['reason']=type(error).__name__
    trace['warnings']=[type(w.message).__name__+': '+str(w.message)[:250] for w in captured]
    return trace

def score(points,key):
    rows=[r for r in points if r['actual'] is not None and r[key] is not None]
    if not rows:return dict(cases=0,expected=len(points),wape_pct=None,bias_pct=None,mae_php=None,rmse_php=None)
    errors=[r[key]-r['actual'] for r in rows];den=sum(abs(r['actual']) for r in rows)
    return dict(cases=len(rows),expected=len(points),wape_pct=100*sum(map(abs,errors))/den if den else None,
      bias_pct=100*sum(errors)/den if den else None,mae_php=sum(map(abs,errors))/len(rows),rmse_php=math.sqrt(sum(e*e for e in errors)/len(rows)))
