export const classifyGlucoseReading = (val) => {
  if (val === undefined || val === null || isNaN(val) || val <= 0) {
    return {
      status: 'Unknown',
      color: 'text-slate-400 bg-slate-100 border-slate-200',
      badgeColor: 'bg-slate-100 text-slate-700',
      recommendation: 'Enter a valid reading between 20 and 600 mg/dL.',
    };
  }

  const num = Number(val);

  if (num < 54) {
    return {
      status: 'Critical Low',
      color: 'text-rose-700 bg-rose-50 border-rose-200',
      badgeColor: 'bg-rose-600 text-white',
      alertLevel: 'critical_low',
      recommendation: '🚨 URGENT: Hypoglycemia! Consume 15g fast-acting carbs (fruit juice, glucose tab) immediately and retest in 15 mins.',
    };
  } else if (num >= 54 && num <= 69) {
    return {
      status: 'Low',
      color: 'text-amber-700 bg-amber-50 border-amber-200',
      badgeColor: 'bg-amber-500 text-white',
      alertLevel: 'low',
      recommendation: '⚠️ Mildly Low: Drink a small juice or snack. Avoid intense exercise.',
    };
  } else if (num >= 70 && num <= 140) {
    return {
      status: 'Normal',
      color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      badgeColor: 'bg-emerald-600 text-white',
      alertLevel: 'normal',
      recommendation: '✅ Excellent! Your blood sugar is within the optimal glycemic target zone.',
    };
  } else if (num >= 141 && num <= 180) {
    return {
      status: 'Slightly High',
      color: 'text-orange-700 bg-orange-50 border-orange-200',
      badgeColor: 'bg-orange-500 text-white',
      alertLevel: 'slightly_high',
      recommendation: '⚡ Mild Elevation: Consider a 15-minute light walk and ensure hydration.',
    };
  } else if (num >= 181 && num <= 250) {
    return {
      status: 'High',
      color: 'text-rose-700 bg-rose-50 border-rose-200',
      badgeColor: 'bg-rose-500 text-white',
      alertLevel: 'high',
      recommendation: '⚠️ High Glucose: Drink water, check carbohydrate intake, and review prescribed meds.',
    };
  } else {
    return {
      status: 'Critical High',
      color: 'text-rose-800 bg-rose-100 border-rose-300',
      badgeColor: 'bg-rose-700 text-white animate-pulse',
      alertLevel: 'critical_high',
      recommendation: '🚨 CRITICAL HIGH (>250 mg/dL): Drink water immediately, check for ketones, and consult your healthcare provider.',
    };
  }
};
