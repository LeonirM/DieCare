class HealthScoreService {
  calculateScore({ latestSugar, totalWaterMl, medsTakenCount, exerciseMins, weightLogged }) {
    // If no logs at all today or overall
    const hasData =
      latestSugar !== null ||
      totalWaterMl > 0 ||
      medsTakenCount > 0 ||
      exerciseMins > 0 ||
      weightLogged;

    if (!hasData) {
      return {
        score: 0,
        label: 'No data available',
        color: 'text-slate-400',
        strokeColor: '#94A3B8',
        hasData: false,
        breakdown: {
          sugarPts: 0,
          waterPts: 0,
          medsPts: 0,
          exercisePts: 0,
          weightPts: 0,
        },
      };
    }

    let score = 0;

    // 1. Blood Sugar (Max 35 pts)
    let sugarPts = 0;
    if (latestSugar !== null) {
      const val = latestSugar.value;
      if (val >= 70 && val <= 140) {
        sugarPts = 35; // Perfect range
      } else if ((val >= 60 && val < 70) || (val > 140 && val <= 180)) {
        sugarPts = 25; // Mild elevation or slight dip
      } else if (val > 180 && val <= 240) {
        sugarPts = 15;
      } else {
        sugarPts = 5; // Extreme high/low
      }
    }

    // 2. Water Intake (Max 20 pts)
    let waterPts = 0;
    const waterGoalMl = 2500;
    if (totalWaterMl > 0) {
      const ratio = Math.min(totalWaterMl / waterGoalMl, 1);
      waterPts = Math.round(ratio * 20);
    }

    // 3. Medication Adherence (Max 20 pts)
    let medsPts = 0;
    if (medsTakenCount > 0) {
      medsPts = 20;
    }

    // 4. Exercise (Max 15 pts)
    let exercisePts = 0;
    if (exerciseMins > 0) {
      exercisePts = exerciseMins >= 30 ? 15 : Math.round((exerciseMins / 30) * 15);
    }

    // 5. Weight Logged (Max 10 pts)
    let weightPts = weightLogged ? 10 : 0;

    score = sugarPts + waterPts + medsPts + exercisePts + weightPts;
    score = Math.min(Math.max(score, 0), 100);

    let color = 'text-emerald-500';
    let strokeColor = '#10B981';
    let label = 'Optimal Health';

    if (score >= 80) {
      color = 'text-emerald-500';
      strokeColor = '#10B981';
      label = 'Excellent';
    } else if (score >= 65) {
      color = 'text-amber-500';
      strokeColor = '#F59E0B';
      label = 'Good';
    } else if (score >= 45) {
      color = 'text-orange-500';
      strokeColor = '#F97316';
      label = 'Needs Attention';
    } else {
      color = 'text-rose-500';
      strokeColor = '#EF4444';
      label = 'Critical Action Needed';
    }

    return {
      score,
      label,
      color,
      strokeColor,
      hasData: true,
      breakdown: {
        sugarPts,
        waterPts,
        medsPts,
        exercisePts,
        weightPts,
      },
    };
  }
}

module.exports = new HealthScoreService();
