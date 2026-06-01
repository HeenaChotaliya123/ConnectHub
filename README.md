# 🌐 ConnectHub — MERN Stack Social Media Platform

A full-stack social media application built with the MERN stack featuring real-time messaging, notifications, and a premium dark UI.

## ✨ Features

- 🔐 **JWT Authentication** — Secure login/register with httpOnly cookies
- 📰 **News Feed** — Posts from followed users, paginated
- 📸 **Media Uploads** — Profile pictures, cover images, and post images via Cloudinary
- ❤️ **Likes & Comments** — Real-time interaction on posts
- 👥 **Follow / Unfollow** — Build your social network
- 💬 **Real-time Messaging** — 1-on-1 chat with typing indicators & seen receipts
- 🔔 **Real-time Notifications** — Instant alerts for likes, comments, follows
- 🔭 **Explore** — Grid/feed view of all public posts
- 🌙 **Dark Mode UI** — Glassmorphism design with purple/blue gradients

## 🛠️ Tech Stack

| Layer       | Technology                        |
|-------------|-----------------------------------|
| Frontend    | React 18 + Vite, React Router v6  |
| Styling     | Vanilla CSS (Dark glassmorphism)  |
| State       | React Context + Zustand           |
| HTTP        | Axios                             |
| Backend     | Node.js + Express.js              |
| Database    | MongoDB + Mongoose                |
| Real-time   | Socket.io v4                      |
| Auth        | JWT (httpOnly cookies)            |
| Media       | Cloudinary                        |

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (free) → https://mongodb.com/atlas
- Cloudinary account (free)  → https://cloudinary.com

### 1. Clone & Install

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment Variables

**Backend** — copy `.env.example` to `.env` and fill in your values:
```bash
cd backend
copy .env.example .env
```

Edit `backend/.env`:
```
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/connecthub
JWT_SECRET=your_super_secret_key_at_least_32_chars
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

**Frontend** — copy `.env.example` to `.env`:
```bash
cd frontend
copy .env.example .env
```

### 3. Seed the Database (Optional but recommended)

```bash
cd backend
npm run seed
```

This creates **6 sample users** with posts, follows, likes, comments, and a conversation.

All seed accounts use password: **`password123`**

| Email                  | Username       |
|------------------------|----------------|
| alex@connecthub.io     | alex_dev       |
| sara@connecthub.io     | sara_design    |
| mike@connecthub.io     | mike_photo     |
| priya@connecthub.io    | priya_tech     |
| jake@connecthub.io     | jake_music     |
| luna@connecthub.io     | luna_writes    |

### 4. Start Development Servers

Open **two terminals**:

```bash
# Terminal 1 — Backend
cd backend
npm run dev
# Server runs on http://localhost:5000

# Terminal 2 — Frontend
cd frontend
npm run dev
# App runs on http://localhost:5173
```

## 📁 Project Structure

```
Connect Hub/
├── backend/
│   ├── config/         # DB & Cloudinary config
│   ├── controllers/    # Route handlers
│   ├── middleware/     # Auth & upload middleware
│   ├── models/         # Mongoose schemas
│   ├── routes/         # Express routers
│   ├── socket/         # Socket.io event handler
│   ├── utils/          # JWT token helper
│   ├── seed.js         # Database seeder
│   └── server.js       # Entry point
│
└── frontend/
    └── src/
        ├── api/         # Axios instance
        ├── components/  # Reusable UI components
        ├── context/     # Auth & Socket contexts
        ├── pages/       # Route-level pages
        └── index.css    # Global design system
```

## 🔌 API Endpoints

| Method | Endpoint                      | Description              |
|--------|-------------------------------|--------------------------|
| POST   | /api/auth/register            | Register user            |
| POST   | /api/auth/login               | Login                    |
| GET    | /api/auth/me                  | Get current user         |
| GET    | /api/posts/feed               | Paginated feed           |
| POST   | /api/posts                    | Create post              |
| PUT    | /api/posts/:id/like           | Like/unlike toggle       |
| POST   | /api/users/:id/follow         | Follow/unfollow toggle   |
| GET    | /api/messages/conversations   | Get all conversations    |
| POST   | /api/messages                 | Send message             |
| GET    | /api/notifications            | Get notifications        |

## 🎨 Design System

- **Color palette**: Deep navy base (#080812) with purple/indigo/pink gradients
- **Glassmorphism**: `backdrop-filter: blur(20px)` cards with subtle borders
- **Typography**: Inter font from Google Fonts
- **Animations**: `fadeInUp` for posts, `slideUp` for modals, hover micro-interactions
- **Responsive**: Mobile bottom nav, collapses sidebars on small screens
