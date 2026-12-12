const express = require('express');
const router = express.Router();
const reportController = require('../controllers/report.controller');
const { protect } = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload.middleware');

router.use(protect);

// 1. Health Locker Upload & Search & Folders
router.post('/upload', upload.single('file'), reportController.uploadDocument);
router.get('/documents', reportController.getDocuments);
router.get('/search', reportController.getDocuments);
router.get('/folders', reportController.getFolders);

// 2. DiaCare Health Report AI Generator, History & Compare
router.post('/generate-health-report', reportController.generateHealthReport);
router.get('/history', reportController.getReportHistory);
router.post('/compare', reportController.compareReports);

// 3. Document CRUD by ID
router.get('/:id', reportController.getDocuments);
router.put('/:id', reportController.updateDocument);
router.delete('/:id', reportController.deleteDocument);

// 4. Legacy Report
router.get('/', reportController.getReport);

module.exports = router;
