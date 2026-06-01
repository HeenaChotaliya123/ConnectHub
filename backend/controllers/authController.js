import User from '../models/User.js';
import { generateToken } from '../utils/generateToken.js';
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

// @desc  Register a new user
// @route POST /api/auth/register
export const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password)
      return res.status(400).json({ message: 'All fields are required' });

    if (password.length < 6)
      return res.status(400).json({ message: 'Password must be at least 6 characters' });

    if (await User.findOne({ email }))
      return res.status(400).json({ message: 'Email already in use' });

    if (await User.findOne({ username }))
      return res.status(400).json({ message: 'Username already taken' });

    let profilePic = '';
    let profilePicPublicId = '';

    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer, 'connecthub/avatars');
      profilePic = result.secure_url;
      profilePicPublicId = result.public_id;
    }

    const user = await User.create({ username, email, password, profilePic, profilePicPublicId });

    generateToken(user._id, res);

    res.status(201).json({
      _id: user._id,
      username: user.username,
      email: user.email,
      profilePic: user.profilePic,
      coverImage: user.coverImage,
      bio: user.bio,
      link: user.link,
      followers: [],
      following: [],
      createdAt: user.createdAt,
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc  Login user
// @route POST /api/auth/login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid email or password' });

    generateToken(user._id, res);

    res.json({
      _id: user._id,
      username: user.username,
      email: user.email,
      profilePic: user.profilePic,
      coverImage: user.coverImage,
      bio: user.bio,
      link: user.link,
      followers: user.followers,
      following: user.following,
      createdAt: user.createdAt,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc  Logout user
// @route POST /api/auth/logout
export const logout = (req, res) => {
  res.cookie('jwt', '', { maxAge: 0 });
  res.json({ message: 'Logged out successfully' });
};

// @desc  Get current authenticated user
// @route GET /api/auth/me
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('followers', 'username profilePic')
      .populate('following', 'username profilePic');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
