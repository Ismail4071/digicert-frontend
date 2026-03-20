import { useState, useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { verifyCertificate } from "../../services/api";

const VerifyCertificate = () => {
  const [searchParams]      = useSearchParams();
  const [certNumber, setCertNumber] = useState(searchParams.get("cert") || "");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState("");
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const canvasRef = useRef(null);

  // Particle canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const particles = Array.from({ length: 50 }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      r: Math.random() * 1.2 + 0.3,
      dx: (Math.random() - 0.5) * 0.3, dy: (Math.random() - 0.5) * 0.3,
      alpha: Math.random() * 0.3 + 0.1,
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

  // Auto-verify if ?cert= param present
  useEffect(() => {
    if (searchParams.get("cert")) handleVerify(searchParams.get("cert"));
  }, []);

  const handleVerify = async (num) => {
    const cn = (num || certNumber).trim();
    if (!cn) { setError("Please enter a certificate number."); return; }
    setLoading(true); setError(""); setResult(null);
    try {
      const data = await verifyCertificate(cn);
      setResult(data);
    } catch (err) {
      setError(err?.response?.data?.message || "Certificate not found.");
    } finally {
      setLoading(false);
    }
  };

  const status = result?.status?.toLowerCase();

  const STATUS_CONFIG = {
    issued:   { color:"#00ff88", bg:"rgba(0,255,136,0.08)",  border:"rgba(0,255,136,0.3)",  icon:"✅", label:"VALID CERTIFICATE",   desc:"This certificate is authentic and valid." },
    approved: { color:"#00d2ff", bg:"rgba(0,210,255,0.08)",  border:"rgba(0,210,255,0.3)",  icon:"✅", label:"APPROVED",            desc:"This certificate has been approved." },
    revoked:  { color:"#ff6400", bg:"rgba(255,100,0,0.08)",  border:"rgba(255,100,0,0.35)", icon:"🚫", label:"CERTIFICATE REVOKED", desc:"This certificate has been revoked and is no longer valid." },
    rejected: { color:"#ff4d4d", bg:"rgba(255,77,77,0.08)",  border:"rgba(255,77,77,0.3)",  icon:"❌", label:"REJECTED",            desc:"This certificate request was rejected." },
    pending:  { color:"#ffaa00", bg:"rgba(255,170,0,0.08)",  border:"rgba(255,170,0,0.3)",  icon:"⏳", label:"PENDING VERIFICATION", desc:"This certificate is awaiting verification." },
    correction:{ color:"#ff6b9d",bg:"rgba(255,107,157,0.08)",border:"rgba(255,107,157,0.3)",icon:"✏️", label:"UNDER CORRECTION",    desc:"This certificate is under correction review." },
  };

  const sc = STATUS_CONFIG[status] || STATUS_CONFIG.pending;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;600&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        :root{--cyan:#00d2ff;--blue:#0062ff;--dark:#020b18}
        body{background:var(--dark);font-family:'Rajdhani',sans-serif}
        .vc-canvas{position:fixed;inset:0;pointer-events:none;z-index:0}
        .vc-scanlines{position:fixed;inset:0;pointer-events:none;z-index:1;background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.03) 2px,rgba(0,0,0,0.03) 4px)}
        .vc-glow{position:fixed;width:300px;height:300px;border-radius:50%;background:radial-gradient(circle,rgba(0,210,255,0.05) 0%,transparent 70%);pointer-events:none;z-index:1;transform:translate(-50%,-50%);transition:left .08s,top .08s}
        .vc-page{position:relative;z-index:2;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem}

        /* LOGO */
        .vc-logo{font-family:'Orbitron',sans-serif;font-size:1.2rem;font-weight:900;letter-spacing:3px;background:linear-gradient(90deg,var(--cyan),var(--blue));-webkit-background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 10px rgba(0,210,255,0.5));text-decoration:none;display:flex;align-items:center;gap:8px;margin-bottom:2.5rem;animation:fadeDown .5s ease both}
        .vc-logo-img-wrap{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;background:#000;border-radius:7px;flex-shrink:0}
        .vc-logo-img{width:32px;height:32px;object-fit:contain;mix-blend-mode:screen;filter:drop-shadow(0 0 6px rgba(0,210,255,0.7))}

        /* CARD */
        .vc-card{width:100%;max-width:500px;background:rgba(0,210,255,0.02);border:1px solid rgba(0,210,255,0.15);border-radius:20px;overflow:hidden;animation:fadeUp .6s .1s ease both;backdrop-filter:blur(20px)}
        .vc-card::before{content:'';display:block;height:2px;background:linear-gradient(90deg,transparent,var(--cyan),var(--blue),transparent)}

        /* HEADER */
        .vc-card-hd{padding:2rem 2rem 1.5rem;text-align:center;border-bottom:1px solid rgba(0,210,255,0.07)}
        .vc-icon-wrap{width:64px;height:64px;border-radius:50%;margin:0 auto .8rem;background:rgba(0,210,255,0.06);border:1px solid rgba(0,210,255,0.2);display:flex;align-items:center;justify-content:center;font-size:1.8rem;box-shadow:0 0 20px rgba(0,210,255,0.15)}
        .vc-title{font-family:'Orbitron',sans-serif;font-size:1.1rem;font-weight:900;color:white;letter-spacing:1px;margin-bottom:.3rem}
        .vc-title span{background:linear-gradient(90deg,var(--cyan),var(--blue));-webkit-background-clip:text;-webkit-text-fill-color:transparent}
        .vc-sub{font-size:.82rem;color:rgba(160,210,240,0.4);letter-spacing:.5px}

        /* SEARCH */
        .vc-search{padding:1.5rem 2rem;border-bottom:1px solid rgba(0,210,255,0.07)}
        .vc-input-wrap{display:flex;gap:.7rem}
        .vc-input{flex:1;padding:.85rem 1rem;background:rgba(0,0,0,0.3);border:1px solid rgba(0,210,255,0.15);border-radius:10px;color:white;font-family:'Orbitron',sans-serif;font-size:.78rem;letter-spacing:2px;outline:none;transition:all .3s}
        .vc-input::placeholder{color:rgba(255,255,255,0.2);font-family:'Rajdhani',sans-serif;letter-spacing:1px;font-size:.9rem}
        .vc-input:focus{border-color:var(--cyan);background:rgba(0,210,255,0.05);box-shadow:0 0 0 3px rgba(0,210,255,0.1)}
        .vc-verify-btn{padding:.85rem 1.4rem;border-radius:10px;border:none;background:linear-gradient(135deg,var(--cyan),var(--blue));color:#020b18;font-family:'Orbitron',sans-serif;font-size:.72rem;font-weight:700;letter-spacing:1.5px;cursor:pointer;transition:all .3s;white-space:nowrap;display:flex;align-items:center;gap:6px}
        .vc-verify-btn:hover{transform:translateY(-2px);box-shadow:0 0 25px rgba(0,210,255,0.5)}
        .vc-verify-btn:disabled{opacity:.5;cursor:not-allowed;transform:none}
        .vc-spinner{width:14px;height:14px;border:2px solid rgba(2,11,24,0.4);border-top-color:#020b18;border-radius:50%;animation:spin .7s linear infinite}
        @keyframes spin{to{transform:rotate(360deg)}}

        /* ERROR */
        .vc-error{margin:1rem 2rem 0;padding:.7rem 1rem;background:rgba(255,77,77,0.08);border:1px solid rgba(255,77,77,0.25);border-radius:8px;color:#ff6b6b;font-size:.82rem;display:flex;align-items:center;gap:8px}

        /* RESULT */
        .vc-result{padding:1.5rem 2rem;animation:fadeUp .4s ease both}

        /* STATUS BANNER */
        .vc-status-banner{border-radius:12px;padding:1.1rem 1.3rem;margin-bottom:1.2rem;display:flex;align-items:center;gap:12px}
        .vc-status-icon{font-size:1.6rem;flex-shrink:0}
        .vc-status-label{font-family:'Orbitron',sans-serif;font-size:.82rem;font-weight:900;letter-spacing:2px}
        .vc-status-desc{font-size:.78rem;margin-top:2px;opacity:.7}

        /* REVOKED WARNING */
        .vc-revoked-warning{background:rgba(255,100,0,0.06);border:1px solid rgba(255,100,0,0.3);border-radius:10px;padding:1rem 1.2rem;margin-bottom:1.2rem;text-align:center}
        .vc-revoked-warning-title{font-family:'Orbitron',sans-serif;font-size:.75rem;color:#ff6400;letter-spacing:2px;margin-bottom:.3rem}
        .vc-revoked-warning-txt{font-size:.8rem;color:rgba(255,160,100,0.6)}

        /* CERT DETAILS */
        .vc-cert-num{font-family:'Orbitron',sans-serif;font-size:1rem;letter-spacing:3px;text-align:center;padding:.9rem;background:rgba(0,0,0,0.2);border:1px solid rgba(0,210,255,0.1);border-radius:10px;color:rgba(0,210,255,0.8);margin-bottom:1rem}
        .vc-grid{display:grid;grid-template-columns:1fr 1fr;gap:.7rem}
        .vc-field{background:rgba(0,0,0,0.2);border:1px solid rgba(0,210,255,0.07);border-radius:8px;padding:.65rem .85rem}
        .vc-field-label{font-size:.58rem;letter-spacing:2px;text-transform:uppercase;color:rgba(0,210,255,0.35);font-family:'Orbitron',sans-serif;margin-bottom:3px}
        .vc-field-val{font-size:.88rem;color:rgba(200,230,255,0.8);font-family:'Rajdhani',sans-serif}

        /* FOOTER LINKS */
        .vc-links{padding:1.2rem 2rem;border-top:1px solid rgba(0,210,255,0.07);display:flex;gap:1rem;justify-content:center;flex-wrap:wrap}
        .vc-link{font-size:.75rem;color:rgba(0,210,255,0.4);text-decoration:none;letter-spacing:1px;transition:color .2s;font-family:'Orbitron',sans-serif}
        .vc-link:hover{color:var(--cyan)}

        @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeDown{from{opacity:0;transform:translateY(-15px)}to{opacity:1;transform:translateY(0)}}
      `}</style>

      <canvas ref={canvasRef} className="vc-canvas" />
      <div className="vc-scanlines" />
      <div className="vc-glow" style={{ left: mousePos.x, top: mousePos.y }} />

      <div className="vc-page">
        {/* LOGO */}
        <Link to="/" className="vc-logo">
          <div className="vc-logo-img-wrap">
            <img src="/logo.png" alt="logo" className="vc-logo-img" />
          </div>
          DigiCert
        </Link>

        <div className="vc-card">
          {/* HEADER */}
          <div className="vc-card-hd">
            <div className="vc-icon-wrap">🔍</div>
            <div className="vc-title">Verify <span>Certificate</span></div>
            <div className="vc-sub">Enter a certificate number to verify its authenticity</div>
          </div>

          {/* SEARCH */}
          <div className="vc-search">
            <div className="vc-input-wrap">
              <input className="vc-input"
                placeholder="DC-2026-XXXXX"
                value={certNumber}
                onChange={(e) => setCertNumber(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === "Enter" && handleVerify()}
              />
              <button className="vc-verify-btn" onClick={() => handleVerify()} disabled={loading}>
                {loading ? <><div className="vc-spinner" /> Checking...</> : <>🔍 Verify</>}
              </button>
            </div>
            {error && <div className="vc-error">⚠️ {error}</div>}
          </div>

          {/* RESULT */}
          {result && (
            <div className="vc-result">

              {/* STATUS BANNER */}
              <div className="vc-status-banner"
                style={{ background: sc.bg, border: `1px solid ${sc.border}` }}>
                <span className="vc-status-icon">{sc.icon}</span>
                <div>
                  <div className="vc-status-label" style={{ color: sc.color }}>{sc.label}</div>
                  <div className="vc-status-desc" style={{ color: sc.color }}>{sc.desc}</div>
                </div>
              </div>

              {/* REVOKED SPECIAL WARNING */}
              {status === "revoked" && (
                <div className="vc-revoked-warning">
                  <div className="vc-revoked-warning-title">⚠ THIS CERTIFICATE IS INVALID</div>
                  <div className="vc-revoked-warning-txt">
                    This certificate has been revoked by the issuing authority and should not be accepted.
                    {result.rejectionReason && (
                      <><br />Reason: <span style={{color:"rgba(255,150,100,0.8)"}}>{result.rejectionReason}</span></>
                    )}
                  </div>
                </div>
              )}

              {/* CERT NUMBER */}
              <div className="vc-cert-num">{result.certNumber || certNumber}</div>

              {/* DETAILS GRID */}
              <div className="vc-grid">
                {[
                  { label:"Student Name", val: result.studentName || "—" },
                  { label:"Course",       val: result.courseName  || "—" },
                  { label:"Issue Date",   val: result.issueDate ? new Date(result.issueDate).toLocaleDateString("en-GB") : "—" },
                  { label:"Instructor",   val: result.instructorName || "—" },
                  { label:"Grade",        val: result.grade    || "—" },
                  { label:"Duration",     val: result.duration || "—" },
                  { label:"Status",       val: result.status?.toUpperCase() || "—" },
                  { label:"Issued By",    val: result.issuedBy || "DigiCert" },
                ].map((f, i) => (
                  <div className="vc-field" key={i}
                    style={ f.label === "Status" ? { borderColor: sc.border } : {} }>
                    <div className="vc-field-label">{f.label}</div>
                    <div className="vc-field-val"
                      style={ f.label === "Status" ? { color: sc.color, fontFamily:"'Orbitron',sans-serif", fontSize:".75rem", letterSpacing:"1px" } : {} }>
                      {f.val}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FOOTER LINKS */}
          <div className="vc-links">
            <Link to="/login" className="vc-link">← Back to Sign In</Link>
            <Link to="/"      className="vc-link">Home</Link>
            <Link to="/register" className="vc-link">Create Account</Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default VerifyCertificate;