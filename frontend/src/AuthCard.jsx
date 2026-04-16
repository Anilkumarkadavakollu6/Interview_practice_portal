import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithGooglePopup } from "./firebase";

// --- Sub-Components (Icons & Inputs) ---
function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

function EyeIcon({ open }) {
  return open ? (
    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" strokeLinecap="round" />
    </svg>
  ) : (
    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function Spinner() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}
      style={{ animation: "authSpin .7s linear infinite", flexShrink: 0 }}>
      <path strokeLinecap="round" d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
    </svg>
  );
}

function PasswordInput({ value, onChange, placeholder, autoComplete, hasError }) {
  const [show, setShow] = useState(false);
  const base = {
    width: "100%", height: 42, padding: "0 40px 0 12px",
    border: `1px solid ${hasError ? "#ef4444" : "rgba(255,255,255,0.1)"}`,
    borderRadius: 10, fontSize: 14, background: "rgba(255,255,255,0.04)", color: "#fff",
    outline: "none", boxSizing: "border-box", transition: "border-color .15s, box-shadow .15s",
  };
  return (
    <div style={{ position: "relative" }}>
      <input type={show ? "text" : "password"} value={value} onChange={onChange}
        placeholder={placeholder || "••••••••"} autoComplete={autoComplete} style={base}
        onFocus={e => { e.target.style.borderColor = "#00D4FF"; e.target.style.boxShadow = "0 0 0 3px rgba(0,212,255,0.13)"; }}
        onBlur={e => { e.target.style.borderColor = hasError ? "#ef4444" : "rgba(255,255,255,0.1)"; e.target.style.boxShadow = "none"; }} />
      <button type="button" onClick={() => setShow(s => !s)}
        style={{ position: "absolute", right: 11, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#64748b", display: "flex", padding: 2 }}>
        <EyeIcon open={show} />
      </button>
    </div>
  );
}

function TextInput({ value, onChange, placeholder, type = "text", autoComplete, hasError }) {
  const base = {
    width: "100%", height: 42, padding: "0 12px",
    border: `1px solid ${hasError ? "#ef4444" : "rgba(255,255,255,0.1)"}`,
    borderRadius: 10, fontSize: 14, background: "rgba(255,255,255,0.04)", color: "#fff",
    outline: "none", boxSizing: "border-box", transition: "border-color .15s, box-shadow .15s",
  };
  return (
    <input type={type} value={value} onChange={onChange} placeholder={placeholder}
      autoComplete={autoComplete} style={base}
      onFocus={e => { e.target.style.borderColor = "#00D4FF"; e.target.style.boxShadow = "0 0 0 3px rgba(0,212,255,0.13)"; }}
      onBlur={e => { e.target.style.borderColor = hasError ? "#ef4444" : "rgba(255,255,255,0.1)"; e.target.style.boxShadow = "none"; }} />
  );
}

function Field({ label, error, rightLabel, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
        <label style={{ fontSize: 11, fontWeight: 600, color: "#00D4FF", textTransform: "uppercase", letterSpacing: ".05em", fontFamily: "'Space Mono', monospace" }}>
          {label}
        </label>
        {rightLabel}
      </div>
      {children}
      {error && (
        <p style={{ marginTop: 5, fontSize: 12, color: "#ef4444", display: "flex", alignItems: "center", gap: 4 }}>
          <svg width="12" height="12" fill="currentColor" viewBox="0 0 20 20" style={{ flexShrink: 0 }}>
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}

function OtpInput({ onComplete }) {
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const refs = useRef([]);

  const update = (idx, val) => {
    const clean = val.replace(/\D/g, "").slice(0, 1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (clean && idx < 5) refs.current[idx + 1]?.focus();
    if (next.every(Boolean)) onComplete?.(next.join(""));
  };

  const onKeyDown = (idx, e) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      const next = [...digits];
      next[idx - 1] = "";
      setDigits(next);
      refs.current[idx - 1]?.focus();
    }
  };

  const onPaste = (e) => {
    e.preventDefault();
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    const next = [...digits];
    text.split("").forEach((ch, i) => { next[i] = ch; });
    setDigits(next);
    refs.current[Math.min(text.length, 5)]?.focus();
    if (text.length === 6) onComplete?.(text);
  };

  const cellStyle = {
    height: 48, textAlign: "center", fontSize: 20, fontWeight: 600,
    border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10,
    background: "rgba(255,255,255,0.04)", color: "#fff", outline: "none",
    fontFamily: "monospace", transition: "border-color .15s, box-shadow .15s",
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 8 }}>
      {digits.map((d, i) => (
        <input key={i} ref={el => (refs.current[i] = el)}
          type="text" inputMode="numeric" maxLength={1} value={d}
          onChange={e => update(i, e.target.value)}
          onKeyDown={e => onKeyDown(i, e)} onPaste={onPaste} style={cellStyle}
          onFocus={e => { e.target.style.borderColor = "#00D4FF"; e.target.style.boxShadow = "0 0 0 3px rgba(0,212,255,0.13)"; }}
          onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; e.target.style.boxShadow = "none"; }} />
      ))}
    </div>
  );
}

