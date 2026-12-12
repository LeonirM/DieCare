const medicationService = require('../services/medication.service');
const { sendSuccess, sendError } = require('../utils/response');

class MedicationController {
  async create(req, res, next) {
    try {
      const med = await medicationService.createMedication(req.user._id, req.body);
      return sendSuccess(res, 'Medication added successfully', { medication: med }, 201);
    } catch (err) { next(err); }
  }

  async getAll(req, res, next) {
    try {
      const { status } = req.query;
      const meds = await medicationService.getMedications(req.user._id, status);
      return sendSuccess(res, 'Medications retrieved', { medications: meds });
    } catch (err) { next(err); }
  }

  async getById(req, res, next) {
    try {
      const med = await medicationService.getMedicationById(req.user._id, req.params.id);
      if (!med) return sendError(res, 'Medication not found', null, 404);
      return sendSuccess(res, 'Medication retrieved', { medication: med });
    } catch (err) { next(err); }
  }

  async update(req, res, next) {
    try {
      const med = await medicationService.updateMedication(req.user._id, req.params.id, req.body);
      if (!med) return sendError(res, 'Medication not found', null, 404);
      return sendSuccess(res, 'Medication updated', { medication: med });
    } catch (err) { next(err); }
  }

  async delete(req, res, next) {
    try {
      const med = await medicationService.deleteMedication(req.user._id, req.params.id);
      if (!med) return sendError(res, 'Medication not found', null, 404);
      return sendSuccess(res, 'Medication deleted');
    } catch (err) { next(err); }
  }

  async logAdherence(req, res, next) {
    try {
      const log = await medicationService.logAdherence(req.user._id, req.body);
      return sendSuccess(res, 'Medication status logged', { log }, 201);
    } catch (err) { next(err); }
  }

  async getHistory(req, res, next) {
    try {
      const history = await medicationService.getHistory(req.user._id);
      return sendSuccess(res, 'Medication history retrieved', history);
    } catch (err) { next(err); }
  }
}

module.exports = new MedicationController();
