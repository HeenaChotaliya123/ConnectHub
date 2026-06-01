import express from 'express';
import {
  getFeedPosts,
  getExplorePosts,
  getUserPosts,
  getPost,
  createPost,
  deletePost,
  likePost,
} from '../controllers/postController.js';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/feed',          protect, getFeedPosts);
router.get('/explore',       protect, getExplorePosts);
router.get('/user/:userId',  protect, getUserPosts);
router.get('/:id',           protect, getPost);
router.post('/',             protect, upload.single('image'), createPost);
router.delete('/:id',        protect, deletePost);
router.put('/:id/like',      protect, likePost);

export default router;
