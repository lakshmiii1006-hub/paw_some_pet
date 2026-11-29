
import mongoose from 'mongoose';

const adoptionRequestSchema = new mongoose.Schema({
  pet: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pet',
    required: true
  },

  adopter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  message: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: ''
  },

  status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Rejected'],
    default: 'Pending'
  }

}, { timestamps: true });

adoptionRequestSchema.index(
  { pet: 1, adopter: 1 },
  { unique: true }
);

const AdoptionRequest = mongoose.model(
  'AdoptionRequest',
  adoptionRequestSchema
);

export default AdoptionRequest;
