const express = require('express');
const router = express.Router();
const {
  createReport,
  getReports,
  getReport,
  updateReportMedia,
  getMyReports,
  getNearbyReports,
} = require('../controllers/reportController');
const { protect, optionalAuth } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.post('/', optionalAuth, upload.array('media', 5), createReport);
router.get('/', getReports);
router.get('/nearby', getNearbyReports);
router.get('/user/my-reports', protect, getMyReports);
router.get('/:id', protect, getReport);
router.put('/:id/media', protect, upload.array('media', 5), updateReportMedia);

module.exports = router;
