import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { saveAuth } from "../../utils/auth";
import { loginUser } from "../../services/api";

function AdminLogin() {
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
        ctx.fillStyle = `rgba(167,139,250,${p.alpha})`; ctx.fill();
      });
      for (let i = 0; i < particles.length; i++)
        for (let j = i + 1; j < particles.length; j++) {
          const d = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
          if (d < 110) {
            ctx.beginPath(); ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(167,139,250,${0.1 * (1 - d / 110)})`; ctx.lineWidth = 0.5; ctx.stroke();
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
      if (data.role !== "admin") {
        setError("Access denied. Admin credentials only.");
        return;
      }
      saveAuth(data.token, data.role, data.name);
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err?.response?.data?.message || "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;600&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        :root{--purple:#a78bfa;--dark-purple:#7c3aed;--dark:#020b18;--border:rgba(167,139,250,0.2)}
        body{background:var(--dark);font-family:'Rajdhani',sans-serif;overflow:hidden}

        .al-canvas{position:fixed;inset:0;pointer-events:none;z-index:0}
        .al-scanlines{position:fixed;inset:0;pointer-events:none;z-index:1;background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.03) 2px,rgba(0,0,0,0.03) 4px)}
        .al-glow{position:fixed;width:350px;height:350px;border-radius:50%;background:radial-gradient(circle,rgba(167,139,250,0.07) 0%,transparent 70%);pointer-events:none;z-index:1;transform:translate(-50%,-50%);transition:left .08s,top .08s}

        .al-page{position:relative;z-index:2;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem}

        /* LOGO */
        .al-logo{font-family:'Orbitron',sans-serif;font-size:1.2rem;font-weight:900;letter-spacing:3px;background:linear-gradient(90deg,var(--purple),#c4b5fd);-webkit-background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 12px rgba(167,139,250,0.5));margin-bottom:2rem;text-decoration:none;display:flex;align-items:center;justify-content:center;gap:8px;animation:fadeDown .6s ease both}
        .al-logo-img-wrap{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;background:#000;border-radius:8px;flex-shrink:0}
        .al-logo-img{width:34px;height:34px;object-fit:contain;mix-blend-mode:screen;filter:drop-shadow(0 0 8px rgba(167,139,250,0.7))}

        /* CARD */
        .al-card{width:100%;max-width:420px;background:rgba(167,139,250,0.03);border:1px solid var(--border);border-radius:20px;padding:2.8rem 2.5rem;position:relative;overflow:hidden;animation:fadeUp .7s .1s ease both;backdrop-filter:blur(20px)}
        .al-card::before{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,var(--purple),#c4b5fd,transparent)}
        .al-corner{position:absolute;top:0;right:0;width:70px;height:70px;background:linear-gradient(225deg,rgba(167,139,250,0.1),transparent);clip-path:polygon(100% 0,0 0,100% 100%)}

        /* ADMIN BADGE */
        .al-badge{display:inline-flex;align-items:center;gap:7px;padding:.3rem 1rem;border:1px solid rgba(167,139,250,0.3);border-radius:50px;font-size:.7rem;letter-spacing:2.5px;text-transform:uppercase;color:var(--purple);background:rgba(167,139,250,0.06);margin-bottom:1.2rem}
        .al-dot{width:6px;height:6px;border-radius:50%;background:var(--purple);animation:pulse 1.5s infinite}
        @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(1.5)}}

        .al-title{font-family:'Orbitron',sans-serif;font-size:1.5rem;font-weight:900;color:white;margin-bottom:.4rem;letter-spacing:1px}
        .al-title span{background:linear-gradient(90deg,var(--purple),#c4b5fd);background-size:200%;-webkit-background-clip:text;-webkit-text-fill-color:transparent;animation:shimmer 3s linear infinite}
        @keyframes shimmer{0%{background-position:0%}100%{background-position:200%}}
        .al-sub{color:rgba(167,139,250,0.4);font-size:.88rem;margin-bottom:2rem;letter-spacing:.5px}

        /* RESTRICTED WARNING */
        .al-restricted{display:flex;align-items:center;gap:8px;padding:.65rem 1rem;background:rgba(167,139,250,0.06);border:1px solid rgba(167,139,250,0.15);border-radius:8px;margin-bottom:1.5rem;font-size:.75rem;color:rgba(167,139,250,0.6);letter-spacing:1px;font-family:'Orbitron',sans-serif}

        /* FIELDS */
        .al-field{position:relative;margin-bottom:1.2rem}
        .al-label{display:block;font-size:.72rem;letter-spacing:2px;text-transform:uppercase;color:rgba(167,139,250,0.6);margin-bottom:.5rem;font-family:'Orbitron',sans-serif;font-weight:400}
        .al-wrap{position:relative}
        .al-icon{position:absolute;left:14px;top:50%;transform:translateY(-50%);font-size:1rem;opacity:.5;pointer-events:none}
        .al-input{width:100%;padding:.85rem 1rem .85rem 2.8rem;background:rgba(0,0,0,0.3);border:1px solid rgba(167,139,250,0.15);border-radius:10px;color:white;font-family:'Rajdhani',sans-serif;font-size:1rem;letter-spacing:.5px;outline:none;transition:all .3s}
        .al-input::placeholder{color:rgba(255,255,255,.2)}
        .al-input:focus{border-color:var(--purple);background:rgba(167,139,250,0.05);box-shadow:0 0 0 3px rgba(167,139,250,0.1)}
        .al-line{position:absolute;bottom:-1px;left:0;height:1px;width:0%;background:linear-gradient(90deg,var(--purple),#c4b5fd);border-radius:1px;transition:width .4s}
        .al-eye{position:absolute;right:12px;top:50%;transform:translateY(-50%);cursor:pointer;font-size:1rem;opacity:.4;transition:opacity .3s;background:none;border:none;color:white;padding:4px}
        .al-eye:hover{opacity:.9}

        .al-error{display:flex;align-items:center;gap:8px;padding:.7rem 1rem;margin-bottom:1rem;background:rgba(255,77,77,0.08);border:1px solid rgba(255,77,77,0.3);border-radius:8px;color:#ff6b6b;font-size:.85rem;animation:fadeUp .3s ease both}

        /* SUBMIT */
        .al-submit{width:100%;padding:1rem;border:none;border-radius:10px;font-family:'Orbitron',sans-serif;font-size:.85rem;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:white;background:linear-gradient(135deg,var(--purple),var(--dark-purple));cursor:pointer;position:relative;overflow:hidden;transition:all .3s;box-shadow:0 0 25px rgba(167,139,250,0.3);margin-bottom:1.5rem;display:flex;align-items:center;justify-content:center;gap:8px}
        .al-submit:disabled{opacity:.5;cursor:not-allowed}
        .al-submit::before{content:'';position:absolute;top:0;left:-100%;width:100%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.15),transparent);transition:left .5s}
        .al-submit:not(:disabled):hover::before{left:100%}
        .al-submit:not(:disabled):hover{transform:translateY(-2px);box-shadow:0 0 40px rgba(167,139,250,0.5)}
        .al-spinner{width:16px;height:16px;border:2px solid rgba(255,255,255,0.3);border-top-color:white;border-radius:50%;animation:spin .7s linear infinite}
        @keyframes spin{to{transform:rotate(360deg)}}

        .al-back{text-align:center;font-size:.82rem;color:rgba(167,139,250,0.35);letter-spacing:.5px}
        .al-back a{color:var(--purple);text-decoration:none;transition:all .3s}
        .al-back a:hover{text-shadow:0 0 10px rgba(167,139,250,0.6)}

        @keyframes fadeUp{from{opacity:0;transform:translateY(25px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeDown{from{opacity:0;transform:translateY(-20px)}to{opacity:1;transform:translateY(0)}}
      `}</style>

      <canvas ref={canvasRef} className="al-canvas" />
      <div className="al-scanlines" />
      <div className="al-glow" style={{ left: mousePos.x, top: mousePos.y }} />

      <div className="al-page">
        {/* LOGO */}
        <Link to="/" className="al-logo">
          <div className="al-logo-img-wrap">
            <img src="/logo.png" alt="logo" className="al-logo-img" />
          </div>
          DigiCert
        </Link>

        <div className="al-card">
          <div className="al-corner" />

          <div className="al-badge"><div className="al-dot" /> Admin Portal</div>
          <h2 className="al-title">Admin <span>Access</span></h2>
          <p className="al-sub">Restricted to authorized administrators only</p>

          {/* WARNING */}
          <div className="al-restricted">
            🔒 Unauthorized access is strictly prohibited
          </div>

          <form onSubmit={handleSubmit}>
            <div className="al-field">
              <label className="al-label">Admin Email</label>
              <div className="al-wrap">
                <span className="al-icon">✉️</span>
                <input className="al-input" type="email" placeholder="admin@digicert.com"
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocused("email")} onBlur={() => setFocused("")} />
                <div className="al-line" style={{ width: focused === "email" ? "100%" : "0%" }} />
              </div>
            </div>

            <div className="al-field">
              <label className="al-label">Password</label>
              <div className="al-wrap">
                <span className="al-icon">🔑</span>
                <input className="al-input" type={showPass ? "text" : "password"}
                  placeholder="Enter admin password"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocused("password")} onBlur={() => setFocused("")} />
                <div className="al-line" style={{ width: focused === "password" ? "100%" : "0%" }} />
                <button className="al-eye" type="button" onClick={() => setShowPass(!showPass)}>
                  {showPass ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            {error && <div className="al-error">⚠️ {error}</div>}

            <button className="al-submit" type="submit" disabled={loading}>
              {loading
                ? <><div className="al-spinner" /> Authenticating...</>
                : <>🛡 Admin Sign In</>}
            </button>
          </form>

          <p className="al-back">
            Not an admin? <Link to="/login">User Login →</Link>
          </p>
        </div>
      </div>
    </>
  );
}

export default AdminLogin;