const Report = require('../models/Report');
const User = require('../models/User');
const fs = require('fs');

const { detectCrimeType } = require('../utils/nlpProcessor');
const { calculateCredibilityScore, determinePriority } = require('../utils/credibilityScorer');
const { uploadToCloudinary } = require('../config/cloudinary');

// @desc    Create a new crime report
// @route   POST /api/reports
// @access  Public/Private
const createReport = async (req, res) => {
  try {
    const {
      title,
      description,
      crimeType,
      location,
      incidentDate,
      witnesses,
      isAnonymous,
      isSOS,
    } = req.body;

    // Backend NLP check
    const backendDetectedType = detectCrimeType(description);

    const finalCrimeType =
      crimeType && crimeType !== 'Other'
        ? crimeType
        : backendDetectedType;

    // Priority
    const priority = determinePriority(finalCrimeType, description, isSOS);

    // Upload media if exists
    let uploadedMedia = [];

    if (req.files && req.files.length > 0) {
      uploadedMedia = await Promise.all(
        req.files.map(async (file) => {
          const result = await uploadToCloudinary(file);

          // delete local file
          fs.unlinkSync(file.path);
          console.log(result)
          return {
            url: result.secure_url,
            type: result.resource_type === 'image' ? 'image' : 'video',
            publicId: result.public_id,
          };
        })
      );
    }

    // Report data
    const reportData = {
      title,
      description,
      crimeType: finalCrimeType,
      detectedCrimeType: backendDetectedType,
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
      media: uploadedMedia,
      statusHistory: [
        {
          status: 'Submitted',
          updatedAt: new Date(),
        },
      ],
    };

    // Attach user
    if (req.user && !isAnonymous) {
      reportData.user = req.user._id;
    }

    // Create report
    const report = await Report.create(reportData);

    // Credibility score
    const user = req.user ? await User.findById(req.user._id) : null;
    report.credibilityScore = calculateCredibilityScore(report, user);
    await report.save();

    // Update user stats
    if (user) {
      user.reportsSubmitted += 1;
      await user.save();
    }

    // SOS socket event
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
      message: `Report submitted successfully. Crime classified as: ${finalCrimeType}`,
    });

  } catch (error) {
    console.error('Error creating report:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all reports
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
      .skip((page - 1) * limit);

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
const getReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('user', 'name email credibilityScore')
      .populate('verifiedBy', 'name')
      .populate('statusHistory.updatedBy', 'name');

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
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
const updateReportMedia = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    // Auth check
    if (
      !req.user ||
      (report.user &&
        report.user.toString() !== req.user._id.toString() &&
        req.user.role !== 'admin')
    ) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    let uploadedMedia = [];

    if (req.files && req.files.length > 0) {
      uploadedMedia = await Promise.all(
        req.files.map(async (file) => {
          const result = await uploadToCloudinary(file);

          fs.unlinkSync(file.path);

          return {
            url: result.secure_url,
            type: result.resource_type === 'image' ? 'image' : 'video',
            publicId: result.public_id,
          };
        })
      );

      report.media = [...report.media, ...uploadedMedia];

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

// @desc    Get user's reports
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

// @desc    Nearby reports
const getNearbyReports = async (req, res) => {
  try {
    const { longitude, latitude, radius = 5000 } = req.query;

    if (!longitude || !latitude) {
      return res.status(400).json({ message: 'Coordinates required' });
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