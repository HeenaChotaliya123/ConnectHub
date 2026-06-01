/**
 * ConnectHub Database Seeder
 * Run: npm run seed
 *
 * Creates 6 sample users with posts, follows, comments, likes, and notifications
 * so the app looks fully populated right away.
 */
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User         from './models/User.js';
import Post         from './models/Post.js';
import Comment      from './models/Comment.js';
import Notification from './models/Notification.js';
import Conversation from './models/Conversation.js';
import Message      from './models/Message.js';

dotenv.config();

const SAMPLE_USERS = [
  {
    username: 'alex_dev',
    email: 'alex@connecthub.io',
    password: 'password123',
    bio: '🚀 Full-stack developer | Building cool stuff with React & Node.js',
    profilePic: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex&backgroundColor=b6e3f4,c0aede',
    coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&h=300&fit=crop',
    link: 'https://github.com/alexdev',
  },
  {
    username: 'sara_design',
    email: 'sara@connecthub.io',
    password: 'password123',
    bio: '🎨 UI/UX Designer | Making the web beautiful, one pixel at a time',
    profilePic: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sara&backgroundColor=ffdfbf,ffd5dc',
    coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&h=300&fit=crop',
    link: 'https://dribbble.com/saradesign',
  },
  {
    username: 'mike_photo',
    email: 'mike@connecthub.io',
    password: 'password123',
    bio: '📸 Photographer & visual storyteller | Capturing moments that matter',
    profilePic: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mike&backgroundColor=d1f4e0,b6e3f4',
    coverImage: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&h=300&fit=crop',
    link: 'https://instagram.com/mikephoto',
  },
  {
    username: 'priya_tech',
    email: 'priya@connecthub.io',
    password: 'password123',
    bio: '💻 Software Engineer at Google | Python & ML enthusiast | Speaker',
    profilePic: 'https://api.dicebear.com/7.x/avataaars/svg?seed=priya&backgroundColor=ffd5dc,ffdfbf',
    coverImage: 'https://images.unsplash.com/photo-1620121692029-d088224ddc74?w=1200&h=300&fit=crop',
    link: 'https://linkedin.com/in/priyatech',
  },
  {
    username: 'jake_music',
    email: 'jake@connecthub.io',
    password: 'password123',
    bio: '🎵 Music producer & guitarist | Sound is my language',
    profilePic: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jake&backgroundColor=c0aede,b6e3f4',
    coverImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200&h=300&fit=crop',
    link: 'https://soundcloud.com/jakemusic',
  },
  {
    username: 'luna_writes',
    email: 'luna@connecthub.io',
    password: 'password123',
    bio: '✍️ Author & content creator | Words are my superpower | Coffee addict',
    profilePic: 'https://api.dicebear.com/7.x/avataaars/svg?seed=luna&backgroundColor=ffd5dc,d1f4e0',
    coverImage: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1200&h=300&fit=crop',
    link: 'https://medium.com/@lunawrites',
  },
];

