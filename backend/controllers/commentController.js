import Comment from '../models/Comment.js';
import Post from '../models/Post.js';
import Notification from '../models/Notification.js';

// @route GET /api/comments/post/:postId
export const getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ post: req.params.postId })
      .populate('author', 'username profilePic')
      .sort({ createdAt: 1 });
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route POST /api/comments
export const addComment = async (req, res) => {
  try {
    const { postId, content } = req.body;

    if (!content || !postId)
      return res.status(400).json({ message: 'postId and content are required' });

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const comment = await Comment.create({ post: postId, author: req.user._id, content });
    await Post.findByIdAndUpdate(postId, { $inc: { commentsCount: 1 } });

    const populated = await comment.populate('author', 'username profilePic');

    // Notify post author if not own post
    if (post.author.toString() !== req.user._id.toString()) {
      const notif = await Notification.create({
        recipient: post.author, sender: req.user._id, type: 'comment', post: postId,
      });
      const io = req.app.get('io');
      const onlineUsers = req.app.get('onlineUsers');
      const sid = onlineUsers?.get(post.author.toString());
      if (sid) {
        const pop = await notif.populate('sender', 'username profilePic');
        io.to(sid).emit('newNotification', pop);
      }
    }

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route DELETE /api/comments/:id
export const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    if (comment.author.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });

    await Comment.findByIdAndDelete(req.params.id);
    await Post.findByIdAndUpdate(comment.post, { $inc: { commentsCount: -1 } });

    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
