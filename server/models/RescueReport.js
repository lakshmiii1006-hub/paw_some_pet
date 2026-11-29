
import mongoose from 'mongoose';
import crypto from 'crypto';

const rescueReportSchema = new mongoose.Schema(
  {
    // Unique reference given to the person reporting the animal
    reportId: {
      type: String,
      unique: true,
      index: true
    },

    // Animal information
    animalType: {
      type: String,
      enum: ['Dog', 'Cat', 'Other', 'Unknown'],
      required: true
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    },

    // Uploaded animal photograph
    image: {
      type: String,
      required: true
    },

    // Person reporting the animal
    reporterName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: ''
    },

    phoneNumber: {
      type: String,
      required: true,
      match: [/^\d{10}$/, 'Please enter a valid 10-digit mobile number']
    },

    // Animal's location
    location: {
      address: {
        type: String,
        required: true,
        trim: true
      },

      latitude: {
        type: Number,
        min: -90,
        max: 90,
        default: null
      },

      longitude: {
        type: Number,
        min: -180,
        max: 180,
        default: null
      }
    },

    // AI observations, not a veterinary diagnosis
    aiAnalysis: {
      visibleObservations: {
        type: String,
        default: ''
      },

      possibleIssue: {
        type: String,
        default: ''
      },

      suggestedUrgency: {
        type: String,
        enum: ['Low', 'Medium', 'High', 'Critical', 'Unknown'],
        default: 'Unknown'
      },

      caseSummary: {
        type: String,
        default: ''
      }
    },

    // Rescue case management
    status: {
      type: String,
      enum: [
        'Pending Review',
        'Awaiting Assignment',
        'Assigned',
        'Rescue in Progress',
        'Rescued',
        'Closed',
        'Rejected'
      ],
      default: 'Pending Review'
    },

    // Admin-selected rescue provider (we will create this model next)
    assignedProvider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'RescueProvider',
      default: null
    },

    adminNotes: {
      type: String,
      default: ''
    },

    // Private tracking token hash; never expose the raw token
    trackingTokenHash: {
      type: String,
      select: false
    }
  },
  {
    timestamps: true
  }
);

// Generate a unique public report reference before saving
rescueReportSchema.pre('validate', function () {
  if (!this.reportId) {
    this.reportId = `PAW-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  }
});

const RescueReport = mongoose.model(
  'RescueReport',
  rescueReportSchema
);

export default RescueReport;
