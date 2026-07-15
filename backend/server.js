const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const path = require("path");
const { readDb, writeDb } = require("./db");

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET =
  process.env.JWT_SECRET || "super_secret_jwt_key_learning_portal";

// Middlewares
app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
  next();
});

// Auth Middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access token required" });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: "Invalid or expired token" });
    }
    req.user = user;
    next();
  });
}

// Generate random ID
function generateId() {
  return Math.random().toString(36).substr(2, 9);
}

// ---------------- AUTH ROUTES ----------------

app.post("/api/auth/signup", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res
        .status(400)
        .json({ error: "Username, email, and password are required" });
    }

    const db = readDb();

    // Check if user already exists
    const existingUser = db.users.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() ||
        u.username.toLowerCase() === username.toLowerCase(),
    );
    if (existingUser) {
      return res
        .status(409)
        .json({ error: "User with this email or username already exists" });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = {
      id: generateId(),
      username,
      email: email.toLowerCase(),
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    writeDb(db);

    // Create JWT
    const token = jwt.sign(
      { id: newUser.id, username: newUser.username, email: newUser.email },
      JWT_SECRET,
      { expiresIn: "24h" },
    );

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ error: "Internal server error during signup" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const db = readDb();
    const user = db.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase(),
    );

    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Create JWT
    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email },
      JWT_SECRET,
      { expiresIn: "24h" },
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: { id: user.id, username: user.username, email: user.email },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Internal server error during login" });
  }
});

// ---------------- VIDEO ROUTES ----------------

// Get all videos with progress for current user
app.get("/api/videos", authenticateToken, (req, res) => {
  try {
    const db = readDb();
    const userId = req.user.id;

    const videosWithProgress = db.videos.map((video) => {
      const progress = db.watch_progress.find(
        (p) => p.userId === userId && p.videoId === video.id,
      );
      return {
        ...video,
        progress: progress
          ? {
              progressSeconds: progress.progressSeconds,
              durationSeconds: progress.durationSeconds,
              lastWatchedAt: progress.lastWatchedAt,
              percentage: Math.min(
                Math.round(
                  (progress.progressSeconds / (progress.durationSeconds || 1)) *
                    100,
                ),
                100,
              ),
            }
          : null,
      };
    });

    res.json(videosWithProgress);
  } catch (error) {
    console.error("Fetch videos error:", error);
    res.status(500).json({ error: "Internal server error fetching videos" });
  }
});

// Get single video details, user's progress and bookmarks
app.get("/api/videos/:id", authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const db = readDb();
    const userId = req.user.id;

    const video = db.videos.find((v) => v.id === id);
    if (!video) {
      return res.status(404).json({ error: "Video not found" });
    }

    const progress = db.watch_progress.find(
      (p) => p.userId === userId && p.videoId === id,
    );
    const bookmarks = db.bookmarks.filter(
      (b) => b.userId === userId && b.videoId === id,
    );

    res.json({
      ...video,
      bookmarks: bookmarks.sort((a, b) => a.timestamp - b.timestamp),
      progress: progress
        ? {
            progressSeconds: progress.progressSeconds,
            durationSeconds: progress.durationSeconds,
            lastWatchedAt: progress.lastWatchedAt,
            percentage: Math.min(
              Math.round(
                (progress.progressSeconds / (progress.durationSeconds || 1)) *
                  100,
              ),
              100,
            ),
          }
        : null,
    });
  } catch (error) {
    console.error("Fetch video details error:", error);
    res
      .status(500)
      .json({ error: "Internal server error fetching video details" });
  }
});

// ---------------- BOOKMARK ROUTES ----------------

// Get bookmarks for video
app.get("/api/bookmarks/:videoId", authenticateToken, (req, res) => {
  try {
    const { videoId } = req.params;
    const db = readDb();
    const userId = req.user.id;

    const bookmarks = db.bookmarks.filter(
      (b) => b.userId === userId && b.videoId === videoId,
    );
    res.json(bookmarks.sort((a, b) => a.timestamp - b.timestamp));
  } catch (error) {
    console.error("Fetch bookmarks error:", error);
    res.status(500).json({ error: "Internal server error fetching bookmarks" });
  }
});

