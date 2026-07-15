import React, {
  useState,
  useEffect,
  useRef,
  useImperativeHandle,
  forwardRef,
} from "react";
import ReactPlayer from "react-player";

const SecurePlayer = forwardRef(
  (
    {
      url,
      startProgressSeconds = 0,
      onProgressSave,
      onTimeUpdate,
      addNotification,
    },
    ref,
  ) => {
    const playerRef = useRef(null);
    const currentTimeRef = useRef(0);

    const [duration, setDuration] = useState(0);
    const [hasRestored, setHasRestored] = useState(false);
    const [playerError, setPlayerError] = useState(false);
    const [isBlurred, setIsBlurred] = useState(false);

    // Expose seekTo to parent (VideoPlayer uses this for bookmark jumps)
    useImperativeHandle(ref, () => ({
      seekTo(seconds) {
        if (playerRef.current) {
          playerRef.current.seekTo(Number(seconds), "seconds");
        }
      },
      getCurrentTime() {
        return currentTimeRef.current;
      },
    }));

    // Screenshot & devtools protection
    useEffect(() => {
      const onKeyDown = (e) => {
        if (e.key === "PrintScreen" || e.keyCode === 44) {
          e.preventDefault();
          setIsBlurred(true);
          addNotification?.(
            "Screenshot blocked! Content is protected.",
            "error",
          );
          setTimeout(() => setIsBlurred(false), 3000);
        }
        if (
          e.key === "F12" ||
          (e.ctrlKey && e.shiftKey && ["I", "J", "C"].includes(e.key)) ||
          (e.ctrlKey && e.key === "U")
        ) {
          e.preventDefault();
          addNotification?.("Developer tools are disabled here.", "warning");
        }
      };

      const onContextMenu = (e) => {
        if (e.target.closest(".secure-player-root")) {
          e.preventDefault();
          addNotification?.(
            "Right-click is disabled on video content.",
            "warning",
          );
        }
      };

      window.addEventListener("keydown", onKeyDown);
      document.addEventListener("contextmenu", onContextMenu);

      return () => {
        window.removeEventListener("keydown", onKeyDown);
        document.removeEventListener("contextmenu", onContextMenu);
      };
    }, [addNotification]);

    // Restore saved progress once the player knows the duration
    useEffect(() => {
      if (duration > 0 && startProgressSeconds > 0 && !hasRestored) {
        setHasRestored(true);
        // If near the end (completed), restart from beginning
        const target =
          startProgressSeconds >= duration - 5 ? 0 : startProgressSeconds;
        if (playerRef.current) {
          // playerRef.current.seekTo(target, "seconds");
          if (target > 0) {
            const m = Math.floor(target / 60);
            const s = Math.floor(target % 60);
            addNotification?.(
              `Resumed from ${m}:${String(s).padStart(2, "0")}`,
              "info",
            );
          }
        }
      }
    }, [duration, startProgressSeconds, hasRestored, addNotification]);

    // Auto-save progress every 5 seconds
    useEffect(() => {
      const id = setInterval(() => {
        if (currentTimeRef.current > 0 && duration > 0) {
          onProgressSave?.(currentTimeRef.current, duration);
        }
      }, 5000);
      return () => clearInterval(id);
    }, [duration, onProgressSave]);

    return (
      <div
        className="secure-player-root"
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "16/9",
          background: "#000",
          borderRadius: "12px",
          overflow: "hidden",
        }}>
        {/* Error state */}
        {playerError && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 10,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              background: "#0f0c1b",
              color: "#fff",
              textAlign: "center",
              padding: "24px",
            }}>
            <div style={{ fontSize: "40px", marginBottom: "12px" }}>⚠️</div>
            <div
              style={{
                fontSize: "18px",
                fontWeight: 700,
                marginBottom: "8px",
              }}>
              Unable to load video
            </div>
            <div style={{ color: "#94a3b8", fontSize: "14px" }}>
              The video provider may be restricting embedding. Try refreshing
              the page.
            </div>
          </div>
        )}

        {/* Screenshot protection overlay */}
        {isBlurred && (
          <div
            onClick={() => setIsBlurred(false)}
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 10,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(10, 8, 20, 0.96)",
              color: "#fff",
              textAlign: "center",
              padding: "24px",
              cursor: "pointer",
            }}>
            <div style={{ fontSize: "52px", marginBottom: "16px" }}>🛡️</div>
            <div
              style={{
                fontSize: "22px",
                fontWeight: 700,
                marginBottom: "10px",
              }}>
              Content Protected
            </div>
            <div
              style={{
                color: "#94a3b8",
                fontSize: "14px",
                maxWidth: "340px",
                lineHeight: "1.6",
              }}>
              Screenshots and screen recordings are disabled to protect course
              content.
              <br />
              <strong style={{ color: "#a5b4fc" }}>
                Click here to resume.
              </strong>
            </div>
          </div>
        )}

        {/* The actual player — fills the container */}
        <ReactPlayer
          ref={playerRef}
          url={url}
          controls={true}
          width="100%"
          height="100%"
          style={{ position: "absolute", top: 0, left: 0 }}
          onReady={() => setPlayerError(false)}
          onError={() => {
            console.log("Failed video:", url);
            console.log(e);
            setPlayerError(true);
            addNotification?.(
              "Could not load the video. Please refresh.",
              "error",
            );
          }}
          onProgress={({ playedSeconds }) => {
            currentTimeRef.current = playedSeconds;
            onTimeUpdate?.(playedSeconds);
          }}
          onDuration={(d) => setDuration(d)}
          onEnded={() => {
            onProgressSave?.(duration, duration);
            addNotification?.("🎉 You finished this video!", "success");
          }}
          config={{
            youtube: {
              playerVars: {
                modestbranding: 1,
                rel: 0,
                iv_load_policy: 3,
                playsinline: 1,
                origin:
                  typeof window !== "undefined"
                    ? window.location.origin
                    : "http://localhost:3000",
              },
            },
          }}
        />
      </div>
    );
  },
);

SecurePlayer.displayName = "SecurePlayer";
export default SecurePlayer;
