export const calculateBMI = (heightCm, weightKg) => {
  if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) return null;
  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);
  return parseFloat(bmi.toFixed(1));
};

export const getBMICategory = (bmi) => {
  if (!bmi) return { label: 'Unknown', color: 'text-slate-400 bg-slate-100' };
  if (bmi < 18.5) {
    return { label: 'Underweight', color: 'text-amber-700 bg-amber-50 border-amber-200' };
  } else if (bmi >= 18.5 && bmi <= 24.9) {
    return { label: 'Normal Weight', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
  } else if (bmi >= 25.0 && bmi <= 29.9) {
    return { label: 'Overweight', color: 'text-orange-700 bg-orange-50 border-orange-200' };
  } else {
    return { label: 'Obese', color: 'text-rose-700 bg-rose-50 border-rose-200' };
  }
};
