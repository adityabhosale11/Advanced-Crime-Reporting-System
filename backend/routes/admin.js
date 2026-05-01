const express = require('express');
const router = express.Router();
const {
  getAllReports,
  updateReportStatus,
  deleteReport,
  getStatistics,
  getAllUsers,
  updateUserRole,
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/auth');

// All admin routes require authentication and admin role
router.use(protect);
router.use(admin);

router.get('/reports', getAllReports);
router.put('/reports/:id/status', updateReportStatus);
router.delete('/reports/:id', deleteReport);
router.get('/stats', getStatistics);
router.get('/users', getAllUsers);
router.put('/users/:id/role', updateUserRole);

module.exports = router;
