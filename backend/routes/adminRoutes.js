const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAllUsers,
  toggleUserStatus,
  getAllProducts,
  updateProductApproval,
  getAllOrders,
  getAllLands,
  updateLandApproval,
  getContactMessages,
  markContactRead,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.patch('/users/:id/status', toggleUserStatus);
router.get('/products', getAllProducts);
router.patch('/products/:id/approval', updateProductApproval);
router.get('/orders', getAllOrders);
router.get('/lands', getAllLands);
router.patch('/lands/:id/approval', updateLandApproval);
router.get('/contacts', getContactMessages);
router.patch('/contacts/:id/read', markContactRead);

module.exports = router;
