import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { 
  useMedications, 
  useMedicationHistory, 
  useUpdateMedication, 
  useDeleteMedication,
  useLogMedicationAdherence 
} from '../hooks/useMedicationData';
import AddMedicationModal from '../components/modals/AddMedicationModal';
import DeleteConfirmModal from '../components/modals/DeleteConfirmModal';
import Chart from 'react-apexcharts';
import { 
  Pill, 
  Plus, 
  CheckCircle2, 
  XCircle, 
  Pause, 
  Play, 
  Archive, 
  Trash2, 
  Edit3, 
  Search, 
  Sparkles,
  TrendingUp
} from 'lucide-react';

const MedicationPage = () => {
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMed, setSelectedMed] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedDeleteId, setSelectedDeleteId] = useState(null);

  const { data: medsData, isLoading: medsLoading } = useMedications(statusFilter);
  const { data: historyData, isLoading: historyLoading } = useMedicationHistory();

  const updateMutation = useUpdateMedication();
  const deleteMutation = useDeleteMedication();
  const logMutation = useLogMedicationAdherence();

  const medications = medsData?.data?.medications || [];
  const history = historyData?.data || {};

  const filteredMeds = medications.filter((m) =>
    m.medicineName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.doctorName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenAdd = () => {
    setSelectedMed(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (med) => {
    setSelectedMed(med);
    setIsModalOpen(true);
  };

  const handleStatusChange = async (med, newStatus) => {
    await updateMutation.mutateAsync({ id: med._id, status: newStatus });
  };

  const handleConfirmDelete = async () => {
    if (!selectedDeleteId) return;
    await deleteMutation.mutateAsync(selectedDeleteId);
    setIsDeleteModalOpen(false);
  };

  const handleLogAdherence = async (med, status) => {
    await logMutation.mutateAsync({
      medicationId: med._id,
      medicineName: med.medicineName,
      dosage: `${med.dosage} ${med.unit}`,
      status,
    });
  };

  // ApexChart Options for Adherence
  const chartOptions = {
    chart: { type: 'bar', height: 220, toolbar: { show: false } },
    colors: ['#3B82F6', '#10B981'],
    xaxis: { categories: ['W1', 'W2', 'W3', 'W4'] },
    plotOptions: { bar: { borderRadius: 6, columnWidth: '45%' } },
    dataLabels: { enabled: false },
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fadeIn">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
              <Pill className="w-7 h-7 text-blue-600" />
              Medication Management System
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-1">
              Prescription tracking, daily dose adherence, and automated reminder sync.
            </p>
          </div>

          <button
            onClick={handleOpenAdd}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 flex items-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4" /> Add Medication
          </button>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Adherence Rate</p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">{history.adherenceRate || 100}%</h3>
              <p className="text-[11px] text-emerald-600 font-semibold mt-1">Optimal compliance</p>
            </div>
            <div className="p-3 rounded-2xl bg-blue-50 text-blue-600">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Doses Taken</p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">{history.totalTaken || 0} Doses</h3>
              <p className="text-[11px] text-slate-500 mt-1">Last 30 Days</p>
            </div>
            <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Doses Missed</p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">{history.totalMissed || 0} Doses</h3>
              <p className="text-[11px] text-rose-500 font-semibold mt-1">Requires attention</p>
            </div>
            <div className="p-3 rounded-2xl bg-rose-50 text-rose-600">
              <XCircle className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Prescriptions</p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">{medications.length} Medicines</h3>
              <p className="text-[11px] text-slate-500 mt-1">Scheduled daily</p>
            </div>
            <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-600">
              <Pill className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="relative flex-1 w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search medicine name or doctor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
              {['All', 'Active', 'Paused', 'Archived'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    statusFilter === st ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Medication Cards List */}
          {medsLoading ? (
            <div className="py-12 text-center text-slate-400 text-xs animate-pulse">Loading medications...</div>
          ) : filteredMeds.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs font-medium">
              No medications found matching your criteria.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              {filteredMeds.map((med) => (
                <div
                  key={med._id}
                  className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold uppercase">
                        {med.medicineType} • {med.foodTiming}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        med.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {med.status}
                      </span>
                    </div>

                    <h3 className="text-base font-extrabold text-slate-900">{med.medicineName}</h3>
                    <p className="text-xs font-semibold text-blue-600 mt-0.5">{med.dosage} {med.unit}</p>

                    <div className="mt-3 space-y-1 text-xs text-slate-500">
                      <p><span className="font-semibold text-slate-700">Frequency:</span> {med.frequency} ({med.times.join(', ')})</p>
                      <p><span className="font-semibold text-slate-700">Duration:</span> {med.startDate} to {med.endDate}</p>
                      {med.doctorName && <p><span className="font-semibold text-slate-700">Doctor:</span> {med.doctorName}</p>}
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                    {/* Mark Taken / Skip buttons */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleLogAdherence(med, 'Taken')}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Taken
                      </button>
                      <button
                        onClick={() => handleLogAdherence(med, 'Skipped')}
                        className="px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold hover:bg-amber-100"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Skip
                      </button>
                    </div>

                    {/* Options */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(med)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-blue-50"
                        title="Edit"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => { setSelectedDeleteId(med._id); setIsDeleteModalOpen(true); }}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <AddMedicationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={selectedMed}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        isDeleting={deleteMutation.isPending}
      />
    </DashboardLayout>
  );
};

export default MedicationPage;
