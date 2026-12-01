export default function Hero({ onStartInterview }) {
  return (
    <section className="text-center py-20 px-6">

      <h1 className="text-7xl font-black leading-tight">

        Ace Every
        <br/>

        <span className="bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
          AI Interview
        </span>

      </h1>

      <p className="mt-8 text-xl text-gray-300 max-w-3xl mx-auto mb-10">

        Upload your resume and instantly receive ATS scoring,
        AI-powered resume analysis, and personalized interview
        questions tailored to your profile.

      </p>

      <button
        onClick={() => onStartInterview(null)}
        className="bg-gradient-to-r from-cyan-500 to-purple-600 hover:scale-105 active:scale-95 transition px-8 py-4 rounded-xl text-white font-bold text-lg shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2 mx-auto cursor-pointer"
      >
        <i className="fas fa-robot text-xl"></i> Start AI Mock Interview Now
      </button>

    </section>
  );
}
