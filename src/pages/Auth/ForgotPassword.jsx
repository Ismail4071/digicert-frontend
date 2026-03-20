import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";

const getStrength = (pw) => {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
};
const STRENGTH_COLOR = ["", "#ff4d4d", "#ffaa00", "#00d2ff", "#00ff88"];
const STRENGTH_LABEL = ["", "Weak", "Fair", "Good", "Strong"];

function ForgotPassword() {
  const [email, setEmail]         = useState("");
  const [newPass, setNewPass]     = useState("");
  const [confirmPass, setConfirm] = useState("");
  const [showNew, setShowNew]     = useState(false);
  const [showConf, setShowConf]   = useState(false);
  const [focused, setFocused]     = useState("");
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState("");
  const [success, setSuccess]     = useState(false);
  const [mousePos, setMousePos]   = useState({ x: 0, y: 0 });
  const canvasRef = useRef(null);
  const navigate  = useNavigate();

  const strength     = getStrength(newPass);
  const passMatch    = confirmPass.length > 0 && newPass === confirmPass;
  const passMismatch = confirmPass.length > 0 && newPass !== confirmPass;
  const canSubmit    = email && newPass && confirmPass && newPass === confirmPass && strength >= 2;

  // ── Particle canvas ──
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      r: Math.random() * 1.5 + 0.5,
      dx: (Math.random() - 0.5) * 0.35, dy: (Math.random() - 0.5) * 0.35,
      alpha: Math.random() * 0.4 + 0.1,
    }));
    let animId;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.dx; p.y += p.dy;
        if (p.x < 0 || p.x > canvas.width)  p.dx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,210,255,${p.alpha})`; ctx.fill();
      });
      for (let i = 0; i < particles.length; i++)
        for (let j = i + 1; j < particles.length; j++) {
          const d = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
          if (d < 110) {
            ctx.beginPath(); ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(0,210,255,${0.12*(1-d/110)})`; ctx.lineWidth=0.5; ctx.stroke();
          }
        }
      animId = requestAnimationFrame(draw);
    };
    draw();
    const onResize = () => { canvas.width=window.innerWidth; canvas.height=window.innerHeight; };
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", onResize); };
  }, []);

  useEffect(() => {
    const h = (e) => setMousePos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", h);
    return () => window.removeEventListener("mousemove", h);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!canSubmit) return;
    setLoading(true);
    try {
      // Backend: POST /api/auth/reset-password { email, newPassword }
      await api.post("/auth/reset-password", { email, newPassword: newPass });
      setSuccess(true);
    } catch (err) {
      setError(err?.response?.data?.message || "Email not found. Please check and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;600&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        :root{--cyan:#00d2ff;--blue:#0062ff;--dark:#020b18;--border:rgba(0,210,255,0.18)}
        body{background:var(--dark);font-family:'Rajdhani',sans-serif;overflow-y:auto}
        .fp-canvas{position:fixed;inset:0;pointer-events:none;z-index:0}
        .fp-scanlines{position:fixed;inset:0;pointer-events:none;z-index:1;background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.03) 2px,rgba(0,0,0,0.03) 4px)}
        .fp-glow{position:fixed;width:350px;height:350px;border-radius:50%;background:radial-gradient(circle,rgba(0,210,255,0.06) 0%,transparent 70%);pointer-events:none;z-index:1;transform:translate(-50%,-50%);transition:left .08s,top .08s}
        .fp-page{position:relative;z-index:2;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem}
        .fp-logo{font-family:'Orbitron',sans-serif;font-size:1.3rem;font-weight:900;letter-spacing:3px;background:linear-gradient(90deg,var(--cyan),var(--blue));-webkit-background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 12px rgba(0,210,255,0.5));margin-bottom:2rem;text-decoration:none;display:block;text-align:center;animation:fadeDown .6s ease both}
        .fp-card{width:100%;max-width:420px;background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:20px;padding:2.5rem 2.2rem;position:relative;overflow:hidden;animation:fadeUp .7s .1s ease both;backdrop-filter:blur(20px)}
        .fp-card::before{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,var(--cyan),var(--blue),transparent)}
        .fp-corner{position:absolute;top:0;right:0;width:70px;height:70px;background:linear-gradient(225deg,rgba(0,210,255,0.1),transparent);clip-path:polygon(100% 0,0 0,100% 100%)}
        .fp-icon-wrap{width:70px;height:70px;border-radius:50%;margin:0 auto 1.2rem;background:rgba(0,210,255,.05);border:1px solid rgba(0,210,255,.2);display:flex;align-items:center;justify-content:center;font-size:1.8rem;animation:float 3s ease-in-out infinite}
        @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
        .fp-title{font-family:'Orbitron',sans-serif;font-size:1.3rem;font-weight:900;color:white;margin-bottom:.4rem;text-align:center;letter-spacing:1px}
        .fp-title span{background:linear-gradient(90deg,var(--cyan),var(--blue));background-size:200%;-webkit-background-clip:text;-webkit-text-fill-color:transparent;animation:shimmer 3s linear infinite}
        @keyframes shimmer{0%{background-position:0%}100%{background-position:200%}}
        .fp-sub{color:rgba(160,210,240,.5);font-size:.85rem;text-align:center;margin-bottom:1.8rem;line-height:1.5}
        .fp-field{position:relative;margin-bottom:1.1rem}
        .fp-label{display:block;font-size:.7rem;letter-spacing:2px;text-transform:uppercase;color:rgba(0,210,255,.6);margin-bottom:.45rem;font-family:'Orbitron',sans-serif;font-weight:400}
        .fp-wrap{position:relative}
        .fp-icon{position:absolute;left:14px;top:50%;transform:translateY(-50%);font-size:1rem;opacity:.5;pointer-events:none}
        .fp-input{width:100%;padding:.82rem 1rem .82rem 2.8rem;background:rgba(0,0,0,.3);border:1px solid rgba(0,210,255,.15);border-radius:10px;color:white;font-family:'Rajdhani',sans-serif;font-size:1rem;letter-spacing:.5px;outline:none;transition:all .3s}
        .fp-input::placeholder{color:rgba(255,255,255,.2)}
        .fp-input:focus{border-color:var(--cyan);background:rgba(0,210,255,.05);box-shadow:0 0 0 3px rgba(0,210,255,.1)}
        .fp-line{position:absolute;bottom:-1px;left:0;height:1px;width:0%;background:linear-gradient(90deg,var(--cyan),var(--blue));border-radius:1px;transition:width .4s}
        .fp-eye{position:absolute;right:12px;top:50%;transform:translateY(-50%);cursor:pointer;font-size:1rem;opacity:.4;transition:opacity .3s;background:none;border:none;color:white;padding:4px}
        .fp-eye:hover{opacity:.9}
        .fp-strength{margin-top:6px}
        .fp-strength-bars{display:flex;gap:4px;margin-bottom:3px}
        .fp-strength-bar{flex:1;height:3px;border-radius:2px;background:rgba(255,255,255,.08);transition:background .3s}
        .fp-strength-txt{font-size:.68rem;letter-spacing:1px}
        .fp-rules{display:grid;grid-template-columns:1fr 1fr;gap:3px;margin-top:6px}
        .fp-rule{display:flex;align-items:center;gap:5px;font-size:.72rem;color:rgba(160,210,240,.4);transition:color .3s}
        .fp-rule.ok{color:rgba(0,255,136,.7)}
        .fp-rule-dot{width:5px;height:5px;border-radius:50%;background:currentColor;flex-shrink:0}
        .fp-match{font-size:.72rem;margin-top:4px;letter-spacing:.5px}
        .fp-error{display:flex;align-items:center;gap:8px;padding:.7rem 1rem;margin-bottom:1rem;background:rgba(255,77,77,.08);border:1px solid rgba(255,77,77,.3);border-radius:8px;color:#ff6b6b;font-size:.85rem;animation:fadeUp .3s ease both}
        .fp-submit{width:100%;padding:1rem;border:none;border-radius:10px;font-family:'Orbitron',sans-serif;font-size:.82rem;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#020b18;background:linear-gradient(135deg,var(--cyan),var(--blue));cursor:pointer;position:relative;overflow:hidden;transition:all .3s;box-shadow:0 0 25px rgba(0,210,255,.35);margin-bottom:1.2rem;display:flex;align-items:center;justify-content:center;gap:8px}
        .fp-submit:disabled{opacity:.5;cursor:not-allowed}
        .fp-submit::before{content:'';position:absolute;top:0;left:-100%;width:100%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.25),transparent);transition:left .5s}
        .fp-submit:not(:disabled):hover::before{left:100%}
        .fp-submit:not(:disabled):hover{transform:translateY(-2px);box-shadow:0 0 45px rgba(0,210,255,.6)}
        .fp-spinner{width:16px;height:16px;border:2px solid rgba(2,11,24,.4);border-top-color:#020b18;border-radius:50%;animation:spin .7s linear infinite}
        @keyframes spin{to{transform:rotate(360deg)}}
        .fp-back{display:block;text-align:center;font-size:.82rem;color:rgba(0,210,255,.45);text-decoration:none;letter-spacing:1px;transition:color .3s}
        .fp-back:hover{color:var(--cyan)}
        .fp-success{text-align:center;animation:fadeUp .5s ease both}
        .fp-success-ring{width:80px;height:80px;border-radius:50%;margin:0 auto 1.2rem;background:rgba(0,255,136,.07);border:2px solid rgba(0,255,136,.35);display:flex;align-items:center;justify-content:center;font-size:2.2rem;box-shadow:0 0 30px rgba(0,255,136,.2);animation:popIn .5s ease both}
        @keyframes popIn{from{transform:scale(0);opacity:0}to{transform:scale(1);opacity:1}}
        .fp-success h3{font-family:'Orbitron',sans-serif;font-size:1.1rem;color:#00ff88;margin-bottom:.6rem;letter-spacing:2px}
        .fp-success p{color:rgba(160,210,240,.5);font-size:.88rem;line-height:1.6;margin-bottom:1.5rem}
        .fp-success-btn{display:inline-block;padding:.8rem 2rem;border-radius:10px;background:linear-gradient(135deg,var(--cyan),var(--blue));color:#020b18;font-family:'Orbitron',sans-serif;font-size:.78rem;font-weight:700;letter-spacing:2px;cursor:pointer;border:none;box-shadow:0 0 20px rgba(0,210,255,.3);transition:all .3s;text-decoration:none}
        .fp-success-btn:hover{transform:translateY(-2px)}
        @keyframes fadeUp{from{opacity:0;transform:translateY(25px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeDown{from{opacity:0;transform:translateY(-20px)}to{opacity:1;transform:translateY(0)}}
      `}</style>

      <canvas ref={canvasRef} className="fp-canvas" />
      <div className="fp-scanlines" />
      <div className="fp-glow" style={{ left: mousePos.x, top: mousePos.y }} />

      <div className="fp-page">
        <Link to="/" className="fp-logo">🛡 DigiCert</Link>

        <div className="fp-card">
          <div className="fp-corner" />

          {success ? (
            /* ── SUCCESS ── */
            <div className="fp-success">
              <div className="fp-success-ring">✅</div>
              <h3>Password Changed!</h3>
              <p>Your password has been updated successfully.<br />Sign in with your new password.</p>
              <Link to="/login" className="fp-success-btn">Sign In Now →</Link>
            </div>
          ) : (
            /* ── FORM ── */
            <>
              <div className="fp-icon-wrap">🔐</div>
              <div className="fp-title">Reset <span>Password</span></div>
              <p className="fp-sub">Enter your email and set a new password</p>

              <form onSubmit={handleSubmit}>

                {/* Email */}
                <div className="fp-field">
                  <label className="fp-label">Email Address</label>
                  <div className="fp-wrap">
                    <span className="fp-icon">✉️</span>
                    <input className="fp-input" type="email" placeholder="you@example.com"
                      value={email} onChange={(e) => setEmail(e.target.value)}
                      onFocus={() => setFocused("email")} onBlur={() => setFocused("")} />
                    <div className="fp-line" style={{ width: focused === "email" ? "100%" : "0%" }} />
                  </div>
                </div>

                {/* New Password */}
                <div className="fp-field">
                  <label className="fp-label">New Password</label>
                  <div className="fp-wrap">
                    <span className="fp-icon">🔑</span>
                    <input className="fp-input" type={showNew ? "text" : "password"}
                      placeholder="Create strong password"
                      value={newPass} onChange={(e) => setNewPass(e.target.value)}
                      onFocus={() => setFocused("new")} onBlur={() => setFocused("")} />
                    <div className="fp-line" style={{ width: focused === "new" ? "100%" : "0%" }} />
                    <button className="fp-eye" type="button" onClick={() => setShowNew(!showNew)}>
                      {showNew ? "🙈" : "👁️"}
                    </button>
                  </div>
                  {/* Strength bar */}
                  {newPass.length > 0 && (
                    <div className="fp-strength">
                      <div className="fp-strength-bars">
                        {[1,2,3,4].map((i) => (
                          <div key={i} className="fp-strength-bar"
                            style={{ background: strength >= i ? STRENGTH_COLOR[strength] : "rgba(255,255,255,.08)" }} />
                        ))}
                      </div>
                      <span className="fp-strength-txt" style={{ color: STRENGTH_COLOR[strength] }}>
                        {STRENGTH_LABEL[strength]}
                      </span>
                      <div className="fp-rules">
                        {[
                          { label:"8+ characters",   ok: newPass.length >= 8 },
                          { label:"Uppercase (A-Z)", ok: /[A-Z]/.test(newPass) },
                          { label:"Number (0-9)",    ok: /[0-9]/.test(newPass) },
                          { label:"Symbol (!@#...)", ok: /[^A-Za-z0-9]/.test(newPass) },
                        ].map((r, i) => (
                          <div key={i} className={`fp-rule ${r.ok ? "ok" : ""}`}>
                            <div className="fp-rule-dot" /> {r.label}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="fp-field">
                  <label className="fp-label">Confirm New Password</label>
                  <div className="fp-wrap">
                    <span className="fp-icon">🔒</span>
                    <input className="fp-input" type={showConf ? "text" : "password"}
                      placeholder="Re-enter new password"
                      value={confirmPass} onChange={(e) => setConfirm(e.target.value)}
                      onFocus={() => setFocused("conf")} onBlur={() => setFocused("")} />
                    <div className="fp-line" style={{ width: focused === "conf" ? "100%" : "0%" }} />
                    <button className="fp-eye" type="button" onClick={() => setShowConf(!showConf)}>
                      {showConf ? "🙈" : "👁️"}
                    </button>
                  </div>
                  {passMatch    && <div className="fp-match" style={{ color:"#00ff88" }}>✓ Passwords match</div>}
                  {passMismatch && <div className="fp-match" style={{ color:"#ff6b6b" }}>✗ Passwords don't match</div>}
                </div>

                {error && <div className="fp-error">⚠️ {error}</div>}

                <button className="fp-submit" type="submit" disabled={!canSubmit || loading}>
                  {loading
                    ? <><div className="fp-spinner" /> Changing Password...</>
                    : <>🔐 Change Password</>
                  }
                </button>

                <Link to="/login" className="fp-back">← Back to Sign In</Link>
              </form>
            </>
          )}
        </div>
      </div>
    </>
  );
}

export default ForgotPassword;