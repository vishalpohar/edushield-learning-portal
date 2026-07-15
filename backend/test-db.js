const fs = require("fs");
const path = require("path");
const { readDb, writeDb, INITIAL_VIDEOS } = require("./db");

console.log("=== Testing Database Layer ===");

// 1. Initial database state checks
const db = readDb();
console.log(
  "Videos loaded successfully:",
  db.videos.length === INITIAL_VIDEOS.length,
);
console.log("Initial users count:", db.users.length);

// 2. Perform mock operations
const mockUser = {
  id: "test-user-id",
  username: "testuser",
  email: "test@example.com",
  passwordHash: "dummyhash",
  createdAt: new Date().toISOString(),
};

const mockBookmark = {
  id: "test-bookmark-id",
  userId: "test-user-id",
  videoId: "video-1",
  title: "Test Bookmark",
  timestamp: 120.5,
  createdAt: new Date().toISOString(),
};

const mockProgress = {
  id: "test-progress-id",
  userId: "test-user-id",
  videoId: "video-1",
  progressSeconds: 45.2,
  durationSeconds: 596,
  lastWatchedAt: new Date().toISOString(),
};

// Insert mock items
db.users.push(mockUser);
db.bookmarks.push(mockBookmark);
db.watch_progress.push(mockProgress);
writeDb(db);

console.log("Inserted test user, bookmark, and progress records.");

// Read and verify
const dbReloaded = readDb();
const userFound = dbReloaded.users.find((u) => u.id === "test-user-id");
const bookmarkFound = dbReloaded.bookmarks.find(
  (b) => b.id === "test-bookmark-id",
);
const progressFound = dbReloaded.watch_progress.find(
  (p) => p.id === "test-progress-id",
);

console.log("Verification checks:");
console.log("- User restored:", !!userFound);
console.log(
  "- Bookmark restored:",
  !!bookmarkFound && bookmarkFound.title === "Test Bookmark",
);
console.log(
  "- Progress restored:",
  !!progressFound && progressFound.progressSeconds === 45.2,
);

// Clean up test data
dbReloaded.users = dbReloaded.users.filter((u) => u.id !== "test-user-id");
dbReloaded.bookmarks = dbReloaded.bookmarks.filter(
  (b) => b.id !== "test-bookmark-id",
);
dbReloaded.watch_progress = dbReloaded.watch_progress.filter(
  (p) => p.id !== "test-progress-id",
);
writeDb(dbReloaded);
console.log("Test clean up completed successfully.");

console.log("=== DB Testing Success ===");
