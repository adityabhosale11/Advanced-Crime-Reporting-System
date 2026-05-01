const Report = require('../models/Report');
const User = require('../models/User');
const { detectCrimeType } = require('../utils/nlpProcessor');
const { calculateCredibilityScore, determinePriority } = require('../utils/credibilityScorer');

// @desc    Create a new crime report
// @route   POST /api/reports
// @access  Public/Private
const createReport = async (req, res) => {
  try {
    let {
      title,
      description,
      crimeType,
      location,
      incidentDate,
      witnesses,
      isAnonymous,
      isSOS,
    } = req.body;

    // Parse fields if they are strings (multipart/form-data handling)
    if (typeof location === 'string') {
      try {
        location = JSON.parse(location);
      } catch (e) {
        console.error('Error parsing location:', e);
      }
    }

    // Ensure witnesses is a string to avoid casting errors if Schema is String
    if (Array.isArray(witnesses)) {
      witnesses = JSON.stringify(witnesses);
    }

    if (typeof isAnonymous === 'string') isAnonymous = isAnonymous === 'true';
    if (typeof isSOS === 'string') isSOS = isSOS === 'true';

    // Detect crime type using NLP
    const detectedCrimeType = detectCrimeType(description);

    // Determine priority
    const priority = determinePriority(crimeType, description, isSOS);

    // Handle media files
    let media = [];
    if (req.files && req.files.length > 0) {
      console.log('req.files:', req.files);
      media = req.files.map((file) => ({
        url: file.path || file.secure_url,
        type: file.mimetype.startsWith('image') ? 'image' : 'video',
        publicId: file.filename,
      }));
    }

    // Prepare report data
    const reportData = {
      title,
      description,
      crimeType,
      detectedCrimeType,
      location: {
        type: 'Point',
        coordinates: location.coordinates,
        address: location.address,
      },
      incidentDate,
      witnesses,
      isAnonymous: isAnonymous || !req.user,
      priority,
      isSOS,
      media,
      statusHistory: [
        {
          status: 'Submitted',
          updatedAt: new Date(),
        },
      ],
    };

    // Add user if authenticated
    if (req.user && !isAnonymous) {
      reportData.user = req.user._id;
    }

    // Create report
    const report = await Report.create(reportData);

    // Calculate credibility score
    const user = req.user ? await User.findById(req.user._id) : null;
    report.credibilityScore = calculateCredibilityScore(report, user);
    await report.save();

    // Update user statistics
    if (user) {
      user.reportsSubmitted += 1;
      await user.save();
    }

    // Emit socket event for SOS
    if (isSOS && req.app.get('io')) {
      req.app.get('io').emit('sosAlert', {
        reportId: report._id,
        location: report.location,
        crimeType: report.crimeType,
        timestamp: new Date(),
      });
    }

    res.status(201).json({
      success: true,
      data: report,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all reports (with filters)
// @route   GET /api/reports
// @access  Public
const getReports = async (req, res) => {
  try {
    const { status, crimeType, priority, page = 1, limit = 10 } = req.query;

    const query = {};

    if (status) query.status = status;
    if (crimeType) query.crimeType = crimeType;
    if (priority) query.priority = priority;

    const reports = await Report.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await Report.countDocuments(query);

    res.json({
      success: true,
      data: reports,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single report
// @route   GET /api/reports/:id
// @access  Public
const getReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('user', 'name email credibilityScore')
      .populate('verifiedBy', 'name')
      .populate('statusHistory.updatedBy', 'name');

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    // Check authorization: Allow if admin OR if user owns the report
    // Note: req.user is populated by the protect middleware
    if (req.user.role !== 'admin') {
      // If report has a user and it doesn't match the requesting user
      if (report.user && report.user._id.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to view this report' });
      }
    }

    res.json({
      success: true,
      data: report,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update report media
// @route   PUT /api/reports/:id/media
// @access  Private
const updateReportMedia = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    // Check if user owns the report or is admin
    if (
      !req.user ||
      (report.user && report.user.toString() !== req.user._id.toString() && req.user.role !== 'admin')
    ) {
      return res.status(403).json({ message: 'Not authorized to update this report' });
    }

    if (req.files && req.files.length > 0) {
      console.log('req.files:', req.files);
      const media = req.files.map((file) => ({
        url: file.path || file.secure_url,
        type: file.mimetype.startsWith('image') ? 'image' : 'video',
        publicId: file.filename,
      }));

      report.media = [...report.media, ...media];
      
      // Recalculate credibility score
      const user = req.user ? await User.findById(req.user._id) : null;
      report.credibilityScore = calculateCredibilityScore(report, user);
      
      await report.save();
    }

    res.json({
      success: true,
      data: report,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's own reports
// @route   GET /api/reports/user/my-reports
// @access  Private
const getMyReports = async (req, res) => {
  try {
    const reports = await Report.find({ user: req.user._id })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: reports,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get nearby reports
// @route   GET /api/reports/nearby
// @access  Public
const getNearbyReports = async (req, res) => {
  try {
    const { longitude, latitude, radius = 5000 } = req.query;

    if (!longitude || !latitude) {
      return res.status(400).json({ message: 'Longitude and latitude are required' });
    }

    const reports = await Report.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)],
          },
          $maxDistance: parseInt(radius),
        },
      },
    }).limit(20);

    res.json({
      success: true,
      data: reports,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createReport,
  getReports,
  getReport,
  updateReportMedia,
  getMyReports,
  getNearbyReports,
};
