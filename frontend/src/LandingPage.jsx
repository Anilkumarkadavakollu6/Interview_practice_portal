import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

export default function LandingPage() {
  const navigate = useNavigate();
  const [hoveredFeature, setHoveredFeature] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(true);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.2 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:wght@400;500;700&display=swap');
        
        :root {
          --bg-color: ${isDarkMode ? "#080a0f" : "#f8fafc"};
          --text-main: ${isDarkMode ? "#e2e8f0" : "#1e293b"};
          --text-muted: ${isDarkMode ? "#94a3b8" : "#64748b"};
          --card-bg: ${isDarkMode ? "rgba(255, 255, 255, 0.03)" : "rgba(0, 0, 0, 0.02)"};
          --card-border: ${isDarkMode ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)"};
          --nav-btn-bg: ${isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"};
          --grid-opacity: ${isDarkMode ? "0.02" : "0.05"};
        }

        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: var(--bg-color); color: var(--text-main); font-family: 'DM Sans', sans-serif; overflow-x: hidden; transition: background 0.3s ease; }
        
        .grid-bg { 
          position: fixed; inset: 0; 
          background-image: linear-gradient(rgba(${isDarkMode ? "255,255,255" : "0,0,0"}, var(--grid-opacity)) 1px, transparent 1px), 
                            linear-gradient(90deg, rgba(${isDarkMode ? "255,255,255" : "0,0,0"}, var(--grid-opacity)) 1px, transparent 1px); 
          background-size: 60px 60px; pointer-events: none; z-index: 0;
        }

        .nav-link { 
          color: var(--text-muted); text-decoration: none; font-family: 'Space Mono'; 
          font-size: 13px; transition: 0.3s; cursor: pointer; background: none; border: none;
        }
        .nav-link:hover { color: #00D4FF; }

        .glass-card {
          background: var(--card-bg);
          backdrop-filter: blur(10px);
          border: 1px solid var(--card-border);
          border-radius: 24px;
          transition: all 0.4s cubic-bezier(0.23, 1, 0.32, 1);
        }

        .primary-btn { 
          background: #00D4FF; color: #080a0f; padding: 14px 32px; 
          border-radius: 12px; border: none; cursor: pointer; 
          font-family: 'Space Mono'; font-weight: 700; 
          box-shadow: 0 0 25px rgba(0, 212, 255, 0.4); 
          transition: all 0.3s; display: inline-flex; align-items: center; gap: 10px;
        }
        .primary-btn:hover { transform: translateY(-3px); box-shadow: 0 0 40px rgba(0, 212, 255, 0.6); }

        .secondary-btn {
          background: var(--nav-btn-bg); color: var(--text-main); padding: 14px 32px;
          border-radius: 12px; border: 1px solid var(--card-border);
          cursor: pointer; font-family: 'Space Mono'; font-weight: 500; transition: 0.3s;
        }
        .secondary-btn:hover { background: rgba(0, 212, 255, 0.1); border-color: #00D4FF; }

        .theme-toggle {
          background: var(--nav-btn-bg); border: 1px solid var(--card-border);
          color: var(--text-main); padding: 8px; border-radius: 50%; cursor: pointer;
          display: flex; align-items: center; justify-content: center; transition: 0.3s;
        }

        footer a { color: var(--text-muted); text-decoration: none; transition: 0.2s; }
        footer a:hover { color: #00D4FF; }
      `}</style>

      <div className="grid-bg" />

      {/* Hero Ambient Glows */}
      <div style={{ position: "fixed", top: "-10%", right: "-5%", width: "600px", height: "600px", background: `radial-gradient(circle, ${isDarkMode ? 'rgba(0,212,255,0.1)' : 'rgba(0,212,255,0.05)'} 0%, transparent 70%)`, zIndex: 0 }} />
      <div style={{ position: "fixed", bottom: "10%", left: "-5%", width: "500px", height: "500px", background: `radial-gradient(circle, ${isDarkMode ? 'rgba(139,92,246,0.07)' : 'rgba(139,92,246,0.03)'} 0%, transparent 70%)`, zIndex: 0 }} />

      <div style={{ position: "relative", zIndex: 1 }}>
        {/* Navigation */}
        <nav style={{ maxWidth: "1280px", margin: "0 auto", padding: "24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "32px", height: "32px", background: "linear-gradient(135deg, #00D4FF, #8b5cf6)", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", color: "#fff" }}>◉</div>
            <span style={{ fontFamily: "Space Mono", fontWeight: 700, letterSpacing: "1.5px", fontSize: "18px" }}>INTERVIEWAI</span>
          </div>
          
          <div style={{ display: "flex", gap: "24px", alignItems: "center" }}>
            <button onClick={toggleTheme} className="theme-toggle" title="Toggle Theme">
              {isDarkMode ? "☀️" : "🌙"}
            </button>
            <button className="nav-link" onClick={() => navigate('/login')}>SIGN IN</button>
            <button className="primary-btn" onClick={() => navigate('/pricing')}>JOIN PRO</button>
          </div>
        </nav>

        {/* Hero Section */}
        <section style={{ maxWidth: "1200px", margin: "0 auto", padding: "120px 24px 80px", textAlign: "center" }}>
          <motion.h1 
            initial="hidden"
            animate="visible"
            variants={itemVariants} 
            style={{ fontSize: "clamp(40px, 8vw, 90px)", fontWeight: 700, lineHeight: 0.95, marginBottom: "32px", letterSpacing: "-3px" }}
          >
            The Interview <br />
            <span style={{ background: "linear-gradient(135deg, #00D4FF 20%, #8b5cf6 80%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Practice Portal.</span>
          </motion.h1>

          <motion.p 
            initial="hidden"
            animate="visible"
            variants={itemVariants}
            style={{ maxWidth: "650px", margin: "0 auto 48px", color: "var(--text-muted)", fontSize: "20px", lineHeight: 1.6 }}
          >
            Simulate high-pressure technical rounds with AI that understands your code, your voice, and your logic. 
          </motion.p>

          <motion.div 
            initial="hidden"
            animate="visible"
            variants={itemVariants}
            style={{ display: "flex", justifyContent: "center", gap: "20px", flexWrap: "wrap" }}
          >
            <button className="primary-btn" onClick={() => navigate('/signup')}>START FREE SESSION →</button>
            <button className="secondary-btn" onClick={() => window.scrollTo({top: 800, behavior: 'smooth'})}>SEE FEATURES</button>
          </motion.div>
        </section>

        {/* Feature Ecosystem */}
        <section style={{ maxWidth: "1200px", margin: "100px auto", padding: "0 24px" }}>
          <div style={{ textAlign: "left", marginBottom: "64px" }}>
            <h2 style={{ fontFamily: "Space Mono", color: "#00D4FF", fontSize: "14px", letterSpacing: "4px" }}>SYSTEM FEATURES</h2>
            <h3 style={{ fontSize: "42px", fontWeight: 700, marginTop: "16px" }}>Everything you need to <br/> land the offer.</h3>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))", gap: "24px" }}>
            {[
              { t: "Voice Real-Time Analysis", d: "Answer verbally just like a real Zoom interview. Our AI analyzes sentiment, filler words, and technical accuracy.", icon: "🎙️" },
              { t: "Deep-Code Evaluation", d: "The Monaco-powered editor doesn't just check if code runs—it checks for time complexity and edge cases.", icon: "💻" },
              { t: "10+ Job Specializations", d: "Tailored question banks for Frontend, Backend, DevOps, AI, and Product Management roles.", icon: "🎯" },
              { t: "Real-Time Scoring", d: "Get a breakdown score out of 100 after every response to track your growth metrics.", icon: "📊" },
              { t: "Model Answers", d: "Stuck? See how a Senior Engineer at Big Tech would have answered the same question.", icon: "💡" },
              { t: "Session History", d: "All your transcripts and code snippets are saved for your review and iterative learning.", icon: "📁" }
            ].map((f, i) => (
              <div 
                key={i} 
                className="glass-card" 
                style={{ padding: "40px", cursor: "default", border: hoveredFeature === i ? "1px solid #00D4FF66" : "1px solid var(--card-border)" }}
                onMouseEnter={() => setHoveredFeature(i)}
                onMouseLeave={() => setHoveredFeature(null)}
              >
                <div style={{ fontSize: "32px", marginBottom: "24px" }}>{f.icon}</div>
                <h4 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "12px", color: hoveredFeature === i ? "#00D4FF" : "var(--text-main)" }}>{f.t}</h4>
                <p style={{ color: "var(--text-muted)", lineHeight: 1.6, fontSize: "15px" }}>{f.d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Banner */}
        <section style={{ maxWidth: "1200px", margin: "160px auto", padding: "0 24px" }}>
          <div style={{ background: isDarkMode ? "linear-gradient(135deg, rgba(0, 212, 255, 0.1), rgba(139, 92, 246, 0.1))" : "rgba(0, 212, 255, 0.05)", border: "1px solid rgba(0, 212, 255, 0.2)", borderRadius: "32px", padding: "80px 40px", textAlign: "center" }}>
            <h2 style={{ fontSize: "48px", fontWeight: 700, marginBottom: "24px" }}>Ready to level up?</h2>
            <p style={{ color: "var(--text-muted)", maxWidth: "500px", margin: "0 auto 40px" }}>Join 15,000+ engineers who used InterviewAI to clear their dream technical rounds.</p>
            <button className="primary-btn" onClick={() => navigate('/signup')}>CREATE FREE ACCOUNT</button>
          </div>
        </section>

        {/* Footer */}
        <footer style={{ borderTop: "1px solid var(--card-border)", padding: "80px 24px 40px" }}>
          <div style={{ maxWidth: "1200px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "48px" }}>
            <div style={{ gridColumn: "span 2" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "24px" }}>
                <div style={{ width: "24px", height: "24px", background: "#00D4FF", borderRadius: "6px" }} />
                <span style={{ fontFamily: "Space Mono", fontWeight: 700, letterSpacing: "1px" }}>INTERVIEWAI</span>
              </div>
              <p style={{ color: "var(--text-muted)", maxWidth: "300px", fontSize: "14px", lineHeight: 1.6 }}>The world's most advanced AI technical interview simulator.</p>
            </div>
            <div>
              <h5 style={{ fontFamily: "Space Mono", fontSize: "12px", color: "var(--text-main)", marginBottom: "24px" }}>PLATFORM</h5>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "14px" }}>
                <a href="#">Dashboard</a>
                <a href="#">Sandbox</a>
              </div>
            </div>
            <div>
              <h5 style={{ fontFamily: "Space Mono", fontSize: "12px", color: "var(--text-main)", marginBottom: "24px" }}>LEGAL</h5>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "14px" }}>
                <a href="#">Privacy Policy</a>
                <a href="#">Terms</a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}