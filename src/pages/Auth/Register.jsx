import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../../services/api";

const getStrength = (pw) => {
  let score = 0;
  if (pw.length >= 8)           score++;
  if (/[A-Z]/.test(pw))         score++;
  if (/[0-9]/.test(pw))         score++;
  if (/[^A-Za-z0-9]/.test(pw))  score++;
  return score; // 0-4
};
const STRENGTH_LABEL = ["", "Weak", "Fair", "Good", "Strong"];
const STRENGTH_COLOR = ["", "#ff4d4d", "#ffaa00", "#00d2ff", "#00ff88"];

function Register() {
  const [name, setName]           = useState("");
  const [email, setEmail]         = useState("");
  const [password, setPassword]   = useState("");
  const [confirm, setConfirm]     = useState("");
  const [showPass, setShowPass]   = useState(false);
  const [showConf, setShowConf]   = useState(false);
  const [focused, setFocused]     = useState("");
  const [agreed, setAgreed]       = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState("");
  const [success, setSuccess]     = useState(false);
  const [mousePos, setMousePos]   = useState({ x: 0, y: 0 });
  const canvasRef = useRef(null);
  const navigate  = useNavigate();

  const strength     = getStrength(password);
  const passMatch    = confirm.length > 0 && password === confirm;
  const passMismatch = confirm.length > 0 && password !== confirm;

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
            ctx.strokeStyle = `rgba(0,210,255,${0.12 * (1 - d / 110)})`; ctx.lineWidth = 0.5; ctx.stroke();
          }
        }
      animId = requestAnimationFrame(draw);
    };
    draw();
    const onResize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", onResize); };
  }, []);

  useEffect(() => {
    const h = (e) => setMousePos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", h);
    return () => window.removeEventListener("mousemove", h);
  }, []);

  const canSubmit = name && email && password && confirm &&
    password === confirm && strength >= 2 && agreed;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!canSubmit) return;
    if (strength < 2) { setError("Password too weak. Add numbers or symbols."); return; }
    setLoading(true);
    try {
      // ── Real API call → Express → MongoDB ──
      await registerUser(name, email, password);
      setSuccess(true);
    } catch (err) {
      setError(err?.response?.data?.message || "Registration failed. Try again.");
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
        .rg-canvas{position:fixed;inset:0;pointer-events:none;z-index:0}
        .rg-scanlines{position:fixed;inset:0;pointer-events:none;z-index:1;background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.03) 2px,rgba(0,0,0,0.03) 4px)}
        .rg-glow{position:fixed;width:350px;height:350px;border-radius:50%;background:radial-gradient(circle,rgba(0,210,255,0.06) 0%,transparent 70%);pointer-events:none;z-index:1;transform:translate(-50%,-50%);transition:left .08s,top .08s}
        .rg-page{position:relative;z-index:2;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem}
        .rg-logo{font-family:'Orbitron',sans-serif;font-size:1.3rem;font-weight:900;letter-spacing:3px;background:linear-gradient(90deg,var(--cyan),var(--blue));-webkit-background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 12px rgba(0,210,255,0.5));margin-bottom:2rem;text-decoration:none;display:block;text-align:center;animation:fadeDown .6s ease both}
        .rg-card{width:100%;max-width:460px;background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:20px;padding:2.5rem 2.2rem;position:relative;overflow:hidden;animation:fadeUp .7s .1s ease both;backdrop-filter:blur(20px)}
        .rg-card::before{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,var(--cyan),var(--blue),transparent)}
        .rg-corner{position:absolute;top:0;right:0;width:70px;height:70px;background:linear-gradient(225deg,rgba(0,210,255,0.1),transparent);clip-path:polygon(100% 0,0 0,100% 100%)}
        .rg-badge{display:inline-flex;align-items:center;gap:7px;padding:.3rem 1rem;border:1px solid rgba(0,210,255,0.25);border-radius:50px;font-size:.7rem;letter-spacing:2.5px;text-transform:uppercase;color:var(--cyan);background:rgba(0,210,255,0.05);margin-bottom:1.2rem}
        .rg-dot{width:6px;height:6px;border-radius:50%;background:var(--cyan);animation:pulse 1.5s infinite}
        @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(1.5)}}
        .rg-title{font-family:'Orbitron',sans-serif;font-size:1.5rem;font-weight:900;color:white;margin-bottom:.4rem;letter-spacing:1px}
        .rg-title span{background:linear-gradient(90deg,var(--cyan),var(--blue));background-size:200%;-webkit-background-clip:text;-webkit-text-fill-color:transparent;animation:shimmer 3s linear infinite}
        @keyframes shimmer{0%{background-position:0%}100%{background-position:200%}}
        .rg-sub{color:rgba(160,210,240,0.5);font-size:.88rem;margin-bottom:1.8rem;letter-spacing:.5px}
        .rg-field{position:relative;margin-bottom:1.1rem}
        .rg-label{display:block;font-size:.72rem;letter-spacing:2px;text-transform:uppercase;color:rgba(0,210,255,0.6);margin-bottom:.45rem;font-family:'Orbitron',sans-serif;font-weight:400}
        .rg-wrap{position:relative}
        .rg-icon{position:absolute;left:14px;top:50%;transform:translateY(-50%);font-size:1rem;opacity:.5;pointer-events:none}
        .rg-input{width:100%;padding:.82rem 1rem .82rem 2.8rem;background:rgba(0,0,0,0.3);border:1px solid rgba(0,210,255,0.15);border-radius:10px;color:white;font-family:'Rajdhani',sans-serif;font-size:1rem;letter-spacing:.5px;outline:none;transition:all .3s}
        .rg-input::placeholder{color:rgba(255,255,255,0.2)}
        .rg-input:focus{border-color:var(--cyan);background:rgba(0,210,255,0.05);box-shadow:0 0 0 3px rgba(0,210,255,0.1)}
        .rg-input.err{border-color:rgba(255,77,77,0.4)}
        .rg-line{position:absolute;bottom:-1px;left:0;height:1px;width:0%;background:linear-gradient(90deg,var(--cyan),var(--blue));border-radius:1px;transition:width .4s}
        .rg-eye{position:absolute;right:12px;top:50%;transform:translateY(-50%);cursor:pointer;font-size:1rem;opacity:.4;transition:opacity .3s;background:none;border:none;color:white;padding:4px}
        .rg-eye:hover{opacity:.9}

        /* Password strength */
        .rg-strength{margin-top:6px}
        .rg-strength-bars{display:flex;gap:4px;margin-bottom:3px}
        .rg-strength-bar{flex:1;height:3px;border-radius:2px;background:rgba(255,255,255,0.08);transition:background .3s}
        .rg-strength-txt{font-size:.68rem;letter-spacing:1px}

        /* Password rules */
        .rg-rules{display:grid;grid-template-columns:1fr 1fr;gap:3px;margin-top:7px}
        .rg-rule{display:flex;align-items:center;gap:5px;font-size:.72rem;color:rgba(160,210,240,.4);transition:color .3s}
        .rg-rule.ok{color:rgba(0,255,136,.7)}
        .rg-rule-dot{width:5px;height:5px;border-radius:50%;background:currentColor;flex-shrink:0}

        /* Confirm match */
        .rg-match{font-size:.72rem;margin-top:4px;letter-spacing:.5px}

        .rg-error{display:flex;align-items:center;gap:8px;padding:.7rem 1rem;margin-bottom:1rem;background:rgba(255,77,77,0.08);border:1px solid rgba(255,77,77,0.3);border-radius:8px;color:#ff6b6b;font-size:.85rem;animation:fadeUp .3s ease both}

        /* Terms */
        .rg-terms{display:flex;align-items:flex-start;gap:10px;margin-bottom:1.5rem;cursor:pointer}
        .rg-checkbox{width:18px;height:18px;border-radius:5px;border:1px solid rgba(0,210,255,0.3);background:rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:1px;transition:all .25s;cursor:pointer}
        .rg-checkbox.checked{border-color:var(--cyan);background:rgba(0,210,255,0.15)}
        .rg-terms-txt{font-size:.82rem;color:rgba(160,210,240,0.45);line-height:1.4}
        .rg-terms-txt a{color:var(--cyan);text-decoration:none}

        .rg-submit{width:100%;padding:1rem;border:none;border-radius:10px;font-family:'Orbitron',sans-serif;font-size:.85rem;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#020b18;background:linear-gradient(135deg,var(--cyan),var(--blue));cursor:pointer;position:relative;overflow:hidden;transition:all .3s;box-shadow:0 0 25px rgba(0,210,255,0.35);margin-bottom:1.5rem;display:flex;align-items:center;justify-content:center;gap:8px}
        .rg-submit:disabled{opacity:.5;cursor:not-allowed}
        .rg-submit::before{content:'';position:absolute;top:0;left:-100%;width:100%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.25),transparent);transition:left .5s}
        .rg-submit:not(:disabled):hover::before{left:100%}
        .rg-submit:not(:disabled):hover{transform:translateY(-2px);box-shadow:0 0 45px rgba(0,210,255,0.6)}
        .rg-spinner{width:16px;height:16px;border:2px solid rgba(2,11,24,0.4);border-top-color:#020b18;border-radius:50%;animation:spin .7s linear infinite}
        @keyframes spin{to{transform:rotate(360deg)}}
        .rg-signin{text-align:center;font-size:.9rem;color:rgba(255,255,255,0.3);letter-spacing:.5px}
        .rg-signin a{color:var(--cyan);text-decoration:none;font-weight:600;letter-spacing:1px;transition:all .3s}
        .rg-signin a:hover{text-shadow:0 0 10px rgba(0,210,255,0.6)}

        /* Success */
        .rg-success{text-align:center;padding:.5rem 0;animation:fadeUp .5s ease both}
        .rg-success-ring{width:80px;height:80px;border-radius:50%;margin:0 auto 1.2rem;background:rgba(0,255,136,.07);border:2px solid rgba(0,255,136,.35);display:flex;align-items:center;justify-content:center;font-size:2.2rem;box-shadow:0 0 30px rgba(0,255,136,.2);animation:popIn .5s ease both}
        @keyframes popIn{from{transform:scale(0);opacity:0}to{transform:scale(1);opacity:1}}
        .rg-success h3{font-family:'Orbitron',sans-serif;font-size:1.1rem;color:#00ff88;margin-bottom:.6rem;letter-spacing:2px}
        .rg-success p{color:rgba(160,210,240,.5);font-size:.88rem;line-height:1.6;margin-bottom:1.5rem}
        .rg-success-btn{display:inline-block;padding:.8rem 2rem;border-radius:10px;background:linear-gradient(135deg,var(--cyan),var(--blue));color:#020b18;font-family:'Orbitron',sans-serif;font-size:.78rem;font-weight:700;letter-spacing:2px;cursor:pointer;border:none;box-shadow:0 0 20px rgba(0,210,255,.3);transition:all .3s;text-decoration:none}
        .rg-success-btn:hover{transform:translateY(-2px);box-shadow:0 0 35px rgba(0,210,255,.5)}

        @keyframes fadeUp{from{opacity:0;transform:translateY(25px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeDown{from{opacity:0;transform:translateY(-20px)}to{opacity:1;transform:translateY(0)}}
      `}</style>

      <canvas ref={canvasRef} className="rg-canvas" />
      <div className="rg-scanlines" />
      <div className="rg-glow" style={{ left: mousePos.x, top: mousePos.y }} />

      <div className="rg-page">
        <Link to="/" className="rg-logo">🛡 DigiCert</Link>

        <div className="rg-card">
          <div className="rg-corner" />

          {success ? (
            <div className="rg-success">
              <div className="rg-success-ring">✅</div>
              <h3>Account Created!</h3>
              <p>Welcome, <strong style={{ color:"white" }}>{name}</strong>!<br />Your account is ready. Sign in to get started.</p>
              <Link to="/login" className="rg-success-btn">Sign In Now →</Link>
            </div>
          ) : (
            <>
              <div className="rg-badge"><div className="rg-dot" /> Create Account</div>
              <h2 className="rg-title">Join <span>DigiCert</span></h2>
              <p className="rg-sub">Create your account to manage certificates</p>

              <form onSubmit={handleSubmit}>
                {/* Name */}
                <div className="rg-field">
                  <label className="rg-label">Full Name</label>
                  <div className="rg-wrap">
                    <span className="rg-icon">👤</span>
                    <input className="rg-input" type="text" placeholder="Your full name"
                      value={name} onChange={(e) => setName(e.target.value)}
                      onFocus={() => setFocused("name")} onBlur={() => setFocused("")} />
                    <div className="rg-line" style={{ width: focused === "name" ? "100%" : "0%" }} />
                  </div>
                </div>

                {/* Email */}
                <div className="rg-field">
                  <label className="rg-label">Email Address</label>
                  <div className="rg-wrap">
                    <span className="rg-icon">✉️</span>
                    <input className="rg-input" type="email" placeholder="you@example.com"
                      value={email} onChange={(e) => setEmail(e.target.value)}
                      onFocus={() => setFocused("email")} onBlur={() => setFocused("")} />
                    <div className="rg-line" style={{ width: focused === "email" ? "100%" : "0%" }} />
                  </div>
                </div>

                {/* Password */}
                <div className="rg-field">
                  <label className="rg-label">Password</label>
                  <div className="rg-wrap">
                    <span className="rg-icon">🔑</span>
                    <input className="rg-input" type={showPass ? "text" : "password"}
                      placeholder="Create a strong password"
                      value={password} onChange={(e) => setPassword(e.target.value)}
                      onFocus={() => setFocused("password")} onBlur={() => setFocused("")} />
                    <div className="rg-line" style={{ width: focused === "password" ? "100%" : "0%" }} />
                    <button className="rg-eye" type="button" onClick={() => setShowPass(!showPass)}>
                      {showPass ? "🙈" : "👁️"}
                    </button>
                  </div>
                  {/* Strength bar */}
                  {password.length > 0 && (
                    <div className="rg-strength">
                      <div className="rg-strength-bars">
                        {[1,2,3,4].map((i) => (
                          <div key={i} className="rg-strength-bar"
                            style={{ background: strength >= i ? STRENGTH_COLOR[strength] : "rgba(255,255,255,0.08)" }} />
                        ))}
                      </div>
                      <span className="rg-strength-txt" style={{ color: STRENGTH_COLOR[strength] }}>
                        {STRENGTH_LABEL[strength]}
                      </span>
                      {/* Rules checklist */}
                      <div className="rg-rules">
                        {[
                          { label:"8+ characters",   ok: password.length >= 8 },
                          { label:"Uppercase (A-Z)", ok: /[A-Z]/.test(password) },
                          { label:"Number (0-9)",    ok: /[0-9]/.test(password) },
                          { label:"Symbol (!@#...)", ok: /[^A-Za-z0-9]/.test(password) },
                        ].map((r, i) => (
                          <div key={i} className={`rg-rule ${r.ok ? "ok" : ""}`}>
                            <div className="rg-rule-dot" />
                            {r.label}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="rg-field">
                  <label className="rg-label">Confirm Password</label>
                  <div className="rg-wrap">
                    <span className="rg-icon">🔒</span>
                    <input className={`rg-input ${passMismatch ? "err" : ""}`}
                      type={showConf ? "text" : "password"}
                      placeholder="Re-enter your password"
                      value={confirm} onChange={(e) => setConfirm(e.target.value)}
                      onFocus={() => setFocused("confirm")} onBlur={() => setFocused("")} />
                    <div className="rg-line" style={{ width: focused === "confirm" ? "100%" : "0%" }} />
                    <button className="rg-eye" type="button" onClick={() => setShowConf(!showConf)}>
                      {showConf ? "🙈" : "👁️"}
                    </button>
                  </div>
                  {passMatch    && <div className="rg-match" style={{ color:"#00ff88" }}>✓ Passwords match</div>}
                  {passMismatch && <div className="rg-match" style={{ color:"#ff6b6b" }}>✗ Passwords don't match</div>}
                </div>

                {error && <div className="rg-error">⚠️ {error}</div>}

                {/* Terms */}
                <div className="rg-terms" onClick={() => setAgreed(!agreed)}>
                  <div className={`rg-checkbox ${agreed ? "checked" : ""}`}>
                    {agreed && <span style={{ color:"#00d2ff", fontSize:".7rem", fontWeight:700 }}>✓</span>}
                  </div>
                  <span className="rg-terms-txt">
                    I agree to the <a href="#" onClick={e=>e.stopPropagation()}>Terms of Service</a> and <a href="#" onClick={e=>e.stopPropagation()}>Privacy Policy</a>
                  </span>
                </div>

                <button className="rg-submit" type="submit" disabled={!canSubmit || loading}>
                  {loading ? <><div className="rg-spinner" /> Creating Account...</> : <>🚀 Create Account</>}
                </button>
              </form>

              <p className="rg-signin">Already have an account? <Link to="/login">Sign in →</Link></p>
            </>
          )}
        </div>
      </div>
    </>
  );
}

export default Register;