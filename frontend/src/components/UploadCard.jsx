import { useState } from "react";
import { Upload } from "lucide-react";
import API from "../services/api";

export default function UploadCard({ onStartInterview }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const [analysis, setAnalysis] = useState(null);
  const [questions, setQuestions] = useState(null);

  const handleUpload = async () => {
    if (!file) {
      alert("Please select a resume.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      setAnalysis(null);
      setQuestions(null);

      // STEP 1 - Upload & Analyze Resume (returns both ATS analysis & generated questions in a single call!)
      // Explicitly passing the header to guarantee transmission in multipart format
      const uploadResponse = await API.post(
        "/upload-resume",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            "x-gemini-api-key": localStorage.getItem("gemini_api_key") || "",
          },
        }
      );

      const resumeAnalysis = uploadResponse.data.analysis;
      setAnalysis(resumeAnalysis);

      if (resumeAnalysis.questions) {
        setQuestions(resumeAnalysis.questions);
      }

    } catch (err) {
      console.error(err);
      alert(
        err.response?.data?.detail ||
        err.message ||
        "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center pb-24">
      <div className="glass glow w-[700px] rounded-3xl p-10 relative z-10">

        <h2 className="text-3xl font-bold mb-6 text-white font-sans">
          Upload Your Resume
        </h2>

        <div className="border-2 border-dashed border-cyan-500/35 rounded-2xl p-10 text-center bg-black/25">

          <Upload
            size={55}
            className="mx-auto mb-5 text-cyan-400 animate-pulse"
          />

          <input
            type="file"
            accept=".pdf"
            onChange={(e) => setFile(e.target.files[0])}
            className="mb-6 text-sm text-gray-400 block mx-auto cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border file:border-white/10 file:bg-white/5 file:text-white file:text-xs file:font-semibold hover:file:bg-white/10 file:cursor-pointer"
          />

          <button
            onClick={handleUpload}
            disabled={loading}
            className="bg-gradient-to-r from-cyan-500 to-purple-600 hover:scale-105 active:scale-95 transition font-bold px-8 py-3 rounded-xl text-white shadow-md shadow-cyan-500/25 cursor-pointer text-sm"
          >
            {loading ? "Analyzing Resume..." : "Analyze Resume"}
          </button>

        </div>

        {/* ATS RESULT */}

        {analysis && (
          <div className="mt-10 border-t border-white/5 pt-8">

            <h2 className="text-2xl font-bold text-white font-serif mb-4">
              ATS Analysis Report
            </h2>

            <div className="flex items-center gap-6 bg-white/5 border border-white/10 p-5 rounded-2xl mb-6">
              <div className="text-center bg-black/35 border border-cyan-500/20 px-6 py-4 rounded-xl">
                <span className="text-xs text-gray-400 block font-semibold">ATS Score</span>
                <span className="text-4xl text-cyan-400 font-extrabold font-sans">
                  {analysis.ats_score || 0}/100
                </span>
              </div>
              <div className="flex-1">
                <span className="text-xs text-gray-400 block font-semibold mb-1">Candidate Profile</span>
                <span className="text-lg text-white font-bold block">{analysis.candidate_name || "Detected Candidate"}</span>
                <span className="text-xs text-purple-400 font-semibold">{analysis.education || "Education details"}</span>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-bold text-green-400 mb-2 font-sans flex items-center gap-1.5">
                  <i className="fas fa-check-circle"></i> Strengths
                </h3>
                <ul className="list-disc pl-5 text-sm text-gray-300 flex flex-col gap-1.5 leading-relaxed font-serif">
                  {analysis.strengths?.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-bold text-purple-400 mb-2 font-sans flex items-center gap-1.5">
                  <i className="fas fa-exclamation-triangle"></i> Weaknesses
                </h3>
                <ul className="list-disc pl-5 text-sm text-gray-300 flex flex-col gap-1.5 leading-relaxed font-serif">
                  {analysis.weaknesses?.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <button
              onClick={() => onStartInterview(analysis)}
              className="w-full mt-10 bg-gradient-to-r from-cyan-500 to-purple-600 hover:scale-[1.01] active:scale-[0.99] transition font-bold py-4 rounded-xl text-white shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2 cursor-pointer text-sm"
            >
              <i className="fas fa-briefcase mr-1 animate-pulse"></i> Start Interactive AI Mock Interview
            </button>

          </div>
        )}

        {/* INTERVIEW QUESTIONS */}

        {questions && (
          <div className="mt-12 border-t border-white/5 pt-8">

            <h2 className="text-2xl font-bold text-cyan-400 mb-6 font-serif">
              Tailored Interview Questions
            </h2>

            <div className="flex flex-col gap-6">
              <div>
                <h3 className="text-sm font-bold text-gray-300 mb-3 font-sans border-b border-white/5 pb-1 flex items-center gap-2">
                  <i className="fas fa-code text-cyan-400 text-xs"></i> Technical Questions
                </h3>

                <ul className="list-decimal pl-6 text-sm text-gray-300 flex flex-col gap-2 font-serif">
                  {questions.technical_questions?.map((q, i) => (
                    <li key={i} className="leading-relaxed">{q}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-bold text-gray-300 mb-3 font-sans border-b border-white/5 pb-1 flex items-center gap-2">
                  <i className="fas fa-users text-purple-400 text-xs"></i> Behavioral & HR Questions
                </h3>

                <ul className="list-decimal pl-6 text-sm text-gray-300 flex flex-col gap-2 font-serif">
                  {questions.hr_questions?.map((q, i) => (
                    <li key={i} className="leading-relaxed">{q}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-bold text-gray-300 mb-3 font-sans border-b border-white/5 pb-1 flex items-center gap-2">
                  <i className="fas fa-project-diagram text-cyan-400 text-xs"></i> Project-Specific Questions
                </h3>

                <ul className="list-decimal pl-6 text-sm text-gray-300 flex flex-col gap-2 font-serif">
                  {questions.project_questions?.map((q, i) => (
                    <li key={i} className="leading-relaxed">{q}</li>
                  ))}
                </ul>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