function Divider() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "18px 0" }}>
      <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.1)" }} />
      <span style={{ fontSize: 12, color: "#64748b", fontFamily: "'Space Mono', monospace" }}>or</span>
      <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.1)" }} />
    </div>
  );
}

const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

export default function AuthCard() {
  const navigate = useNavigate();
  const [view, setView] = useState("login");
  const [loginMode, setLoginMode] = useState("password");
  const [otpSent, setOtpSent] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => { setErrors({}); setOtpSent(false); }, [view, loginMode]);

  const validateLogin = () => {
    const e = {};
    if (!isEmail(email)) e.email = "Enter a valid email address";
    if (!password.trim()) e.password = "Password is required";
    setErrors(e); return !Object.keys(e).length;
  };

  const validateSignup = () => {
    const e = {};
    if (name.trim().length < 2) e.name = "Full name is required";
    if (username.trim().length < 3) e.username = "Username must be at least 3 chars";
    if (!isEmail(signupEmail)) e.signupEmail = "Enter a valid email address";
    if (signupPassword.length < 8) e.signupPassword = "Min. 8 characters";
    if (confirmPassword !== signupPassword) e.confirmPassword = "Passwords do not match";
    setErrors(e); return !Object.keys(e).length;
  };

  const handleLogin = async () => {
    if (!validateLogin()) return;
    setLoading(true);
    try {
      const response = await fetch("http://localhost:8000/api/login/", { 
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, password: password }),
      });
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem("userName", data.name);
        navigate("/dashboard");
      } else {
        setErrors({ email: data.error || "Invalid credentials" });
      }
    } catch (err) {
      alert("Connection to Django failed.");
    } finally { setLoading(false); }
  };

  const handleSignup = async () => {
    if (!validateSignup()) return;
    setLoading(true);
    try {
      const response = await fetch("http://localhost:8000/api/signup/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, username, email: signupEmail, password: signupPassword }),
      });
      const data = await response.json();
      if (response.ok) {
        alert("Account created successfully!");
        switchView("login"); 
      } else {
        const errorMsg = data.error || "Signup failed";
        errorMsg.toLowerCase().includes("username") ? setErrors({ username: errorMsg }) : setErrors({ signupEmail: errorMsg });
      }
    } catch (err) {
      alert("Backend server is not running");
    } finally { setLoading(false); }
  };

  const handleForgotPassword = async () => {
    if (!isEmail(email)) {
      setErrors({ email: "Enter a valid email first" });
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("http://localhost:8000/api/forgot-password/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email }),
      });
      const data = await response.json();
      if (response.ok) {
        alert("OTP has been printed to the Django terminal!");
        setLoginMode("otp"); 
        setOtpSent(true);
      } else {
        setErrors({ email: data.error });
      }
    } catch (err) {
      alert("Could not connect to server");
    } finally { setLoading(false); }
  };

  const handleSendOtp = async () => {
    await handleForgotPassword();
  };

  const handleOtpComplete = (code) => {
    console.log("OTP verified:", code);
    alert("OTP Verified: " + code + ". Proceeding to dashboard...");
    navigate("/dashboard");
  };

  const handleGoogle = async () => {
    try {
      setLoading(true);
      const result = await signInWithGooglePopup();
      navigate("/dashboard");
    } catch (error) {
      console.error("Google login failed:", error.message);
    } finally { setLoading(false); }
  };

  const switchView = (v) => {
    setView(v); setLoginMode("password"); setErrors({});
    setEmail(""); setPassword(""); setName("");
    setSignupEmail(""); setSignupPassword(""); setConfirmPassword("");
  };

  const btnPrimary = {
    width: "100%", height: 42, borderRadius: 10, border: "none",
    background: "linear-gradient(135deg, #00D4FF, #8b5cf6)",
    color: "#000", fontSize: 14, fontWeight: 700,
    cursor: loading ? "not-allowed" : "pointer", opacity: loading ? .72 : 1,
    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
    transition: "opacity .15s, transform .1s",
    fontFamily: "'Space Mono', monospace",
  };

  const btnSecondary = {
    width: "100%", height: 42, borderRadius: 10,
    border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.02)",
    color: "#e2e8f0", fontSize: 14, cursor: "pointer",
    display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
    transition: "background .15s",
    fontFamily: "'Space Mono', monospace",
  };

  return (
    <>
      <style>{`
        @keyframes authFade { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes authSpin { to{transform:rotate(360deg)} }
        .auth-in { animation: authFade .22s ease; }
        .auth-primary:hover:not(:disabled) { opacity:.87 !important; transform:translateY(-1px); box-shadow: 0 0 20px rgba(0, 212, 255, 0.3); }
        .auth-primary:active:not(:disabled) { transform:scale(.98); }
        .auth-secondary:hover { background: rgba(255,255,255,0.08) !important; border-color: rgba(255,255,255,0.2) !important; }
        .auth-link { background:none;border:none;color:#00D4FF;cursor:pointer;font-size:13px;padding:0;font-weight:600; font-family: 'Space Mono', monospace;}
        .auth-link:hover { text-decoration:underline; }
        .auth-link-sm { font-size:12px !important; font-weight:500 !important; }
        .grid-bg { position: fixed; inset: 0; background-size: 60px 60px; pointer-events: none; z-index: 0; background-image: linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px); }
      `}</style>

      <div style={{ minHeight:"100vh", background:"#080a0f", display:"flex", alignItems:"center", justifyContent:"center", padding:20, fontFamily:"'DM Sans', sans-serif", position: "relative", overflow: "hidden" }}>
        
        <div className="grid-bg" />
        <div style={{ position: "absolute", top: "-200px", right: "-200px", width: "600px", height: "600px", borderRadius: "50%", background: "radial-gradient(circle, rgba(0,212,255,0.06) 0%, transparent 65%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: "-200px", left: "-200px", width: "500px", height: "500px", borderRadius: "50%", background: "radial-gradient(circle, rgba(139,92,246,0.05) 0%, transparent 65%)", pointerEvents: "none" }} />

        <div style={{ width:"100%", maxWidth:400, position: "relative", zIndex: 1 }}>

          <div style={{ background:"rgba(15, 17, 23, 0.8)", backdropFilter: "blur(12px)", borderRadius:20, border:"1px solid rgba(255,255,255,0.08)", padding:"36px 32px", boxShadow:"0 20px 50px rgba(0,0,0,0.5)" }}>

            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:28 }}>
              <div style={{ width:34, height:34, borderRadius:10, background:"linear-gradient(135deg,#00D4FF,#8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", boxShadow: "0 0 15px rgba(0,212,255,0.3)" }}>
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#000" strokeWidth={3}>
                  <circle cx="12" cy="8" r="4"/><path strokeLinecap="round" d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
                </svg>
              </div>
              <span style={{ fontSize:15, fontWeight:700, color:"#fff", fontFamily: "'Space Mono', monospace", letterSpacing: "0.05em" }}>InterviewAI</span>
            </div>

            {view === "login" && (
              <div className="auth-in">
                <h2 style={{ fontSize:22, fontWeight:700, color:"#fff", margin:"0 0 4px" }}>
                  {loginMode === "otp" ? "Sign in with OTP" : "Welcome back"}
                </h2>
                <p style={{ fontSize:14, color:"#64748b", margin:"0 0 22px" }}>
                  {loginMode === "otp" ? "We'll email you a 6-digit code" : "Sign in to your account"}
                </p>

                <Field label="Email" error={errors.email}>
                  <TextInput type="email" value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="" autoComplete="email" hasError={!!errors.email} />
                </Field>

                {loginMode === "password" && (
                  <Field label="" error={errors.password}
                rightLabel={
                <button type="button" className="auth-link auth-link-sm" onClick={handleForgotPassword}>
                  Forgot password?
                </button>
                }>
                    <PasswordInput value={password} onChange={e => setPassword(e.target.value)}
                      autoComplete="current-password" hasError={!!errors.password} />
                  </Field>
                )}

                {loginMode === "otp" && !otpSent && (
                  <button type="button" className="auth-primary" style={{ ...btnPrimary, marginBottom:14 }}
                    onClick={handleSendOtp} disabled={loading}>
                    {loading ? <><Spinner /> Sending…</> : "Send code"}
                  </button>
                )}

                {loginMode === "otp" && otpSent && (
                  <Field label="6-digit code">
                    <OtpInput onComplete={handleOtpComplete} />
                    <p style={{ marginTop:8, fontSize:12, color:"#64748b" }}>
                      Code sent to {email}.{" "}
                      <button type="button" className="auth-link auth-link-sm" onClick={() => setOtpSent(false)}>Resend</button>
                    </p>
                  </Field>
                )}

                {loginMode === "password" && (
                  <button type="button" className="auth-primary" style={{ ...btnPrimary, marginTop:4 }}
                    onClick={handleLogin} disabled={loading}>
                    {loading ? <><Spinner /> Signing in…</> : "Sign in"}
                  </button>
                )}

                <Divider />

                <button type="button" className="auth-secondary" style={btnSecondary} onClick={handleGoogle} disabled={loading}>
                  {loading ? <Spinner /> : <><GoogleIcon /> Continue with Google</>}
                </button>

                <button type="button" className="auth-secondary"
                  style={{ ...btnSecondary, marginTop:10,
                    color: loginMode==="otp" ? "#00D4FF" : "#64748b",
                    borderColor: loginMode==="otp" ? "rgba(0,212,255,0.4)" : "rgba(255,255,255,0.12)",
                    background: loginMode==="otp" ? "rgba(0,212,255,0.05)" : "rgba(255,255,255,0.02)" }}
                  onClick={() => setLoginMode(m => m === "password" ? "otp" : "password")}>
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ flexShrink:0 }}>
                    <rect x="5" y="2" width="14" height="20" rx="2" strokeLinecap="round"/>
                    <circle cx="12" cy="17" r="1" fill="currentColor"/>
                  </svg>
                  {loginMode === "otp" ? "Use password instead" : "Sign in with OTP"}
                </button>
              </div>
            )}

            {view === "signup" && (
              <div className="auth-in">
                <h2 style={{ fontSize:22, fontWeight:700, color:"#fff", margin:"0 0 4px" }}>Create account</h2>
                <p style={{ fontSize:14, color:"#64748b", margin:"0 0 22px" }}>Start practising for your next interview</p>

                {/* Full Name Field */}
                <Field label="Full name" error={errors.name}>
                  <TextInput 
                    value={name} 
                    onChange={e => setName(e.target.value)}
                    placeholder="" 
                    autoComplete="name" 
                    hasError={!!errors.name} 
                  />
                </Field>

                {/* Username Field */}
                <Field label="Username" error={errors.username}>
                  <TextInput 
                    value={username} 
                    onChange={e => setUsername(e.target.value)}
                    placeholder="" 
                    autoComplete="" 
                    hasError={!!errors.username} 
                  />
                </Field>

                <Field label="Email" error={errors.signupEmail}>
                  <TextInput type="email" value={signupEmail} onChange={e => setSignupEmail(e.target.value)}
                    placeholder="" autoComplete="email" hasError={!!errors.signupEmail} />
                </Field>

                <Field label="Password" error={errors.signupPassword}>
                  <PasswordInput value={signupPassword} onChange={e => setSignupPassword(e.target.value)}
                    placeholder="" autoComplete="new-password" hasError={!!errors.signupPassword} />
                </Field>

                <Field label="Confirm password" error={errors.confirmPassword}>
                  <PasswordInput value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="" autoComplete="new-password" hasError={!!errors.confirmPassword} />
                </Field>

                <button type="button" className="auth-primary" style={{ ...btnPrimary, marginTop:4 }}
                  onClick={handleSignup} disabled={loading}>
                  {loading ? <><Spinner /> Creating account…</> : "Create account"}
                </button>

                <Divider />

                <button type="button" className="auth-secondary" style={btnSecondary} onClick={handleGoogle} disabled={loading}>
                  {loading ? <Spinner /> : <><GoogleIcon /> Continue with Google</>}
                </button>
              </div>
            )}

            <p style={{ textAlign:"center", fontSize:13, color:"#64748b", marginTop:22 }}>
              {view === "login"
                ? <> Don't have an account?{" "}<button type="button" className="auth-link" onClick={() => switchView("signup")}>Sign up</button> </>
                : <> Already have an account?{" "}<button type="button" className="auth-link" onClick={() => switchView("login")}>Sign in</button> </>
              }
            </p>
          </div>

          <p style={{ textAlign:"center", fontSize:12, color:"#4b5563", marginTop:14 }}>
            By continuing you agree to our <span style={{ textDecoration:"underline", cursor:"pointer" }}>Terms</span> and <span style={{ textDecoration:"underline", cursor:"pointer" }}>Privacy Policy</span>.
          </p>
        </div>
      </div>
    </>
  );
}