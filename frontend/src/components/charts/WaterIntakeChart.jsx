import React from 'react';
import Chart from 'react-apexcharts';
import { Droplets } from 'lucide-react';

const WaterIntakeChart = ({ data = [1.8, 2.2, 2.5, 2.0, 2.4, 2.5, 2.2] }) => {
  const chartOptions = {
    chart: {
      type: 'bar',
      height: 220,
      toolbar: { show: false },
      fontFamily: 'Inter, sans-serif',
    },
    plotOptions: {
      bar: {
        borderRadius: 8,
        columnWidth: '45%',
        distributed: true,
      },
    },
    colors: ['#38BDF8', '#38BDF8', '#0EA5E9', '#38BDF8', '#0EA5E9', '#0284C7', '#0EA5E9'],
    dataLabels: { enabled: false },
    legend: { show: false },
    xaxis: {
      categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      labels: { style: { colors: '#94A3B8', fontSize: '11px' } },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      max: 3.0,
      labels: {
        style: { colors: '#94A3B8', fontSize: '11px' },
        formatter: (val) => `${val} L`,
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
        <div className="p-2.5 rounded-xl bg-sky-50 text-sky-600">
          <Droplets className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900">Weekly Water Intake</h3>
          <p className="text-xs text-slate-500">Hydration vs 2.5L daily target</p>
        </div>
      </div>
      <Chart options={chartOptions} series={[{ name: 'Water (L)', data }]} type="bar" height={220} />
    </div>
  );
};

export default WaterIntakeChart;
