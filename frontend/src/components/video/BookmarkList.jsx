import React, { useState } from "react";
import { Bookmark, BookmarkPlus, Edit2, Trash2, Check, X } from "lucide-react";

function BookmarkList({
  bookmarks,
  newBookmarkTitle,
  setNewBookmarkTitle,
  onAddBookmark,
  onJumpTo,
  onDelete,
  onUpdateTitle,
}) {
  const [editingBookmarkId, setEditingBookmarkId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");

  const handleStartEdit = (bookmark, e) => {
    e.stopPropagation();
    setEditingBookmarkId(bookmark.id);
    setEditingTitle(bookmark.title);
  };

  const handleSaveEdit = async (id, e) => {
    e.stopPropagation();

    if (!editingTitle.trim()) return;

    await onUpdateTitle(id, editingTitle.trim());

    setEditingBookmarkId(null);
    setEditingTitle("");
  };

  const handleCancelEdit = (e) => {
    e.stopPropagation();
    setEditingBookmarkId(null);
    setEditingTitle("");
  };

  const formatTime = (secs) => {
    const seconds = Math.floor(secs);

    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;

    const mStr = String(m).padStart(2, "0");
    const sStr = String(s).padStart(2, "0");

    return h > 0 ? `${h}:${mStr}:${sStr}` : `${mStr}:${sStr}`;
  };

  return (
    <div className="glass-panel bookmarks-panel">
      <div className="bookmarks-panel-header">
        <h2 className="bookmarks-panel-title">
          <Bookmark size={20} />
          <span>Bookmarks</span>
        </h2>

        <span
          style={{
            fontSize: "12px",
            color: "var(--text-secondary)",
          }}>
          {bookmarks.length} saved
        </span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onAddBookmark();
        }}
        className="add-bookmark-form">
        <input
          type="text"
          className="add-bookmark-input"
          placeholder="Bookmark title..."
          value={newBookmarkTitle}
          onChange={(e) => setNewBookmarkTitle(e.target.value)}
        />

        <button
          type="submit"
          className="btn btn-add-bookmark"
          title="Save bookmark">
          <BookmarkPlus size={16} />
        </button>
      </form>

      <div className="bookmarks-list">
        {bookmarks.length === 0 ? (
          <div className="bookmarks-empty-state">
            <Bookmark size={28} />

            <p>No bookmarks yet.</p>

            <p
              style={{
                fontSize: "11px",
              }}>
              Add bookmarks while watching to revisit important sections
              quickly.
            </p>
          </div>
        ) : (
          bookmarks.map((bookmark) => (
            <div key={bookmark.id} className="bookmark-item">
              {editingBookmarkId === bookmark.id ? (
                <div className="bookmark-edit-form">
                  <input
                    type="text"
                    className="bookmark-edit-input"
                    value={editingTitle}
                    onChange={(e) => setEditingTitle(e.target.value)}
                    autoFocus
                  />

                  <button
                    type="button"
                    className="bookmark-action-btn"
                    onClick={(e) => handleSaveEdit(bookmark.id, e)}>
                    <Check
                      size={14}
                      style={{
                        color: "var(--accent)",
                      }}
                    />
                  </button>

                  <button
                    type="button"
                    className="bookmark-action-btn"
                    onClick={handleCancelEdit}>
                    <X
                      size={14}
                      style={{
                        color: "var(--danger)",
                      }}
                    />
                  </button>
                </div>
              ) : (
                <>
                  <div
                    className="bookmark-click-zone"
                    onClick={() => onJumpTo(bookmark.timestamp)}>
                    <span className="bookmark-timestamp-badge">
                      {formatTime(bookmark.timestamp)}
                    </span>

                    <div className="bookmark-info">
                      <span className="bookmark-name">{bookmark.title}</span>

                      <span className="bookmark-date">
                        {new Date(bookmark.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="bookmark-actions">
                    <button
                      type="button"
                      className="bookmark-action-btn"
                      onClick={(e) => handleStartEdit(bookmark, e)}>
                      <Edit2 size={13} />
                    </button>

                    <button
                      type="button"
                      className="bookmark-action-btn delete"
                      onClick={(e) => onDelete(bookmark.id, e)}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default BookmarkList;
