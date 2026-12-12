import React from 'react';
import Chart from 'react-apexcharts';
import { TrendingUp } from 'lucide-react';

const GlucoseMonthlyAreaChart = ({ logs = [] }) => {
  const monthlyData = [125, 122, 120, 118, 115, 112, 110, 108];
  const categories = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'];

  const chartOptions = {
    chart: {
      type: 'area',
      height: 280,
      toolbar: { show: false },
      fontFamily: 'Inter, sans-serif',
    },
    colors: ['#10B981'],
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.45,
        opacityTo: 0.05,
        stops: [0, 90, 100],
      },
    },
    dataLabels: { enabled: false },
    stroke: { curve: 'smooth', width: 3 },
    xaxis: {
      categories,
      labels: { style: { colors: '#94A3B8', fontSize: '11px', fontWeight: 600 } },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      labels: {
        style: { colors: '#94A3B8', fontSize: '11px' },
        formatter: (val) => `${val} mg/dL`,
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
        <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
          <TrendingUp className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900">Monthly Glucose Trajectory</h3>
          <p className="text-xs text-slate-500">Long-term monthly progression trend</p>
        </div>
      </div>
      <Chart options={chartOptions} series={[{ name: 'Monthly Glucose', data: monthlyData }]} type="area" height={280} />
    </div>
  );
};

export default GlucoseMonthlyAreaChart;
