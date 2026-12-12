import React, { useState } from 'react';
import { X, Download, Trash2, Edit3, Calendar, FileText, ExternalLink, Star } from 'lucide-react';
import { useDeleteDocument, useUpdateDocument } from '../../hooks/useReportsData';

const DocumentPreviewDrawer = ({ isOpen, onClose, doc }) => {
  const deleteMutation = useDeleteDocument();
  const updateMutation = useUpdateDocument();
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(doc?.title || '');

  if (!isOpen || !doc) return null;

  const handleSaveEdit = async () => {
    await updateMutation.mutateAsync({
      id: doc._id,
      data: { title: editTitle },
    });
    setIsEditing(false);
  };

  const handleDelete = async () => {
    if (window.confirm('Delete this medical document permanently?')) {
      await deleteMutation.mutateAsync(doc._id);
      onClose();
    }
  };

  const isImage = ['png', 'jpg', 'jpeg'].includes(doc.fileType?.toLowerCase());

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fadeIn">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-2xl bg-white shadow-2xl border-l border-slate-200 flex flex-col justify-between">
          {/* Header */}
          <div className="p-6 bg-slate-900 text-white relative overflow-hidden">
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-blue-500/20 text-blue-300">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-black uppercase text-blue-400 tracking-wider">
                    {doc.folder} • {doc.fileType?.toUpperCase()}
                  </span>
                  <h3 className="text-xl font-extrabold text-white leading-tight">
                    {doc.title}
                  </h3>
                </div>
              </div>

              <button onClick={onClose} className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Body Content */}
          <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-800">
            {/* File Viewer Container */}
            <div className="h-72 bg-slate-100 rounded-3xl border border-slate-200 flex items-center justify-center overflow-hidden relative">
              {isImage ? (
                <img src={doc.fileUrl} alt={doc.title} className="max-h-full object-contain" />
              ) : (
                <div className="text-center space-y-2 p-6">
                  <FileText className="w-12 h-12 text-blue-600 mx-auto" />
                  <span className="font-extrabold text-slate-900 text-sm block">PDF Medical Document</span>
                  <a
                    href={doc.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-2xl bg-blue-600 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-xs"
                  >
                    Open PDF in Full Screen <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>

            {/* Metadata Fields */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Document Metadata</h4>
                <button
                  type="button"
                  onClick={() => {
                    setEditTitle(doc.title);
                    setIsEditing(!isEditing);
                  }}
                  className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" /> {isEditing ? 'Cancel Edit' : 'Edit Title'}
                </button>
              </div>

              {isEditing ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="flex-1 p-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                  />
                  <button onClick={handleSaveEdit} className="px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">
                    Save
                  </button>
                </div>
              ) : null}

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Doctor Name</span>
                  <strong className="text-slate-900 text-sm font-black">{doc.doctorName || 'Dr. Unspecified'}</strong>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Hospital / Facility</span>
                  <strong className="text-slate-900 text-sm font-black">{doc.hospitalName || 'Unspecified Clinic'}</strong>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Report Date</span>
                  <strong className="text-slate-900 text-sm font-black flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-blue-600" /> {doc.reportDate}
                  </strong>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Category</span>
                  <strong className="text-slate-900 text-sm font-black">{doc.category || 'General Health'}</strong>
                </div>
              </div>

              {doc.description && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
                  <span className="font-bold text-slate-500 uppercase text-[10px]">Notes & Description</span>
                  <p>{doc.description}</p>
                </div>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
            <a
              href={doc.fileUrl}
              download
              target="_blank"
              rel="noreferrer"
              className="flex-1 px-4 py-2.5 rounded-2xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 transition-colors flex items-center justify-center gap-1.5 shadow-xs"
            >
              <Download className="w-4 h-4" /> Download File
            </a>

            <button
              onClick={handleDelete}
              className="px-4 py-2.5 rounded-2xl bg-white border border-rose-200 text-rose-600 font-bold text-xs hover:bg-rose-50 transition-colors flex items-center gap-1.5"
            >
              <Trash2 className="w-4 h-4" /> Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentPreviewDrawer;
