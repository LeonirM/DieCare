import React from 'react';
import Chart from 'react-apexcharts';
import { Scale } from 'lucide-react';

const WeightTrendChart = ({ data = [71.5, 71.2, 70.8, 70.6, 70.4, 70.2, 70.0] }) => {
  const chartOptions = {
    chart: {
      type: 'line',
      height: 220,
      toolbar: { show: false },
      fontFamily: 'Inter, sans-serif',
    },
    colors: ['#6366F1'],
    stroke: { curve: 'smooth', width: 3 },
    markers: { size: 4, colors: ['#6366F1'], strokeColors: '#fff', strokeWidth: 2 },
    xaxis: {
      categories: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7'],
      labels: { style: { colors: '#94A3B8', fontSize: '11px' } },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      labels: {
        style: { colors: '#94A3B8', fontSize: '11px' },
        formatter: (val) => `${val} kg`,
      },
    },
    grid: {
      borderColor: '#F1F5F9',
      strokeDashArray: 4,
    },
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
          <Scale className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900">Weight Trajectory</h3>
          <p className="text-xs text-slate-500">Body weight progress over time</p>
        </div>
      </div>
      <Chart options={chartOptions} series={[{ name: 'Weight (kg)', data }]} type="line" height={220} />
    </div>
  );
};

export default WeightTrendChart;
