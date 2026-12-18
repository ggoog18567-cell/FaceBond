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
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: true,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraReady(true);
    } catch {
      setCameraError("Camera permission needed for live onboarding.");
    }
  }

  function sendVideoNote() {
    const id = Date.now();
    setVideoNotes((prev) => [
      { id, label: `Live video clip #${prev.length + 1} (60s window)` },
      ...prev,
    ]);
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <header className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <h1 className="font-bold text-lg tracking-wide">FaceBond</h1>
        <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300">
          16+ Live Only
        </span>
      </header>

      <main className="flex-1 p-4 max-w-md w-full mx-auto flex flex-col gap-4">
        {!ageVerified ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h2 className="text-xl font-semibold">16+ Age Verification</h2>
            <p className="text-sm text-slate-300">
              FaceBond uses live camera onboarding, a 60-second discovery timer,
              and video-only messaging.
            </p>
            <button
              onClick={() => setAgeVerified(true)}
              className="w-full py-3 rounded-xl bg-rose-500 hover:bg-rose-400 font-semibold"
            >
              I am 16 or older — Continue
            </button>
          </div>
        ) : (
          <>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-300">Session Timer</span>
                <span className="font-mono text-amber-300">{secondsLeft}s</span>
              </div>

              <div className="aspect-[3/4] bg-black rounded-xl overflow-hidden flex items-center justify-center border border-slate-800">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
              </div>

              {cameraError && (
                <p className="text-xs text-rose-400">{cameraError}</p>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={startLiveCamera}
                  className="py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-sm font-medium"
                >
                  {cameraReady ? "Camera Active" : "Start Live Camera"}
                </button>
                <button
                  onClick={() => setMatched((m) => !m)}
                  className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-medium"
                >
                  {matched ? "Matched ✓" : "Match Now"}
                </button>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm">Video-Only Messages</h3>
                <button
                  onClick={sendVideoNote}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-semibold"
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
                      className="text-xs bg-slate-800/80 px-3 py-2 rounded-lg"
                    >
                      {note.label}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
