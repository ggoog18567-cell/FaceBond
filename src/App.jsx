import React, { useEffect, useRef, useState } from "react";

export default function App() {
  const [ageVerified, setAgeVerified] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [matched, setMatched] = useState(false);
  const [videoNotes, setVideoNotes] = useState([]);

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    if (!ageVerified || matched) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [ageVerified, matched]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  async function startLiveCamera() {
    setCameraError("");
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError("Camera API not available in this WebView.");
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: true,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraReady(true);
    } catch (err) {
      setCameraReady(false);
      setCameraError(
        err?.message ||
          "Camera permission denied. Enable Camera in Android App Settings."
      );
    }
  }

  function sendVideoNote() {
    const id = Date.now();
    setVideoNotes((prev) => [
      { id, label: `Live video clip #${prev.length + 1} (60s window)` },
      ...prev,
    ]);
  }

  if (!ageVerified) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-50 flex items-center justify-center p-5">
        <div className="w-full max-w-md rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-2xl space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-2xl font-extrabold tracking-tight">
              FaceBond
            </span>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              16+ Live Only
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-bold">16+ Age Verification</h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              FaceBond uses live camera onboarding, a 60-second discovery timer,
              and video-only messaging.
            </p>
          </div>

          <button
            onClick={() => setAgeVerified(true)}
            className="w-full py-3.5 rounded-2xl bg-emerald-400 text-slate-950 font-bold text-sm active:scale-[0.99] transition"
          >
            I am 16 or older — Continue
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 p-4 flex justify-center">
      <main className="w-full max-w-md space-y-4">
        <header className="rounded-3xl bg-slate-900 border border-slate-800 p-4 flex items-center justify-between">
          <div>
            <div className="text-xl font-extrabold tracking-tight">
              FaceBond
            </div>
            <div className="text-xs text-slate-400">16+ Live Only</div>
          </div>
          <div className="text-right">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              Session Timer
            </div>
            <div className="text-lg font-mono font-bold text-emerald-400">
              {secondsLeft}s
            </div>
          </div>
        </header>

        <section className="rounded-3xl bg-slate-900 border border-slate-800 p-4 space-y-3">
          <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`w-full h-full object-cover ${
                cameraReady ? "block" : "hidden"
              }`}
            />
            {!cameraReady && (
              <div className="text-center px-4 space-y-1">
                <div className="text-sm font-semibold text-slate-200">
                  Live Camera Preview
                </div>
                <div className="text-xs text-slate-400">
                  {cameraError || "Camera permission needed for live onboarding."}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={startLiveCamera}
              className="py-3 px-4 rounded-2xl bg-emerald-400 text-slate-950 font-bold text-sm"
            >
              {cameraReady ? "Camera Active" : "Start Live Camera"}
            </button>
            <button
              onClick={() => setMatched((m) => !m)}
              className={`py-3 px-4 rounded-2xl font-bold text-sm border ${
                matched
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                  : "bg-slate-800 text-slate-200 border-slate-700"
              }`}
            >
              {matched ? "Matched ✓" : "Match"}
            </button>
          </div>
        </section>

        <section className="rounded-3xl bg-slate-900 border border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Video-Only Messages</h2>
            <button
              onClick={sendVideoNote}
              className="px-3.5 py-2 rounded-xl bg-emerald-400 text-slate-950 text-xs font-bold"
            >
              Send Video Clip
            </button>
          </div>

          {videoNotes.length === 0 ? (
            <p className="text-xs text-slate-400">
              Text chat is disabled. Send a live video clip to reply.
            </p>
          ) : (
            <ul className="space-y-2">
              {videoNotes.map((note) => (
                <li
                  key={note.id}
                  className="text-xs bg-slate-950 border border-slate-800 px-3 py-2.5 rounded-xl text-slate-200"
                >
                  {note.label}
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
