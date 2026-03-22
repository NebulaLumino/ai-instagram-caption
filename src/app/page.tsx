"use client";

import { useState } from "react";

const MOODS = [
  { value: "fun", label: "🎉 Fun", desc: "Light & energetic" },
  { value: "inspirational", label: "✨ Inspirational", desc: "Uplifting & meaningful" },
  { value: "professional", label: "💼 Professional", desc: "Polished & authentic" },
  { value: "romantic", label: "💕 Romantic", desc: "Warm & intimate" },
  { value: "mysterious", label: "🌙 Mysterious", desc: "Intriguing & cryptic" },
  { value: "relatable", label: "🤗 Relatable", desc: "Casual & conversational" },
];

const HASHTAG_STYLES = [
  { value: "minimal", label: "🥬 Minimal", desc: "3-5 niche hashtags" },
  { value: "balanced", label: "⚖️ Balanced", desc: "5-8 mixed hashtags" },
  { value: "trending", label: "🔥 Trending", desc: "8-12 trending + niche" },
];

export default function Home() {
  const [imageDescription, setImageDescription] = useState("");
  const [mood, setMood] = useState("relatable");
  const [includeEmoji, setIncludeEmoji] = useState(true);
  const [hashtagStyle, setHashtagStyle] = useState("balanced");
  const [captionCount, setCaptionCount] = useState(3);
  const [captions, setCaptions] = useState<string[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const generate = async () => {
    if (!imageDescription.trim()) {
      setError("Please describe your photo.");
      return;
    }

    setLoading(true);
    setError(null);
    setCaptions(null);

    try {
      const res = await fetch("/api/caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageDescription, mood, includeEmoji, hashtagStyle, captionCount }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }

      setCaptions(data.captions);
    } catch {
      setError("Failed to connect to the caption service.");
    } finally {
      setLoading(false);
    }
  };

  const copyCaption = (index: number, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-purple-600 to-pink-500 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-5 flex items-center gap-3">
          <span className="text-3xl">📸</span>
          <div>
            <h1 className="text-xl font-bold text-white">AI Instagram Caption Generator</h1>
            <p className="text-xs text-purple-100">Scroll-stopping captions · Powered by DeepSeek</p>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        {/* Hero */}
        <div className="text-center space-y-1">
          <h2 className="text-2xl font-extrabold text-gray-900">Your next viral caption starts here 🚀</h2>
          <p className="text-gray-500 text-sm">
            Describe your photo, pick your mood, and get scroll-stopping captions instantly.
          </p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-5">
          {/* Photo Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              📷 Describe Your Photo <span className="text-red-400">*</span>
            </label>
            <textarea
              value={imageDescription}
              onChange={(e) => setImageDescription(e.target.value)}
              placeholder="e.g. Golden hour beach sunset with my dog running toward the water..."
              rows={3}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400 transition-all resize-none"
            />
          </div>

          {/* Mood */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-2">🎭 Mood / Vibe</label>
            <div className="grid grid-cols-3 gap-2">
              {MOODS.map((m) => (
                <button
                  key={m.value}
                  onClick={() => setMood(m.value)}
                  className={`rounded-xl border px-3 py-2.5 text-left transition-all ${
                    mood === m.value
                      ? "border-purple-500 bg-purple-50 ring-1 ring-purple-400"
                      : "border-gray-200 hover:border-gray-300 bg-gray-50"
                  }`}
                >
                  <div className={`text-xs font-bold ${mood === m.value ? "text-purple-700" : "text-gray-700"}`}>
                    {m.label}
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">{m.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Emoji toggle + hashtag style */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2">😊 Emojis?</label>
              <div className="flex gap-2">
                {[true, false].map((val) => (
                  <button
                    key={String(val)}
                    onClick={() => setIncludeEmoji(val)}
                    className={`flex-1 rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                      includeEmoji === val
                        ? "border-purple-500 bg-purple-50 text-purple-700 ring-1 ring-purple-400"
                        : "border-gray-200 text-gray-500 bg-gray-50 hover:border-gray-300"
                    }`}
                  >
                    {val ? "✅ Yes, include" : "❌ No thanks"}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2">#️⃣ Hashtag Style</label>
              <div className="grid grid-cols-3 gap-1">
                {HASHTAG_STYLES.map((h) => (
                  <button
                    key={h.value}
                    onClick={() => setHashtagStyle(h.value)}
                    className={`rounded-lg border px-1.5 py-1.5 text-center transition-all ${
                      hashtagStyle === h.value
                        ? "border-purple-500 bg-purple-50"
                        : "border-gray-200 bg-gray-50 hover:border-gray-300"
                    }`}
                  >
                    <div className={`text-xs font-bold ${hashtagStyle === h.value ? "text-purple-700" : "text-gray-600"}`}>
                      {h.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Caption count */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">
              🔢 Number of Captions: <span className="text-purple-600 font-bold">{captionCount}</span>
            </label>
            <input
              type="range"
              min={1}
              max={5}
              value={captionCount}
              onChange={(e) => setCaptionCount(parseInt(e.target.value))}
              className="w-full accent-purple-500"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-0.5">
              <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span>
            </div>
          </div>

          <button
            onClick={generate}
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="animate-spin">⚙️</span>
                Crafting your captions...
              </>
            ) : (
              <>✨ Generate {captionCount} Caption{captionCount !== 1 ? "s" : ""}</>
            )}
          </button>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}
        </div>

        {/* Captions */}
        {captions && (
          <div className="space-y-4">
            <div className="text-center">
              <h3 className="text-lg font-bold text-gray-800">Your Captions 🎉</h3>
              <p className="text-xs text-gray-400">Tap any caption to copy it to clipboard</p>
            </div>

            {captions.map((caption, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden cursor-pointer hover:shadow-md transition-all"
                onClick={() => copyCaption(i, caption)}
              >
                {/* Card header */}
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 px-5 py-3 flex items-center justify-between border-b border-gray-100">
                  <span className="text-xs font-bold text-purple-600">Caption #{i + 1}</span>
                  <span className="text-xs text-gray-400">
                    {caption.length} chars
                  </span>
                </div>

                {/* Caption content */}
                <div className="px-5 py-4">
                  <p
                    className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap"
                    style={{ whiteSpace: "pre-wrap" }}
                  >
                    {caption}
                  </p>
                </div>

                {/* Copy footer */}
                <div className="px-5 py-3 border-t border-gray-100 flex justify-end">
                  <span className="text-xs text-pink-500 font-semibold">
                    {copiedIndex === i ? "✅ Copied!" : "📋 Tap to copy"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="text-center text-xs text-gray-400 pb-4">
          AI Instagram Caption Generator · {new Date().getFullYear()}
        </p>
      </div>
    </main>
  );
}
