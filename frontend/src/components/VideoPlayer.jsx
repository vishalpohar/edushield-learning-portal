import React, { useState, useEffect, useRef } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import SecurePlayer from "./video/SecurePlayer";
import BookmarkList from "./video/BookmarkList";

function VideoPlayer({ user, videoId, onBack, apiRequest, addNotification }) {
  const [video, setVideo] = useState(null);
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newBookmarkTitle, setNewBookmarkTitle] = useState("");

  // We track current time in a ref so it's always up-to-date on back/unmount
  const currentTimeRef = useRef(0);
  const securePlayerRef = useRef(null);

  // Fetch video + its bookmarks + progress for this user
  const loadVideoData = async () => {
    try {
      const data = await apiRequest(`/api/videos/${videoId}`);
      setVideo(data);
      setBookmarks(data.bookmarks || []);
    } catch (err) {
      console.error("Failed to load video", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVideoData();
  }, [videoId]);

  // Save progress to backend
  const saveProgress = async (progressSeconds, durationSeconds) => {
    if (!durationSeconds || durationSeconds <= 0) return;
    try {
      await apiRequest("/api/progress", {
        method: "POST",
        body: JSON.stringify({ videoId, progressSeconds, durationSeconds }),
      });
    } catch (err) {
      console.error("Progress save failed", err);
    }
  };

  // Called by SecurePlayer every animation frame via onProgress
  const handleTimeUpdate = (seconds) => {
    currentTimeRef.current = seconds;
  };

  // Save progress when leaving the video page
  const handleBack = async () => {
    const t = currentTimeRef.current;
    if (t > 0 && video?.durationSeconds) {
      await saveProgress(t, video.durationSeconds);
    }
    onBack();
  };

  // Cleanup save on component unmount
  useEffect(() => {
    return () => {
      const t = currentTimeRef.current;
      if (t > 0 && video?.durationSeconds) {
        saveProgress(t, video.durationSeconds);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [video]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  // Add a bookmark at the current playback position
  const handleAddBookmark = async () => {
    const timestamp = currentTimeRef.current;

    if (timestamp <= 0) {
      addNotification("Start playing the video first, then add a bookmark.", "warning");
      return;
    }

    const existing = bookmarks.find((b) => Math.abs(b.timestamp - timestamp) < 2);
    if (existing) {
      addNotification("A bookmark already exists near this point.", "warning");
      return;
    }

    try {
      const newBookmark = await apiRequest("/api/bookmarks", {
        method: "POST",
        body: JSON.stringify({
          videoId,
          title: newBookmarkTitle.trim() || undefined,
          timestamp,
        }),
      });
      setBookmarks((prev) => [...prev, newBookmark].sort((a, b) => a.timestamp - b.timestamp));
      setNewBookmarkTitle("");
      addNotification("Bookmark saved!", "success");
    } catch (err) {
      console.error(err);
    }
  };

  // Delete a bookmark
  const handleDeleteBookmark = async (id, e) => {
    e.stopPropagation();
    try {
      await apiRequest(`/api/bookmarks/${id}`, { method: "DELETE" });
      setBookmarks((prev) => prev.filter((b) => b.id !== id));
      addNotification("Bookmark deleted.", "info");
    } catch (err) {
      console.error(err);
    }
  };

  // Edit bookmark title
  const handleUpdateBookmarkTitle = async (id, title) => {
    try {
      const updated = await apiRequest(`/api/bookmarks/${id}`, {
        method: "PUT",
        body: JSON.stringify({ title }),
      });
      setBookmarks((prev) => prev.map((b) => (b.id === id ? updated : b)));
      addNotification("Bookmark updated.", "success");
    } catch (err) {
      console.error(err);
    }
  };

  // Jump to a bookmark timestamp in the player
  const handleJumpToBookmark = (timestamp) => {
    if (securePlayerRef.current) {
      securePlayerRef.current.seekTo(timestamp);
      addNotification(`Jumped to ${formatTime(timestamp)}`, "info");
    }
  };

  if (loading || !video) {
    return (
      <div className="dashboard-content" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
        <div className="auth-logo" style={{ animation: "pulse 1.5s infinite", fontSize: "20px" }}>
          <RefreshCw size={24} style={{ animation: "spin 2s linear infinite" }} />
          <span>Loading course...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="watch-container">
      <div className="watch-main">
        <button className="back-button" onClick={handleBack} type="button">
          <ArrowLeft size={16} />
          <span>Back to Courses</span>
        </button>

        <SecurePlayer
          ref={securePlayerRef}
          url={video.url}
          startProgressSeconds={video.progress?.progressSeconds || 0}
          onProgressSave={saveProgress}
          onTimeUpdate={handleTimeUpdate}
          addNotification={addNotification}
        />

        <div className="glass-panel video-details-card">
          <h2 className="video-title-watch">{video.title}</h2>
          <p className="video-desc-watch">{video.description}</p>
        </div>
      </div>

      <BookmarkList
        bookmarks={bookmarks}
        newBookmarkTitle={newBookmarkTitle}
        setNewBookmarkTitle={setNewBookmarkTitle}
        onAddBookmark={handleAddBookmark}
        onJumpTo={handleJumpToBookmark}
        onDelete={handleDeleteBookmark}
        onUpdateTitle={handleUpdateBookmarkTitle}
      />
    </div>
  );
}

export default VideoPlayer;
