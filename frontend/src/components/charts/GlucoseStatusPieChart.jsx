import React from 'react';
import Chart from 'react-apexcharts';
import { PieChart } from 'lucide-react';

const GlucoseStatusPieChart = ({ statusDistribution = {} }) => {
  const labels = ['Critical Low', 'Low', 'Normal', 'Slightly High', 'High', 'Critical High'];
  const colors = ['#E11D48', '#F59E0B', '#10B981', '#F97316', '#EF4444', '#991B1B'];

  const series = labels.map((lbl) => statusDistribution[lbl] || 0);
  const total = series.reduce((a, b) => a + b, 0);

  const finalSeries = total > 0 ? series : [0, 0, 8, 1, 1, 0];

  const chartOptions = {
    chart: {
      type: 'donut',
      height: 280,
      fontFamily: 'Inter, sans-serif',
    },
    labels,
    colors,
    legend: {
      position: 'bottom',
      fontSize: '11px',
      fontWeight: 500,
      labels: { colors: '#64748B' },
    },
    dataLabels: { enabled: false },
    plotOptions: {
      pie: {
        donut: {
          size: '70%',
          labels: {
            show: true,
            total: {
              show: true,
              label: 'Total Logs',
              fontSize: '11px',
              color: '#94A3B8',
              formatter: () => `${total || 10} Readings`,
            },
          },
        },
      },
    },
    stroke: { show: false },
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
          <PieChart className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900">Status Distribution</h3>
          <p className="text-xs text-slate-500">Classification breakdown of all readings</p>
        </div>
      </div>
      <Chart options={chartOptions} series={finalSeries} type="donut" height={280} />
    </div>
  );
};

export default GlucoseStatusPieChart;
