import express from 'express';
import {
  getUserProfile,
  updateProfile,
  followUser,
  getSuggestedUsers,
  searchUsers,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadFields } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/suggested', protect, getSuggestedUsers);
router.get('/search',    protect, searchUsers);
router.get('/:id',       protect, getUserProfile);
router.put('/:id',       protect, uploadFields, updateProfile);
router.post('/:id/follow', protect, followUser);

export default router;
