
import express from 'express';
import RescueProvider from '../models/RescueProvider.js';
import { protect, allowRoles } from '../middleware/auth.js';
import mongoose from 'mongoose';
import RescueReport from '../models/RescueReport.js';

const router = express.Router();

// REGISTER AS A RESCUE PROVIDER
router.post(
  '/register',
  protect,
  allowRoles('rescuer', 'shelter'),
  async (req, res) => {
    try {
      const {
        providerType,
        organizationName,
        contactPerson,
        phoneNumber,
        email,
        address,
        latitude,
        longitude,
        serviceRadius,
        description
      } = req.body;

      if (
        !providerType ||
        !organizationName ||
        !contactPerson ||
        !phoneNumber ||
        !email ||
        !address
      ) {
        return res.status(400).json({
          message: 'Please fill in all required provider details.'
        });
      }

      if (!/^\d{10}$/.test(phoneNumber)) {
        return res.status(400).json({
          message: 'Please enter a valid 10-digit mobile number.'
        });
      }

      const allowedTypes = [
        'NGO',
        'Veterinarian',
        'Rescuer',
        'Animal Shelter'
      ];

      if (!allowedTypes.includes(providerType)) {
        return res.status(400).json({
          message: 'Invalid provider type.'
        });
      }

      const existingProvider = await RescueProvider.findOne({
        user: req.user.id
      });

      if (existingProvider) {
        return res.status(409).json({
          message: 'You have already submitted a provider application.',
          verificationStatus: existingProvider.verificationStatus
        });
      }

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

      const radius = serviceRadius === '' || serviceRadius == null
        ? 10
        : Number(serviceRadius);

      if (!Number.isFinite(radius) || radius < 1 || radius > 200) {
        return res.status(400).json({
          message: 'Service radius must be between 1 and 200 km.'
        });
      }

      const provider = await RescueProvider.create({
        user: req.user.id,
        providerType,
        organizationName: organizationName.trim(),
        contactPerson: contactPerson.trim(),
        phoneNumber,
        email: email.trim().toLowerCase(),
        location: {
          address: address.trim(),
          latitude: lat,
          longitude: lng
        },
        serviceRadius: radius,
        description: description?.trim() || '',
        verificationStatus: 'Pending',
        availability: 'Available'
      });

      return res.status(201).json({
        message: 'Provider application submitted. Await admin verification.',
        provider: {
          id: provider._id,
          organizationName: provider.organizationName,
          providerType: provider.providerType,
          verificationStatus: provider.verificationStatus
        }
      });

    } catch (error) {
      console.error('Provider registration error:', error);

      return res.status(500).json({
        message: 'Unable to submit provider application.'
      });
    }
  }
);

// GET CURRENT USER'S PROVIDER APPLICATION
router.get(
  '/my-application',
  protect,
  allowRoles('rescuer', 'shelter'),
  async (req, res) => {
    try {
      const provider = await RescueProvider.findOne({
        user: req.user.id
      }).select('-__v');

      if (!provider) {
        return res.status(404).json({
          message: 'No provider application found.'
        });
      }

      return res.json({ provider });

    } catch (error) {
      console.error('Provider application fetch error:', error);

      return res.status(500).json({
        message: 'Unable to retrieve provider application.'
      });
    }
  }
);

// GET /api/providers/my-cases
// Get active rescue cases assigned to the logged-in provider
router.get(
  '/my-cases',
  protect,
  allowRoles('rescuer', 'shelter'),
  async (req, res) => {
    try {
      const provider = await RescueProvider.findOne({
        user: req.user.id
      });

      if (!provider) {
        return res.status(404).json({
          message: 'Provider application not found.'
        });
      }

      if (provider.verificationStatus !== 'Verified') {
        return res.status(403).json({
          message: 'Your provider account is not verified yet.'
        });
      }

      const cases = await RescueReport.find({
        assignedProvider: provider._id,
        status: {
          $in: ['Assigned', 'Rescue in Progress']
        }
      }).sort({ updatedAt: -1 });

      res.status(200).json({
        count: cases.length,
        cases
      });

    } catch (error) {
      console.error('Fetch Provider Cases Error:', error);

      res.status(500).json({
        message: 'Failed to fetch assigned rescue cases.'
      });
    }
  }
);

// PATCH /api/providers/cases/:id/status
// Update the status of an assigned rescue case
router.patch(
  '/cases/:id/status',
  protect,
  allowRoles('rescuer', 'shelter'),
  async (req, res) => {
    try {
      const { status } = req.body;
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          message: 'Invalid rescue case ID.'
        });
      }

      const allowedStatuses = [
        'Rescue in Progress',
        'Rescued'
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          message: 'Invalid status update.'
        });
      }

      const provider = await RescueProvider.findOne({
        user: req.user.id
      });

      if (!provider) {
        return res.status(404).json({
          message: 'Provider application not found.'
        });
      }

      if (provider.verificationStatus !== 'Verified') {
        return res.status(403).json({
          message: 'Your provider account is not verified yet.'
        });
      }

      const rescueCase = await RescueReport.findOne({
        _id: id,
        assignedProvider: provider._id
      });

      if (!rescueCase) {
        return res.status(404).json({
          message: 'Rescue case not found or not assigned to you.'
        });
      }

      // Allow only valid status transitions
      if (
        rescueCase.status === 'Assigned' &&
        status !== 'Rescue in Progress'
      ) {
        return res.status(400).json({
          message: 'Start the rescue before marking it as rescued.'
        });
      }

      if (rescueCase.status === 'Rescue in Progress' &&
          status !== 'Rescued') {
        return res.status(400).json({
          message: 'This case is already in progress.'
        });
      }

      if (
        rescueCase.status !== 'Assigned' &&
        rescueCase.status !== 'Rescue in Progress'
      ) {
        return res.status(400).json({
          message: 'This rescue case cannot be updated.'
        });
      }

      rescueCase.status = status;
      await rescueCase.save();

      // Release provider only if they have no other active cases
      if (status === 'Rescued') {
        const otherActiveCases = await RescueReport.exists({
          assignedProvider: provider._id,
          status: {
            $in: ['Assigned', 'Rescue in Progress']
          }
        });

        if (!otherActiveCases) {
          provider.availability = 'Available';
          await provider.save();
        }
      }

      res.status(200).json({
        message: 'Rescue case status updated successfully.',
        case: rescueCase
      });

    } catch (error) {
      console.error('Update Rescue Case Error:', error);

      res.status(500).json({
        message: 'Failed to update rescue case status.'
      });
    }
  }
);

// GET /api/providers/my-history
// Get completed rescue cases for the logged-in provider
router.get(
  '/my-history',
  protect,
  allowRoles('rescuer', 'shelter'),
  async (req, res) => {
    try {
      const provider = await RescueProvider.findOne({
        user: req.user.id
      });

      if (!provider) {
        return res.status(404).json({
          message: 'Provider application not found.'
        });
      }

      if (provider.verificationStatus !== 'Verified') {
        return res.status(403).json({
          message: 'Your provider account is not verified yet.'
        });
      }

      const history = await RescueReport.find({
        assignedProvider: provider._id,
        status: {
          $in: ['Rescued', 'Closed']
        }
      }).sort({ updatedAt: -1 });

      res.status(200).json({
        count: history.length,
        history
      });

    } catch (error) {
      console.error('Fetch Rescue History Error:', error);

      res.status(500).json({
        message: 'Failed to fetch rescue history.'
      });
    }
  }
);

export default router;
