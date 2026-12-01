import React, { useState, useEffect, useRef } from "react";
import API from "../services/api";
import { jsPDF } from "jspdf";
import { motion, AnimatePresence } from "framer-motion";

export default function MockInterview({ resumeAnalysis, onBack }) {
  const [interviewMode, setInterviewMode] = useState("general"); // "general" | "technical" | "behavioral" | "resume" | "pitch"
  const [chatHistory, setChatHistory] = useState([
    {
      sender: "ai",
      text: "👋 Welcome to your InterviewIQ Mock Interview! I will ask you 5 questions based on your background. Select a practice mode below, then type your response or click 'Start Interview' to begin.",
    },
  ]);
  const [history, setHistory] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [userAnswer, setUserAnswer] = useState("");
  const [questionNumber, setQuestionNumber] = useState(0);
  const [maxQuestions] = useState(5);
  const [loading, setLoading] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  
  // Voice Controls
  const [speechEnabled, setSpeechEnabled] = useState(true);
  const [voiceMode, setVoiceMode] = useState("default");
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const chatEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const canvasRef = useRef(null);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  // Audio Visualizer Orb Animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animationId;
    let angle = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      
      let baseRadius = 55;
      let pulse = Math.sin(angle) * 3;
      let glowColor = "rgba(108, 140, 255, 0.4)";
      let strokeColor = "rgba(108, 140, 255, 0.8)";
      
      if (isSpeaking) {
        baseRadius = 60;
        pulse = Math.sin(angle * 3) * 8;
        glowColor = "rgba(167, 139, 250, 0.6)";
        strokeColor = "rgba(167, 139, 250, 0.9)";
      } else if (loading) {
        baseRadius = 55;
        pulse = Math.sin(angle * 5) * 4;
        glowColor = "rgba(6, 182, 212, 0.5)";
        strokeColor = "rgba(6, 182, 212, 0.8)";
      } else if (isListening) {
        baseRadius = 58;
        pulse = Math.sin(angle * 8) * 6;
        glowColor = "rgba(244, 114, 182, 0.6)";
        strokeColor = "rgba(244, 114, 182, 0.9)";
      }

      const radius = baseRadius + pulse;

      // Glow effect
      ctx.shadowBlur = 25;
      ctx.shadowColor = glowColor;

      // Outer wave
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius + 10, 0, Math.PI * 2);
      ctx.strokeStyle = glowColor;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Core Orb
      const gradient = ctx.createRadialGradient(
        centerX - radius / 3,
        centerY - radius / 3,
        radius / 10,
        centerX,
        centerY,
        radius
      );
      
      if (isSpeaking) {
        gradient.addColorStop(0, "#c084fc");
        gradient.addColorStop(1, "#7c3aed");
      } else if (loading) {
        gradient.addColorStop(0, "#22d3ee");
        gradient.addColorStop(1, "#0891b2");
      } else if (isListening) {
        gradient.addColorStop(0, "#f472b6");
        gradient.addColorStop(1, "#db2777");
      } else {
        gradient.addColorStop(0, "#818cf8");
        gradient.addColorStop(1, "#4f46e5");
      }

      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Inner details / particles
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius * 0.7, angle, angle + Math.PI);
      ctx.stroke();

      angle += 0.05;
      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [isSpeaking, loading, isListening]);

  // Voice output (TTS)
  const speakText = (text) => {
    if (!speechEnabled || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();

    // Clean markdown formatting before speaking
    const cleanText = text
      .replace(/\*\*/g, "")
      .replace(/#/g, "")
      .replace(/\n/g, ". ")
      .replace(/\s+/g, " ")
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    const voices = window.speechSynthesis.getVoices();

    if (voices.length > 0) {
      let voice = null;
      switch (voiceMode) {
        case "female":
          voice =
            voices.find((v) => /female/i.test(v.name)) ||
            voices.find((v) => /samantha|zira/i.test(v.name)) ||
            voices[0];
          break;
        case "male":
          voice =
            voices.find((v) => /male/i.test(v.name)) ||
            voices.find((v) => /david|mark/i.test(v.name)) ||
            voices[0];
          break;
        case "robot":
          voice = voices.find((v) => /robot|electronic/i.test(v.name)) || voices[0];
          break;
        default:
          voice = voices.find((v) => /google/i.test(v.name)) || voices[0];
      }
      if (voice) utterance.voice = voice;
    }

    utterance.rate = 0.95;
    utterance.pitch =
      voiceMode === "robot" ? 0.6 : voiceMode === "female" ? 1.25 : voiceMode === "male" ? 0.9 : 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // Stop speaking when component unmounts
  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Web Speech recognition (STT) - Fixed duplication accuracy bug
  const toggleListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech Recognition is not supported in this browser. Please use Chrome/Edge.");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }

    const rec = new SpeechRecognition();
    rec.lang = "en-US";
    rec.continuous = true;
    rec.interimResults = true;

    rec.onstart = () => {
      setIsListening(true);
    };

    rec.onend = () => {
      setIsListening(false);
    };

    rec.onresult = (e) => {
      let transcript = "";
      for (let i = 0; i < e.results.length; i++) {
        transcript += e.results[i][0].transcript;
      }
      setUserAnswer(transcript);
    };

    rec.onerror = (e) => {
      setIsListening(false);
      console.error("Speech Recognition Error:", e.error);
    };

    recognitionRef.current = rec;
    rec.start();
  };

  // Switch modes dynamically and reset interview state
  const handleModeSwitch = (mode) => {
    setInterviewMode(mode);
    setHistory([]);
    setCurrentQuestion("");
    setUserAnswer("");
    setQuestionNumber(0);
    setIsFinished(false);
    setEvaluation(null);

    const welcomeMessages = {
      general: "👋 Welcome to your General Mock Interview! I will ask you a combination of technical, behavioral, and resume-focused questions. Click 'Start Interview' below to begin.",
      technical: "💻 Welcome to Technical Prep! I will ask you questions about data structures, algorithms, coding, and system design. Click 'Start Interview' below to begin.",
      behavioral: "📖 Welcome to Behavioral Prep! I will test your situational leadership, teamwork, and problem-solving skills using the STAR framework. Click 'Start Interview' below to begin.",
      resume: "📄 Welcome to Resume Drill-down! I will ask specific questions about the projects, achievements, and technologies listed in your resume. Click 'Start Interview' below to begin.",
      pitch: "🚀 Welcome to Elevator Pitch Practice! Let's work on how you introduce yourself and pitch your background. Click 'Start Interview' below to begin.",
    };

    setChatHistory([
      {
        sender: "ai",
        text: welcomeMessages[mode] || welcomeMessages.general,
      },
    ]);
  };

  // Start interview session
  const startInterview = async () => {
    setLoading(true);
    setQuestionNumber(1);
    setChatHistory([
      {
        sender: "ai",
        text: "🎯 Let's begin the mock interview! Gathering my thoughts for the first question...",
      },
    ]);

    try {
      const response = await API.post("/chat-interview", {
        resume_analysis: resumeAnalysis,
        history: [],
        is_final: false,
        interview_mode: interviewMode,
      }, {
        headers: {
          "x-gemini-api-key": localStorage.getItem("gemini_api_key") || "",
        }
      });

      const firstQ = response.data.next_question;
      setCurrentQuestion(firstQ);
      setChatHistory([
        {
          sender: "ai",
          text: `**Question 1:** ${firstQ}`,
        },
      ]);
      speakText(firstQ);
    } catch (err) {
      console.error(err);
      const backendError = err.response?.data?.detail || err.message || "Unknown Error";
      setChatHistory((prev) => [
        ...prev,
        {
          sender: "ai",
          text: `❌ Failed to start the interview.\n\n**Server reported:** ${backendError}\n\nPlease ensure you have a valid Gemini API Key with available free-tier quota in Settings.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Submit Answer
  const handleSend = async () => {
    const answer = userAnswer.trim();
    if (!answer) return;

    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    recognitionRef.current?.stop();

    // Add user answer to chat
    setChatHistory((prev) => [...prev, { sender: "user", text: answer }]);
    setUserAnswer("");

    const updatedHistory = [...history, { question: currentQuestion, answer: answer }];
    setHistory(updatedHistory);

    setLoading(true);

    try {
      if (questionNumber < maxQuestions) {
        // Fetch next question
        const response = await API.post("/chat-interview", {
          resume_analysis: resumeAnalysis,
          history: updatedHistory,
          is_final: false,
          interview_mode: interviewMode,
        }, {
          headers: {
            "x-gemini-api-key": localStorage.getItem("gemini_api_key") || "",
          }
        });

        const nextQ = response.data.next_question;
        const nextNum = questionNumber + 1;
        setQuestionNumber(nextNum);
        setCurrentQuestion(nextQ);
        setChatHistory((prev) => [
          ...prev,
          {
            sender: "ai",
            text: `**Question ${nextNum}:** ${nextQ}`,
          },
        ]);
        speakText(nextQ);
      } else {
        // Fetch final evaluation
        const response = await API.post("/chat-interview", {
          resume_analysis: resumeAnalysis,
          history: updatedHistory,
          is_final: true,
          interview_mode: interviewMode,
        }, {
          headers: {
            "x-gemini-api-key": localStorage.getItem("gemini_api_key") || "",
          }
        });

        const evalResult = response.data.evaluation;
        setEvaluation(evalResult);
        setIsFinished(true);
      }
    } catch (err) {
      console.error(err);
      const backendError = err.response?.data?.detail || err.message || "Unknown Error";
      setChatHistory((prev) => [
        ...prev,
        {
          sender: "ai",
          text: `❌ Something went wrong while communicating with the interviewer.\n\n**Server reported:** ${backendError}\n\nPlease ensure your API Key has not reached its rate limit.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Individual speech action inside chat bubbles
  const handlePlayVoice = (text) => {
    speakText(text);
  };

  // PDF Export
  const downloadPDFReport = () => {
    if (!evaluation) return;
    try {
      const doc = new jsPDF();
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(22);
      doc.setTextColor(12, 17, 29);
      doc.text("InterviewIQ Evaluation Report", 20, 20);

      // Score
      doc.setFontSize(14);
      doc.text(`Overall Score: ${evaluation.overall_score}/100`, 20, 32);

      // Summary
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(11);
      doc.setTextColor(60, 60, 60);
      const splitSummary = doc.splitTextToSize(`Summary: ${evaluation.summary}`, 170);
      doc.text(splitSummary, 20, 42);

      let currentY = 42 + splitSummary.length * 6;

      // Detailed questions
      evaluation.detailed_feedback.forEach((item, index) => {
        if (currentY > 260) {
          doc.addPage();
          currentY = 20;
        }

        doc.setFont("Helvetica", "bold");
        doc.setFontSize(12);
        doc.setTextColor(12, 17, 29);
        doc.text(`Q${index + 1}: ${item.question}`, 20, currentY);
        currentY += 7;

        doc.setFont("Helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(80, 80, 80);
        const splitAnswer = doc.splitTextToSize(`Your Answer: ${item.answer}`, 170);
        doc.text(splitAnswer, 20, currentY);
        currentY += splitAnswer.length * 5 + 2;

        doc.setFont("Helvetica", "bold");
        doc.text(`Score: ${item.score}/10`, 20, currentY);
        currentY += 6;

        doc.setFont("Helvetica", "normal");
        const splitFeedback = doc.splitTextToSize(`Feedback: ${item.feedback}`, 170);
        doc.text(splitFeedback, 20, currentY);
        currentY += splitFeedback.length * 5 + 2;

        const splitImp = doc.splitTextToSize(`Improvement: ${item.improvement}`, 170);
        doc.text(splitImp, 20, currentY);
        currentY += splitImp.length * 5 + 10;
      });

      doc.save("InterviewIQ_Mock_Evaluation.pdf");
    } catch (e) {
      console.error(e);
      alert("Failed to export PDF.");
    }
  };

  return (
    <div className="flex flex-col items-center pb-24 w-full px-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="glass glow w-full max-w-4xl rounded-3xl p-8 relative overflow-hidden"
      >
        
        {/* Breathing visualization orb container */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-[0.06] z-0">
          <canvas ref={canvasRef} width={240} height={240} className="w-[240px] h-[240px]" />
        </div>

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10 relative z-10">
          <div className="flex items-center gap-3">
            <button 
              onClick={onBack}
              className="hover:bg-white/10 px-3 py-1.5 rounded-xl border border-white/10 transition text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <i className="fas fa-arrow-left"></i> Back
            </button>
            <span className="font-semibold text-lg text-white flex items-center gap-2">
              <i className="fas fa-briefcase text-cyan-400"></i> Mock Interview
            </span>
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            {questionNumber > 0 && !isFinished && (
              <span className="text-xs bg-white/5 border border-white/10 px-3 py-1 rounded-full text-gray-300">
                Question {questionNumber} of {maxQuestions}
              </span>
            )}
            
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1 rounded-full">
              <i className="fas fa-volume-up text-xs text-gray-400"></i>
              <select
                value={voiceMode}
                onChange={(e) => setVoiceMode(e.target.value)}
                className="bg-transparent border-none outline-none text-xs text-gray-300 cursor-pointer"
              >
                <option value="default" className="bg-slate-900 text-white">Default</option>
                <option value="female" className="bg-slate-900 text-white">Female Voice</option>
                <option value="male" className="bg-slate-900 text-white">Male Voice</option>
                <option value="robot" className="bg-slate-900 text-white">Robot Voice</option>
              </select>
            </div>

            <button
              onClick={() => setSpeechEnabled(!speechEnabled)}
              className={`text-xs px-3 py-1 rounded-full border transition flex items-center gap-1.5 cursor-pointer ${
                speechEnabled 
                  ? "bg-cyan-500/20 border-cyan-500/50 text-cyan-400" 
                  : "bg-white/5 border-white/10 text-gray-400"
              }`}
            >
              <i className={`fas ${speechEnabled ? "fa-volume-up" : "fa-volume-mute"}`}></i>
              {speechEnabled ? "Voice On" : "Muted"}
            </button>
          </div>
        </div>

        {/* Mode Selection Tabs */}
        {questionNumber === 0 && (
          <div className="flex flex-wrap gap-2 my-4 relative z-10 border-b border-white/5 pb-4">
            {[
              { id: "general", label: "General Mock", icon: "fa-briefcase" },
              { id: "technical", label: "Technical Prep", icon: "fa-code" },
              { id: "behavioral", label: "Behavioral Prep", icon: "fa-users" },
              { id: "resume", label: "Resume Drill", icon: "fa-file-alt", disabled: !resumeAnalysis },
              { id: "pitch", label: "Elevator Pitch", icon: "fa-rocket" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleModeSwitch(tab.id)}
                disabled={tab.disabled}
                className={`text-xs px-4 py-2.5 rounded-full border transition flex items-center gap-1.5 cursor-pointer ${
                  interviewMode === tab.id
                    ? "bg-cyan-500 border-cyan-500 text-white shadow-md shadow-cyan-500/25"
                    : "bg-white/5 border-white/10 text-gray-400 hover:border-white/20 hover:text-gray-200"
                } ${tab.disabled ? "opacity-30 cursor-not-allowed" : ""}`}
              >
                <i className={`fas ${tab.icon} text-[10px]`}></i>
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* Start / Main chat body */}
        {!isFinished ? (
          <>
            <div className="bg-black/35 rounded-2xl p-6 h-[400px] overflow-y-auto border border-white/5 my-4 relative z-10 flex flex-col gap-4">
              <AnimatePresence initial={false}>
                {chatHistory.map((msg, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className={`flex flex-col gap-1 max-w-[85%] ${
                      msg.sender === "ai" ? "self-start" : "self-end items-end"
                    }`}
                  >
                    <div className={`text-[10px] font-semibold tracking-wider flex items-center gap-1.5 ${
                      msg.sender === "ai" ? "text-cyan-400" : "text-purple-400"
                    }`}>
                      <i className={`fas ${msg.sender === "ai" ? "fa-robot" : "fa-user-circle"}`}></i>
                      {msg.sender === "ai" ? "Interviewer" : "You"}
                    </div>

                    <div className={`p-4 rounded-2xl text-sm border leading-relaxed ${
                      msg.sender === "ai"
                        ? "bg-white/5 border-white/10 text-gray-100 rounded-tl-none font-serif"
                        : "bg-cyan-500/10 border-cyan-500/20 text-cyan-100 rounded-tr-none text-right"
                    }`}>
                      {msg.text.startsWith("**Question") ? (
                        <div>
                          <span className="text-cyan-400 font-bold font-sans">
                            {msg.text.split(":")[0]}:
                          </span>
                          {msg.text.substring(msg.text.indexOf(":") + 1)}
                        </div>
                      ) : (
                        msg.text
                      )}

                      {msg.sender === "ai" && (
                        <div className="flex gap-2 mt-3 pt-2 border-t border-white/5">
                          <button
                            onClick={() => handlePlayVoice(msg.text)}
                            className="text-[10px] text-gray-400 hover:text-white flex items-center gap-1 transition cursor-pointer"
                          >
                            <i className="fas fa-volume-up text-xs"></i> Play
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {loading && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2 text-xs text-gray-400 font-serif"
                >
                  <i className="fas fa-spinner fa-spin text-cyan-400"></i> InterviewIQ is generating next prompt...
                </motion.div>
              )}
              
              <div ref={chatEndRef} />
            </div>

            {/* Input panel */}
            <div className="flex items-center gap-3 bg-black/45 border border-white/10 rounded-full py-1.5 px-4 relative z-10">
              {questionNumber === 0 ? (
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={startInterview}
                  disabled={loading}
                  className="w-full bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-3.5 px-6 rounded-full transition duration-300 flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 cursor-pointer text-sm"
                >
                  <i className="fas fa-play animate-pulse"></i> Start Mock Interview ({interviewMode.toUpperCase()} Mode)
                </motion.button>
              ) : (
                <>
                  <input
                    type="text"
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    disabled={loading}
                    placeholder={
                      isListening 
                        ? "Listening... speak clearly" 
                        : "Type your response or dictate..."
                    }
                    className="flex-1 bg-transparent border-none outline-none text-white text-sm placeholder-gray-500 py-2.5"
                  />

                  <button
                    onClick={toggleListening}
                    disabled={loading}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition border cursor-pointer ${
                      isListening
                        ? "bg-pink-500 border-pink-400 text-white animate-pulse"
                        : "bg-white/5 border-white/10 text-gray-300 hover:bg-white/10"
                    }`}
                    title={isListening ? "Stop listening" : "Start speaking"}
                  >
                    <i className={`fas ${isListening ? "fa-stop" : "fa-microphone"}`}></i>
                  </button>

                  <button
                    onClick={handleSend}
                    disabled={loading || !userAnswer.trim()}
                    className="bg-cyan-500 hover:bg-cyan-400 text-white w-10 h-10 rounded-full flex items-center justify-center transition shadow-md shadow-cyan-500/20 disabled:opacity-35 disabled:hover:bg-cyan-500 cursor-pointer"
                  >
                    <i className="fas fa-paper-plane text-xs"></i>
                  </button>
                </>
              )}
            </div>
          </>
        ) : (
          /* Finished Scorecard evaluation panel */
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="relative z-10 mt-6 flex flex-col gap-6"
          >
            <div className="text-center">
              <h3 className="text-3xl font-serif font-bold text-white mb-2">Interview Evaluation</h3>
              <p className="text-sm text-gray-400">Here is the scorecard generated based on your answers.</p>
            </div>

            {/* Overall Score ring & summary */}
            <div className="flex flex-col md:flex-row items-center gap-8 bg-white/5 border border-white/10 rounded-2xl p-6">
              <div className="relative w-36 h-36 flex items-center justify-center flex-shrink-0">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    className="stroke-white/5"
                    strokeWidth="10"
                    fill="transparent"
                  />
                  <motion.circle
                    cx="72"
                    cy="72"
                    r="60"
                    className="stroke-cyan-500"
                    strokeWidth="10"
                    fill="transparent"
                    strokeDasharray={376.8}
                    initial={{ strokeDashoffset: 376.8 }}
                    animate={{ strokeDashoffset: 376.8 - (376.8 * (evaluation?.overall_score || 0)) / 100 }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="text-4xl font-extrabold text-white font-sans">
                    {evaluation?.overall_score}
                  </span>
                  <span className="text-xs text-gray-400 block">out of 100</span>
                </div>
              </div>

              <div className="flex-1">
                <h4 className="text-lg font-semibold text-cyan-400 mb-2 font-serif">Performance Summary</h4>
                <p className="text-sm text-gray-300 leading-relaxed font-serif">{evaluation?.summary}</p>
              </div>
            </div>

            {/* Q&A breakdown */}
            <div className="flex flex-col gap-4">
              <h4 className="text-xl font-bold text-white border-b border-white/5 pb-2">Question Breakdown</h4>

              {evaluation?.detailed_feedback && Array.isArray(evaluation.detailed_feedback) ? (
                evaluation.detailed_feedback.map((item, index) => (
                  <motion.div 
                    key={index} 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.15 }}
                    className="bg-white/5 border border-white/5 rounded-xl p-6 flex flex-col gap-3"
                  >
                    <div className="flex justify-between items-center border-b border-white/5 pb-2">
                      <span className="text-sm font-semibold text-cyan-400 font-sans">
                        Question {index + 1}
                      </span>
                      <span className="text-xs font-bold bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 px-2.5 py-0.5 rounded-full">
                        Score: {item.score}/10
                      </span>
                    </div>

                    <div className="text-sm">
                      <div className="font-bold text-white font-serif mb-1">{item.question}</div>
                      <div className="text-gray-400 font-serif italic pl-4 border-l-2 border-white/10 py-1">
                        &quot;{item.answer}&quot;
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 mt-1 text-xs">
                      <div className="bg-black/20 p-3 rounded-lg border border-white/5">
                        <span className="font-semibold text-cyan-400 block mb-1">Feedback:</span>
                        <p className="text-gray-300 leading-normal">{item.feedback}</p>
                      </div>
                      <div className="bg-cyan-500/5 p-3 rounded-lg border border-cyan-500/10">
                        <span className="font-semibold text-purple-400 block mb-1">How to Improve:</span>
                        <p className="text-gray-300 leading-normal">{item.improvement}</p>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center text-sm text-gray-400 py-6 bg-white/5 rounded-xl border border-white/5">
                  Detailed Q&A feedback is not available for this session.
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="flex justify-center gap-4 pt-4">
              <button
                onClick={downloadPDFReport}
                className="bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-3.5 px-8 rounded-full transition shadow-lg shadow-cyan-500/20 flex items-center gap-2 text-sm cursor-pointer"
              >
                <i className="fas fa-file-pdf"></i> Download PDF Report
              </button>
              <button
                onClick={() => {
                  setChatHistory([
                    {
                      sender: "ai",
                      text: "👋 Welcome back! Let's take another mock interview. Click below to begin.",
                    },
                  ]);
                  setHistory([]);
                  setCurrentQuestion("");
                  setUserAnswer("");
                  setQuestionNumber(0);
                  setIsFinished(false);
                  setEvaluation(null);
                }}
                className="hover:bg-white/10 border border-white/10 px-8 py-3.5 rounded-full transition text-sm text-gray-300 cursor-pointer"
              >
                <i className="fas fa-redo"></i> Try Again
              </button>
            </div>
          </motion.div>
        )}

      </motion.div>
    </div>
  );
}
