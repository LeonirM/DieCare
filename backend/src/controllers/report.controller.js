const reportService = require('../services/report.service');
const { sendSuccess } = require('../utils/response');

class ReportController {
  // 1. Get Documents (Search, Filter, Favorites)
  async getDocuments(req, res, next) {
    try {
      const docs = await reportService.getDocuments(req.user._id, req.query);
      return sendSuccess(res, 'Medical documents retrieved', docs);
    } catch (err) {
      next(err);
    }
  }

  // 2. Get Folders Stats
  async getFolders(req, res, next) {
    try {
      const folderStats = await reportService.getFolders(req.user._id);
      return sendSuccess(res, 'Folders summary retrieved', folderStats);
    } catch (err) {
      next(err);
    }
  }

  // 3. Upload Document
  async uploadDocument(req, res, next) {
    try {
      const doc = await reportService.uploadDocument(req.user._id, req.body, req.file);
      return sendSuccess(res, 'Document uploaded successfully', doc, 201);
    } catch (err) {
      next(err);
    }
  }

  // 4. Update Document Metadata / Rename / Folder
  async updateDocument(req, res, next) {
    try {
      const updated = await reportService.updateDocument(req.user._id, req.params.id, req.body);
      return sendSuccess(res, 'Document updated successfully', updated);
    } catch (err) {
      next(err);
    }
  }

  // 5. Delete Document
  async deleteDocument(req, res, next) {
    try {
      const deleted = await reportService.deleteDocument(req.user._id, req.params.id);
      return sendSuccess(res, 'Document deleted successfully', deleted);
    } catch (err) {
      next(err);
    }
  }

  // 6. Generate DiaCare Health Report (AI Summary)
  async generateHealthReport(req, res, next) {
    try {
      const report = await reportService.generateHealthReport(req.user._id);
      return sendSuccess(res, 'DiaCare AI Health Report generated successfully', report, 201);
    } catch (err) {
      next(err);
    }
  }

  // 7. Get Report History
  async getReportHistory(req, res, next) {
    try {
      const history = await reportService.getReportHistory(req.user._id);
      return sendSuccess(res, 'Health report history retrieved', history);
    } catch (err) {
      next(err);
    }
  }

  // 8. Compare Two Reports
  async compareReports(req, res, next) {
    try {
      const { reportId1, reportId2 } = req.body;
      const comparison = await reportService.compareReports(req.user._id, reportId1, reportId2);
      return sendSuccess(res, 'Report comparison calculated', comparison);
    } catch (err) {
      next(err);
    }
  }

  // 9. Legacy Get Medical Report
  async getReport(req, res, next) {
    try {
      const { type = 'monthly' } = req.query;
      const data = await reportService.getMedicalReport(req.user._id, type);
      return sendSuccess(res, 'Medical report data generated', data);
    } catch (err) {
      next(err);
    }
  }

  // 10. Get Health Timeline
  async getTimeline(req, res, next) {
    try {
      const data = await reportService.getHealthTimeline(req.user._id);
      return sendSuccess(res, 'Grouped health timeline retrieved', data);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new ReportController();
