
import express from 'express';
import mongoose from 'mongoose';

import Pet from '../models/Pet.js';
import RescueReport from '../models/RescueReport.js';
import RescueProvider from '../models/RescueProvider.js';

import { protect, allowRoles } from '../middleware/auth.js';
import cloudinary from '../config/cloudinary.js';

const router = express.Router();

// All admin routes require admin authentication
router.use(protect, allowRoles('admin'));

// Calculate distance between two GPS coordinates (in kilometres)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const toRadians = (value) => (value * Math.PI) / 180;
  const earthRadius = 6371;

  const latitudeDifference = toRadians(lat2 - lat1);
  const longitudeDifference = toRadians(lon2 - lon1);

  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(longitudeDifference / 2) ** 2;

  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};


// =====================================================
// PET LISTING MANAGEMENT
// =====================================================

// 1. GET ALL PENDING PET LISTINGS
router.get('/pets/pending', async (req, res) => {
  try {
    const pets = await Pet.find({
      approvalStatus: 'Pending'
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: pets.length,
      pets
    });
  } catch (error) {
    console.error('Pending Pets Error:', error);
    res.status(500).json({
      message: 'Failed to fetch pending listings'
    });
  }
});


// 2. APPROVE A PET LISTING
router.patch('/pets/:id/approve', async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);

    if (!pet) {
      return res.status(404).json({
        message: 'Pet listing not found'
      });
    }

    if (pet.approvalStatus !== 'Pending') {
      return res.status(400).json({
        message: 'This listing has already been reviewed'
      });
    }

    pet.approvalStatus = 'Approved';
    await pet.save();

    res.status(200).json({
      message: 'Pet listing approved successfully!',
      pet
    });
  } catch (error) {
    console.error('Approve Pet Error:', error);
    res.status(500).json({
      message: 'Failed to approve pet listing'
    });
  }
});


// 3. REJECT A PET LISTING
router.patch('/pets/:id/reject', async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);

    if (!pet) {
      return res.status(404).json({
        message: 'Pet listing not found'
      });
    }

    if (pet.approvalStatus !== 'Pending') {
      return res.status(400).json({
        message: 'This listing has already been reviewed'
      });
    }

    pet.approvalStatus = 'Rejected';
    await pet.save();

    res.status(200).json({
      message: 'Pet listing rejected successfully!',
      pet
    });
  } catch (error) {
    console.error('Reject Pet Error:', error);
    res.status(500).json({
      message: 'Failed to reject pet listing'
    });
  }
});


// =====================================================
// RESCUE PROVIDER MANAGEMENT
// =====================================================

// 4. GET PROVIDER APPLICATIONS WAITING FOR APPROVAL
router.get('/providers/pending', async (req, res) => {
  try {
    const providers = await RescueProvider.find({
      verificationStatus: 'Pending'
    })
      .populate('user', 'name email role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: providers.length,
      providers
    });
  } catch (error) {
    console.error('Pending Providers Error:', error);
    res.status(500).json({
      message: 'Failed to fetch provider applications'
    });
  }
});


// 5. GET ALL VERIFIED RESCUE PROVIDERS
router.get('/providers/verified', async (req, res) => {
  try {
    const providers = await RescueProvider.find({
      verificationStatus: 'Verified'
    })
      .populate('user', 'name email role')
      .sort({ updatedAt: -1 });

    res.status(200).json({
      count: providers.length,
      providers
    });
  } catch (error) {
    console.error('Verified Providers Error:', error);
    res.status(500).json({
      message: 'Failed to fetch verified providers'
    });
  }
});


// 6. VERIFY A PROVIDER
router.patch('/providers/:id/verify', async (req, res) => {
  try {
    const provider = await RescueProvider.findById(req.params.id);

    if (!provider) {
      return res.status(404).json({
        message: 'Provider application not found'
      });
    }

    if (provider.verificationStatus !== 'Pending') {
      return res.status(400).json({
        message: 'This provider application has already been reviewed'
      });
    }

    provider.verificationStatus = 'Verified';
    provider.verifiedAt = new Date();

    await provider.save();

    res.status(200).json({
      message: 'Provider verified successfully',
      provider
    });
  } catch (error) {
    console.error('Verify Provider Error:', error);
    res.status(500).json({
      message: 'Failed to verify provider'
    });
  }
});


