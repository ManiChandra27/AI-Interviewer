import React, { useState } from "react";
import API from "../services/api";

export default function Navbar({ user, onLogout, onNavigateHome, onStartInterview }) {
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState(localStorage.getItem("gemini_api_key") || "");
  const [saveStatus, setSaveStatus] = useState("");

  const handleSaveSettings = async () => {
    setSaveStatus("Saving...");
    try {
      if (apiKey.trim()) {
        localStorage.setItem("gemini_api_key", apiKey.trim());
        if (user) {
          await API.post("/auth/update-key", {
            email: user.email,
            api_key: apiKey.trim()
          });
        }
      } else {
        localStorage.removeItem("gemini_api_key");
        if (user) {
          await API.post("/auth/update-key", {
            email: user.email,
            api_key: ""
          });
        }
      }
      setSaveStatus("Settings saved!");
      setTimeout(() => {
        setSaveStatus("");
        setShowSettings(false);
      }, 1200);
    } catch (err) {
      console.error(err);
      setSaveStatus("Failed to save.");
    }
  };

  return (
    <>
      <nav className="flex justify-between items-center px-10 py-7 border-b border-white/5 relative z-10 bg-[#050816]/80 backdrop-blur-md">

        <h1 
          onClick={onNavigateHome}
          className="text-4xl font-black tracking-wide bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent cursor-pointer select-none"
        >
          InterviewIQ
        </h1>

        <div className="flex items-center gap-4">
          {user && (
            <span className="text-xs bg-white/5 border border-white/10 px-4 py-2.5 rounded-xl text-gray-300 flex items-center gap-2">
              <i className="fas fa-user-circle text-cyan-400 text-sm"></i>
              {user.email.split("@")[0]}
            </span>
          )}

          <button 
            onClick={() => onStartInterview(null)}
            className="glass px-6 py-3 rounded-xl hover:scale-105 hover:bg-white/10 transition text-sm cursor-pointer text-gray-300 hover:text-white"
          >
            <i className="fas fa-robot mr-1.5 text-cyan-400"></i> AI Practice Interview
          </button>
          <button 
            onClick={onNavigateHome}
            className="glass px-6 py-3 rounded-xl hover:scale-105 hover:bg-white/10 transition text-sm cursor-pointer text-gray-300 hover:text-white"
          >
            <i className="fas fa-file-alt mr-1.5 text-purple-400"></i> Resume Analyzer
          </button>

          {user && (
            <>
              {/* Settings Modal Toggle */}
              <button 
                onClick={() => {
                  setApiKey(localStorage.getItem("gemini_api_key") || "");
                  setShowSettings(true);
                }}
                className="glass px-4 py-3 rounded-xl hover:scale-105 hover:bg-white/10 transition text-sm cursor-pointer text-gray-300 hover:text-white font-semibold"
                title="API Settings"
              >
                <i className="fas fa-cog"></i>
              </button>

              <button 
                onClick={onLogout}
                className="glass px-4 py-3 rounded-xl hover:scale-105 hover:bg-red-500/10 border-red-500/20 hover:border-red-500/40 text-red-400 transition text-sm cursor-pointer"
                title="Sign Out"
              >
                <i className="fas fa-sign-out-alt"></i>
              </button>
            </>
          )}
        </div>
      </nav>

      {/* Settings Dialog Overlay */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass glow w-full max-w-md rounded-3xl p-8 relative border border-white/10 text-white">
            <h3 className="text-2xl font-bold mb-4 font-serif flex items-center gap-2 text-cyan-400">
              <i className="fas fa-cog"></i> Gemini API Key Settings
            </h3>
            
            <p className="text-xs text-gray-400 mb-6 leading-relaxed">
              If the default server Gemini API Key is rate-limited or exhausted (yielding a 429 error), 
              please enter your own Google AI Studio Gemini API Key below. This key will be securely saved 
              to your account and used for all subsequent resume analysis and interview generations.
            </p>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-300 pl-1">Gemini API Key</label>
                <div className="flex items-center bg-black/45 border border-cyan-500/20 rounded-xl px-4 py-3 shadow-inner">
                  <i className="fas fa-key text-cyan-500 mr-3 text-xs"></i>
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Enter your Gemini API key..."
                    className="bg-transparent border-none outline-none text-white text-sm w-full placeholder-cyan-500/30"
                  />
                </div>
                <span className="text-[10px] text-gray-500 pl-1 mt-0.5 leading-normal">
                  You can get a free key from the{" "}
                  <a 
                    href="https://aistudio.google.com/" 
                    target="_blank" 
                    rel="noreferrer" 
                    className="text-cyan-400 underline hover:text-cyan-300"
                  >
                    Google AI Studio
                  </a>.
                </span>
              </div>

              {saveStatus && (
                <div className={`text-xs text-center font-medium mt-1 ${
                  saveStatus.includes("saved") ? "text-green-400" : "text-cyan-400"
                }`}>
                  {saveStatus}
                </div>
              )}

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-white/5">
                <button
                  onClick={() => setShowSettings(false)}
                  className="px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-sm font-semibold transition cursor-pointer text-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveSettings}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 font-bold text-sm text-white shadow-md shadow-cyan-500/20 hover:scale-105 active:scale-95 transition cursor-pointer"
                >
                  Save Settings
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
