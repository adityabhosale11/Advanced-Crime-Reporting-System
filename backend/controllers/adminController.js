const Report = require('../models/Report');
const User = require('../models/User');

// @desc    Get all reports for admin
// @route   GET /api/admin/reports
// @access  Private/Admin
const getAllReports = async (req, res) => {
  try {
    const { status, priority, crimeType, page = 1, limit = 20 } = req.query;

    const query = {};
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (crimeType) query.crimeType = crimeType;

    const reports = await Report.find(query)
      .populate('user', 'name email phone credibilityScore')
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

// @desc    Update report status
// @route   PUT /api/admin/reports/:id/status
// @access  Private/Admin
const updateReportStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;

    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    const oldStatus = report.status;
    report.status = status;
    report.adminNotes = notes || report.adminNotes;

    // Add to status history
    report.statusHistory.push({
      status,
      updatedBy: req.user._id,
      updatedAt: new Date(),
      notes,
    });

    // If verified, update verification info
    if (status === 'Verified' && oldStatus !== 'Verified') {
      report.verifiedBy = req.user._id;
      report.verifiedAt = new Date();

      // Update user's verified reports count
      if (report.user) {
        const user = await User.findById(report.user);
        if (user) {
          user.verifiedReports += 1;
          user.updateCredibility();
          await user.save();
        }
      }
    }

    await report.save();

    // Emit socket event
    if (req.app.get('io')) {
      req.app.get('io').emit('reportStatusUpdate', {
        reportId: report._id,
        status: report.status,
        timestamp: new Date(),
      });
    }

    res.json({
      success: true,
      data: report,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete report
// @route   DELETE /api/admin/reports/:id
// @access  Private/Admin
const deleteReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    await report.deleteOne();

    res.json({
      success: true,
      message: 'Report deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
const getStatistics = async (req, res) => {
  try {
    const totalReports = await Report.countDocuments();
    const pendingReports = await Report.countDocuments({ status: 'Submitted' });
    const verifiedReports = await Report.countDocuments({ status: 'Verified' });
    const closedReports = await Report.countDocuments({ status: 'Closed' });
    const sosReports = await Report.countDocuments({ isSOS: true });

    // Crime type distribution
    const crimeTypeStats = await Report.aggregate([
      {
        $group: {
          _id: '$crimeType',
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
    ]);

    // Priority distribution
    const priorityStats = await Report.aggregate([
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 },
        },
      },
    ]);

    // Recent reports (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentReports = await Report.countDocuments({
      createdAt: { $gte: sevenDaysAgo },
    });

    // Status distribution
    const statusStats = await Report.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    // Average credibility score
    const credibilityAvg = await Report.aggregate([
      {
        $group: {
          _id: null,
          avgCredibility: { $avg: '$credibilityScore' },
        },
      },
    ]);

    // Reports by month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyReports = await Report.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 },
      },
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalReports,
          pendingReports,
          verifiedReports,
          closedReports,
          sosReports,
          recentReports,
          avgCredibility: credibilityAvg[0]?.avgCredibility || 0,
        },
        crimeTypeDistribution: crimeTypeStats,
        priorityDistribution: priorityStats,
        statusDistribution: statusStats,
        monthlyTrend: monthlyReports,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });

    res.json({
      success: true,
      data: users,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user role
// @route   PUT /api/admin/users/:id/role
// @access  Private/Admin
const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.role = role;
    await user.save();

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllReports,
  updateReportStatus,
  deleteReport,
  getStatistics,
  getAllUsers,
  updateUserRole,
};
