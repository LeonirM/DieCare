const cloudinary = require('../config/cloudinary');
const fs = require('fs');

class CloudinaryService {
  async uploadFile(filePath, folderName = 'diacare_medical_reports') {
    if (!filePath || !fs.existsSync(filePath)) {
      throw new Error('File path does not exist for Cloudinary upload.');
    }

    try {
      // Upload to Cloudinary with auto resource type detection
      const result = await cloudinary.uploader.upload(filePath, {
        folder: folderName,
        resource_type: 'auto', // supports pdf, png, jpg, jpeg, docs
        use_filename: true,
        unique_filename: true,
      });

      // Cleanup local temp file after Cloudinary upload
      fs.unlink(filePath, (err) => {
        if (err) console.warn('Could not remove temp file after Cloudinary upload:', err.message);
      });

      return {
        secureUrl: result.secure_url,
        publicId: result.public_id,
        format: result.format || result.resource_type,
        fileSize: result.bytes || 0,
      };
    } catch (err) {
      console.warn('Cloudinary upload warning (using local fallback URL):', err.message);

      // Fallback: convert file to local URL / Data URI if Cloudinary credentials are not active yet
      const fileBuffer = fs.readFileSync(filePath);
      const ext = filePath.split('.').pop().toLowerCase();
      const mimeType = ext === 'pdf' ? 'application/pdf' : `image/${ext}`;
      const base64Data = fileBuffer.toString('base64');
      const dataUri = `data:${mimeType};base64,${base64Data}`;

      return {
        secureUrl: dataUri,
        publicId: `local_fallback_${Date.now()}`,
        format: ext,
        fileSize: fileBuffer.length,
      };
    }
  }

  async deleteFile(publicId) {
    if (!publicId || publicId.startsWith('local_fallback_')) return;
    try {
      await cloudinary.uploader.destroy(publicId);
    } catch (err) {
      console.warn('Cloudinary delete warning:', err.message);
    }
  }
}

module.exports = new CloudinaryService();