// 7. REJECT A PROVIDER
router.patch('/providers/:id/reject', async (req, res) => {
  try {
    const provider = await RescueProvider.findById(req.params.id);

    if (!provider) {
      return res.status(404).json({
        message: 'Provider application not found'
      });
    }

    if (provider.verificationStatus !== 'Pending') {
      return res.status(400).json({
        message: 'This provider application has already been reviewed'
      });
    }

    provider.verificationStatus = 'Rejected';
    provider.verifiedAt = null;

    await provider.save();

    res.status(200).json({
      message: 'Provider application rejected',
      provider
    });
  } catch (error) {
    console.error('Reject Provider Error:', error);
    res.status(500).json({
      message: 'Failed to reject provider'
    });
  }
});


// =====================================================
// RESCUE REPORT MANAGEMENT
// =====================================================

// 8. GET ALL RESCUE REPORTS
router.get('/rescue/reports', async (req, res) => {
  try {
    const filter = {};

    if (req.query.status) {
      const allowedStatuses = [
        'Pending Review',
        'Awaiting Assignment',
        'Assigned',
        'Rescue in Progress',
        'Rescued',
        'Closed',
        'Rejected'
      ];

      if (!allowedStatuses.includes(req.query.status)) {
        return res.status(400).json({
          message: 'Invalid rescue report status'
        });
      }

      filter.status = req.query.status;
    }

    const reports = await RescueReport.find(filter)
      .populate({
        path: 'assignedProvider',
        select: 'providerType organizationName contactPerson phoneNumber location availability verificationStatus'
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: reports.length,
      reports
    });
  } catch (error) {
    console.error('Rescue Reports Error:', error);
    res.status(500).json({
      message: 'Failed to fetch rescue reports'
    });
  }
});


// 9. DELETE A RESCUE REPORT (ADMIN ONLY)
router.delete('/rescue/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Invalid rescue report ID'
      });
    }

    const report = await RescueReport.findById(id);

    if (!report) {
      return res.status(404).json({
        message: 'Rescue report not found'
      });
    }

    const assignedProviderId = report.assignedProvider;
    const imageUrl = report.image;

    // Delete the MongoDB report.
    // This also invalidates its report ID and tracking token.
    await RescueReport.deleteOne({ _id: report._id });

    // Release the assigned provider only when:
    // 1. The provider is currently Busy.
    // 2. They have no other active rescue cases.
    if (assignedProviderId) {
      try {
        const otherActiveCase = await RescueReport.exists({
          assignedProvider: assignedProviderId,
          status: {
            $in: ['Assigned', 'Rescue in Progress']
          }
        });

        if (!otherActiveCase) {
          await RescueProvider.updateOne(
            {
              _id: assignedProviderId,
              availability: 'Busy'
            },
            {
              $set: { availability: 'Available' }
            }
          );
        }
      } catch (providerError) {
        console.error(
          'Provider availability cleanup error:',
          providerError
        );
      }
    }

    // Extract Cloudinary public_id from the stored image URL.
    let imageDeleted = false;

    if (imageUrl) {
      try {
        const imagePath = new URL(imageUrl).pathname;
        const uploadMarker = '/image/upload/';
        const uploadIndex = imagePath.indexOf(uploadMarker);

        if (uploadIndex !== -1) {
          let publicId = imagePath.slice(
            uploadIndex + uploadMarker.length
          );

          // Remove Cloudinary version prefix, e.g. v123456789/
          publicId = publicId.replace(/^v\d+\//, '');

          // Remove image extension.
          publicId = publicId.replace(/\.[^/.]+$/, '');

          publicId = decodeURIComponent(publicId);

          if (publicId) {
            const result = await cloudinary.uploader.destroy(
              publicId,
              { resource_type: 'image' }
            );

            imageDeleted = result.result === 'ok';
          }
        }
      } catch (cloudinaryError) {
        console.error(
          'Cloudinary image deletion error:',
          cloudinaryError
        );
      }
    }

    return res.status(200).json({
      message: 'Rescue report deleted successfully.',
      imageDeleted
    });

  } catch (error) {
    console.error('Delete Rescue Report Error:', error);

    return res.status(500).json({
      message: 'Failed to delete rescue report.'
    });
  }
});



