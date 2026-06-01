import User from '../models/User.js';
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

// @route GET /api/users/:id
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('followers', 'username profilePic')
      .populate('following', 'username profilePic');

    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route PUT /api/users/:id
export const updateProfile = async (req, res) => {
  try {
    if (req.user._id.toString() !== req.params.id)
      return res.status(403).json({ message: 'Not authorized to update this profile' });

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { username, bio, link, currentPassword, newPassword } = req.body;

    if (username && username !== user.username) {
      const exists = await User.findOne({ username });
      if (exists) return res.status(400).json({ message: 'Username already taken' });
      user.username = username;
    }

    if (bio !== undefined) user.bio = bio;
    if (link !== undefined) user.link = link;

    if (currentPassword && newPassword) {
      const isMatch = await user.matchPassword(currentPassword);
      if (!isMatch) return res.status(400).json({ message: 'Current password is incorrect' });
      if (newPassword.length < 6)
        return res.status(400).json({ message: 'New password must be at least 6 characters' });
      user.password = newPassword;
    }

    // Profile picture upload
    if (req.files?.profilePic?.[0]) {
      if (user.profilePicPublicId)
        await cloudinary.uploader.destroy(user.profilePicPublicId);
      const r = await uploadToCloudinary(req.files.profilePic[0].buffer, 'connecthub/avatars');
      user.profilePic = r.secure_url;
      user.profilePicPublicId = r.public_id;
    }

    // Cover image upload
    if (req.files?.coverImage?.[0]) {
      if (user.coverImagePublicId)
        await cloudinary.uploader.destroy(user.coverImagePublicId);
      const r = await uploadToCloudinary(req.files.coverImage[0].buffer, 'connecthub/covers');
      user.coverImage = r.secure_url;
      user.coverImagePublicId = r.public_id;
    }

    await user.save();

    const updated = await User.findById(user._id)
      .select('-password')
      .populate('followers', 'username profilePic')
      .populate('following', 'username profilePic');

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route POST /api/users/:id/follow  (toggles follow/unfollow)
export const followUser = async (req, res) => {
  try {
    const targetId = req.params.id;
    const myId = req.user._id;

    if (targetId === myId.toString())
      return res.status(400).json({ message: 'You cannot follow yourself' });

    const targetUser = await User.findById(targetId);
    const myUser = await User.findById(myId);

    if (!targetUser) return res.status(404).json({ message: 'User not found' });

    const isFollowing = myUser.following.map(String).includes(targetId);

    if (isFollowing) {
      // Unfollow
      await User.findByIdAndUpdate(myId, { $pull: { following: targetId } });
      await User.findByIdAndUpdate(targetId, { $pull: { followers: myId } });
      return res.json({ message: 'Unfollowed successfully', isFollowing: false });
    }

    // Follow
    await User.findByIdAndUpdate(myId, { $push: { following: targetId } });
    await User.findByIdAndUpdate(targetId, { $push: { followers: myId } });

    // Create & emit notification
    const notif = await Notification.create({ recipient: targetId, sender: myId, type: 'follow' });
    const io = req.app.get('io');
    const onlineUsers = req.app.get('onlineUsers');
    const socketId = onlineUsers?.get(targetId);
    if (socketId) {
      const populated = await notif.populate('sender', 'username profilePic');
      io.to(socketId).emit('newNotification', populated);
    }

    res.json({ message: 'Followed successfully', isFollowing: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route GET /api/users/suggested
export const getSuggestedUsers = async (req, res) => {
  try {
    const me = await User.findById(req.user._id);
    const excludeIds = [...me.following.map(String), req.user._id.toString()];

    const users = await User.find({ _id: { $nin: excludeIds } })
      .select('username profilePic bio followers')
      .limit(6);

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route GET /api/users/search?q=
export const searchUsers = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json([]);

    const users = await User.find({
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
      ],
      _id: { $ne: req.user._id },
    })
      .select('username profilePic bio')
      .limit(10);

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
