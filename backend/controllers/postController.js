import Post from '../models/Post.js';
import Notification from '../models/Notification.js';
import cloudinary from '../config/cloudinary.js';
import streamifier from 'streamifier';

const uploadToCloudinary = (buffer, folder) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });

// @route GET /api/posts/feed
export const getFeedPosts = async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip  = (page - 1) * limit;

    const feedIds = [...req.user.following, req.user._id];

    const [posts, total] = await Promise.all([
      Post.find({ author: { $in: feedIds } })
        .populate('author', 'username profilePic')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Post.countDocuments({ author: { $in: feedIds } }),
    ]);

    res.json({ posts, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route GET /api/posts/explore
export const getExplorePosts = async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip  = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      Post.find()
        .populate('author', 'username profilePic')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Post.countDocuments(),
    ]);

    res.json({ posts, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route GET /api/posts/user/:userId
export const getUserPosts = async (req, res) => {
  try {
    const posts = await Post.find({ author: req.params.userId })
      .populate('author', 'username profilePic')
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route GET /api/posts/:id
export const getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'username profilePic bio');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route POST /api/posts
export const createPost = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content && !req.file)
      return res.status(400).json({ message: 'Post must have text content or an image' });

    let image = '';
    let imagePublicId = '';

    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer, 'connecthub/posts');
      image = result.secure_url;
      imagePublicId = result.public_id;
    }

    const post = await Post.create({
      author: req.user._id,
      content: content || '',
      image,
      imagePublicId,
    });

    const populated = await post.populate('author', 'username profilePic');

    // Broadcast new post to online followers
    const io = req.app.get('io');
    const onlineUsers = req.app.get('onlineUsers');
    req.user.followers.forEach((fId) => {
      const sid = onlineUsers?.get(fId.toString());
      if (sid) io.to(sid).emit('newPost', populated);
    });

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route DELETE /api/posts/:id
export const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    if (post.author.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized to delete this post' });

    if (post.imagePublicId) await cloudinary.uploader.destroy(post.imagePublicId);

    await Post.findByIdAndDelete(req.params.id);
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route PUT /api/posts/:id/like  (toggles like/unlike)
export const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const userId   = req.user._id;
    const isLiked  = post.likes.map(String).includes(userId.toString());

    if (isLiked) {
      await Post.findByIdAndUpdate(req.params.id, { $pull: { likes: userId } });
      await Notification.findOneAndDelete({
        recipient: post.author, sender: userId, type: 'like', post: post._id,
      });
      return res.json({ liked: false, likesCount: post.likes.length - 1 });
    }

    await Post.findByIdAndUpdate(req.params.id, { $push: { likes: userId } });

    if (post.author.toString() !== userId.toString()) {
      const notif = await Notification.create({
        recipient: post.author, sender: userId, type: 'like', post: post._id,
      });
      const io = req.app.get('io');
      const onlineUsers = req.app.get('onlineUsers');
      const sid = onlineUsers?.get(post.author.toString());
      if (sid) {
        const populated = await notif.populate('sender', 'username profilePic');
        io.to(sid).emit('newNotification', populated);
      }
    }

    res.json({ liked: true, likesCount: post.likes.length + 1 });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