// 9. GET NEAREST SUITABLE VERIFIED PROVIDERS FOR A REPORT
router.get('/rescue/:id/recommendations', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid rescue report ID'
      });
    }

    const report = await RescueReport.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        message: 'Rescue report not found'
      });
    }

    const providers = await RescueProvider.find({
      verificationStatus: 'Verified',
      availability: 'Available'
    }).populate('user', 'name email');

    const reportLatitude = report.location?.latitude;
    const reportLongitude = report.location?.longitude;

    const hasReportCoordinates =
      Number.isFinite(reportLatitude) &&
      Number.isFinite(reportLongitude);

    const recommendations = providers
      .map((provider) => {
        const providerLatitude = provider.location?.latitude;
        const providerLongitude = provider.location?.longitude;

        const hasProviderCoordinates =
          Number.isFinite(providerLatitude) &&
          Number.isFinite(providerLongitude);

        let distance = null;
        let withinServiceRadius = null;

        if (hasReportCoordinates && hasProviderCoordinates) {
          distance = calculateDistance(
            reportLatitude,
            reportLongitude,
            providerLatitude,
            providerLongitude
          );

          withinServiceRadius = distance <= provider.serviceRadius;
        }

        return {
          provider,
          distance: distance === null ? null : Number(distance.toFixed(2)),
          withinServiceRadius
        };
      })
      .filter((item) => {
        if (!hasReportCoordinates) return true;
        if (item.withinServiceRadius === null) return true;

        return item.withinServiceRadius === true;
      })
      .sort((a, b) => {
        if (a.distance === null) return 1;
        if (b.distance === null) return -1;

        return a.distance - b.distance;
      });

    res.status(200).json({
      reportId: report.reportId,
      reportLocation: report.location.address,
      gpsAvailable: hasReportCoordinates,
      count: recommendations.length,
      message:
        recommendations.length === 0
          ? 'No suitable verified and available providers found. Admin assignment is required.'
          : 'Provider recommendations retrieved successfully.',
      recommendations
    });
  } catch (error) {
    console.error('Provider Recommendations Error:', error);
    res.status(500).json({
      message: 'Failed to find suitable providers'
    });
  }
});


// =====================================================
// 10. ASSIGN A VERIFIED PROVIDER TO A RESCUE REPORT
// =====================================================

