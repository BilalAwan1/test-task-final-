import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email',
    ],
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    match: [
      /^\d{7,15}$/,
      'Phone number must be between 7 and 15 digits and contain only numbers',
    ],
  },
  status: {
    type: String,
    enum: ['New', 'Contacted', 'Qualified', 'Closed'],
    default: 'New',
  },
  source: {
    type: String,
    required: [true, 'Source is required'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('Lead', leadSchema);
