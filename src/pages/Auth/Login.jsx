import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { saveAuth } from "../../utils/auth";
import { loginUser } from "../../services/api";

function Login() {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [focused, setFocused]   = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const canvasRef = useRef(null);
  const navigate  = useNavigate();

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
        if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Please fill in all fields."); return; }
    setLoading(true);
    try {
      const data = await loginUser(email, password);
      saveAuth(data.token, data.role, data.name);
      if (data.role === "admin") {
        // Admin should use /admin-login
        setError("Please use the Admin portal to sign in.");
        return;
      }
      navigate("/user/dashboard");
    } catch (err) {
      setError(err?.response?.data?.message || "Invalid email or password.");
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
        body{background:var(--dark);font-family:'Rajdhani',sans-serif;overflow:hidden}
        .lc-canvas{position:fixed;inset:0;pointer-events:none;z-index:0}
        .lc-scanlines{position:fixed;inset:0;pointer-events:none;z-index:1;background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.03) 2px,rgba(0,0,0,0.03) 4px)}
        .lc-glow{position:fixed;width:350px;height:350px;border-radius:50%;background:radial-gradient(circle,rgba(0,210,255,0.06) 0%,transparent 70%);pointer-events:none;z-index:1;transform:translate(-50%,-50%);transition:left .08s,top .08s}
        .lc-page{position:relative;z-index:2;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem}
        .lc-logo{font-family:'Orbitron',sans-serif;font-size:1.3rem;font-weight:900;letter-spacing:3px;background:linear-gradient(90deg,var(--cyan),var(--blue));-webkit-background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 12px rgba(0,210,255,0.5));margin-bottom:2.5rem;text-decoration:none;display:flex;align-items:center;justify-content:center;gap:8px;animation:fadeDown .6s ease both}
        .lc-logo-img-wrap{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;background:#000;border-radius:8px;flex-shrink:0}
        .lc-logo-img{width:36px;height:36px;object-fit:contain;mix-blend-mode:screen;filter:drop-shadow(0 0 8px rgba(0,210,255,0.7))}
        .lc-card{width:100%;max-width:420px;background:rgba(0,210,255,0.03);border:1px solid var(--border);border-radius:20px;padding:2.8rem 2.5rem;position:relative;overflow:hidden;animation:fadeUp .7s .1s ease both;backdrop-filter:blur(20px)}
        .lc-card::before{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,var(--cyan),var(--blue),transparent)}
        .lc-corner{position:absolute;top:0;right:0;width:70px;height:70px;background:linear-gradient(225deg,rgba(0,210,255,0.1),transparent);clip-path:polygon(100% 0,0 0,100% 100%)}
        .lc-badge{display:inline-flex;align-items:center;gap:7px;padding:.3rem 1rem;border:1px solid rgba(0,210,255,0.25);border-radius:50px;font-size:.7rem;letter-spacing:2.5px;text-transform:uppercase;color:var(--cyan);background:rgba(0,210,255,0.05);margin-bottom:1.2rem}
        .lc-dot{width:6px;height:6px;border-radius:50%;background:var(--cyan);animation:pulse 1.5s infinite}
        @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(1.5)}}
        .lc-title{font-family:'Orbitron',sans-serif;font-size:1.6rem;font-weight:900;color:white;margin-bottom:.4rem;letter-spacing:1px}
        .lc-title span{background:linear-gradient(90deg,var(--cyan),var(--blue));background-size:200%;-webkit-background-clip:text;-webkit-text-fill-color:transparent;animation:shimmer 3s linear infinite}
        @keyframes shimmer{0%{background-position:0%}100%{background-position:200%}}
        .lc-sub{color:rgba(160,210,240,0.5);font-size:.9rem;margin-bottom:2rem;letter-spacing:.5px}
        .lc-field{position:relative;margin-bottom:1.2rem}
        .lc-label{display:block;font-size:.75rem;letter-spacing:2px;text-transform:uppercase;color:rgba(0,210,255,0.6);margin-bottom:.5rem;font-family:'Orbitron',sans-serif;font-weight:400}
        .lc-wrap{position:relative}
        .lc-icon{position:absolute;left:14px;top:50%;transform:translateY(-50%);font-size:1rem;opacity:.5;pointer-events:none}
        .lc-input{width:100%;padding:.85rem 1rem .85rem 2.8rem;background:rgba(0,0,0,0.3);border:1px solid rgba(0,210,255,0.15);border-radius:10px;color:white;font-family:'Rajdhani',sans-serif;font-size:1rem;letter-spacing:.5px;outline:none;transition:all .3s}
        .lc-input::placeholder{color:rgba(255,255,255,0.2)}
        .lc-input:focus{border-color:var(--cyan);background:rgba(0,210,255,0.05);box-shadow:0 0 0 3px rgba(0,210,255,0.1)}
        .lc-line{position:absolute;bottom:-1px;left:0;height:1px;width:0%;background:linear-gradient(90deg,var(--cyan),var(--blue));border-radius:1px;transition:width .4s}
        .lc-eye{position:absolute;right:12px;top:50%;transform:translateY(-50%);cursor:pointer;font-size:1rem;opacity:.4;transition:opacity .3s;background:none;border:none;color:white;padding:4px}
        .lc-eye:hover{opacity:.9}
        .lc-error{display:flex;align-items:center;gap:8px;padding:.7rem 1rem;margin-bottom:1rem;background:rgba(255,77,77,0.08);border:1px solid rgba(255,77,77,0.3);border-radius:8px;color:#ff6b6b;font-size:.85rem;animation:fadeUp .3s ease both}
        .lc-forgot{display:block;text-align:right;font-size:.8rem;color:rgba(0,210,255,0.5);text-decoration:none;margin-bottom:1.8rem;letter-spacing:.5px;transition:color .3s}
        .lc-forgot:hover{color:var(--cyan);text-shadow:0 0 10px rgba(0,210,255,0.5)}
        .lc-submit{width:100%;padding:1rem;border:none;border-radius:10px;font-family:'Orbitron',sans-serif;font-size:.85rem;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#020b18;background:linear-gradient(135deg,var(--cyan),var(--blue));cursor:pointer;position:relative;overflow:hidden;transition:all .3s;box-shadow:0 0 25px rgba(0,210,255,0.35);margin-bottom:1.5rem;display:flex;align-items:center;justify-content:center;gap:8px}
        .lc-submit:disabled{opacity:.5;cursor:not-allowed}
        .lc-submit::before{content:'';position:absolute;top:0;left:-100%;width:100%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.25),transparent);transition:left .5s}
        .lc-submit:not(:disabled):hover::before{left:100%}
        .lc-submit:not(:disabled):hover{transform:translateY(-2px);box-shadow:0 0 45px rgba(0,210,255,0.6)}
        .lc-spinner{width:16px;height:16px;border:2px solid rgba(2,11,24,0.4);border-top-color:#020b18;border-radius:50%;animation:spin .7s linear infinite}
        @keyframes spin{to{transform:rotate(360deg)}}
        .lc-divider{display:flex;align-items:center;gap:1rem;margin-bottom:1.5rem}
        .lc-div-line{flex:1;height:1px;background:rgba(0,210,255,0.1)}
        .lc-div-txt{font-size:.75rem;letter-spacing:2px;color:rgba(255,255,255,0.2);text-transform:uppercase}
        .lc-socials{display:flex;gap:.8rem;margin-bottom:2rem}
        .lc-social{flex:1;padding:.7rem;border:1px solid rgba(0,210,255,0.15);border-radius:8px;background:rgba(0,0,0,0.2);color:rgba(255,255,255,0.6);font-size:.8rem;letter-spacing:1px;cursor:pointer;transition:all .3s;display:flex;align-items:center;justify-content:center;gap:6px;font-family:'Rajdhani',sans-serif}
        .lc-social:hover{border-color:rgba(0,210,255,0.4);background:rgba(0,210,255,0.06);color:white;transform:translateY(-2px)}
        .lc-signup{text-align:center;font-size:.9rem;color:rgba(255,255,255,0.3);letter-spacing:.5px}
        .lc-signup a{color:var(--cyan);text-decoration:none;font-weight:600;letter-spacing:1px;transition:all .3s}
        .lc-signup a:hover{text-shadow:0 0 10px rgba(0,210,255,0.6)}
        @keyframes fadeUp{from{opacity:0;transform:translateY(25px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeDown{from{opacity:0;transform:translateY(-20px)}to{opacity:1;transform:translateY(0)}}
      `}</style>

      <canvas ref={canvasRef} className="lc-canvas" />
      <div className="lc-scanlines" />
      <div className="lc-glow" style={{ left: mousePos.x, top: mousePos.y }} />

      <div className="lc-page">
        {/* ── LOGO (image instead of emoji) ── */}
        <Link to="/" className="lc-logo">
          <div className="lc-logo-img-wrap">
            <img src="/logo.png" alt="logo" className="lc-logo-img" />
          </div>
          DigiCert
        </Link>

        <div className="lc-card">
          <div className="lc-corner" />
          <div className="lc-badge"><div className="lc-dot" /> Secure Access Portal</div>
          <h2 className="lc-title">Welcome <span>Back</span></h2>
          <p className="lc-sub">Sign in to your DigiCert account</p>

          <form onSubmit={handleSubmit}>
            <div className="lc-field">
              <label className="lc-label">Email Address</label>
              <div className="lc-wrap">
                <span className="lc-icon">✉️</span>
                <input className="lc-input" type="email" placeholder="you@example.com"
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocused("email")} onBlur={() => setFocused("")} />
                <div className="lc-line" style={{ width: focused === "email" ? "100%" : "0%" }} />
              </div>
            </div>
            <div className="lc-field">
              <label className="lc-label">Password</label>
              <div className="lc-wrap">
                <span className="lc-icon">🔑</span>
                <input className="lc-input" type={showPass ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocused("password")} onBlur={() => setFocused("")} />
                <div className="lc-line" style={{ width: focused === "password" ? "100%" : "0%" }} />
                <button className="lc-eye" type="button" onClick={() => setShowPass(!showPass)}>
                  {showPass ? "🙈" : "👁️"}
                </button>
              </div>
            </div>
            {error && <div className="lc-error">⚠️ {error}</div>}
            <Link to="/forgot-password" className="lc-forgot">Forgot password?</Link>
            <button className="lc-submit" type="submit" disabled={loading}>
              {loading ? <><div className="lc-spinner" /> Authenticating...</> : <>⚡ Sign In</>}
            </button>
          </form>

          <div className="lc-divider">
            <div className="lc-div-line" /><span className="lc-div-txt">or continue with</span><div className="lc-div-line" />
          </div>
          <div className="lc-socials">
            <button className="lc-social">🔵 Google</button>
            <button className="lc-social">⬛ GitHub</button>
            <button className="lc-social">🔷 Microsoft</button>
          </div>
          <p className="lc-signup">Don't have an account? <Link to="/register">Create one →</Link></p>
        </div>
      </div>
    </>
  );
}

export default Login;