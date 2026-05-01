const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false, // Allow anonymous reports
  },
  isAnonymous: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    required: [true, 'Please add a title'],
    trim: true,
    maxlength: 200,
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    minlength: 20,
  },
  crimeType: {
    type: String,
    enum: [
      'Theft',
      'Assault',
      'Robbery',
      'Burglary',
      'Vandalism',
      'Drug-Related',
      'Cyber Crime',
      'Traffic Violation',
      'Murder',
      'Fraud',
      'Kidnapping',
      'Domestic Violence',
      'Other',
    ],
    required: true,
  },
  detectedCrimeType: {
    type: String,
    default: 'Other',
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
  },
  media: [
    {
      url: String,
      type: {
        type: String,
        enum: ['image', 'video'],
      },
      publicId: String,
    },
  ],
  status: {
    type: String,
    enum: ['Submitted', 'Under Review', 'Verified', 'Action Taken', 'Closed', 'Rejected'],
    default: 'Submitted',
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Emergency'],
    default: 'Medium',
  },
  isSOS: {
    type: Boolean,
    default: false,
  },
  credibilityScore: {
    type: Number,
    default: 50,
    min: 0,
    max: 100,
  },
  incidentDate: {
    type: Date,
    required: true,
  },
  witnesses: {
    type: String,
    trim: true,
  },
  statusHistory: [
    {
      status: String,
      updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      updatedAt: {
        type: Date,
        default: Date.now,
      },
      notes: String,
    },
  ],
  adminNotes: {
    type: String,
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  verifiedAt: {
    type: Date,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Create geospatial index
reportSchema.index({ location: '2dsphere' });

// Update timestamp on save
reportSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Report', reportSchema);
