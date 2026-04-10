import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import api, { downloadPublicCertificate } from "../../services/api";

const STATUS_STYLE = {
  issued:     { bg:"rgba(0,255,136,0.1)",   color:"#00ff88", border:"rgba(0,255,136,0.3)",   label:"✅ Valid Certificate", display:"Valid" },
  approved:   { bg:"rgba(0,210,255,0.1)",   color:"#00d2ff", border:"rgba(0,210,255,0.3)",   label:"✅ Approved — Not Yet Issued", display:"Approved" },
  pending:    { bg:"rgba(255,170,0,0.1)",   color:"#ffaa00", border:"rgba(255,170,0,0.3)",   label:"⏳ Pending Verification", display:"Pending" },
  rejected:   { bg:"rgba(255,77,77,0.1)",   color:"#ff4d4d", border:"rgba(255,77,77,0.3)",   label:"❌ Certificate Rejected", display:"Rejected" },
  revoked:    { bg:"rgba(255,100,0,0.1)",   color:"#ff6400", border:"rgba(255,100,0,0.4)",   label:"🚫 Certificate Revoked", display:"Revoked" },
  correction: { bg:"rgba(255,107,157,0.1)", color:"#ff6b9d", border:"rgba(255,107,157,0.3)", label:"✏️ Under Correction", display:"Correction" },
};