// Add bookmark
app.post("/api/bookmarks", authenticateToken, (req, res) => {
  try {
    const { videoId, title, timestamp } = req.body;
    const userId = req.user.id;

    if (!videoId || timestamp === undefined) {
      return res
        .status(400)
        .json({ error: "Video ID and timestamp are required" });
    }

    const db = readDb();

    // Verify video exists
    const video = db.videos.find((v) => v.id === videoId);
    if (!video) {
      return res.status(404).json({ error: "Video not found" });
    }

    const newBookmark = {
      id: generateId(),
      userId,
      videoId,
      title: title ? title.trim() : `Bookmark @ ${formatTime(timestamp)}`,
      timestamp: parseFloat(timestamp),
      createdAt: new Date().toISOString(),
    };

    db.bookmarks.push(newBookmark);
    writeDb(db);

    res.status(201).json(newBookmark);
  } catch (error) {
    console.error("Add bookmark error:", error);
    res.status(500).json({ error: "Internal server error adding bookmark" });
  }
});

// Update bookmark
app.put("/api/bookmarks/:bookmarkId", authenticateToken, (req, res) => {
  try {
    const { bookmarkId } = req.params;
    const { title } = req.body;
    const userId = req.user.id;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: "Bookmark title is required" });
    }

    const db = readDb();
    const bookmarkIndex = db.bookmarks.findIndex(
      (b) => b.id === bookmarkId && b.userId === userId,
    );

    if (bookmarkIndex === -1) {
      return res
        .status(404)
        .json({ error: "Bookmark not found or unauthorized" });
    }

    db.bookmarks[bookmarkIndex].title = title.trim();
    writeDb(db);

    res.json(db.bookmarks[bookmarkIndex]);
  } catch (error) {
    console.error("Update bookmark error:", error);
    res.status(500).json({ error: "Internal server error updating bookmark" });
  }
});

// Delete bookmark
app.delete("/api/bookmarks/:bookmarkId", authenticateToken, (req, res) => {
  try {
    const { bookmarkId } = req.params;
    const userId = req.user.id;

    const db = readDb();
    const bookmarkIndex = db.bookmarks.findIndex(
      (b) => b.id === bookmarkId && b.userId === userId,
    );

    if (bookmarkIndex === -1) {
      return res
        .status(404)
        .json({ error: "Bookmark not found or unauthorized" });
    }

    db.bookmarks.splice(bookmarkIndex, 1);
    writeDb(db);

    res.json({ message: "Bookmark deleted successfully" });
  } catch (error) {
    console.error("Delete bookmark error:", error);
    res.status(500).json({ error: "Internal server error deleting bookmark" });
  }
});

// ---------------- PROGRESS ROUTES ----------------

// Save or update watch progress
app.post("/api/progress", authenticateToken, (req, res) => {
  try {
    const { videoId, progressSeconds, durationSeconds } = req.body;
    const userId = req.user.id;

    if (
      !videoId ||
      progressSeconds === undefined ||
      durationSeconds === undefined
    ) {
      return res.status(400).json({
        error: "videoId, progressSeconds, and durationSeconds are required",
      });
    }

    const db = readDb();

    // Check if progress already exists
    const progressIndex = db.watch_progress.findIndex(
      (p) => p.userId === userId && p.videoId === videoId,
    );

    const now = new Date().toISOString();

    if (progressIndex !== -1) {
      db.watch_progress[progressIndex].progressSeconds =
        parseFloat(progressSeconds);
      db.watch_progress[progressIndex].durationSeconds =
        parseFloat(durationSeconds);
      db.watch_progress[progressIndex].lastWatchedAt = now;
    } else {
      db.watch_progress.push({
        id: generateId(),
        userId,
        videoId,
        progressSeconds: parseFloat(progressSeconds),
        durationSeconds: parseFloat(durationSeconds),
        lastWatchedAt: now,
      });
    }

    writeDb(db);
    res.json({ message: "Watch progress saved successfully" });
  } catch (error) {
    console.error("Save progress error:", error);
    res
      .status(500)
      .json({ error: "Internal server error saving watch progress" });
  }
});

// Helper: Format time in HH:MM:SS or MM:SS
function formatTime(secs) {
  const seconds = Math.floor(secs);
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  const mStr = String(m).padStart(2, "0");
  const sStr = String(s).padStart(2, "0");

  if (h > 0) {
    return `${h}:${mStr}:${sStr}`;
  }
  return `${mStr}:${sStr}`;
}

// Serve Frontend in Production if needed (optional hook)
// app.use(express.static(path.join(__dirname, '../frontend/dist')));
// app.get('*', (req, res) => {
//   res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
// });

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
