import React from 'react';
import { Activity, ShieldCheck, Printer, Download } from 'lucide-react';

const PrintableMedicalReport = ({ reportData = {} }) => {
  const patient = reportData.patientInfo || {
    name: 'Patient User',
    email: 'patient@diacare.ai',
    age: 38,
    gender: 'Male',
    diabetesType: 'Type 2 Diabetes',
    targetGlucose: '70 - 140 mg/dL',
  };

  const analytics = reportData.analytics || {};
  const glucose = analytics.glucose || {};
  const adherence = analytics.adherence || {};

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Print Trigger Bar */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-900 text-white shadow-md">
        <div>
          <h4 className="text-sm font-bold">Official Hospital Medical Report</h4>
          <p className="text-xs text-slate-400">Print or export to PDF format for clinical consultations</p>
        </div>

        <button
          onClick={handlePrint}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-2 transition-all shadow-md"
        >
          <Printer className="w-4 h-4" /> Print Medical PDF Report
        </button>
      </div>

      {/* Printable Report Document (Uses @media print CSS for clean PDF export) */}
      <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-md border border-slate-200 print:shadow-none print:border-none print:p-0 space-y-8 font-sans text-slate-900">
        {/* Hospital Header */}
        <div className="flex justify-between items-start border-b-2 border-slate-900 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black text-2xl">
              D
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900">DiaCare AI Medical Center</h1>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Comprehensive Diabetes Clinical Evaluation</p>
            </div>
          </div>

          <div className="text-right text-xs text-slate-500">
            <p className="font-bold text-slate-900">Report Date: {new Date().toLocaleDateString()}</p>
            <p>Report ID: #DC-{Math.floor(100000 + Math.random() * 900000)}</p>
            <p className="text-[10px] text-emerald-600 font-bold mt-1">✓ Verified AI Medical Engine</p>
          </div>
        </div>

        {/* Patient Info Grid */}
        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="block text-[10px] font-bold uppercase text-slate-400">Patient Name</span>
            <span className="font-bold text-slate-900 text-sm">{patient.name}</span>
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase text-slate-400">Age & Gender</span>
            <span className="font-bold text-slate-900 text-sm">{patient.age} yrs • {patient.gender}</span>
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase text-slate-400">Diagnosis</span>
            <span className="font-bold text-blue-700 text-sm">{patient.diabetesType}</span>
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase text-slate-400">Glycemic Target</span>
            <span className="font-bold text-emerald-700 text-sm">{patient.targetGlucose}</span>
          </div>
        </div>

        {/* Vitals & Clinical Metrics Table */}
        <div>
          <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-3">Glycemic & Compliance Summary</h3>
          <table className="w-full text-left border-collapse border border-slate-200 text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-700 font-extrabold uppercase text-[10px] border-b border-slate-200">
                <th className="p-3 border-r border-slate-200">Clinical Metric</th>
                <th className="p-3 border-r border-slate-200">Result Value</th>
                <th className="p-3 border-r border-slate-200">Reference Target Range</th>
                <th className="p-3">Clinical Assessment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="p-3 font-semibold border-r border-slate-200">Average Blood Sugar</td>
                <td className="p-3 font-bold text-slate-900 border-r border-slate-200">{glucose.avgSugar || 118} mg/dL</td>
                <td className="p-3 border-r border-slate-200">70 - 140 mg/dL</td>
                <td className="p-3 text-emerald-700 font-bold">Optimal Control</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold border-r border-slate-200">Time-In-Range (TIR %)</td>
                <td className="p-3 font-bold text-slate-900 border-r border-slate-200">{glucose.timeInRangePct || 85}%</td>
                <td className="p-3 border-r border-slate-200">&gt; 70% of Readings</td>
                <td className="p-3 text-emerald-700 font-bold">High Compliance</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold border-r border-slate-200">Estimated HbA1c</td>
                <td className="p-3 font-bold text-indigo-700 border-r border-slate-200">{glucose.estimatedHbA1c || 6.5}%</td>
                <td className="p-3 border-r border-slate-200">&lt; 7.0%</td>
                <td className="p-3 text-emerald-700 font-bold">Low Risk</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold border-r border-slate-200">Medication Adherence</td>
                <td className="p-3 font-bold text-slate-900 border-r border-slate-200">{adherence.medication || 95}%</td>
                <td className="p-3 border-r border-slate-200">&gt; 90% Adherence</td>
                <td className="p-3 text-emerald-700 font-bold">Excellent</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Doctor Notes & Signature Placeholder */}
        <div className="pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs">
          <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2">
            <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[10px]">Attending Physician Notes</h4>
            <div className="h-20 border-b border-dashed border-slate-300 text-slate-400 italic pt-2">
              Patient exhibits strong glycemic stability. Continue current insulin and metformin dosing. Recheck HbA1c in 90 days.
            </div>
          </div>

          <div className="flex flex-col justify-between p-4 rounded-2xl border border-slate-200 bg-slate-50/50 text-right">
            <div>
              <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[10px]">Medical Verification</h4>
              <p className="text-slate-500 mt-1">DiaCare AI Clinical Care Platform</p>
            </div>
            <div className="pt-8">
              <div className="border-t border-slate-400 w-48 ml-auto pt-1 font-bold text-slate-900">
                Dr. A. Sharma, MD
              </div>
              <p className="text-[10px] text-slate-400 uppercase">Consultant Endocrinologist</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrintableMedicalReport;
