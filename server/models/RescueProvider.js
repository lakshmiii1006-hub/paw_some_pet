
import mongoose from 'mongoose';

const rescueProviderSchema = new mongoose.Schema(
  {
    // Account belonging to the provider
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },

    providerType: {
      type: String,
      enum: ['NGO', 'Veterinarian', 'Rescuer', 'Animal Shelter'],
      required: true
    },

    organizationName: {
      type: String,
      trim: true,
      required: true
    },

    contactPerson: {
      type: String,
      trim: true,
      required: true
    },

    phoneNumber: {
      type: String,
      required: true,
      match: [/^\d{10}$/, 'Please enter a valid 10-digit mobile number']
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      required: true
    },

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

    serviceRadius: {
      type: Number,
      min: 1,
      max: 200,
      default: 10
    },

    availability: {
      type: String,
      enum: ['Available', 'Busy', 'Unavailable'],
      default: 'Available'
    },

    verificationStatus: {
      type: String,
      enum: ['Pending', 'Verified', 'Rejected'],
      default: 'Pending'
    },

    verifiedAt: {
      type: Date,
      default: null
    },

    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

rescueProviderSchema.index({
  'location.latitude': 1,
  'location.longitude': 1
});

const RescueProvider = mongoose.model(
  'RescueProvider',
  rescueProviderSchema
);

export default RescueProvider;
