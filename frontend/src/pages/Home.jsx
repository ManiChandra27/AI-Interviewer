import { useState } from "react";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import UploadCard from "../components/UploadCard";
import MockInterview from "../components/MockInterview";
import Login from "../components/Login";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("interviewiq_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [view, setView] = useState("home"); // "home" | "mock-interview"
  const [resumeAnalysis, setResumeAnalysis] = useState(null);

  const handleLogin = (userData) => {
    localStorage.setItem("interviewiq_user", JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem("interviewiq_user");
    setUser(null);
    setView("home");
    setResumeAnalysis(null);
  };

  const handleStartInterview = (analysis = null) => {
    setResumeAnalysis(analysis);
    setView("mock-interview");
  };

  const handleBackToHome = () => {
    setView("home");
  };

  // If user is not logged in, show Login Screen with full page transition
  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <>
      <div className="gradient-bg"></div>

      <div className="relative min-h-screen">
        <Navbar 
          user={user}
          onLogout={handleLogout}
          onNavigateHome={handleBackToHome} 
          onStartInterview={handleStartInterview} 
        />

        <AnimatePresence mode="wait">
          {view === "home" ? (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
            >
              <Hero onStartInterview={handleStartInterview} />
              <UploadCard onStartInterview={handleStartInterview} />
            </motion.div>
          ) : (
            <motion.div
              key="interview"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="w-full flex justify-center mt-10"
            >
              <MockInterview 
                resumeAnalysis={resumeAnalysis} 
                onBack={handleBackToHome} 
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
