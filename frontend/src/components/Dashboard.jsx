import React, { useState, useEffect } from "react";
import {
  Search,
  Play,
  BookOpen,
  Clock,
  CheckCircle2,
  Award,
} from "lucide-react";

function Dashboard({ user, navigateToVideo, apiRequest }) {
  const [videos, setVideos] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch learning materials
  const fetchVideos = async () => {
    try {
      const data = await apiRequest("/api/videos");
      setVideos(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  // Filter video titles
  const filteredVideos = videos.filter(
    (video) =>
      video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      video.description.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // Separate "Continue Watching" items (progress exists, not 100% finished)
  const continueWatching = videos.filter(
    (video) =>
      video.progress &&
      video.progress.percentage > 0 &&
      video.progress.percentage < 99,
  );

  // Calculate learning stats
  const totalModules = videos.length;
  const inProgressModules = videos.filter(
    (v) =>
      v.progress && v.progress.percentage > 0 && v.progress.percentage < 99,
  ).length;
  const completedModules = videos.filter(
    (v) => v.progress && v.progress.percentage >= 99,
  ).length;

  // Formatting helper
  const formatTime = (secs) => {
    if (secs === undefined || secs === null || Number.isNaN(secs)) {
      return "--:--";
    }

    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);

    return `${m}:${String(s).padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div
        className="dashboard-content"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "60vh",
        }}>
        <div
          className="auth-logo"
          style={{ animation: "pulse 1.5s infinite", fontSize: "20px" }}>
          <BookOpen size={24} />
          <span>Loading course content...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-content">
      {/* Banner */}
      <div className="welcome-banner">
        <h1 className="welcome-title">
          Welcome back, {user?.username || "Student"}!
        </h1>
        <p className="welcome-subtitle">
          Resume your security courses and bookmark key moments in your learning
          modules.
        </p>
      </div>

      {/* Grid Stats */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "20px",
          marginBottom: "40px",
        }}>
        <div
          className="glass-panel"
          style={{
            padding: "20px",
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}>
          <div
            style={{
              background: "rgba(99, 102, 241, 0.15)",
              color: "var(--primary)",
              padding: "12px",
              borderRadius: "12px",
            }}>
            <BookOpen size={24} />
          </div>
          <div>
            <div style={{ fontSize: "24px", fontWeight: "700" }}>
              {totalModules}
            </div>
            <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
              Total Modules
            </div>
          </div>
        </div>

        <div
          className="glass-panel"
          style={{
            padding: "20px",
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}>
          <div
            style={{
              background: "rgba(245, 158, 11, 0.15)",
              color: "var(--warning)",
              padding: "12px",
              borderRadius: "12px",
            }}>
            <Clock size={24} />
          </div>
          <div>
            <div style={{ fontSize: "24px", fontWeight: "700" }}>
              {inProgressModules}
            </div>
            <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
              In Progress
            </div>
          </div>
        </div>

        <div
          className="glass-panel"
          style={{
            padding: "20px",
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}>
          <div
            style={{
              background: "rgba(16, 185, 129, 0.15)",
              color: "var(--accent)",
              padding: "12px",
              borderRadius: "12px",
            }}>
            <CheckCircle2 size={24} />
          </div>
          <div>
            <div style={{ fontSize: "24px", fontWeight: "700" }}>
              {completedModules}
            </div>
            <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
              Completed
            </div>
          </div>
        </div>
      </div>

      {/* Search Header */}
      <div className="search-container">
        <div className="search-input-wrapper">
          <Search className="search-icon" size={18} />
          <input
            type="text"
            className="search-input"
            placeholder="Search learning modules..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Continue Watching Section */}
      {continueWatching.length > 0 && !searchQuery && (
        <div className="dashboard-section">
          <div className="section-header">
            <h2 className="section-title">
              <Clock size={20} />
              <span>Continue Watching</span>
            </h2>
          </div>
          <div className="video-grid">
            {continueWatching.map((video) => (
              <div
                key={video.id}
                className="glass-panel video-card"
                onClick={() => navigateToVideo(video.id)}>
                <div className="video-thumbnail-container">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="video-thumbnail"
                  />
                  {video.progress?.durationSeconds && (
                    <span className="video-duration">
                      {formatTime(video.progress.durationSeconds)}
                    </span>
                  )}

                  {/* Progress Line */}
                  <div className="progress-bar-container">
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${video.progress.percentage}%` }}></div>
                  </div>
                </div>
                <div className="video-card-body">
                  <h3 className="video-card-title">{video.title}</h3>
                  <p className="video-card-desc">{video.description}</p>
                  <div className="video-card-footer">
                    <span>
                      Last watched:{" "}
                      {new Date(
                        video.progress.lastWatchedAt,
                      ).toLocaleDateString()}
                    </span>
                    <span className="video-card-action">
                      <span>Resume</span>
                      <Play size={12} fill="currentColor" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Course Library Section */}
      <div className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">
            <Award size={20} />
            <span>Course Modules</span>
          </h2>
          <span style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
            Showing {filteredVideos.length} modules
          </span>
        </div>

        {filteredVideos.length === 0 ? (
          <div
            className="glass-panel"
            style={{
              padding: "60px 20px",
              textAlign: "center",
              color: "var(--text-muted)",
            }}>
            No modules matched your search terms. Try searching another keyword!
          </div>
        ) : (
          <div className="video-grid">
            {filteredVideos.map((video) => (
              <div
                key={video.id}
                className="glass-panel video-card"
                onClick={() => navigateToVideo(video.id)}>
                <div className="video-thumbnail-container">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="video-thumbnail"
                  />
                  <span className="video-duration">
                    {formatTime(video.durationSeconds)}
                  </span>

                  {/* Completed badge overlay */}
                  {video.progress && video.progress.percentage >= 99 && (
                    <div
                      style={{
                        position: "absolute",
                        top: 8,
                        left: 8,
                        background: "rgba(16, 185, 129, 0.9)",
                        color: "#fff",
                        borderRadius: "6px",
                        padding: "3px 8px",
                        fontSize: "11px",
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                      }}>
                      <CheckCircle2 size={11} /> Completed
                    </div>
                  )}

                  {/* Progress line if it exists and not completed */}
                  {video.progress && video.progress.percentage < 99 && (
                    <div className="progress-bar-container">
                      <div
                        className="progress-bar-fill"
                        style={{
                          width: `${video.progress.percentage}%`,
                        }}></div>
                    </div>
                  )}
                </div>
                <div className="video-card-body">
                  <h3 className="video-card-title">{video.title}</h3>
                  <p className="video-card-desc">{video.description}</p>
                  <div className="video-card-footer">
                    {video.progress ? (
                      <span
                        style={{
                          color:
                            video.progress.percentage >= 99
                              ? "var(--accent)"
                              : "var(--warning)",
                          fontWeight: "500",
                        }}>
                        {video.progress.percentage >= 99
                          ? "✓ Completed"
                          : `${video.progress.percentage}% Watched`}
                      </span>
                    ) : (
                      <span style={{ color: "var(--text-muted)" }}>
                        Not started
                      </span>
                    )}
                    <span className="video-card-action">
                      <span>
                        {video.progress?.percentage >= 99
                          ? "Rewatch"
                          : video.progress?.percentage > 0
                            ? "Resume"
                            : "Start"}
                      </span>
                      <Play size={12} fill="currentColor" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
