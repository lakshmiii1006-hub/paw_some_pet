
import express from 'express';
import crypto from 'crypto';
import RescueReport from '../models/RescueReport.js';
import cloudinary from '../config/cloudinary.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// Upload an image buffer to Cloudinary
const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'pawsomeadapt/rescue-reports',
        resource_type: 'image'
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.end(buffer);
  });
};

// PUBLIC: Submit an injured-animal report without login
router.post('/report', upload.single('image'), async (req, res) => {
  try {
    const {
      animalType,
      description,
      reporterName,
      phoneNumber,
      address,
      latitude,
      longitude
    } = req.body;

    if (!req.file) {
      return res.status(400).json({
        message: 'Please upload an animal photograph.'
      });
    }

    if (!animalType || !description || !phoneNumber || !address) {
      return res.status(400).json({
        message: 'Animal type, description, phone number and location are required.'
      });
    }

    if (!['Dog', 'Cat', 'Other', 'Unknown'].includes(animalType)) {
      return res.status(400).json({
        message: 'Invalid animal type.'
      });
    }

    if (!/^\d{10}$/.test(phoneNumber)) {
      return res.status(400).json({
        message: 'Please enter a valid 10-digit mobile number.'
      });
    }

    if (description.trim().length > 2000) {
      return res.status(400).json({
        message: 'Description cannot exceed 2000 characters.'
      });
    }

    // Validate coordinates when supplied
    const lat = latitude === '' || latitude == null
      ? null
      : Number(latitude);

    const lng = longitude === '' || longitude == null
      ? null
      : Number(longitude);

    if (
      (lat !== null && (!Number.isFinite(lat) || lat < -90 || lat > 90)) ||
      (lng !== null && (!Number.isFinite(lng) || lng < -180 || lng > 180))
    ) {
      return res.status(400).json({
        message: 'Invalid location coordinates.'
      });
    }

    if ((lat === null) !== (lng === null)) {
      return res.status(400).json({
        message: 'Both latitude and longitude must be provided together.'
      });
    }

    // Upload the image
    const uploadedImage = await uploadToCloudinary(req.file.buffer);

    // Generate a private tracking token
    const trackingToken = crypto.randomBytes(32).toString('hex');

    const trackingTokenHash = crypto
      .createHash('sha256')
      .update(trackingToken)
      .digest('hex');

    const report = await RescueReport.create({
      animalType,
      description: description.trim(),
      image: uploadedImage.secure_url,
      reporterName: reporterName?.trim() || '',
      phoneNumber,
      location: {
        address: address.trim(),
        latitude: lat,
        longitude: lng
      },
      trackingTokenHash
    });

    return res.status(201).json({
      message: 'Rescue report submitted successfully.',
      reportId: report.reportId,
      trackingToken,
      status: report.status
    });

  } catch (error) {
    console.error('Rescue report submission error:', error);

    return res.status(500).json({
      message: 'Unable to submit rescue report. Please try again.'
    });
  }
});

// PUBLIC: Check report status using report ID and private token
router.post('/:reportId/track', async (req, res) => {
  try {
    const { trackingToken } = req.body;

    if (!trackingToken) {
      return res.status(400).json({
        message: 'Tracking token is required.'
      });
    }

    const report = await RescueReport.findOne({
      reportId: req.params.reportId
    }).select('+trackingTokenHash');

    if (!report || !report.trackingTokenHash) {
      return res.status(404).json({
        message: 'Report not found or tracking details are invalid.'
      });
    }

    const suppliedHash = crypto
      .createHash('sha256')
      .update(trackingToken)
      .digest();

    const storedHash = Buffer.from(report.trackingTokenHash, 'hex');

    if (
      suppliedHash.length !== storedHash.length ||
      !crypto.timingSafeEqual(suppliedHash, storedHash)
    ) {
      return res.status(404).json({
        message: 'Report not found or tracking details are invalid.'
      });
    }

    return res.json({
      reportId: report.reportId,
      animalType: report.animalType,
      status: report.status,
      suggestedUrgency: report.aiAnalysis?.suggestedUrgency || 'Unknown',
      createdAt: report.createdAt,
      updatedAt: report.updatedAt
    });

  } catch (error) {
    console.error('Rescue tracking error:', error);

    return res.status(500).json({
      message: 'Unable to retrieve report status.'
    });
  }
});

export default router;
