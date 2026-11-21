"""Fixed calendar-only SARIMAX challenger; no order/disease/weather inputs or activation."""
import calendar
import hashlib
import json
import math
import re
import warnings
import numpy as np
from statsmodels.tools.sm_exceptions import ConvergenceWarning
from statsmodels.tsa.statespace.sarimax import SARIMAX

def month_index(period):
    if not isinstance(period,str) or not re.fullmatch(r'\d{4}-(0[1-9]|1[0-2])',period):
        raise ValueError('Invalid calendar month')
    year,month=map(int,period.split('-'))
    if not 1<=year<=9999:raise ValueError('Invalid calendar year')
    return year*12+month-1

def weekday_count(period):
    month_index(period);year,month=map(int,period.split('-'))
    return sum(calendar.weekday(year,month,day)<5 for day in range(1,calendar.monthrange(year,month)[1]+1))

def features(periods):return [[(weekday_count(p)-22)/2] for p in periods]

def fit_one(history,periods,target,include_calendar=True):
    if len(history)!=len(periods) or not periods:raise ValueError('History/calendar mismatch')
    indexes=[month_index(p) for p in periods]
    if any(b-a!=1 for a,b in zip(indexes,indexes[1:])) or month_index(target)!=indexes[-1]+1:
        raise ValueError('Calendar gap or target is not next month')
    if any(v is not None and (isinstance(v,bool) or not isinstance(v,(int,float)) or not math.isfinite(v)) for v in history):
        raise ValueError('Invalid recorded observation; missing must be None')
    values=np.asarray([np.nan if v is None else v for v in history],dtype=float);observed=values[np.isfinite(values)]
    trace={'prediction':None,'raw_prediction':None,'reason':None,'converged':False,'warnings':[],
      'training_calendar_months':len(values),'training_recorded_months':len(observed),
      'training_sha256':hashlib.sha256(json.dumps(history,allow_nan=False).encode()).hexdigest(),
      'target_period':target,'calendar_exog':include_calendar,'target_weekdays':weekday_count(target) if include_calendar else None}
    if len(observed)<24:trace['reason']='Fewer than 24 recorded origin-known months';return trace
    scale=float(np.std(observed)) or float(np.max(np.abs(observed))) or 1.0
    x=np.asarray(features(periods)) if include_calendar else None
    future=np.asarray(features([target])) if include_calendar else None
    trace.update(scale=scale,training_exog_sha256=hashlib.sha256(json.dumps(features(periods)).encode()).hexdigest() if include_calendar else None)
    captured=[]
    try:
        with warnings.catch_warnings(record=True) as captured:
            warnings.simplefilter('always')
            result=SARIMAX(values/scale,exog=x,order=(0,1,1),seasonal_order=(0,1,1,12),trend='n',
              enforce_stationarity=True,enforce_invertibility=True,simple_differencing=False).fit(
              disp=False,method='lbfgs',maxiter=200,cov_type='none')
            pred=float(np.asarray(result.forecast(1,exog=future))[0])*scale
        trace.update(converged=bool(result.mle_retvals.get('converged',False)),
          parameters=[float(v) if math.isfinite(v) else None for v in result.params],parameter_names=list(result.param_names),
          log_likelihood=float(result.llf) if math.isfinite(result.llf) else None,
          raw_prediction=pred if math.isfinite(pred) else None)
        if not trace['converged'] or any(issubclass(w.category,ConvergenceWarning) for w in captured):trace['reason']='Optimizer did not converge'
        elif not np.isfinite(result.params).all() or not math.isfinite(result.llf) or not math.isfinite(pred):trace['reason']='Nonfinite fit or prediction'
        else:trace['prediction']=pred
    except Exception as error:trace['reason']=type(error).__name__+': '+str(error)[:180]
    trace['warnings']=[type(w.message).__name__+': '+str(w.message)[:250] for w in captured]
    return trace