const SAMPLE_POSTS = [
  { authorIndex: 0, content: 'Just shipped a major feature! Real-time notifications with Socket.io are now live 🎉 The feeling when your WebSocket handshake finally works is unmatched.', image: 'https://images.unsplash.com/photo-1607705703571-c5a8695f18f6?w=800&h=500&fit=crop' },
  { authorIndex: 1, content: 'New design system dropped! Spent the last two weeks crafting every component from scratch. Dark mode support included 🌙✨', image: 'https://images.unsplash.com/photo-1545235617-9465d2a55698?w=800&h=500&fit=crop' },
  { authorIndex: 2, content: 'Golden hour in the mountains never gets old. Shot this with a 50mm prime lens — natural light is always the best light 🌄', image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop' },
  { authorIndex: 3, content: 'Hot take: TypeScript is not optional anymore. It\'s the seatbelt of modern web development. The DX improvement alone is worth every extra second of setup.' },
  { authorIndex: 4, content: 'Just finished recording a new track. Spent 6 hours getting the reverb on the guitars just right. The process is painful but the result is everything 🎸🎶', image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&h=500&fit=crop' },
  { authorIndex: 5, content: 'Writing tip: The first draft is supposed to be bad. Give yourself permission to write badly so you can edit it into something great. The blank page is the enemy — just start.' },
  { authorIndex: 0, content: 'MongoDB aggregation pipelines are genuinely one of the most powerful features in any database. Once you understand $lookup and $unwind, you\'ll never look at SQL the same way.' },
  { authorIndex: 1, content: 'Color theory for developers: Stop using pure white (#fff) for backgrounds. Use slightly off-white tones. Your users\' eyes will thank you. 👁️', image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&h=500&fit=crop' },
  { authorIndex: 2, content: 'Shooting street photography teaches you more about storytelling than any textbook ever could. Every frame is a decision: what to include, what to leave out.', image: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800&h=600&fit=crop' },
  { authorIndex: 3, content: 'Just gave a talk on ML model deployment at scale. The biggest lesson: keeping the training pipeline simple is always better than clever. Reproducibility > performance.' },
  { authorIndex: 4, content: 'Lo-fi beats study session incoming 🎧 Sometimes the best thing you can do for your creativity is to do absolutely nothing intentionally.' },
  { authorIndex: 5, content: 'Three years of writing online and the number one thing I\'ve learned: consistency beats quality in the beginning. Show up every day. The quality comes later.' },
];

const SAMPLE_COMMENTS = [
  { postIndex: 0, authorIndex: 1, content: 'That Socket.io implementation looks clean! Did you use rooms for the notification channels?' },
  { postIndex: 0, authorIndex: 2, content: 'Real-time features are so satisfying to build. Great work! 🔥' },
  { postIndex: 1, authorIndex: 0, content: 'This design system looks stunning! Is it available open source?' },
  { postIndex: 1, authorIndex: 3, content: 'The dark mode gradients are 🤌 perfection. What tool did you use for the color palette?' },
  { postIndex: 2, authorIndex: 1, content: 'This shot is absolutely breathtaking. The golden tones are perfect.' },
  { postIndex: 2, authorIndex: 4, content: 'You\'ve got such a great eye for composition! Following for more 📸' },
  { postIndex: 3, authorIndex: 0, content: 'Couldn\'t agree more! TypeScript caught 3 production bugs for me last week.' },
  { postIndex: 4, authorIndex: 5, content: 'Can\'t wait to hear it! Your last track was on repeat for a week straight.' },
  { postIndex: 5, authorIndex: 2, content: 'This is exactly the permission I needed today. Starting that draft right now.' },
  { postIndex: 6, authorIndex: 3, content: 'The $facet stage is also a game-changer for complex reporting queries!' },
  { postIndex: 7, authorIndex: 4, content: 'This is the tip I needed. Been using pure white everywhere 😅' },
  { postIndex: 8, authorIndex: 0, content: 'Street photography has such raw energy. The lighting here is incredible!' },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // ── Clear existing data ─────────────────────────────────────────────────
    await Promise.all([
      User.deleteMany({}),
      Post.deleteMany({}),
      Comment.deleteMany({}),
      Notification.deleteMany({}),
      Conversation.deleteMany({}),
      Message.deleteMany({}),
    ]);
    console.log('🧹 Cleared existing data');

    // ── Create users ────────────────────────────────────────────────────────
    const salt = await bcrypt.genSalt(10);
    const users = await User.insertMany(
      SAMPLE_USERS.map((u) => ({
        ...u,
        password: bcrypt.hashSync(u.password, salt),
      }))
    );
    console.log(`👤 Created ${users.length} users`);

    // ── Set up follows: everyone follows the next 2 users cyclically ────────
    for (let i = 0; i < users.length; i++) {
      const followTargets = [
        users[(i + 1) % users.length]._id,
        users[(i + 2) % users.length]._id,
        users[(i + 3) % users.length]._id,
      ];
      await User.findByIdAndUpdate(users[i]._id, {
        following: followTargets,
        $push: {},
      });
      for (const tid of followTargets) {
        await User.findByIdAndUpdate(tid, { $push: { followers: users[i]._id } });
      }
    }
    console.log('🤝 Set up follow relationships');

    // ── Create posts ────────────────────────────────────────────────────────
    const posts = await Post.insertMany(
      SAMPLE_POSTS.map((p) => ({
        author: users[p.authorIndex]._id,
        content: p.content,
        image: p.image || '',
      }))
    );
    console.log(`📝 Created ${posts.length} posts`);

    // ── Add likes: each post gets liked by 2-4 random users ─────────────────
    for (const post of posts) {
      const likers = users
        .filter((u) => u._id.toString() !== post.author.toString())
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      await Post.findByIdAndUpdate(post._id, { likes: likers.map((u) => u._id) });
    }
    console.log('❤️  Added likes to posts');

    // ── Create comments ──────────────────────────────────────────────────────
    const comments = await Comment.insertMany(
      SAMPLE_COMMENTS.map((c) => ({
        post: posts[c.postIndex]._id,
        author: users[c.authorIndex]._id,
        content: c.content,
      }))
    );
    // Update commentsCount
    for (const c of SAMPLE_COMMENTS) {
      await Post.findByIdAndUpdate(posts[c.postIndex]._id, { $inc: { commentsCount: 1 } });
    }
    console.log(`💬 Created ${comments.length} comments`);

    // ── Create notifications ─────────────────────────────────────────────────
    const notifData = [];
    for (let i = 0; i < 3; i++) {
      notifData.push({
        recipient: users[0]._id,
        sender: users[i + 1]._id,
        type: 'like',
        post: posts[i]._id,
        read: false,
      });
      notifData.push({
        recipient: users[1]._id,
        sender: users[i]._id,
        type: 'follow',
        read: false,
      });
    }
    await Notification.insertMany(notifData);
    console.log('🔔 Created notifications');

    // ── Create a sample conversation + messages ───────────────────────────────
    const conv = await Conversation.create({
      participants: [users[0]._id, users[1]._id],
    });
    const msgs = [
      { sender: users[0]._id, content: 'Hey Sara! Love your new design system 🎨' },
      { sender: users[1]._id, content: 'Thanks Alex! I saw your Socket.io post — that real-time stuff is impressive!' },
      { sender: users[0]._id, content: 'Yeah it was a fun challenge! Let\'s collaborate sometime?' },
      { sender: users[1]._id, content: 'Absolutely! I can handle the UI, you handle the backend magic 😄' },
    ];
    for (const m of msgs) {
      await Message.create({ conversation: conv._id, ...m, seen: true });
    }
    conv.lastMessage = { text: msgs[msgs.length - 1].content, sender: users[1]._id, seen: true };
    await conv.save();
    console.log('💌 Created sample conversation with messages');

    console.log('\n✨ Seed completed successfully!\n');
    console.log('📋 Test Accounts (all passwords: password123):');
    users.forEach((u) => console.log(`   📧 ${u.email}  |  👤 @${u.username}`));
    console.log('\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
}

seed();