const VerifyCertificate = () => {
  const [searchParams]          = useSearchParams();
  const [certNum, setCertNum]   = useState(searchParams.get("cert") || "");
  const [result, setResult]     = useState(null);
  const [loading, setLoading]   = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError]       = useState("");
  const [visible, setVisible]   = useState(false);
  const [mousePos, setMousePos] = useState({ x:0, y:0 });
  const canvasRef               = useRef(null);

  useEffect(() => {
    setTimeout(() => setVisible(true), 50);
    if (searchParams.get("cert")) handleVerify(searchParams.get("cert"));
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    const pts = Array.from({ length: 50 }, () => ({
      x:Math.random()*canvas.width, y:Math.random()*canvas.height,
      r:Math.random()*1.5+.5, dx:(Math.random()-.5)*.3, dy:(Math.random()-.5)*.3,
      alpha:Math.random()*.35+.08,
    }));
    let id;
    const draw = () => {
      ctx.clearRect(0,0,canvas.width,canvas.height);
      pts.forEach(p=>{
        p.x+=p.dx; p.y+=p.dy;
        if(p.x<0||p.x>canvas.width) p.dx*=-1;
        if(p.y<0||p.y>canvas.height) p.dy*=-1;
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle=`rgba(0,210,255,${p.alpha})`; ctx.fill();
      });
      for(let i=0;i<pts.length;i++) for(let j=i+1;j<pts.length;j++){
        const d=Math.hypot(pts[i].x-pts[j].x,pts[i].y-pts[j].y);
        if(d<100){ctx.beginPath();ctx.moveTo(pts[i].x,pts[i].y);ctx.lineTo(pts[j].x,pts[j].y);
          ctx.strokeStyle=`rgba(0,210,255,${.1*(1-d/100)})`;ctx.lineWidth=.5;ctx.stroke();}
      }
      id=requestAnimationFrame(draw);
    };
    draw();
    const onR=()=>{canvas.width=window.innerWidth;canvas.height=window.innerHeight;};
    window.addEventListener("resize",onR);
    return()=>{cancelAnimationFrame(id);window.removeEventListener("resize",onR);};
  }, []);

  useEffect(() => {
    const h=(e)=>setMousePos({x:e.clientX,y:e.clientY});
    window.addEventListener("mousemove",h);
    return()=>window.removeEventListener("mousemove",h);
  }, []);

  const handleVerify = async (num) => {
    const query = (num || certNum).trim();
    if (!query) { setError("Please enter a certificate number."); return; }
    setLoading(true); setError(""); setResult(null);
    try {
      const res = await api.get(`/certificates/verify/${query}`);
      setResult(res.data);
    } catch (err) {
      if (err?.response?.status === 404) setError("❌ Certificate not found. Please check the number.");
      else setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!result || (!result.certNumber && !result.certificateId)) return;
    const identifier = result.certNumber || result.certificateId;
    setDownloading(true);
    try {
      const blob = await downloadPublicCertificate(identifier);
      const url  = window.URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href     = url;
      a.download = `DigiCert_${identifier}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download failed:", err);
      alert("Failed to download PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  const status = result?.status?.toLowerCase();
  const sc = result ? (STATUS_STYLE[status] || STATUS_STYLE.pending) : null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;600&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        body{background:#020b18;font-family:'Rajdhani',sans-serif;min-height:100vh}
        .vc-canvas{position:fixed;inset:0;pointer-events:none;z-index:0}
        .vc-scanlines{position:fixed;inset:0;pointer-events:none;z-index:1;background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,.03) 2px,rgba(0,0,0,.03) 4px)}
        .vc-glow{position:fixed;width:300px;height:300px;border-radius:50%;background:radial-gradient(circle,rgba(0,210,255,.05) 0%,transparent 70%);pointer-events:none;z-index:1;transform:translate(-50%,-50%);transition:left .08s,top .08s}
        .vc-page{position:relative;z-index:2;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem}
        .vc-wrap{width:100%;max-width:560px;opacity:0;transform:translateY(16px);transition:opacity .5s,transform .5s}
        .vc-wrap.visible{opacity:1;transform:none}
        .vc-logo{font-family:'Orbitron',sans-serif;font-size:1.2rem;font-weight:900;letter-spacing:3px;background:linear-gradient(90deg,#00d2ff,#0062ff);-webkit-background-clip:text;-webkit-text-fill-color:transparent;text-decoration:none;display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:2rem;filter:drop-shadow(0 0 10px rgba(0,210,255,.4))}
        .vc-logo-img-wrap{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;background:#000;border-radius:6px;flex-shrink:0}
        .vc-logo-img{width:30px;height:30px;object-fit:contain;mix-blend-mode:screen}
        .vc-card{background:rgba(0,210,255,.03);border:1px solid rgba(0,210,255,.15);border-radius:20px;overflow:hidden;backdrop-filter:blur(20px)}
        .vc-card::before{content:'';display:block;height:2px;background:linear-gradient(90deg,transparent,#00d2ff,#a78bfa,transparent)}
        .vc-card-body{padding:2.2rem}
        .vc-icon{width:70px;height:70px;border-radius:50%;margin:0 auto 1.2rem;background:rgba(0,210,255,.06);border:1px solid rgba(0,210,255,.2);display:flex;align-items:center;justify-content:center;font-size:1.8rem;animation:float 3s ease-in-out infinite}
        @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
        .vc-title{font-family:'Orbitron',sans-serif;font-size:1.3rem;font-weight:900;color:white;text-align:center;margin-bottom:.4rem;letter-spacing:1px}
        .vc-title span{background:linear-gradient(90deg,#00d2ff,#a78bfa);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
        .vc-sub{text-align:center;color:rgba(160,210,240,.45);font-size:.88rem;margin-bottom:1.8rem}
        .vc-search{display:flex;gap:.7rem;margin-bottom:1.2rem}
        .vc-input{flex:1;padding:.85rem 1.1rem;background:rgba(0,0,0,.3);border:1px solid rgba(0,210,255,.18);border-radius:12px;color:white;font-family:'Orbitron',sans-serif;font-size:.8rem;letter-spacing:2px;outline:none;transition:all .3s}
        .vc-input::placeholder{color:rgba(255,255,255,.2);font-size:.75rem;letter-spacing:1px}
        .vc-input:focus{border-color:#00d2ff;background:rgba(0,210,255,.05);box-shadow:0 0 0 3px rgba(0,210,255,.1)}
        .vc-btn{padding:.85rem 1.4rem;border-radius:12px;border:none;background:linear-gradient(135deg,#00d2ff,#0062ff);color:#020b18;font-family:'Orbitron',sans-serif;font-size:.75rem;font-weight:700;letter-spacing:1.5px;cursor:pointer;transition:all .3s;box-shadow:0 0 20px rgba(0,210,255,.3);display:flex;align-items:center;gap:6px;white-space:nowrap}
        .vc-btn:hover{transform:translateY(-2px);box-shadow:0 0 35px rgba(0,210,255,.5)}
        .vc-btn:disabled{opacity:.5;cursor:not-allowed;transform:none!important}
        .vc-spinner{width:14px;height:14px;border:2px solid rgba(2,11,24,.4);border-top-color:#020b18;border-radius:50%;animation:spin .7s linear infinite}
        @keyframes spin{to{transform:rotate(360deg)}}
        .vc-error{display:flex;align-items:center;gap:8px;padding:.75rem 1rem;background:rgba(255,77,77,.08);border:1px solid rgba(255,77,77,.25);border-radius:10px;color:#ff6b6b;font-size:.85rem;margin-bottom:1rem;animation:fadeUp .3s ease both}
        .vc-result{animation:fadeUp .5s ease both;margin-top:.5rem}
        .vc-result-status{display:flex;align-items:center;justify-content:center;gap:8px;padding:.85rem 1.2rem;border-radius:12px;font-family:'Orbitron',sans-serif;font-size:.78rem;font-weight:700;letter-spacing:2px;text-align:center;margin-bottom:1.2rem}
        .vc-btn-download{padding:1rem 1.4rem;border-radius:12px;border:none;background:linear-gradient(135deg,#002a4d,#004080);border:1px solid #00d2ff;color:#00d2ff;font-family:'Orbitron',sans-serif;font-size:.85rem;font-weight:700;letter-spacing:1.5px;cursor:pointer;transition:all .3s;box-shadow:0 0 15px rgba(0,210,255,.15);display:flex;align-items:center;gap:8px;white-space:nowrap;margin-top:1.5rem;width:100%;justify-content:center}
        .vc-btn-download:hover{transform:translateY(-2px);background:linear-gradient(135deg,#00d2ff,#0062ff);color:#020b18;box-shadow:0 0 30px rgba(0,210,255,.4)}
        .vc-btn-download:disabled{opacity:.5;cursor:not-allowed;transform:none!important}
        .vc-revoked-box{background:rgba(255,100,0,0.06);border:1px solid rgba(255,100,0,0.3);border-radius:12px;padding:1rem 1.2rem;margin-bottom:1.2rem;text-align:center}
        .vc-revoked-box-title{font-family:'Orbitron',sans-serif;font-size:.72rem;color:#ff6400;letter-spacing:2px;margin-bottom:.4rem}
        .vc-revoked-box-txt{font-size:.8rem;color:rgba(255,160,100,.65);line-height:1.5}
        .vc-cert-card{background:rgba(0,0,0,.2);border-radius:14px;overflow:hidden;border:1px solid rgba(0,210,255,.1)}
        .vc-cert-card-top{height:2px}
        .vc-cert-card-body{padding:1.4rem}
        .vc-cert-grid{display:grid;grid-template-columns:1fr 1fr;gap:.7rem}
        @media(max-width:460px){.vc-cert-grid{grid-template-columns:1fr}}
        .vc-cert-field{background:rgba(0,0,0,.2);border:1px solid rgba(0,210,255,.07);border-radius:8px;padding:.65rem .9rem}
        .vc-cert-label{font-size:.58rem;letter-spacing:2px;text-transform:uppercase;color:rgba(0,210,255,.35);font-family:'Orbitron',sans-serif;margin-bottom:3px}
        .vc-cert-val{font-size:.88rem;color:rgba(200,230,255,.85);font-family:'Rajdhani',sans-serif;word-wrap:break-word;word-break:break-all}
        .vc-verify-stamp{display:flex;align-items:center;justify-content:center;gap:8px;padding:.7rem;margin-top:1.2rem;background:rgba(0,255,136,.05);border:1px solid rgba(0,255,136,.2);border-radius:10px;font-family:'Orbitron',sans-serif;font-size:.65rem;color:rgba(0,255,136,.7);letter-spacing:2px}
        .vc-divider{display:flex;align-items:center;gap:1rem;margin:1.5rem 0}
        .vc-div-line{flex:1;height:1px;background:rgba(0,210,255,.08)}
        .vc-div-txt{font-size:.68rem;letter-spacing:2px;color:rgba(255,255,255,.2);text-transform:uppercase;font-family:'Orbitron',sans-serif}
        .vc-back{display:block;text-align:center;font-size:.8rem;color:rgba(0,210,255,.45);text-decoration:none;letter-spacing:1px;transition:color .3s}
        .vc-back:hover{color:#00d2ff}
        @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
      `}</style>

      <canvas ref={canvasRef} className="vc-canvas" />
      <div className="vc-scanlines" />
      <div className="vc-glow" style={{ left:mousePos.x, top:mousePos.y }} />

      <div className="vc-page">
        <div className={`vc-wrap ${visible ? "visible" : ""}`}>
          <a href="/" className="vc-logo">
            <div className="vc-logo-img-wrap">
              <img src="/logo.png" alt="logo" className="vc-logo-img" />
            </div>
            DigiCert
          </a>

          <div className="vc-card">
            <div className="vc-card-body">
              <div className="vc-icon">🔍</div>
              <div className="vc-title">Verify <span>Certificate</span></div>
              <p className="vc-sub">Enter a certificate number to verify its authenticity</p>

              <div className="vc-search">
                <input className="vc-input" type="text"
                  placeholder="DC-2026-XXXXX"
                  value={certNum}
                  onChange={(e) => setCertNum(e.target.value.toUpperCase())}
                  onKeyDown={(e) => e.key === "Enter" && handleVerify()} />
                <button className="vc-btn" onClick={() => handleVerify()} disabled={loading || !certNum.trim()}>
                  {loading ? <><div className="vc-spinner" /> Verifying...</> : <>🔍 Verify</>}
                </button>
              </div>

              {error && <div className="vc-error">⚠️ {error}</div>}

              {result && (
                <div className="vc-result">
                  <div className="vc-result-status"
                    style={{ background: sc.bg, color: sc.color, border:`1px solid ${sc.border}` }}>
                    {sc.label}
                  </div>

                  {status === "revoked" && (
                    <div className="vc-revoked-box">
                      <div className="vc-revoked-box-title">⚠ THIS CERTIFICATE IS INVALID</div>
                      <div className="vc-revoked-box-txt">
                        This certificate has been revoked by the issuing authority and should not be accepted.
                        {result.rejectionReason && (
                          <><br /><span style={{color:"rgba(255,150,100,0.85)"}}>Reason: {result.rejectionReason}</span></>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="vc-cert-card">
                    <div className="vc-cert-card-top"
                      style={{ background:`linear-gradient(90deg,transparent,${sc.color},transparent)` }} />
                    <div className="vc-cert-card-body">
                      <div className="vc-cert-grid">
                        {[
                          { label:"User ID",         val: result.userId        || result.user || "—" },
                          { label:"Certificate ID",  val: result._id           || result.certificateId || "—" },
                          { label:"Cert Number",     val: result.certNumber    || "—" },
                          { label:"Student Name",    val: result.studentName   || "—" },
                          { label:"Course Name",     val: result.courseName    || "—" },
                          { label:"Completion Date", val: result.completionDate ? new Date(result.completionDate).toLocaleDateString("en-GB") : "—" },
                          { label:"Issued Date",     val: result.issueDate     ? new Date(result.issueDate).toLocaleDateString("en-GB")     : "—" },
                          { label:"Institution",     val: result.institution   || "DigiCert Institute" },
                          { label:"Status",          val: sc?.display?.toUpperCase() || result.status?.toUpperCase() || "—" },
                          { label:"Instructor Name", val: result.instructorName || "—" },
                          { label:"Issued By",       val: result.issuedBy      || "DigiCert Authority" },
                        ].map((f,i) => (
                          <div className="vc-cert-field" key={i}>
                            <div className="vc-cert-label">{f.label}</div>
                            <div className="vc-cert-val"
                              style={ f.label === "Status" ? { color: sc.color, fontFamily:"'Orbitron',sans-serif", fontSize:".75rem", letterSpacing:"1px" } : {} }>
                              {f.val}
                            </div>
                          </div>
                        ))}
                      </div>

                      {status === "issued" && (
                        <>
                          <div className="vc-verify-stamp">
                            ✅ VERIFIED · AUTHENTIC CERTIFICATE · DIGICERT
                          </div>
                          <button
                            className="vc-btn-download"
                            onClick={handleDownload}
                            disabled={downloading}
                          >
                            {downloading ? (
                              <><div className="vc-spinner" style={{borderColor:"rgba(0,210,255,0.4)",borderTopColor:"#00d2ff"}} /> Generating PDF...</>
                            ) : (
                              <>⬇️ Download PDF</>
                            )}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="vc-divider">
                <div className="vc-div-line" />
                <span className="vc-div-txt">or</span>
                <div className="vc-div-line" />
              </div>
              <a href="/login" className="vc-back">← Back to Sign In</a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default VerifyCertificate;