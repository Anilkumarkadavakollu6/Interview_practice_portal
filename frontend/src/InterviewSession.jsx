import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:8000/api";
const WS_BASE  = process.env.REACT_APP_WS_URL  || "ws://localhost:8000";

// ── API helpers ───────────────────────────────────────────────────────────────
const API_CALLS = {
  fetchQuestions: async (roleId) => {
    const res = await fetch(`${API_BASE}/questions/${roleId}/`);
    if (!res.ok) throw new Error(`Questions fetch failed: ${res.status}`);
    return res.json();
  },
  createSession: async (roleId) => {
    const res = await fetch(`${API_BASE}/sessions/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role_id: roleId }),
    });
    if (!res.ok) throw new Error(`Session creation failed: ${res.status}`);
    return res.json();
  },
  submitAnswer: async (formData) => {
    const res = await fetch(`${API_BASE}/upload/`, { method: "POST", body: formData });
    if (!res.ok) throw new Error(`Submit failed: ${res.status}`);
    return res.json();
  },
};

const MOCK_QUESTIONS = [
  { id: 1, text: "Tell me about yourself and your background.", category: "behavioral" },
  { id: 2, text: "Explain the difference between a process and a thread.", category: "technical" },
  { id: 3, text: "How would you design a URL shortener like bit.ly?", category: "system_design" },
];

const MOCK_EVALUATION = {
  technical_score: 7.5, communication_score: 8.0, overall_score: 7.8,
  strengths: ["Clear explanation", "Good structure"],
  improvements: ["Add more technical depth", "Mention edge cases"],
  model_answer: "A strong answer covers the core concept, concrete examples, trade-offs, and real-world application.",
  soft_skills_feedback: "Good confidence and clarity. Try to be more concise.",
  verdict: "Hire",
};

// ── AudioVisualizer ───────────────────────────────────────────────────────────
function AudioVisualizer({ analyser, isRecording }) {
  const canvasRef = useRef(null);
  const animRef   = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    if (!analyser || !isRecording) {
      cancelAnimationFrame(animRef.current);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, canvas.height / 2);
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();
      return;
    }

    const bufferLength = analyser.frequencyBinCount;
    const dataArray    = new Uint8Array(bufferLength);

    const draw = () => {
      animRef.current = requestAnimationFrame(draw);
      analyser.getByteTimeDomainData(dataArray);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const g = ctx.createLinearGradient(0, 0, canvas.width, 0);
      g.addColorStop(0,   "#6366f1");
      g.addColorStop(0.5, "#8b5cf6");
      g.addColorStop(1,   "#06b6d4");
      ctx.lineWidth   = 2;
      ctx.strokeStyle = g;
      ctx.beginPath();
      const sw = canvas.width / bufferLength;
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const y = ((dataArray[i] / 128.0) * canvas.height) / 2;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        x += sw;
      }
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();
    };
    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, [analyser, isRecording]);

  return (
    <canvas ref={canvasRef} width={500} height={52}
      style={{ width: "100%", height: 52, borderRadius: 8, background: "rgba(8,10,15,0.7)", display: "block" }} />
  );
}

// ── Live transcript display ───────────────────────────────────────────────────
function LiveTranscript({ finalText, interimText, phase }) {
  const scrollRef = useRef(null);

  // Auto-scroll to bottom as words come in
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [finalText, interimText]);

  const isEmpty = !finalText && !interimText;

  return (
    <div ref={scrollRef} style={{
      marginTop: 12,
      padding: "12px 14px",
      borderRadius: 10,
      background: "rgba(99,102,241,0.06)",
      border: "1px solid rgba(99,102,241,0.18)",
      minHeight: 56,
      maxHeight: 140,
      overflowY: "auto",
      transition: "opacity 0.2s",
    }}>
      <p style={{
        fontFamily: "'Space Mono', monospace",
        fontSize: 9,
        color: "#334155",
        letterSpacing: "0.1em",
        marginBottom: 6,
        textTransform: "uppercase",
      }}>
        LIVE TRANSCRIPT
      </p>
      <p style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: 13,
        lineHeight: 1.7,
        margin: 0,
        wordBreak: "break-word",
      }}>
        {/* Confirmed words — bright white */}
        {finalText && (
          <span style={{ color: "#e2e8f0" }}>{finalText}</span>
        )}
        {/* Interim / current words — indigo, slightly faded */}
        {interimText && (
          <span style={{ color: "#818cf8", opacity: 0.85 }}> {interimText}</span>
        )}
        {/* Blinking cursor while recording */}
        {phase === "recording" && (
          <span style={{
            display: "inline-block",
            width: 2,
            height: 13,
            background: "#6366f1",
            marginLeft: 2,
            verticalAlign: "middle",
            animation: "cursorBlink 1s steps(1) infinite",
          }} />
        )}
        {/* Placeholder text when nothing spoken yet */}
        {isEmpty && phase === "recording" && (
          <span style={{ color: "#334155", fontStyle: "italic" }}>
            Listening… start speaking
          </span>
        )}
        {/* Processing state */}
        {isEmpty && phase === "processing" && (
          <span style={{ color: "#475569", fontStyle: "italic" }}>
            Finalizing transcript…
          </span>
        )}
      </p>
    </div>
  );
}

// ── ScoreBar ──────────────────────────────────────────────────────────────────
function ScoreBar({ label, score }) {
  const pct   = Math.round(((score ?? 0) / 10) * 100);
  const color = pct >= 80 ? "#10b981" : pct >= 50 ? "#f59e0b" : "#ef4444";
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
        <span style={{ color: "#94a3b8" }}>{label}</span>
        <span style={{ color: "#fff", fontWeight: 600 }}>{(score ?? 0).toFixed(1)}/10</span>
      </div>
      <div style={{ height: 5, background: "#0f172a", borderRadius: 99, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, backgroundColor: color, borderRadius: 99, transition: "width 0.8s ease" }} />
      </div>
    </div>
  );
}

// ── EvaluationModal ───────────────────────────────────────────────────────────
function EvaluationModal({ evaluation, question, transcript, onNext, isLast }) {
  if (!evaluation) return null;
  const score = evaluation.overall_score ?? 0;
  const color = score >= 8 ? "#10b981" : score >= 5 ? "#f59e0b" : "#ef4444";
  const verdictColor = {
    "Strong Hire": "#10b981", "Hire": "#4ade80",
    "Maybe": "#f59e0b", "No Hire": "#ef4444",
  }[evaluation.verdict] ?? "#94a3b8";

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.82)", backdropFilter: "blur(10px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: 16 }}>
      <div style={{ background: "#0d1117", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 20, maxWidth: 620, width: "100%", maxHeight: "92vh", overflowY: "auto" }}>

        {/* Header */}
        <div style={{ padding: "24px 28px 20px", borderBottom: "1px solid rgba(255,255,255,0.07)", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 10, fontFamily: "'Space Mono', monospace", color: "#334155", letterSpacing: "0.1em", marginBottom: 6 }}>EVALUATION RESULT</p>
            <h2 style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0", margin: 0, lineHeight: 1.45 }}>{question}</h2>
          </div>
          <div style={{ textAlign: "right", marginLeft: 20, flexShrink: 0 }}>
            <div style={{ fontSize: 40, fontWeight: 900, color, lineHeight: 1, fontFamily: "'DM Sans', sans-serif" }}>{score.toFixed(1)}</div>
            <div style={{ fontSize: 11, color: "#475569" }}>/10</div>
            <div style={{ marginTop: 6, fontSize: 10, fontFamily: "'Space Mono', monospace", padding: "3px 10px", borderRadius: 20, background: `${verdictColor}18`, color: verdictColor, border: `1px solid ${verdictColor}33` }}>
              {(evaluation.verdict || "").toUpperCase()}
            </div>
          </div>
        </div>

        {/* What you said */}
        {transcript && (
          <div style={{ margin: "16px 28px 0", padding: "12px 14px", borderRadius: 10, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
            <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#334155", letterSpacing: "0.08em", marginBottom: 6 }}>WHAT YOU SAID</p>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#64748b", lineHeight: 1.65, margin: 0, fontStyle: "italic" }}>"{transcript}"</p>
          </div>
        )}

        {/* Score bars */}
        <div style={{ padding: "20px 28px 16px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <ScoreBar label="Technical Accuracy" score={evaluation.technical_score} />
          <ScoreBar label="Communication"      score={evaluation.communication_score} />
        </div>

        {/* Strengths / Improvements */}
        <div style={{ padding: "0 28px 16px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div style={{ padding: "14px 16px", borderRadius: 12, background: "rgba(16,185,129,0.05)", border: "1px solid rgba(16,185,129,0.15)" }}>
            <p style={{ color: "#4ade80", fontSize: 10, fontFamily: "'Space Mono', monospace", letterSpacing: "0.08em", margin: "0 0 10px" }}>✓ STRENGTHS</p>
            {(evaluation.strengths || []).map((s, i) => <p key={i} style={{ color: "#cbd5e1", fontSize: 13, lineHeight: 1.5, margin: "0 0 4px" }}>• {s}</p>)}
          </div>
          <div style={{ padding: "14px 16px", borderRadius: 12, background: "rgba(251,191,36,0.05)", border: "1px solid rgba(251,191,36,0.15)" }}>
            <p style={{ color: "#fbbf24", fontSize: 10, fontFamily: "'Space Mono', monospace", letterSpacing: "0.08em", margin: "0 0 10px" }}>→ TO IMPROVE</p>
            {(evaluation.improvements || []).map((s, i) => <p key={i} style={{ color: "#cbd5e1", fontSize: 13, lineHeight: 1.5, margin: "0 0 4px" }}>• {s}</p>)}
          </div>
        </div>

        {/* Model answer */}
        <div style={{ margin: "0 28px 16px", padding: "14px 16px", background: "rgba(99,102,241,0.06)", borderRadius: 12, border: "1px solid rgba(99,102,241,0.18)" }}>
          <p style={{ color: "#818cf8", fontSize: 10, fontFamily: "'Space Mono', monospace", letterSpacing: "0.08em", margin: "0 0 8px" }}>★ IDEAL ANSWER</p>
          <p style={{ color: "#94a3b8", fontSize: 13, lineHeight: 1.75, margin: 0 }}>{evaluation.model_answer}</p>
        </div>

        {evaluation.soft_skills_feedback && (
          <div style={{ padding: "0 28px 16px" }}>
            <p style={{ color: "#475569", fontSize: 13, fontStyle: "italic", margin: 0, lineHeight: 1.6 }}>{evaluation.soft_skills_feedback}</p>
          </div>
        )}

        <div style={{ padding: "0 28px 28px" }}>
          <button onClick={onNext} style={{ width: "100%", padding: "14px 0", borderRadius: 14, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 15, color: "#fff", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", fontFamily: "'DM Sans', sans-serif" }}>
            {isLast ? "View Final Report →" : "Next Question →"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── LoadingScreen ─────────────────────────────────────────────────────────────
function LoadingScreen({ message }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#080a0f", color: "#fff", gap: 16 }}>
      <div style={{ width: 36, height: 36, borderRadius: "50%", border: "2.5px solid #6366f1", borderTopColor: "transparent", animation: "spin 1s linear infinite" }} />
      <p style={{ color: "#475569", fontSize: 14, fontFamily: "'DM Sans', sans-serif" }}>{message}</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ── MAIN COMPONENT ────────────────────────────────────────────────────────────
export default function InterviewSession() {
  const { roleId }  = useParams();
  const location    = useLocation();
  const navigate    = useNavigate();
  const roleFromNav = location.state?.role;

  // Session
  const [questions,     setQuestions]     = useState([]);
  const [sessionId,     setSessionId]     = useState(null);
  const [role,          setRole]          = useState(roleFromNav || null);
  const [loadingSetup,  setLoadingSetup]  = useState(true);

  // Flow
  const [currentIndex,    setCurrentIndex]    = useState(0);
  const [phase,           setPhase]           = useState("ready");
  const [countdown,       setCountdown]       = useState(3);
  const [recordingTime,   setRecordingTime]   = useState(0);
  const [evaluation,      setEvaluation]      = useState(null);
  const [allEvaluations,  setAllEvaluations]  = useState([]);
  const [error,           setError]           = useState(null);

  // Answer mode: "voice" or "text"
  const [answerMode, setAnswerMode] = useState("voice");

  // Text answer (only used in text mode)
  const [textAnswer, setTextAnswer] = useState("");

  // Live transcript (voice mode)
  // finalText = confirmed words from WebSocket
  // interimText = current partial words from Web Speech API
  const [finalText,   setFinalText]   = useState("");
  const [interimText, setInterimText] = useState("");

  // Audio refs
  const mediaRecorderRef  = useRef(null);
  const audioChunksRef    = useRef([]);
  const streamRef         = useRef(null);
  const analyserRef       = useRef(null);
  const audioContextRef   = useRef(null);
  const timerRef          = useRef(null);
  const socketRef         = useRef(null);
  const recognitionRef    = useRef(null);

  // ── Setup ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    const setup = async () => {
      try {
        const qData = await API_CALLS.fetchQuestions(roleId);
        if (qData.questions?.length) setQuestions(qData.questions);
        if (!role && qData.role)     setRole(qData.role);
        const sData = await API_CALLS.createSession(roleId);
        setSessionId(sData.id);
      } catch (err) {
        console.warn("Backend unavailable, using mock:", err.message);
        setQuestions(MOCK_QUESTIONS);
        setSessionId("mock-" + Date.now());
      } finally {
        setLoadingSetup(false);
      }
    };
    setup();
    return () => { cleanupAll(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleId]);

  const cleanupAll = () => {
    // Stop MediaRecorder
    clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    try { audioContextRef.current?.close(); } catch (_) {}
    audioContextRef.current = null;
    analyserRef.current = null;

    // Close WebSocket
    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
    }

    // Stop Web Speech Recognition
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
  };

  // ── Start Web Speech Recognition (interim display) ────────────────────────
  // This gives us instant word-by-word feedback in the browser.
  // The WebSocket sends audio to Gemini for the accurate final transcript.
  const startBrowserSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;   // Safari < 14.1 fallback — silent skip

    const rec = new SpeechRecognition();
    rec.continuous      = true;
    rec.interimResults  = true;
    rec.lang            = "en-US";
    rec.maxAlternatives = 1;

    rec.onresult = (event) => {
      let interim = "";
      let newFinal = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          newFinal += t + " ";
        } else {
          interim = t;
        }
      }
      if (newFinal) setFinalText(prev => prev + newFinal);
      setInterimText(interim);
    };

    rec.onerror = () => {};   // silently ignore — mic already captured by MediaRecorder
    rec.onend   = () => { setInterimText(""); };

    rec.start();
    recognitionRef.current = rec;
  };

  // ── Start WebSocket for Gemini STT (accurate final) ───────────────────────
  const startWebSocket = (audioCtx, sourceNode) => {
    const ws = new WebSocket(`${WS_BASE}/ws/transcribe/`);
    socketRef.current = ws;

    // ScriptProcessor to capture raw PCM and stream to WebSocket
    const processor = audioCtx.createScriptProcessor(4096, 1, 1);
    sourceNode.connect(processor);
    processor.connect(audioCtx.destination);

    processor.onaudioprocess = (e) => {
      if (ws.readyState === WebSocket.OPEN) {
        // Send raw Float32 PCM buffer to Django consumer
        ws.send(e.inputBuffer.getChannelData(0).buffer);
      }
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === "transcript" && msg.text) {
          // Gemini returned confirmed words — append to final text
          // This overrides/supplements the browser STT with more accurate text
          setFinalText(msg.full || (prev => prev + " " + msg.text));
          setInterimText("");
        }
      } catch (_) {}
    };

    ws.onerror = (e) => {
      console.warn("WebSocket error (Gemini STT unavailable, using browser STT only):", e);
    };
  };

  // ── Countdown → Recording ─────────────────────────────────────────────────
  const startCountdown = () => {
    setPhase("countdown");
    setCountdown(3);
    setFinalText("");
    setInterimText("");
    let count = 3;
    const iv = setInterval(() => {
      count--;
      setCountdown(count);
      if (count === 0) { clearInterval(iv); startRecording(); }
    }, 1000);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // AudioContext at 16kHz — required for Gemini STT
      const audioCtx = new AudioContext({ sampleRate: 16000 });
      audioContextRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);

      // Analyser for the waveform visualizer
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      analyserRef.current = analyser;

      // Start both STT methods
      startBrowserSpeechRecognition();   // instant interim display
      startWebSocket(audioCtx, source);  // accurate Gemini final transcript

      // MediaRecorder to capture full audio for submission
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus" : "audio/webm";
      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current  = recorder;
      audioChunksRef.current    = [];
      recorder.ondataavailable  = (e) => { if (e.data.size > 0) audioChunksRef.current.push(e.data); };
      recorder.start(100);

      setPhase("recording");
      setRecordingTime(0);
      timerRef.current = setInterval(() => setRecordingTime(t => t + 1), 1000);

    } catch {
      setError("Microphone access denied. Please allow microphone access or switch to Text mode.");
      setPhase("ready");
    }
  };

  const currentQuestion = questions[currentIndex];

  // ── Stop recording → submit ───────────────────────────────────────────────
  const stopRecording = useCallback(() => {
    clearInterval(timerRef.current);

    // Stop browser STT
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setInterimText("");

    if (!mediaRecorderRef.current) return;

    mediaRecorderRef.current.onstop = async () => {
      const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
      cleanupAll();
      await submitAnswer(blob);
    };
    mediaRecorderRef.current.stop();
    setPhase("processing");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQuestion, sessionId, finalText, interimText]);

  // ── Submit answer ─────────────────────────────────────────────────────────
  const submitAnswer = async (audioBlob) => {
    // The transcript sent to backend = finalText + any remaining interimText
    const fullTranscript = (finalText + " " + interimText).trim();

    try {
      const formData = new FormData();
      formData.append("session_id",  sessionId);
      formData.append("question_id", currentQuestion.id);
      formData.append("answer_type", audioBlob ? "audio" : "text");

      if (audioBlob) {
        formData.append("audio", audioBlob, `answer_${currentIndex}.webm`);
      }

      // Send browser transcript — backend uses this directly,
      // falls back to Gemini audio transcription if empty
      if (fullTranscript) {
        formData.append("transcript", fullTranscript);
      }

      const data = await API_CALLS.submitAnswer(formData);

      // If Gemini returned a more accurate transcript, update display
      if (data.transcript && data.transcript.length > fullTranscript.length) {
        setFinalText(data.transcript);
      }

      setEvaluation(data.evaluation);
      setAllEvaluations(prev => [...prev, {
  question:   currentQuestion.text,
  transcript: data.transcript || fullTranscript,  // ← include this
  evaluation: data.evaluation,
}]);

    } catch (err) {
      console.warn("Evaluation failed:", err.message);
      setEvaluation(MOCK_EVALUATION);
      setAllEvaluations(prev => [...prev, {
        question:   currentQuestion.text,
        transcript: fullTranscript,
        evaluation: MOCK_EVALUATION,
      }]);
    }
    setPhase("evaluated");
  };

  // ── Text-only submit ──────────────────────────────────────────────────────
  const handleTextSubmit = async () => {
    if (!textAnswer.trim()) return;
    setPhase("processing");

    try {
      const formData = new FormData();
      formData.append("session_id",  sessionId);
      formData.append("question_id", currentQuestion.id);
      formData.append("answer_type", "text");
      formData.append("text_answer", textAnswer.trim());

      const data = await API_CALLS.submitAnswer(formData);
      setEvaluation(data.evaluation);
      setAllEvaluations(prev => [...prev, {
        question:   currentQuestion.text,
        transcript: textAnswer,
        evaluation: data.evaluation,
      }]);
    } catch {
      setEvaluation(MOCK_EVALUATION);
      setAllEvaluations(prev => [...prev, {
        question:   currentQuestion.text,
        transcript: textAnswer,
        evaluation: MOCK_EVALUATION,
      }]);
    }
    setPhase("evaluated");
  };

  // ── Next question ─────────────────────────────────────────────────────────
const handleNext = () => {
  setEvaluation(null);
  setTextAnswer("");
  setFinalText("");
  setInterimText("");
  const isLast = currentIndex === questions.length - 1;
  if (isLast) {
    navigate("/report", {
      state: {
        role,
        sessionId,
        allEvaluations,   // contains question, transcript, evaluation for each
      },
    });
  } else {
    setCurrentIndex(i => i + 1);
    setPhase("ready");
    setRecordingTime(0);
  }
};

  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  if (loadingSetup || !questions.length) return <LoadingScreen message="Loading your interview questions…" />;

  const totalQuestions = questions.length;
  const isLast    = currentIndex === totalQuestions - 1;
  const progress  = ((currentIndex + (phase === "evaluated" ? 1 : 0)) / totalQuestions) * 100;
  const isActive  = ["recording", "countdown", "processing"].includes(phase);
  const currentEvalTranscript = allEvaluations[allEvaluations.length - 1]?.transcript || "";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:wght@400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #080a0f; }
        @keyframes spin        { to { transform: rotate(360deg); } }
        @keyframes pulse       { 0%,100%{opacity:1} 50%{opacity:.3} }
        @keyframes fadeIn      { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
        @keyframes cursorBlink { 0%,100%{opacity:1} 50%{opacity:0} }
        .mode-tab {
          padding: 7px 20px; border-radius: 8px;
          border: 1px solid rgba(255,255,255,0.09);
          background: transparent; color: #475569;
          font-family: 'Space Mono', monospace; font-size: 10px;
          letter-spacing: 0.06em; cursor: pointer; transition: all 0.2s;
        }
        .mode-tab.active {
          background: rgba(99,102,241,0.15);
          border-color: rgba(99,102,241,0.35);
          color: #a5b4fc;
        }
        .mode-tab:disabled { opacity: 0.4; cursor: not-allowed; }
        .text-area {
          width: 100%; background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.09); border-radius: 12px;
          color: #e2e8f0; font-family: 'DM Sans', sans-serif;
          font-size: 14px; line-height: 1.65; padding: 14px 16px;
          resize: none; outline: none; transition: border-color 0.2s;
        }
        .text-area:focus    { border-color: rgba(99,102,241,0.45); }
        .text-area::placeholder { color: #334155; }
        .text-area:disabled { opacity: 0.4; cursor: not-allowed; }
      `}</style>

      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", fontFamily: "'DM Sans', sans-serif", background: "#080a0f", color: "#fff" }}>

        {/* Evaluation modal */}
        {phase === "evaluated" && evaluation && (
          <EvaluationModal
            evaluation={evaluation}
            question={currentQuestion?.text}
            transcript={currentEvalTranscript}
            onNext={handleNext}
            isLast={isLast}
          />
        )}

        {/* Top bar */}
        <div style={{ padding: "20px 24px 0", maxWidth: 720, margin: "0 auto", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <button
                onClick={() => navigate("/dashboard")}
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: 8, color: "#64748b", fontSize: 11, fontFamily: "'Space Mono', monospace", padding: "5px 12px", cursor: "pointer", letterSpacing: "0.04em" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(255,107,107,0.4)"; e.currentTarget.style.color = "#FF6B6B"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)"; e.currentTarget.style.color = "#64748b"; }}
              >← EXIT</button>
              <span style={{ color: "#334155", fontSize: 13 }}>{role?.title || role?.name || "Interview"}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              {phase === "recording" && (
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#ef4444", animation: "pulse 1s infinite" }} />
                  <span style={{ color: "#ef4444", fontFamily: "'Space Mono', monospace", fontSize: 11 }}>{fmt(recordingTime)}</span>
                </div>
              )}
              <span style={{ color: "#334155", fontSize: 12, fontFamily: "'Space Mono', monospace" }}>Q{currentIndex + 1}/{totalQuestions}</span>
            </div>
          </div>

          {/* Progress */}
          <div style={{ height: 2, background: "rgba(255,255,255,0.05)", borderRadius: 99, overflow: "hidden", marginBottom: 6 }}>
            <div style={{ height: "100%", width: `${progress}%`, transition: "width 0.5s ease", background: "linear-gradient(90deg, #6366f1, #8b5cf6, #06b6d4)" }} />
          </div>
          <div style={{ display: "flex", gap: 4 }}>
            {questions.map((_, i) => (
              <div key={i} style={{ flex: 1, height: 2, borderRadius: 99, background: i < currentIndex ? "#6366f1" : i === currentIndex ? "#8b5cf6" : "rgba(255,255,255,0.06)", transition: "background 0.3s" }} />
            ))}
          </div>
        </div>

        {/* Main */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "32px 24px 56px", animation: "fadeIn 0.4s ease" }}>
          <div style={{ maxWidth: 720, width: "100%" }}>

            {/* Category badge */}
            <div style={{ textAlign: "center", marginBottom: 16 }}>
              <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", padding: "4px 14px", borderRadius: 99, background: "rgba(99,102,241,0.12)", color: "#a5b4fc", border: "1px solid rgba(99,102,241,0.25)", fontFamily: "'Space Mono', monospace", textTransform: "uppercase" }}>
                {currentQuestion?.category?.replace(/_/g, " ") || "Question"}
              </span>
            </div>

            {/* Question */}
            <h1 style={{ fontSize: 22, fontWeight: 700, textAlign: "center", lineHeight: 1.4, color: "#f1f5f9", marginBottom: 28, fontFamily: "'DM Sans', sans-serif" }}>
              {currentQuestion?.text}
            </h1>

            {/* Mode tabs — Voice | Text */}
            <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 20 }}>
              <button className={`mode-tab${answerMode === "voice" ? " active" : ""}`}
                onClick={() => { if (!isActive) setAnswerMode("voice"); }} disabled={isActive}>
                🎙 Voice Answer
              </button>
              <button className={`mode-tab${answerMode === "text" ? " active" : ""}`}
                onClick={() => { if (!isActive) setAnswerMode("text"); }} disabled={isActive}>
                ⌨ Type Answer
              </button>
            </div>

            {/* ── VOICE MODE ── */}
            {answerMode === "voice" && (
              <div style={{ borderRadius: 16, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)", overflow: "hidden" }}>
                <div style={{ padding: "18px 18px 12px" }}>
                  <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#334155", letterSpacing: "0.1em", marginBottom: 10 }}>VOICE RESPONSE</p>

                  {/* Waveform */}
                  <AudioVisualizer analyser={analyserRef.current} isRecording={phase === "recording"} />

                  {/* Live transcript — shown as soon as recording starts */}
                  {(phase === "recording" || phase === "processing" || (phase === "evaluated" && (finalText || interimText))) && (
                    <LiveTranscript
                      finalText={finalText}
                      interimText={interimText}
                      phase={phase}
                    />
                  )}
                </div>

                {/* Control button */}
                <div style={{ padding: "8px 18px 18px", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                  {phase === "ready" && (
                    <>
                      <button onClick={startCountdown} style={{ padding: "12px 36px", borderRadius: 12, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 14, color: "#fff", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.02em" }}>
                        ● Start Recording
                      </button>
                      <p style={{ color: "#334155", fontSize: 11, fontFamily: "'Space Mono', monospace", letterSpacing: "0.04em" }}>
                        Your speech will appear as text in real time
                      </p>
                    </>
                  )}
                  {phase === "countdown" && (
                    <div style={{ fontSize: 48, fontWeight: 900, color: "#6366f1", fontFamily: "'DM Sans', sans-serif", padding: "8px 0" }}>{countdown}</div>
                  )}
                  {phase === "recording" && (
                    <button onClick={stopRecording} style={{ padding: "12px 36px", borderRadius: 12, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 14, color: "#fff", background: "linear-gradient(135deg, #ef4444, #dc2626)", fontFamily: "'DM Sans', sans-serif" }}>
                      ■ Stop & Submit
                    </button>
                  )}
                  {phase === "processing" && (
                    <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#818cf8", fontSize: 13, padding: "8px 0" }}>
                      <div style={{ width: 16, height: 16, borderRadius: "50%", border: "2px solid #6366f1", borderTopColor: "transparent", animation: "spin 1s linear infinite", flexShrink: 0 }} />
                      Gemini is evaluating your answer…
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── TEXT MODE ── */}
            {answerMode === "text" && (
              <div style={{ borderRadius: 16, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)" }}>
                <div style={{ padding: "18px 18px 12px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                    <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#334155", letterSpacing: "0.1em" }}>WRITTEN RESPONSE</p>
                    <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: textAnswer.length > 800 ? "#ef4444" : "#334155" }}>
                      {textAnswer.length}/1000
                    </span>
                  </div>
                  <textarea
                    className="text-area"
                    rows={8}
                    maxLength={1000}
                    placeholder="Type your answer here… Be specific, structured and thorough."
                    value={textAnswer}
                    onChange={e => setTextAnswer(e.target.value)}
                    disabled={phase === "processing" || phase === "evaluated"}
                    autoFocus
                  />
                </div>
                <div style={{ padding: "0 18px 18px" }}>
                  {phase === "processing" ? (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, color: "#818cf8", fontSize: 13, padding: "10px 0" }}>
                      <div style={{ width: 14, height: 14, borderRadius: "50%", border: "2px solid #6366f1", borderTopColor: "transparent", animation: "spin 1s linear infinite" }} />
                      Gemini is evaluating your answer…
                    </div>
                  ) : (
                    <button
                      onClick={handleTextSubmit}
                      disabled={!textAnswer.trim() || isActive}
                      style={{
                        width: "100%", padding: "12px 0", borderRadius: 12, border: "none",
                        cursor: textAnswer.trim() && !isActive ? "pointer" : "not-allowed",
                        fontWeight: 700, fontSize: 14,
                        color: textAnswer.trim() ? "#fff" : "#334155",
                        background: textAnswer.trim() ? "linear-gradient(135deg, #6366f1, #8b5cf6)" : "rgba(255,255,255,0.04)",
                        fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s",
                      }}>
                      Submit Answer →
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Error */}
            {error && (
              <div style={{ background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.22)", borderRadius: 12, padding: 14, color: "#f87171", fontSize: 13, textAlign: "center", marginTop: 16 }}>
                {error}
                <button onClick={() => setError(null)} style={{ marginLeft: 12, color: "#94a3b8", background: "none", border: "none", cursor: "pointer", fontSize: 12 }}>dismiss</button>
              </div>
            )}

          </div>
        </div>
      </div>
    </>
  );
}