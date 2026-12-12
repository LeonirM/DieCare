import React from 'react';
import { X, Download, Printer, FileText, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

const ExportChatModal = ({ isOpen, onClose, chatTitle, messages = [] }) => {
  if (!isOpen) return null;

  const handleDownloadTxt = () => {
    let content = `DiaCare AI - Health Conversation Export\n`;
    content += `Title: ${chatTitle}\n`;
    content += `Export Date: ${new Date().toLocaleString()}\n`;
    content += `--------------------------------------------------\n\n`;

    messages.forEach((m) => {
      const senderName = m.sender === 'user' ? 'PATIENT' : 'DiaCare AI HEALTH ASSISTANT';
      const time = new Date(m.createdAt || Date.now()).toLocaleString();
      content += `[${time}] ${senderName}:\n${m.text}\n\n`;
      if (m.structuredResponse && m.structuredResponse.recommendations?.length) {
        content += `Recommendations:\n- ${m.structuredResponse.recommendations.join('\n- ')}\n\n`;
      }
    });

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(chatTitle || 'HealthChat').replace(/\s+/g, '_')}_Export.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Chat exported as text file');
  };

  const handleDownloadJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify({ chatTitle, messages }, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${(chatTitle || 'HealthChat').replace(/\s+/g, '_')}_Export.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    toast.success('Chat exported as JSON');
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>DiaCare AI - ${chatTitle}</title>
          <style>
            body { font-family: sans-serif; padding: 20px; line-height: 1.6; color: #1e293b; }
            h1 { color: #2563eb; font-size: 20px; }
            .meta { color: #64748b; font-size: 12px; margin-bottom: 20px; }
            .msg { margin-bottom: 15px; padding: 12px; rounded: 8px; border-bottom: 1px solid #e2e8f0; }
            .user { font-weight: bold; color: #1e293b; }
            .assistant { font-weight: bold; color: #2563eb; }
            .rec { background: #f0fdf4; border: 1px solid #bbf7d0; padding: 10px; margin-top: 5px; border-radius: 6px; font-size: 12px; }
          </style>
        </head>
        <body>
          <h1>DiaCare AI Health Assistant Report</h1>
          <div class="meta">Topic: ${chatTitle} | Date: ${new Date().toLocaleString()}</div>
          <hr />
          ${messages
            .map(
              (m) => `
            <div class="msg">
              <div class="${m.sender}">${m.sender === 'user' ? 'Patient Question' : 'DiaCare AI Response'}:</div>
              <div>${m.text}</div>
              ${
                m.structuredResponse?.recommendations?.length
                  ? `<div class="rec"><strong>Recommendations:</strong><br/>• ${m.structuredResponse.recommendations.join('<br/>• ')}</div>`
                  : ''
              }
            </div>
          `
            )
            .join('')}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-5 animate-scaleUp">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            <h3 className="font-extrabold text-slate-900 text-base">Export Health Chat</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-600">
          Save your personalized AI health guidance, diet recommendations, and blood sugar analysis for future offline reference or sharing with your clinician.
        </p>

        <div className="space-y-3">
          <button
            onClick={handleDownloadTxt}
            className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 transition-colors text-left group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 group-hover:text-blue-600 font-bold">
                <Download className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800 leading-tight">Download as Text (.txt)</p>
                <p className="text-[10px] text-slate-400">Plain text format for quick notes</p>
              </div>
            </div>
            <CheckCircle2 className="w-4 h-4 text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>

          <button
            onClick={handleDownloadJson}
            className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 transition-colors text-left group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 group-hover:text-blue-600 font-bold">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800 leading-tight">Download as JSON (.json)</p>
                <p className="text-[10px] text-slate-400">Structured data with full metadata</p>
              </div>
            </div>
            <CheckCircle2 className="w-4 h-4 text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>

          <button
            onClick={handlePrint}
            className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 transition-colors text-left group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 group-hover:text-blue-600 font-bold">
                <Printer className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800 leading-tight">Print / Export PDF</p>
                <p className="text-[10px] text-slate-400">Print or save as high-quality PDF report</p>
              </div>
            </div>
            <CheckCircle2 className="w-4 h-4 text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs hover:bg-slate-200 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExportChatModal;
