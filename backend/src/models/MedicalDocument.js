const mongoose = require('mongoose');

const medicalDocumentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    folder: {
      type: String,
      enum: [
        'Prescriptions',
        'Blood Tests',
        'Imaging Reports',
        'Doctor Notes',
        'Hospital Records',
        'Vaccinations',
        'Other Documents',
      ],
      default: 'Other Documents',
      index: true,
    },
    category: {
      type: String,
      default: 'General Health',
    },
    doctorName: {
      type: String,
      default: '',
    },
    hospitalName: {
      type: String,
      default: '',
    },
    reportDate: {
      type: String, // YYYY-MM-DD
      default: () => new Date().toISOString().split('T')[0],
    },
    description: {
      type: String,
      default: '',
    },
    tags: [{ type: String }],
    fileUrl: {
      type: String,
      required: true,
    },
    cloudinaryPublicId: {
      type: String,
      default: '',
    },
    fileType: {
      type: String, // pdf, png, jpg, jpeg
      default: 'pdf',
    },
    fileSize: {
      type: Number, // Bytes
      default: 0,
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('MedicalDocument', medicalDocumentSchema);
