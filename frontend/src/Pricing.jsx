import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function Pricing() {
  const navigate = useNavigate();

  const plans = [
    {
      name: "Starter",
      price: "₹0",
      period: "forever",
      desc: "Perfect for students practicing their first technical rounds.",
      features: ["2 AI Interviews per month", "Standard AI Feedback", "Basic Report Card", "Access to 3 Roles"],
      button: "Get Started",
      highlight: false
    },
    {
      name: "Professional",
      price: "₹1,599",
      period: "per month",
      desc: "The complete toolkit for serious job seekers and career switchers.",
      features: ["Unlimited AI Interviews", "Advanced Voice Analysis", "Monaco Coding Sandbox", "Model Answers by Senior Eng", "Detailed Accuracy Scoring", "Access to all 10+ Roles"],
      button: "Upgrade to Pro",
      highlight: true
    },
    {
      name: "Enterprise",
      price: "₹4,499",
      period: "per month",
      desc: "Tailored solutions for teams, bootcamps, and universities.",
      features: ["Everything in Pro", "Custom Role Creation", "Bulk User Management", "API Access", "Priority Support", "Candidate Analytics"],
      button: "Contact Sales",
      highlight: false
    }
  ];

  return (
    <div style={{ background: "#080a0f", minHeight: "100vh", color: "#e2e8f0", fontFamily: "'DM Sans', sans-serif", position: "relative", overflow: "hidden" }}>
      {/* Background Decor */}
      <div style={{ position: "fixed", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)", backgroundSize: "60px 60px", zIndex: 0 }} />
      <div style={{ position: "absolute", top: "10%", left: "50%", transform: "translateX(-50%)", width: "800px", height: "400px", background: "radial-gradient(circle, rgba(0,212,255,0.05) 0%, transparent 70%)", zIndex: 0 }} />

      <div style={{ position: "relative", zIndex: 1, maxWidth: "1200px", margin: "0 auto", padding: "80px 24px" }}>
        
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "80px" }}>
          <button onClick={() => navigate('/')} style={{ background: "none", border: "none", color: "#00D4FF", fontFamily: "Space Mono", fontSize: "12px", cursor: "pointer", marginBottom: "20px" }}>← BACK TO HOME</button>
          <h1 style={{ fontSize: "clamp(32px, 5vw, 56px)", fontWeight: 700, marginBottom: "16px" }}>Choose your <span style={{ color: "#00D4FF" }}>Pro</span> version</h1>
          <p style={{ color: "#94a3b8", fontSize: "18px" }}>Invest in your career with real-time AI interview simulations.</p>
        </div>

        {/* Pricing Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "32px" }}>
          {plans.map((plan, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              style={{
                background: "rgba(15, 17, 23, 0.8)",
                backdropFilter: "blur(10px)",
                borderRadius: "24px",
                padding: "48px 32px",
                border: plan.highlight ? "2px solid #00D4FF" : "1px solid rgba(255,255,255,0.08)",
                position: "relative",
                display: "flex",
                flexDirection: "column",
                boxShadow: plan.highlight ? "0 0 40px rgba(0,212,255,0.15)" : "none"
              }}
            >
              {plan.highlight && (
                <div style={{ position: "absolute", top: "-15px", left: "50%", transform: "translateX(-50%)", background: "#00D4FF", color: "#000", padding: "4px 16px", borderRadius: "20px", fontSize: "12px", fontWeight: 700, fontFamily: "Space Mono" }}>MOST POPULAR</div>
              )}

              <h3 style={{ fontSize: "20px", fontWeight: 500, marginBottom: "8px" }}>{plan.name}</h3>
              <div style={{ display: "flex", alignItems: "baseline", gap: "4px", marginBottom: "16px" }}>
                <span style={{ fontSize: "48px", fontWeight: 700 }}>{plan.price}</span>
                <span style={{ color: "#64748b", fontSize: "14px" }}>/{plan.period}</span>
              </div>
              <p style={{ color: "#94a3b8", fontSize: "15px", lineHeight: 1.6, marginBottom: "32px", height: "60px" }}>{plan.desc}</p>

              <div style={{ flex: 1, marginBottom: "40px" }}>
                {plan.features.map((feat, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                    <div style={{ width: "16px", height: "16px", borderRadius: "50%", background: "rgba(0,212,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#00D4FF" strokeWidth="4"><path d="M20 6L9 17l-5-5" /></svg>
                    </div>
                    <span style={{ fontSize: "14px", color: "#cbd5e1" }}>{feat}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => navigate('/signup')}
                style={{
                  width: "100%",
                  padding: "16px",
                  borderRadius: "12px",
                  border: plan.highlight ? "none" : "1px solid rgba(255,255,255,0.2)",
                  background: plan.highlight ? "#00D4FF" : "transparent",
                  color: plan.highlight ? "#000" : "#fff",
                  fontWeight: 700,
                  fontFamily: "Space Mono",
                  cursor: "pointer",
                  transition: "all 0.2s"
                }}
                onMouseEnter={(e) => {
                  if (plan.highlight) e.currentTarget.style.boxShadow = "0 0 20px rgba(0,212,255,0.4)";
                  else e.currentTarget.style.borderColor = "#fff";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = "none";
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
                }}
              >
                {plan.button.toUpperCase()}
              </button>
            </motion.div>
          ))}
        </div>

        <p style={{ textAlign: "center", marginTop: "60px", color: "#4b5563", fontSize: "13px", fontFamily: "Space Mono" }}>
          Secure Checkout powered by Razorpay. Prices inclusive of GST.
        </p>
      </div>
    </div>
  );
}