# EduShield - Secure Learning Portal

EduShield is a modern learning platform built with React and Node.js that enables students to watch educational content, track learning progress, and create contextual bookmarks for important moments in videos. The platform focuses on delivering a clean learning experience with progress synchronization and client-side content protection mechanisms.

---

## 🚀 Features

### 📚 Course Dashboard

* Responsive dashboard displaying all available learning modules.
* Real-time search functionality for quickly finding courses.
* Personalized learning statistics and completion metrics.
* Continue Watching section for unfinished videos.
* Course progress indicators and completion status.

### 🎥 Video Learning Experience

* Integrated YouTube video streaming using ReactPlayer.
* Native YouTube playback controls including:

  * Playback speed adjustment
  * Captions and subtitles
  * Video quality selection
  * Fullscreen support
* Automatic resume from the last watched timestamp.
* Seamless transition between learning modules.

### 🔖 Smart Bookmarking System

* Create bookmarks at any point during video playback.
* Add custom titles and notes for important sections.
* Jump instantly to bookmarked timestamps.
* Edit bookmark titles inline.
* Delete bookmarks when no longer needed.
* Persistent bookmark storage across sessions.

### ⏯️ Progress Synchronization

* Watch progress is automatically saved periodically.
* Resume videos from the exact point where you stopped watching.
* Continue Watching section highlights incomplete courses.
* Course completion percentage tracking.
* Completed course indicators.

### 🔒 Client-Side Content Protection

EduShield includes several client-side mechanisms designed to discourage casual redistribution of learning content:

* Detection of common screenshot shortcuts such as `PrintScreen`.
* Prevention of common developer inspection shortcuts such as:

  * `F12`
  * `Ctrl + Shift + I`
  * `Ctrl + Shift + J`
  * `Ctrl + U`
* Right-click context menu restrictions on protected content.
* Content protection notifications for restricted actions.

> **Note:** These mechanisms act as deterrents and do not provide absolute protection against content capture.

---

## 🛠 Technology Stack

### Frontend

* React.js
* Vite
* ReactPlayer
* Lucide React Icons
* Vanilla CSS

### Backend

* Node.js
* Express.js
* JWT Authentication
* bcryptjs Password Hashing

### Database

* JSON File-Based Storage

---

## 📂 Project Structure

```text
learning-portal/
│
├── backend/
│   ├── db.js
│   ├── db.json
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       └── components/
│           ├── Auth.jsx
│           ├── Dashboard.jsx
│           ├── VideoPlayer.jsx
│           └── video/
│               ├── SecurePlayer.jsx
│               └── BookmarkList.jsx
│
├── package.json
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites

* Node.js v16 or later
* npm

### Clone the Repository

```bash
git clone <repository-url>
cd learning-portal
```

### Install Backend Dependencies

```bash
cd backend
npm install
```

### Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### Start Backend Server

```bash
cd backend
npm run dev
```

Backend server runs on:

```text
http://localhost:5000
```

### Start Frontend Application

```bash
cd frontend
npm run dev
```

Frontend application runs on:

```text
http://localhost:3000
```

---

## 🔑 Authentication

EduShield uses JWT-based authentication with secure password hashing using bcrypt.

Features include:

* User Registration
* User Login
* JWT Session Management
* Protected API Routes

---

## 📌 API Endpoints

### Authentication

```text
POST   /api/auth/signup
POST   /api/auth/login
```

### Videos

```text
GET    /api/videos
GET    /api/videos/:id
```

### Bookmarks

```text
GET    /api/bookmarks/:videoId
POST   /api/bookmarks
PUT    /api/bookmarks/:bookmarkId
DELETE /api/bookmarks/:bookmarkId
```

### Progress Tracking

```text
POST   /api/progress
```

---

## 🧪 Testing Guide

### Authentication

* Register a new account.
* Login using registered credentials.
* Verify session persistence after page refresh.

### Video Progress

* Start watching a course.
* Leave the video midway.
* Reopen the video and verify that playback resumes from the saved timestamp.

### Bookmark System

* Add bookmarks while watching videos.
* Jump back to bookmarked timestamps.
* Edit bookmark titles.
* Delete existing bookmarks.

### Content Protection

* Press `PrintScreen`.
* Attempt to open developer tools using `F12`.
* Try opening the context menu on protected content.

---

## 🔮 Future Improvements

* MongoDB or PostgreSQL database integration
* Admin dashboard for course management
* Course upload functionality
* Role-based access control
* Analytics dashboard
* Cloud storage integration
* User profile management

---

## 👨‍💻 Author

Developed by **Vishal Pohar**

GitHub: https://github.com/vishalpohar

---

## 📄 License

This project is intended for educational and portfolio purposes.
