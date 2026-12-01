import React, { useState } from "react";
import { motion } from "framer-motion";
import API from "../services/api";

export default function Login({ onLogin }) {
  const [mode, setMode] = useState("signin"); // "signin" | "signup"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!email || !password) {
      setError("Please fill in email and password.");
      return;
    }

    setLoading(true);

    try {
      if (mode === "signin") {
        const response = await API.post("/auth/login", {
          email: email.trim(),
          password: password
        });

        if (response.data.status === "success") {
          const userData = response.data.user;
          
          // If the user typed an API key on the sign-in screen, save it
          let finalApiKey = apiKey.trim() || userData.gemini_api_key || "";
          if (apiKey.trim()) {
            await API.post("/auth/update-key", {
              email: email.trim(),
              api_key: apiKey.trim()
            });
            userData.gemini_api_key = apiKey.trim();
          }

          // Store user session
          localStorage.setItem("interviewiq_user", JSON.stringify(userData));
          // Store Gemini API key locally
          if (finalApiKey) {
            localStorage.setItem("gemini_api_key", finalApiKey);
          } else {
            localStorage.removeItem("gemini_api_key");
          }
          onLogin(userData);
        } else {
          setError(response.data.message || "Invalid credentials.");
        }
      } else {
        // Sign Up
        const response = await API.post("/auth/signup", {
          email: email.trim(),
          password: password,
          api_key: apiKey.trim() || null
        });

        if (response.data.status === "success") {
          setMessage("Account created successfully! Please sign in.");
          setMode("signin");
          setPassword("");
        } else {
          setError(response.data.message || "Registration failed.");
        }
      }
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.message ||
        "An error occurred. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#050816] overflow-hidden px-6">
      
      {/* Background Animated Glowing Spheres */}
      <motion.div 
        animate={{
          scale: [1, 1.2, 1],
          x: [0, 40, 0],
          y: [0, -30, 0],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-purple-600/15 rounded-full filter blur-[80px] pointer-events-none"
      />
      <motion.div 
        animate={{
          scale: [1.1, 0.9, 1.1],
          x: [0, -50, 0],
          y: [0, 40, 0],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-cyan-600/10 rounded-full filter blur-[90px] pointer-events-none"
      />

      {/* Main Glassmorphic Form Card */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="glass glow w-full max-w-md rounded-3xl p-10 relative z-10 border border-white/10"
      >
        <div className="text-center mb-8">
          <motion.div 
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 10 }}
            className="w-16 h-16 mx-auto mb-4 bg-gradient-to-tr from-cyan-400 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-cyan-500/20"
          >
            <i className="fas fa-bullseye text-2xl text-white"></i>
          </motion.div>
          
          <h2 className="text-3xl font-black tracking-wide text-white font-sans">
            InterviewIQ
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            {mode === "signin" 
              ? "Sign in to start practicing mock interviews" 
              : "Create an account to build your profile"}
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs px-4 py-2.5 rounded-xl mb-4 text-center">
            {error}
          </div>
        )}

        {message && (
          <div className="bg-green-500/10 border border-green-500/30 text-green-400 text-xs px-4 py-2.5 rounded-xl mb-4 text-center">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-300 pl-1">Email</label>
            <div className="flex items-center bg-black/45 border border-white/10 rounded-xl px-4 py-3">
              <i className="fas fa-envelope text-gray-500 mr-3 text-sm"></i>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="bg-transparent border-none outline-none text-white text-sm w-full placeholder-gray-600"
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-300 pl-1">Password</label>
            <div className="flex items-center bg-black/45 border border-white/10 rounded-xl px-4 py-3">
              <i className="fas fa-lock text-gray-500 mr-3 text-sm"></i>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-transparent border-none outline-none text-white text-sm w-full placeholder-gray-600"
                required
              />
            </div>
          </div>

          {/* Gemini API Key Configuration - Show for both Sign In and Sign Up now! */}
          <div className="flex flex-col gap-1.5 border-t border-white/5 pt-4">
            <div className="flex justify-between items-center px-1">
              <label className="text-xs font-semibold text-cyan-400">Gemini API Key (Optional)</label>
              <span className="text-[10px] text-gray-400 font-medium">Overwrites server defaults</span>
            </div>
            <div className="flex items-center bg-black/45 border border-cyan-500/20 rounded-xl px-4 py-3 shadow-inner">
              <i className="fas fa-key text-cyan-500 mr-3 text-xs"></i>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Paste your API key here..."
                className="bg-transparent border-none outline-none text-white text-sm w-full placeholder-cyan-500/30"
              />
            </div>
            <span className="text-[10px] text-gray-500 pl-1 mt-0.5 leading-normal">
              Entering your key prevents rate limits. Get one free at{" "}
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

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-gradient-to-r from-cyan-500 to-purple-600 py-3.5 rounded-xl font-bold text-white shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/45 transition duration-300 cursor-pointer text-sm disabled:opacity-50"
          >
            {loading 
              ? (mode === "signin" ? "Signing In..." : "Signing Up...") 
              : (mode === "signin" ? "Sign In" : "Register & Sign Up")}
          </motion.button>
        </form>

        <div className="text-center mt-6 pt-4 border-t border-white/5">
          <button
            type="button"
            onClick={() => {
              setMode(mode === "signin" ? "signup" : "signin");
              setError("");
              setMessage("");
              setApiKey("");
            }}
            className="text-xs text-cyan-400 hover:text-cyan-300 underline cursor-pointer bg-transparent border-none"
          >
            {mode === "signin" 
              ? "Don't have an account? Sign Up" 
              : "Already have an account? Sign In"}
          </button>
        </div>

      </motion.div>
    </div>
  );
}
