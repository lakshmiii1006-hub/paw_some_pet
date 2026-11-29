
import express from 'express';
import mongoose from 'mongoose';

import Pet from '../models/Pet.js';
import AdoptionRequest from '../models/AdoptionRequest.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const allowedOwnerRoles = ['owner', 'rescuer', 'shelter'];


// 1. SUBMIT AN ADOPTION REQUEST
router.post('/:petId', protect, async (req, res) => {
  try {
    const { petId } = req.params;
    const { message, phoneNumber } = req.body;

    if (req.user.role !== 'adopter') {
      return res.status(403).json({
        message: 'Only adopters can submit adoption requests.'
      });
    }

    if (!mongoose.isValidObjectId(petId)) {
      return res.status(400).json({
        message: 'Invalid pet ID.'
      });
    }

    // Validate phone number
    const cleanedPhone = String(phoneNumber || '').replace(/\D/g, '');

    if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      return res.status(400).json({
        message: 'Please provide a valid 10-digit Indian mobile number.'
      });
    }

    // Validate message
    if (
      message !== undefined &&
      typeof message !== 'string'
    ) {
      return res.status(400).json({
        message: 'Invalid introduction message.'
      });
    }

    if (typeof message === 'string' && message.trim().length > 1000) {
      return res.status(400).json({
        message: 'Message cannot exceed 1000 characters.'
      });
    }

    const pet = await Pet.findOne({
      _id: petId,
      status: 'Available',
      approvalStatus: { $in: ['Approved', null] }
    });

    if (!pet) {
      return res.status(404).json({
        message: 'This pet is not available for adoption.'
      });
    }

    if (pet.owner?.toString() === req.user.id) {
      return res.status(403).json({
        message: 'You cannot request your own pet.'
      });
    }

    if (!pet.owner) {
      return res.status(400).json({
        message: 'This listing does not have an assigned owner.'
      });
    }

    const existingRequest = await AdoptionRequest.findOne({
      pet: petId,
      adopter: req.user.id
    });

    if (existingRequest) {
      return res.status(409).json({
        message: 'You have already submitted a request for this pet.'
      });
    }

    // Save adoption request with phone number
    const adoptionRequest = await AdoptionRequest.create({
      pet: petId,
      adopter: req.user.id,
      phoneNumber: cleanedPhone,
      message: typeof message === 'string'
        ? message.trim()
        : ''
    });

    res.status(201).json({
      message: 'Adoption request submitted successfully!',
      request: adoptionRequest
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'You have already submitted a request for this pet.'
      });
    }

    console.error('Submit Adoption Request Error:', error);

    res.status(500).json({
      message: 'Failed to submit adoption request.'
    });
  }
});


// 2. VIEW REQUESTS RECEIVED BY THE LOGGED-IN OWNER
router.get('/received', protect, async (req, res) => {
  try {
    if (!allowedOwnerRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'You are not allowed to view received requests.'
      });
    }

    const myPets = await Pet.find({
      owner: req.user.id
    }).select('_id');

    const petIds = myPets.map(pet => pet._id);

    const requests = await AdoptionRequest.find({
      pet: { $in: petIds }
    })
      .populate('pet', 'name breed image listingType')
      .populate('adopter', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: requests.length,
      requests
    });

  } catch (error) {
    console.error('Received Requests Error:', error);

    res.status(500).json({
      message: 'Failed to fetch received requests.'
    });
  }
});


// 3. VIEW REQUESTS SUBMITTED BY THE LOGGED-IN ADOPTER
router.get('/my-requests', protect, async (req, res) => {
  try {
    if (req.user.role !== 'adopter') {
      return res.status(403).json({
        message: 'Only adopters can view their adoption requests.'
      });
    }

    const requests = await AdoptionRequest.find({
      adopter: req.user.id
    })
      .populate('pet', 'name breed image status listingType')
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: requests.length,
      requests
    });

  } catch (error) {
    console.error('My Adoption Requests Error:', error);

    res.status(500).json({
      message: 'Failed to fetch your adoption requests.'
    });
  }
});


// 4. ACCEPT OR REJECT AN ADOPTION REQUEST
router.patch('/:requestId/respond', protect, async (req, res) => {
  try {
    const { requestId } = req.params;
    const { status } = req.body;

    if (!allowedOwnerRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'You are not allowed to respond to requests.'
      });
    }

    if (!mongoose.isValidObjectId(requestId)) {
      return res.status(400).json({
        message: 'Invalid adoption request ID.'
      });
    }

    if (!['Accepted', 'Rejected'].includes(status)) {
      return res.status(400).json({
        message: 'Status must be Accepted or Rejected.'
      });
    }

    const adoptionRequest = await AdoptionRequest.findById(requestId);

    if (!adoptionRequest) {
      return res.status(404).json({
        message: 'Adoption request not found.'
      });
    }

    const pet = await Pet.findOne({
      _id: adoptionRequest.pet,
      owner: req.user.id
    });

    if (!pet) {
      return res.status(403).json({
        message: 'You cannot manage requests for this pet.'
      });
    }

    if (adoptionRequest.status !== 'Pending') {
      return res.status(400).json({
        message: 'This request has already been processed.'
      });
    }

    if (status === 'Accepted') {
      // Make sure the pet is still available.
      const updatedPet = await Pet.findOneAndUpdate(
        {
          _id: pet._id,
          owner: req.user.id,
          status: 'Available'
        },
        {
          $set: { status: 'Adopted' }
        },
        { new: true }
      );

      if (!updatedPet) {
        return res.status(409).json({
          message: 'This pet is no longer available.'
        });
      }
    }

    // Update the request only if it is still pending.
    const updatedRequest = await AdoptionRequest.findOneAndUpdate(
      {
        _id: requestId,
        status: 'Pending'
      },
      {
        $set: { status }
      },
      { new: true }
    );

    if (!updatedRequest) {
      // Restore availability if another response changed the request.
      if (status === 'Accepted') {
        await Pet.findOneAndUpdate(
          {
            _id: pet._id,
            owner: req.user.id,
            status: 'Adopted'
          },
          {
            $set: { status: 'Available' }
          }
        );
      }

      return res.status(409).json({
        message: 'This request has already been processed.'
      });
    }

    // Reject all other pending requests for this pet.
    if (status === 'Accepted') {
      await AdoptionRequest.updateMany(
        {
          pet: pet._id,
          _id: { $ne: requestId },
          status: 'Pending'
        },
        {
          $set: { status: 'Rejected' }
        }
      );
    }

    res.status(200).json({
      message: `Adoption request ${status.toLowerCase()} successfully.`,
      request: updatedRequest
    });

  } catch (error) {
    console.error('Respond to Adoption Request Error:', error);

    res.status(500).json({
      message: 'Failed to process adoption request.'
    });
  }
});

export default router;
