import React, { useState } from 'react';
import Chart from 'react-apexcharts';
import { Activity, Footprints, Heart, Flame, Zap, Moon, AlertTriangle } from 'lucide-react';

const FitnessCharts = ({ analyticsData, onDaysChange, selectedDays }) => {
  const categories = analyticsData?.categories || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const series = analyticsData?.series || {};

  const stepsChartOptions = {
    chart: {
      type: 'area',
      fontFamily: 'Inter, sans-serif',
      toolbar: { show: false },
      sparkline: { enabled: false },
    },
    colors: ['#2563EB'],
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
      labels: { style: { colors: '#64748B', fontSize: '11px', fontWeight: 600 } },
      axisBorder: { show: false },
    },
    yaxis: {
      labels: { style: { colors: '#64748B', fontSize: '11px', fontWeight: 600 } },
    },
    grid: { borderColor: '#F1F5F9', strokeDashArray: 4 },
    tooltip: { theme: 'light' },
  };

  const heartRateChartOptions = {
    chart: {
      type: 'line',
      fontFamily: 'Inter, sans-serif',
      toolbar: { show: false },
    },
    colors: ['#E11D48'],
    stroke: { curve: 'smooth', width: 3 },
    dataLabels: { enabled: false },
    xaxis: {
      categories,
      labels: { style: { colors: '#64748B', fontSize: '11px', fontWeight: 600 } },
    },
    yaxis: {
      min: 40,
      max: 140,
      labels: { style: { colors: '#64748B', fontSize: '11px', fontWeight: 600 } },
    },
    grid: { borderColor: '#F1F5F9', strokeDashArray: 4 },
    markers: { size: 4, colors: ['#E11D48'], strokeWidth: 0 },
    tooltip: { theme: 'light' },
  };

  const caloriesDistanceChartOptions = {
    chart: {
      type: 'bar',
      fontFamily: 'Inter, sans-serif',
      toolbar: { show: false },
    },
    colors: ['#F59E0B', '#10B981'],
    plotOptions: {
      bar: { borderRadius: 6, columnWidth: '45%' },
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories,
      labels: { style: { colors: '#64748B', fontSize: '11px', fontWeight: 600 } },
    },
    yaxis: [
      {
        title: { text: 'Calories (kcal)', style: { color: '#F59E0B', fontSize: '10px' } },
        labels: { style: { colors: '#64748B', fontSize: '11px' } },
      },
      {
        opposite: true,
        title: { text: 'Distance (km)', style: { color: '#10B981', fontSize: '10px' } },
        labels: { style: { colors: '#64748B', fontSize: '11px' } },
      },
    ],
    grid: { borderColor: '#F1F5F9', strokeDashArray: 4 },
    legend: { position: 'top', horizontalAlign: 'right', fontSize: '12px', fontWeight: 600 },
  };

  return (
    <div className="space-y-8">
      {/* Steps Trend Section */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <Footprints className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Steps Trend</h3>
              <p className="text-xs text-slate-500 font-medium">Daily step count history</p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl">
            <button
              onClick={() => onDaysChange(7)}
              className={`px-3 py-1 rounded-xl text-xs font-extrabold transition-all ${
                selectedDays === 7 ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              7 Days
            </button>
            <button
              onClick={() => onDaysChange(30)}
              className={`px-3 py-1 rounded-xl text-xs font-extrabold transition-all ${
                selectedDays === 30 ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              30 Days
            </button>
          </div>
        </div>

        <div className="h-72 w-full pt-2">
          <Chart
            options={stepsChartOptions}
            series={[{ name: 'Daily Steps', data: series.steps || [] }]}
            type="area"
            height="100%"
          />
        </div>
      </div>

      {/* 2-Column Grid for Heart Rate & Activity Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Heart Rate Section */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
                <Heart className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">Heart Rate Trend</h3>
                <p className="text-xs text-slate-500 font-medium">Resting and active heart rate (BPM)</p>
              </div>
            </div>

            <div className="h-64 w-full pt-2">
              <Chart
                options={heartRateChartOptions}
                series={[{ name: 'Heart Rate (BPM)', data: series.heartRate || [] }]}
                type="line"
                height="100%"
              />
            </div>
          </div>

          {/* Healthcare Safety Disclaimer (Non-diagnostic) */}
          <div className="bg-rose-50/70 rounded-2xl p-3.5 border border-rose-100 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
            <p className="text-[11px] text-rose-900 leading-relaxed font-medium">
              Fitness and heart rate measurements are for general wellness tracking only. If your recorded heart rate is outside your usual range, consider reviewing the reading and contacting your healthcare provider if you have concerns.
            </p>
          </div>
        </div>

        {/* Calories & Distance Breakdown */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Calories & Distance</h3>
              <p className="text-xs text-slate-500 font-medium">Energy expenditure vs distance walked</p>
            </div>
          </div>

          <div className="h-72 w-full pt-2">
            <Chart
              options={caloriesDistanceChartOptions}
              series={[
                { name: 'Calories (kcal)', data: series.calories || [] },
                { name: 'Distance (km)', data: series.distance || [] },
              ]}
              type="bar"
              height="100%"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default FitnessCharts;