router.patch('/rescue/:id/assign', async (req, res) => {
  let claimedProviderId = null;
  let reportAssigned = false;

  try {
    const { providerId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid rescue report ID'
      });
    }

    if (!mongoose.Types.ObjectId.isValid(providerId)) {
      return res.status(400).json({
        message: 'Valid provider ID is required'
      });
    }

    const report = await RescueReport.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        message: 'Rescue report not found'
      });
    }

    if (report.assignedProvider) {
      return res.status(409).json({
        message: 'This rescue report already has an assigned provider.'
      });
    }

    if (['Closed', 'Rejected', 'Rescued'].includes(report.status)) {
      return res.status(400).json({
        message: 'This rescue report cannot be assigned in its current status'
      });
    }

    // Check provider details before claiming availability.
    const existingProvider = await RescueProvider.findById(providerId);

    if (!existingProvider) {
      return res.status(404).json({
        message: 'Provider not found'
      });
    }

    if (existingProvider.verificationStatus !== 'Verified') {
      return res.status(400).json({
        message: 'Only verified providers can be assigned'
      });
    }

    if (existingProvider.availability !== 'Available') {
      return res.status(409).json({
        message: 'This provider is not currently available'
      });
    }

    // Check service radius before claiming the provider.
    const reportLatitude = report.location?.latitude;
    const reportLongitude = report.location?.longitude;
    const providerLatitude = existingProvider.location?.latitude;
    const providerLongitude = existingProvider.location?.longitude;

    const hasCoordinates =
      Number.isFinite(reportLatitude) &&
      Number.isFinite(reportLongitude) &&
      Number.isFinite(providerLatitude) &&
      Number.isFinite(providerLongitude);

    if (hasCoordinates) {
      const distance = calculateDistance(
        reportLatitude,
        reportLongitude,
        providerLatitude,
        providerLongitude
      );

      if (distance > existingProvider.serviceRadius) {
        return res.status(400).json({
          message: 'Provider is outside their registered service radius',
          distanceKm: Number(distance.toFixed(2)),
          serviceRadiusKm: existingProvider.serviceRadius
        });
      }
    }

    // Atomically claim the provider.
    // Only one request can change Available to Busy.
    const claimedProvider = await RescueProvider.findOneAndUpdate(
      {
        _id: providerId,
        verificationStatus: 'Verified',
        availability: 'Available'
      },
      {
        $set: { availability: 'Busy' }
      },
      {
        new: true
      }
    );

    if (!claimedProvider) {
      return res.status(409).json({
        message: 'This provider is no longer available. Please refresh and try another provider.'
      });
    }

    claimedProviderId = claimedProvider._id;

    // Atomically claim the report too.
    // This prevents two admins assigning different providers
    // to the same rescue report.
    const updatedReport = await RescueReport.findOneAndUpdate(
      {
        _id: req.params.id,
        assignedProvider: null,
        status: {
          $nin: ['Closed', 'Rejected', 'Rescued']
        }
      },
      {
        $set: {
          assignedProvider: claimedProvider._id,
          status: 'Assigned'
        }
      },
      {
        new: true,
        runValidators: true
      }
    ).populate(
      'assignedProvider',
      'providerType organizationName contactPerson phoneNumber location availability'
    );

    if (!updatedReport) {
      // The report was claimed by another request or its status changed.
      // Release the provider we just claimed.
      await RescueProvider.updateOne(
        {
          _id: claimedProvider._id,
          availability: 'Busy'
        },
        {
          $set: { availability: 'Available' }
        }
      );

      claimedProviderId = null;

      return res.status(409).json({
        message: 'This rescue report has already been assigned or is no longer eligible for assignment.'
      });
    }

    reportAssigned = true;

    res.status(200).json({
      message: 'Provider assigned successfully',
      report: updatedReport
    });

  } catch (error) {
    console.error('Assign Provider Error:', error);

    // If the provider was claimed but the report was not assigned,
    // restore provider availability.
    if (claimedProviderId && !reportAssigned) {
      try {
        await RescueProvider.updateOne(
          {
            _id: claimedProviderId,
            availability: 'Busy'
          },
          {
            $set: { availability: 'Available' }
          }
        );
      } catch (rollbackError) {
        console.error(
          'Provider Availability Rollback Error:',
          rollbackError
        );
      }
    }

    res.status(500).json({
      message: 'Failed to assign provider'
    });
  }
});


// =====================================================
// 11. UPDATE RESCUE REPORT STATUS AND ADMIN NOTES
// =====================================================

router.patch('/rescue/:id/status', async (req, res) => {
  try {
    const { status, adminNotes } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid rescue report ID'
      });
    }

    const allowedStatuses = [
      'Pending Review',
      'Awaiting Assignment',
      'Assigned',
      'Rescue in Progress',
      'Rescued',
      'Closed',
      'Rejected'
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: 'Invalid rescue report status'
      });
    }

    const report = await RescueReport.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        message: 'Rescue report not found'
      });
    }

    if (status === 'Assigned' && !report.assignedProvider) {
      return res.status(400).json({
        message: 'Assign a provider before setting this status'
      });
    }

    report.status = status;

    if (typeof adminNotes === 'string') {
      report.adminNotes = adminNotes.trim();
    }

    await report.save();

    // Release provider when a rescue case ends.
    const completedStatuses = ['Rescued', 'Closed', 'Rejected'];

    if (
      completedStatuses.includes(status) &&
      report.assignedProvider
    ) {
      const assignedProvider = await RescueProvider.findById(
        report.assignedProvider
      );

      if (assignedProvider && assignedProvider.availability === 'Busy') {
        // Check whether this provider has another active rescue case.
        const otherActiveCase = await RescueReport.exists({
          _id: { $ne: report._id },
          assignedProvider: assignedProvider._id,
          status: {
            $in: ['Assigned', 'Rescue in Progress']
          }
        });

        if (!otherActiveCase) {
          await RescueProvider.updateOne(
            {
              _id: assignedProvider._id,
              availability: 'Busy'
            },
            {
              $set: { availability: 'Available' }
            }
          );
        }
      }
    }

    res.status(200).json({
      message: 'Rescue report updated successfully',
      report
    });

  } catch (error) {
    console.error('Update Rescue Status Error:', error);
    res.status(500).json({
      message: 'Failed to update rescue report'
    });
  }
});

export default router;
