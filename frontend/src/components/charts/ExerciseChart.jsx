import React from 'react';
import Chart from 'react-apexcharts';
import { Flame } from 'lucide-react';

const ExerciseChart = ({ data = [20, 35, 0, 45, 30, 25, 40] }) => {
  const chartOptions = {
    chart: {
      type: 'bar',
      height: 220,
      toolbar: { show: false },
      fontFamily: 'Inter, sans-serif',
    },
    plotOptions: {
      bar: {
        borderRadius: 6,
        columnWidth: '40%',
      },
    },
    colors: ['#F97316'],
    dataLabels: { enabled: false },
    xaxis: {
      categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      labels: { style: { colors: '#94A3B8', fontSize: '11px' } },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      labels: {
        style: { colors: '#94A3B8', fontSize: '11px' },
        formatter: (val) => `${val} m`,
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
        <div className="p-2.5 rounded-xl bg-orange-50 text-orange-600">
          <Flame className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900">Weekly Activity</h3>
          <p className="text-xs text-slate-500">Active workout duration in minutes</p>
        </div>
      </div>
      <Chart options={chartOptions} series={[{ name: 'Duration (mins)', data }]} type="bar" height={220} />
    </div>
  );
};

export default ExerciseChart;
