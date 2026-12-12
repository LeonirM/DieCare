import React, { useState } from 'react';
import {
  Folder,
  FileText,
  Upload,
  Search,
  Grid,
  List,
  Star,
  Trash2,
  Eye,
  Plus,
  Filter,
  FileCheck,
  Calendar,
  UserCheck,
  Building,
} from 'lucide-react';
import {
  useMedicalDocuments,
  useFolders,
  useUploadDocument,
  useDeleteDocument,
  useUpdateDocument,
} from '../../hooks/useReportsData';

const FOLDER_ICONS = {
  Prescriptions: '💊',
  'Blood Tests': '🩸',
  'Imaging Reports': '🩻',
  'Doctor Notes': '👨‍⚕️',
  'Hospital Records': '🏥',
  Vaccinations: '💉',
  'Other Documents': '📄',
};

const HealthLockerView = ({ onSelectDocument }) => {
  const [activeFolder, setActiveFolder] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'

  // Upload modal state
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [uploadData, setUploadData] = useState({
    title: '',
    folder: 'Prescriptions',
    category: 'Lab Report',
    doctorName: '',
    hospitalName: '',
    reportDate: new Date().toISOString().split('T')[0],
    description: '',
    tags: '',
  });
  const [selectedFile, setSelectedFile] = useState(null);

  const { data: docsResponse, isLoading: docsLoading } = useMedicalDocuments({
    folder: activeFolder || undefined,
    search: searchQuery || undefined,
    isFavorite: onlyFavorites ? 'true' : undefined,
  });

  const { data: foldersResponse } = useFolders();
  const uploadMutation = useUploadDocument();
  const deleteMutation = useDeleteDocument();
  const updateMutation = useUpdateDocument();

  const documents = docsResponse?.data || [];
  const folders = foldersResponse?.data || [];

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    const fd = new FormData();
    fd.append('file', selectedFile);
    Object.entries(uploadData).forEach(([key, val]) => {
      fd.append(key, val);
    });

    await uploadMutation.mutateAsync(fd);
    setIsUploadOpen(false);
    setSelectedFile(null);
    setUploadData({
      title: '',
      folder: 'Prescriptions',
      category: 'Lab Report',
      doctorName: '',
      hospitalName: '',
      reportDate: new Date().toISOString().split('T')[0],
      description: '',
      tags: '',
    });
  };

  const handleToggleFavorite = async (doc) => {
    await updateMutation.mutateAsync({
      id: doc._id,
      data: { isFavorite: !doc.isFavorite },
    });
  };

  const handleDelete = async (docId) => {
    if (window.confirm('Are you sure you want to delete this medical document?')) {
      await deleteMutation.mutateAsync(docId);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Health Locker Action & Search Header */}
      <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/80 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Folder className="w-5 h-5 text-blue-600" /> Digital Health Locker & Folders
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Secure Cloud Storage for Prescriptions, Blood Tests, Scans, & Doctor Notes.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setIsUploadOpen(true)}
              className="px-4 py-2.5 rounded-2xl bg-blue-600 text-white font-bold text-xs shadow-xs hover:bg-blue-700 transition-all flex items-center gap-2"
            >
              <Upload className="w-4 h-4 text-blue-200" /> Upload Document
            </button>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="pt-3 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by document title, doctor, hospital, tag..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setOnlyFavorites(!onlyFavorites)}
              className={`px-3 py-2 rounded-2xl font-extrabold flex items-center gap-1.5 border transition-all ${
                onlyFavorites
                  ? 'bg-amber-50 text-amber-800 border-amber-300 shadow-2xs'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-amber-500 text-amber-500' : 'text-slate-400'}`} />
              Favorites
            </button>

            <div className="p-1 bg-slate-100 rounded-2xl border border-slate-200 flex items-center gap-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-xl transition-all ${
                  viewMode === 'grid' ? 'bg-white text-blue-600 shadow-2xs' : 'text-slate-500'
                }`}
                title="Grid View"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-xl transition-all ${
                  viewMode === 'list' ? 'bg-white text-blue-600 shadow-2xs' : 'text-slate-500'
                }`}
                title="List View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. 7 Default Folders Grid */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-black uppercase text-slate-400 tracking-wider">
            Document Categories ({folders.length})
          </span>
          {activeFolder && (
            <button
              onClick={() => setActiveFolder('')}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Clear Folder Filter
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {folders.map((f) => {
            const icon = FOLDER_ICONS[f.name] || '📁';
            const isSelected = activeFolder === f.name;

            return (
              <div
                key={f.name}
                onClick={() => setActiveFolder(isSelected ? '' : f.name)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-500/20'
                    : 'bg-white text-slate-900 border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/20'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{icon}</span>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {f.totalFiles} Files
                  </span>
                </div>

                <div>
                  <h4 className="text-xs font-black truncate">{f.name}</h4>
                  <span className={`text-[9px] block ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                    {f.totalFiles > 0 ? 'Updated recently' : 'Empty'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Document Files Grid / List Display */}
      <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/80 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="text-base font-extrabold text-slate-900">
            {activeFolder ? `Files in "${activeFolder}"` : 'All Medical Records'} ({documents.length})
          </h3>
          <span className="text-xs text-slate-500 font-medium">Click any document to view details</span>
        </div>

        {docsLoading ? (
          <div className="h-48 flex items-center justify-center text-xs text-slate-400">
            Loading medical documents...
          </div>
        ) : documents.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-sm space-y-2">
            <FileText className="w-10 h-10 mx-auto text-slate-300" />
            <p className="font-bold text-slate-600">No medical documents found in this folder.</p>
            <button
              onClick={() => setIsUploadOpen(true)}
              className="text-xs text-blue-600 font-bold hover:underline"
            >
              Upload a prescription or lab report
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          /* Grid View */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {documents.map((doc) => (
              <div
                key={doc._id}
                onClick={() => onSelectDocument(doc)}
                className="group relative p-4 rounded-2xl border border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/20 transition-all cursor-pointer bg-white shadow-2xs flex flex-col justify-between space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-xl text-[10px] font-black uppercase bg-blue-50 text-blue-700 border border-blue-100 flex items-center gap-1">
                    {FOLDER_ICONS[doc.folder] || '📄'} {doc.fileType?.toUpperCase()}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleFavorite(doc);
                      }}
                      className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <Star className={`w-4 h-4 ${doc.isFavorite ? 'fill-amber-500 text-amber-500' : 'text-slate-300'}`} />
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(doc._id);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-black text-slate-900 group-hover:text-blue-700 transition-colors leading-snug line-clamp-2">
                    {doc.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 font-medium mt-1 flex items-center gap-2">
                    <span>{doc.doctorName || 'Dr. Unspecified'}</span>
                    {doc.hospitalName && <span>• {doc.hospitalName}</span>}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-slate-400" /> {doc.reportDate}
                  </span>
                  <span className="font-bold text-blue-600 flex items-center gap-1 group-hover:underline">
                    <Eye className="w-3 h-3" /> Preview
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* List View */
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px] font-black">
                  <th className="py-3 px-4">Document Title</th>
                  <th className="py-3 px-4">Folder</th>
                  <th className="py-3 px-4">Doctor / Hospital</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {documents.map((doc) => (
                  <tr
                    key={doc._id}
                    onClick={() => onSelectDocument(doc)}
                    className="hover:bg-blue-50/30 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-extrabold text-slate-900 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>{doc.title}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700 font-bold border border-slate-200/60 text-[10px]">
                        {doc.folder}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {doc.doctorName || 'General'} {doc.hospitalName ? `(${doc.hospitalName})` : ''}
                    </td>
                    <td className="py-3 px-4 text-slate-500">{doc.reportDate}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleFavorite(doc);
                          }}
                          className="p-1 rounded text-slate-400 hover:text-amber-500"
                        >
                          <Star className={`w-4 h-4 ${doc.isFavorite ? 'fill-amber-500 text-amber-500' : ''}`} />
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(doc._id);
                          }}
                          className="p-1 rounded text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Upload Document Modal */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto animate-fadeIn">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={() => setIsUploadOpen(false)} />

          <div className="flex items-center justify-center min-h-screen p-4">
            <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-10 p-6 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                    <Upload className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-black text-slate-900">Upload Medical Record</h3>
                </div>
                <button onClick={() => setIsUploadOpen(false)} className="text-slate-400 hover:text-slate-600">
                  ✕
                </button>
              </div>

              <form onSubmit={handleUploadSubmit} className="space-y-4 text-xs text-slate-800">
                {/* File input dropzone */}
                <div>
                  <label className="text-[11px] font-black uppercase text-slate-400 block mb-1">Select File (PDF, PNG, JPG up to 20MB)</label>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    required
                    onChange={(e) => setSelectedFile(e.target.files[0])}
                    className="w-full py-2 px-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-black uppercase text-slate-400 block mb-1">Document Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. HbA1c Lab Test Result"
                    value={uploadData.title}
                    onChange={(e) => setUploadData({ ...uploadData, title: e.target.value })}
                    className="w-full py-2.5 px-3 rounded-2xl bg-slate-50 border border-slate-200 font-bold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-black uppercase text-slate-400 block mb-1">Folder</label>
                    <select
                      value={uploadData.folder}
                      onChange={(e) => setUploadData({ ...uploadData, folder: e.target.value })}
                      className="w-full py-2.5 px-3 rounded-2xl bg-slate-50 border border-slate-200 font-bold"
                    >
                      <option value="Prescriptions">💊 Prescriptions</option>
                      <option value="Blood Tests">🩸 Blood Tests</option>
                      <option value="Imaging Reports">🩻 Imaging Reports</option>
                      <option value="Doctor Notes">👨‍⚕️ Doctor Notes</option>
                      <option value="Hospital Records">🏥 Hospital Records</option>
                      <option value="Vaccinations">💉 Vaccinations</option>
                      <option value="Other Documents">📄 Other Documents</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-black uppercase text-slate-400 block mb-1">Report Date</label>
                    <input
                      type="date"
                      value={uploadData.reportDate}
                      onChange={(e) => setUploadData({ ...uploadData, reportDate: e.target.value })}
                      className="w-full py-2.5 px-3 rounded-2xl bg-slate-50 border border-slate-200 font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-black uppercase text-slate-400 block mb-1">Doctor Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Dr. Sharma"
                      value={uploadData.doctorName}
                      onChange={(e) => setUploadData({ ...uploadData, doctorName: e.target.value })}
                      className="w-full py-2.5 px-3 rounded-2xl bg-slate-50 border border-slate-200 font-medium"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-black uppercase text-slate-400 block mb-1">Hospital / Lab</label>
                    <input
                      type="text"
                      placeholder="e.g. Apollo Hospital"
                      value={uploadData.hospitalName}
                      onChange={(e) => setUploadData({ ...uploadData, hospitalName: e.target.value })}
                      className="w-full py-2.5 px-3 rounded-2xl bg-slate-50 border border-slate-200 font-medium"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsUploadOpen(false)}
                    className="px-4 py-2 rounded-2xl bg-slate-100 text-slate-700 font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={uploadMutation.isPending}
                    className="px-5 py-2 rounded-2xl bg-blue-600 text-white font-bold hover:bg-blue-700 shadow-xs"
                  >
                    {uploadMutation.isPending ? 'Uploading...' : 'Save & Upload'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HealthLockerView;
