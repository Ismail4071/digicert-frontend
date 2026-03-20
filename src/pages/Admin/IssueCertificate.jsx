import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { getAllRequests, issueCertificate } from "../../services/api";

const IssueCertificate = () => {
  const [searchParams]              = useSearchParams();
  const navigate                    = useNavigate();
  const preselectedId               = searchParams.get("id");

  const [approvedCerts, setApproved] = useState([]);
  const [selected, setSelected]      = useState(null);
  const [loading, setLoading]        = useState(true);
  const [issuing, setIssuing]        = useState(false);
  const [visible, setVisible]        = useState(false);
  const [step, setStep]              = useState(1); // 1=select, 2=fill, 3=success
  const [issuedData, setIssuedData]  = useState(null);
  const [toast, setToast]            = useState(null);

  const [form, setForm] = useState({
    certificateNumber: "",
    issueDate:         "",
    grade:             "",
    score:             "",
    duration:          "",
    instructorName:    "",
    remarks:           "",
  });
  const [errors, setErrors] = useState({});

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ── Fetch approved certs ──
  const fetchApproved = useCallback(async () => {
    setLoading(true);
    try {
      const all = await getAllRequests();
      const approved = all.filter((r) => r.status === "approved");
      setApproved(approved);

      // Auto-select if ?id= param present
      if (preselectedId) {
        const match = approved.find((r) => r._id === preselectedId);
        if (match) { setSelected(match); setStep(2); generateCertNumber(match); }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [preselectedId]);

  useEffect(() => {
    setTimeout(() => setVisible(true), 50);
    fetchApproved();
  }, [fetchApproved]);

  // ── Auto generate cert number ──
  const generateCertNumber = (cert) => {
    const prefix = "DC";
    const year   = new Date().getFullYear();
    const rand   = Math.floor(Math.random() * 90000) + 10000;
    const num    = `${prefix}-${year}-${rand}`;
    setForm((p) => ({
      ...p,
      certificateNumber: num,
      issueDate: new Date().toISOString().split("T")[0],
    }));
  };

  const update = (field, val) => {
    setForm((p) => ({ ...p, [field]: val }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.certificateNumber.trim()) e.certificateNumber = "Required";
    if (!form.issueDate)                e.issueDate         = "Required";
    if (!form.instructorName.trim())    e.instructorName    = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSelectCert = (cert) => {
    setSelected(cert);
    generateCertNumber(cert);
    setStep(2);
  };

  const handleIssue = async () => {
    if (!validate()) return;
    setIssuing(true);
    try {
      const result = await issueCertificate(selected._id, {
        certificateNumber: form.certificateNumber,
        issueDate:         form.issueDate,
        grade:             form.grade,
        score:             form.score,
        duration:          form.duration,
        instructorName:    form.instructorName,
        remarks:           form.remarks,
      });
      setIssuedData({ ...selected, ...form });
      setStep(3);
      showToast(`🎓 Certificate issued for ${selected.studentName}`);
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to issue. Try again.", "error");
    } finally {
      setIssuing(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;600&display=swap');

        .ic-wrap{opacity:0;transform:translateY(16px);transition:opacity .5s,transform .5s;max-width:760px}
        .ic-wrap.visible{opacity:1;transform:none}

        /* TOAST */
        .ic-toast{position:fixed;top:80px;right:1.5rem;z-index:999;padding:.8rem 1.4rem;border-radius:12px;font-family:'Orbitron',sans-serif;font-size:.72rem;letter-spacing:1.5px;animation:slideIn .3s ease both;box-shadow:0 10px 40px rgba(0,0,0,.4)}
        .ic-toast.success{background:rgba(0,255,136,.1);border:1px solid rgba(0,255,136,.3);color:#00ff88}
        .ic-toast.error{background:rgba(255,77,77,.1);border:1px solid rgba(255,77,77,.3);color:#ff6b6b}
        @keyframes slideIn{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:none}}

        /* HEADER */
        .ic-header{margin-bottom:2rem;animation:fadeUp .5s .1s ease both}
        .ic-title{font-family:'Orbitron',sans-serif;font-size:1.3rem;font-weight:900;color:white;letter-spacing:1px}
        .ic-title span{background:linear-gradient(90deg,#00ff88,#00d2ff);background-size:200%;-webkit-background-clip:text;-webkit-text-fill-color:transparent;animation:shimmer 3s linear infinite}
        @keyframes shimmer{0%{background-position:0%}100%{background-position:200%}}
        .ic-sub{font-size:.85rem;color:rgba(160,210,240,.45);margin-top:4px}

        /* STEPS */
        .ic-steps{display:flex;align-items:center;margin-bottom:2rem;animation:fadeUp .5s .15s ease both}
        .ic-step{display:flex;flex-direction:column;align-items:center;gap:5px}
        .ic-step-circle{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:'Orbitron',sans-serif;font-size:.72rem;font-weight:700;border:1px solid rgba(0,255,136,.2);color:rgba(0,255,136,.3);background:rgba(0,0,0,.3);transition:all .4s}
        .ic-step-circle.active{border-color:#00ff88;color:#00ff88;background:rgba(0,255,136,.1);box-shadow:0 0 15px rgba(0,255,136,.2)}
        .ic-step-circle.done{border-color:#00d2ff;color:#00d2ff;background:rgba(0,210,255,.1)}
        .ic-step-label{font-size:.6rem;letter-spacing:1.5px;text-transform:uppercase;color:rgba(255,255,255,.25);font-family:'Orbitron',sans-serif}
        .ic-step-line{flex:1;height:1px;background:rgba(0,255,136,.1);margin:0 8px 18px;transition:background .4s}
        .ic-step-line.done{background:rgba(0,210,255,.3)}

        /* CARD */
        .ic-card{background:rgba(0,255,136,.02);border:1px solid rgba(0,255,136,.1);border-radius:18px;overflow:hidden;animation:fadeUp .5s .2s ease both}
        .ic-card::before{content:'';display:block;height:2px;background:linear-gradient(90deg,transparent,#00ff88,#00d2ff,transparent)}
        .ic-card-body{padding:2rem}

        /* SECTION TITLE */
        .ic-section-title{font-family:'Orbitron',sans-serif;font-size:.65rem;letter-spacing:3px;text-transform:uppercase;color:rgba(0,255,136,.5);margin-bottom:1rem;display:flex;align-items:center;gap:8px}
        .ic-section-line{flex:1;height:1px;background:rgba(0,255,136,.08)}

        /* CERT LIST */
        .ic-cert-list{display:flex;flex-direction:column;gap:.7rem;margin-bottom:1.5rem}
        .ic-cert-item{display:flex;align-items:center;gap:1rem;padding:1rem 1.2rem;border-radius:12px;border:1px solid rgba(0,255,136,.1);background:rgba(0,0,0,.2);cursor:pointer;transition:all .25s;position:relative;overflow:hidden}
        .ic-cert-item:hover{border-color:rgba(0,255,136,.3);background:rgba(0,255,136,.04);transform:translateX(4px)}
        .ic-cert-item.selected{border-color:#00ff88;background:rgba(0,255,136,.06);box-shadow:0 0 20px rgba(0,255,136,.08)}
        .ic-cert-item.selected::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:linear-gradient(180deg,#00ff88,#00d2ff)}
        .ic-cert-icon{font-size:1.5rem;flex-shrink:0}
        .ic-cert-info{flex:1;min-width:0}
        .ic-cert-name{font-family:'Orbitron',sans-serif;font-size:.78rem;font-weight:700;color:rgba(220,240,255,.85);margin-bottom:3px}
        .ic-cert-meta{font-size:.72rem;color:rgba(160,210,240,.4)}
        .ic-cert-radio{width:18px;height:18px;border-radius:50%;border:1px solid rgba(0,255,136,.3);display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:all .25s}
        .ic-cert-radio.checked{border-color:#00ff88;background:rgba(0,255,136,.15)}
        .ic-cert-radio-dot{width:8px;height:8px;border-radius:50%;background:#00ff88}

        /* EMPTY */
        .ic-empty{text-align:center;padding:3rem;color:rgba(160,210,240,.3)}
        .ic-empty-icon{font-size:3rem;margin-bottom:.8rem;opacity:.3}
        .ic-empty-txt{font-family:'Orbitron',sans-serif;font-size:.75rem;letter-spacing:2px;margin-bottom:.4rem}
        .ic-empty-sub{font-size:.82rem;color:rgba(160,210,240,.2)}

        /* SELECTED PREVIEW */
        .ic-preview{display:flex;align-items:center;gap:12px;padding:.9rem 1.1rem;background:rgba(0,255,136,.04);border:1px solid rgba(0,255,136,.18);border-radius:12px;margin-bottom:1.5rem}
        .ic-preview-icon{font-size:1.4rem}
        .ic-preview-name{font-family:'Orbitron',sans-serif;font-size:.8rem;color:rgba(220,240,255,.85)}
        .ic-preview-meta{font-size:.72rem;color:rgba(0,255,136,.5);margin-top:2px}
        .ic-preview-change{margin-left:auto;font-size:.68rem;color:rgba(0,255,136,.45);cursor:pointer;letter-spacing:1px;background:none;border:none;font-family:'Orbitron',sans-serif;transition:color .2s}
        .ic-preview-change:hover{color:#00ff88}

        /* FORM */
        .ic-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
        .ic-grid-3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:1rem}
        @media(max-width:600px){.ic-grid-2,.ic-grid-3{grid-template-columns:1fr}}
        .ic-field{margin-bottom:1.1rem}
        .ic-label{display:block;font-size:.65rem;letter-spacing:2px;text-transform:uppercase;color:rgba(0,255,136,.5);margin-bottom:.4rem;font-family:'Orbitron',sans-serif}
        .ic-wrap-field{position:relative}
        .ic-field-icon{position:absolute;left:13px;top:50%;transform:translateY(-50%);font-size:.9rem;opacity:.4;pointer-events:none}
        .ic-input{width:100%;padding:.8rem 1rem .8rem 2.6rem;background:rgba(0,0,0,.3);border:1px solid rgba(0,255,136,.12);border-radius:10px;color:white;font-family:'Rajdhani',sans-serif;font-size:1rem;outline:none;transition:all .3s}
        .ic-input::placeholder{color:rgba(255,255,255,.2)}
        .ic-input:focus{border-color:#00ff88;background:rgba(0,255,136,.04);box-shadow:0 0 0 3px rgba(0,255,136,.08)}
        .ic-input.error{border-color:rgba(255,77,77,.4)}
        .ic-input-noi{padding-left:1rem}
        textarea.ic-textarea{width:100%;padding:.8rem 1rem;min-height:80px;resize:vertical;background:rgba(0,0,0,.3);border:1px solid rgba(0,255,136,.12);border-radius:10px;color:white;font-family:'Rajdhani',sans-serif;font-size:1rem;outline:none;transition:all .3s}
        textarea.ic-textarea::placeholder{color:rgba(255,255,255,.2)}
        textarea.ic-textarea:focus{border-color:#00ff88;background:rgba(0,255,136,.04);box-shadow:0 0 0 3px rgba(0,255,136,.08)}
        .ic-error-msg{font-size:.7rem;color:#ff6b6b;margin-top:3px}

        /* CERT NUMBER FIELD */
        .ic-cert-num-wrap{display:flex;gap:.6rem}
        .ic-cert-num-input{flex:1;padding:.8rem 1rem;background:rgba(0,0,0,.3);border:1px solid rgba(0,255,136,.12);border-radius:10px;color:#00ff88;font-family:'Orbitron',sans-serif;font-size:.82rem;letter-spacing:2px;outline:none;transition:all .3s}
        .ic-cert-num-input:focus{border-color:#00ff88;box-shadow:0 0 0 3px rgba(0,255,136,.08)}
        .ic-regenerate{padding:.8rem 1rem;border-radius:10px;border:1px solid rgba(0,255,136,.2);background:rgba(0,255,136,.06);color:#00ff88;font-family:'Orbitron',sans-serif;font-size:.65rem;letter-spacing:1px;cursor:pointer;transition:all .25s;white-space:nowrap}
        .ic-regenerate:hover{background:rgba(0,255,136,.12);border-color:rgba(0,255,136,.4)}

        /* ACTIONS */
        .ic-actions{display:flex;gap:.8rem;margin-top:1.5rem;justify-content:flex-end}
        .ic-btn-back{padding:.78rem 1.6rem;border-radius:10px;border:1px solid rgba(0,255,136,.15);background:transparent;color:rgba(0,255,136,.5);font-family:'Orbitron',sans-serif;font-size:.68rem;letter-spacing:2px;cursor:pointer;transition:all .25s}
        .ic-btn-back:hover{background:rgba(0,255,136,.06);color:#00ff88}
        .ic-btn-issue{padding:.78rem 2rem;border-radius:10px;border:none;background:linear-gradient(135deg,#00ff88,#00d2ff);color:#020b18;font-family:'Orbitron',sans-serif;font-size:.75rem;font-weight:700;letter-spacing:2px;cursor:pointer;transition:all .3s;box-shadow:0 0 20px rgba(0,255,136,.25);display:flex;align-items:center;gap:8px}
        .ic-btn-issue:hover{transform:translateY(-2px);box-shadow:0 0 35px rgba(0,255,136,.45)}
        .ic-btn-issue:disabled{opacity:.45;cursor:not-allowed;transform:none!important}
        .ic-spinner{width:14px;height:14px;border:2px solid rgba(2,11,24,.4);border-top-color:#020b18;border-radius:50%;animation:spin .7s linear infinite}
        @keyframes spin{to{transform:rotate(360deg)}}

        /* SKELETON */
        .ic-skel{background:linear-gradient(90deg,rgba(0,255,136,.04) 25%,rgba(0,255,136,.08) 50%,rgba(0,255,136,.04) 75%);background-size:200% 100%;animation:skel 1.5s infinite;border-radius:8px}
        @keyframes skel{0%{background-position:200% 0}100%{background-position:-200% 0}}

        /* SUCCESS */
        .ic-success{text-align:center;padding:1rem 0;animation:fadeUp .5s ease both}
        .ic-success-cert{background:rgba(0,255,136,.04);border:1px solid rgba(0,255,136,.2);border-radius:16px;padding:2rem;margin:1.5rem 0;position:relative;overflow:hidden}
        .ic-success-cert::before{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,#00ff88,transparent)}
        .ic-success-ring{width:80px;height:80px;border-radius:50%;margin:0 auto 1.2rem;background:rgba(0,255,136,.07);border:2px solid rgba(0,255,136,.35);display:flex;align-items:center;justify-content:center;font-size:2.2rem;box-shadow:0 0 30px rgba(0,255,136,.2);animation:popIn .5s ease both}
        @keyframes popIn{from{transform:scale(0);opacity:0}to{transform:scale(1);opacity:1}}
        .ic-success h3{font-family:'Orbitron',sans-serif;font-size:1.1rem;color:#00ff88;margin-bottom:.5rem;letter-spacing:2px}
        .ic-success p{color:rgba(160,210,240,.5);font-size:.88rem;margin-bottom:1.5rem}
        .ic-success-num{font-family:'Orbitron',sans-serif;font-size:1.1rem;color:#00ff88;letter-spacing:3px;margin-bottom:1rem}
        .ic-success-grid{display:grid;grid-template-columns:1fr 1fr;gap:.7rem;text-align:left}
        .ic-success-field{background:rgba(0,0,0,.2);border-radius:8px;padding:.6rem .8rem}
        .ic-success-label{font-size:.58rem;letter-spacing:2px;text-transform:uppercase;color:rgba(0,255,136,.4);font-family:'Orbitron',sans-serif;margin-bottom:3px}
        .ic-success-val{font-size:.85rem;color:rgba(200,230,255,.8)}
        .ic-success-actions{display:flex;gap:.8rem;justify-content:center;flex-wrap:wrap;margin-top:1.5rem}
        .ic-success-btn{padding:.72rem 1.5rem;border-radius:10px;font-family:'Orbitron',sans-serif;font-size:.7rem;font-weight:700;letter-spacing:2px;cursor:pointer;transition:all .3s}
        .ic-success-btn-primary{background:linear-gradient(135deg,#00ff88,#00d2ff);color:#020b18;border:none;box-shadow:0 0 20px rgba(0,255,136,.3)}
        .ic-success-btn-primary:hover{transform:translateY(-2px)}
        .ic-success-btn-outline{background:transparent;color:rgba(0,210,255,.6);border:1px solid rgba(0,210,255,.25)}
        .ic-success-btn-outline:hover{background:rgba(0,210,255,.08);color:#00d2ff}

        @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
      `}</style>

      {/* TOAST */}
      {toast && <div className={`ic-toast ${toast.type}`}>{toast.msg}</div>}

      <div className={`ic-wrap ${visible ? "visible" : ""}`}>

        {/* HEADER */}
        <div className="ic-header">
          <div className="ic-title">Issue <span>Certificate</span></div>
          <div className="ic-sub">Issue certificates to approved students</div>
        </div>

        {/* STEPS */}
        <div className="ic-steps">
          {["Select", "Details", "Issued"].map((label, i) => (
            <div key={i} style={{ display:"flex", alignItems:"center", flex: i < 2 ? 1 : "none" }}>
              <div className="ic-step">
                <div className={`ic-step-circle ${step > i+1 ? "done" : step === i+1 ? "active" : ""}`}>
                  {step > i+1 ? "✓" : i+1}
                </div>
                <span className="ic-step-label">{label}</span>
              </div>
              {i < 2 && <div className={`ic-step-line ${step > i+1 ? "done" : ""}`} />}
            </div>
          ))}
        </div>

        <div className="ic-card">
          <div className="ic-card-body">

            {/* ── STEP 1: SELECT ── */}
            {step === 1 && (
              <>
                <div className="ic-section-title">
                  ✅ Approved Certificates — Ready to Issue
                  <div className="ic-section-line" />
                </div>

                {loading ? (
                  <div style={{ display:"flex", flexDirection:"column", gap:"10px" }}>
                    {[1,2,3].map(i => <div key={i} className="ic-skel" style={{ height:"70px" }} />)}
                  </div>
                ) : approvedCerts.length === 0 ? (
                  <div className="ic-empty">
                    <div className="ic-empty-icon">📭</div>
                    <div className="ic-empty-txt">No approved certificates</div>
                    <div className="ic-empty-sub">Approve requests first from Verify Requests page</div>
                  </div>
                ) : (
                  <div className="ic-cert-list">
                    {approvedCerts.map((cert) => {
                      const isSel = selected?._id === cert._id;
                      return (
                        <div key={cert._id}
                          className={`ic-cert-item ${isSel ? "selected" : ""}`}
                          onClick={() => handleSelectCert(cert)}>
                          <span className="ic-cert-icon">🎓</span>
                          <div className="ic-cert-info">
                            <div className="ic-cert-name">{cert.studentName || "Unknown"}</div>
                            <div className="ic-cert-meta">
                              {cert.courseName || cert.name} · {cert.email || "—"}
                            </div>
                          </div>
                          <div style={{ textAlign:"right", marginRight:".5rem" }}>
                            <div style={{ fontSize:".65rem", color:"rgba(0,210,255,.5)", fontFamily:"'Orbitron',sans-serif", letterSpacing:"1px" }}>
                              {cert._id?.slice(-8).toUpperCase()}
                            </div>
                            <div style={{ fontSize:".7rem", color:"rgba(160,210,240,.35)" }}>
                              {new Date(cert.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                          <div className={`ic-cert-radio ${isSel ? "checked" : ""}`}>
                            {isSel && <div className="ic-cert-radio-dot" />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {/* ── STEP 2: FILL DETAILS ── */}
            {step === 2 && (
              <>
                {/* Preview */}
                <div className="ic-preview">
                  <span className="ic-preview-icon">🎓</span>
                  <div>
                    <div className="ic-preview-name">{selected?.studentName}</div>
                    <div className="ic-preview-meta">
                      {selected?.courseName || selected?.name} · {selected?.email}
                    </div>
                  </div>
                  <button className="ic-preview-change" onClick={() => { setStep(1); setSelected(null); }}>
                    ← Change
                  </button>
                </div>

                <div className="ic-section-title">
                  🎓 Certificate Details
                  <div className="ic-section-line" />
                </div>

                {/* Certificate Number */}
                <div className="ic-field">
                  <label className="ic-label">Certificate Number *</label>
                  <div className="ic-cert-num-wrap">
                    <input className={`ic-cert-num-input ${errors.certificateNumber ? "error" : ""}`}
                      type="text" value={form.certificateNumber}
                      onChange={(e) => update("certificateNumber", e.target.value)}
                      placeholder="DC-2026-XXXXX" />
                    <button className="ic-regenerate" type="button"
                      onClick={() => generateCertNumber(selected)}>
                      ↻ Generate
                    </button>
                  </div>
                  {errors.certificateNumber && <div className="ic-error-msg">⚠ {errors.certificateNumber}</div>}
                </div>

                {/* Issue Date + Instructor */}
                <div className="ic-grid-2">
                  <div className="ic-field">
                    <label className="ic-label">Issue Date *</label>
                    <div className="ic-wrap-field">
                      <span className="ic-field-icon">📅</span>
                      <input className={`ic-input ${errors.issueDate ? "error" : ""}`}
                        type="date" value={form.issueDate}
                        onChange={(e) => update("issueDate", e.target.value)} />
                    </div>
                    {errors.issueDate && <div className="ic-error-msg">⚠ {errors.issueDate}</div>}
                  </div>

                  <div className="ic-field">
                    <label className="ic-label">Instructor Name *</label>
                    <div className="ic-wrap-field">
                      <span className="ic-field-icon">👨‍🏫</span>
                      <input className={`ic-input ${errors.instructorName ? "error" : ""}`}
                        type="text" placeholder="Instructor / Authority name"
                        value={form.instructorName}
                        onChange={(e) => update("instructorName", e.target.value)} />
                    </div>
                    {errors.instructorName && <div className="ic-error-msg">⚠ {errors.instructorName}</div>}
                  </div>
                </div>

                {/* Grade + Score + Duration */}
                <div className="ic-grid-3">
                  <div className="ic-field">
                    <label className="ic-label">Grade</label>
                    <div className="ic-wrap-field">
                      <span className="ic-field-icon">🏆</span>
                      <input className="ic-input" type="text" placeholder="A / A+ / Distinction"
                        value={form.grade} onChange={(e) => update("grade", e.target.value)} />
                    </div>
                  </div>
                  <div className="ic-field">
                    <label className="ic-label">Score</label>
                    <div className="ic-wrap-field">
                      <span className="ic-field-icon">📊</span>
                      <input className="ic-input" type="text" placeholder="95 / 100"
                        value={form.score} onChange={(e) => update("score", e.target.value)} />
                    </div>
                  </div>
                  <div className="ic-field">
                    <label className="ic-label">Duration</label>
                    <div className="ic-wrap-field">
                      <span className="ic-field-icon">⏱</span>
                      <input className="ic-input" type="text" placeholder="3 months / 120 hrs"
                        value={form.duration} onChange={(e) => update("duration", e.target.value)} />
                    </div>
                  </div>
                </div>

                {/* Remarks */}
                <div className="ic-field">
                  <label className="ic-label">Remarks (optional)</label>
                  <textarea className="ic-textarea"
                    placeholder="Any additional notes or remarks for this certificate..."
                    value={form.remarks} onChange={(e) => update("remarks", e.target.value)} />
                </div>

                <div className="ic-actions">
                  <button className="ic-btn-back" onClick={() => setStep(1)}>← Back</button>
                  <button className="ic-btn-issue" onClick={handleIssue} disabled={issuing}>
                    {issuing
                      ? <><div className="ic-spinner" /> Issuing...</>
                      : <>🎓 Issue Certificate</>
                    }
                  </button>
                </div>
              </>
            )}

            {/* ── STEP 3: SUCCESS ── */}
            {step === 3 && issuedData && (
              <div className="ic-success">
                <div className="ic-success-ring">🎓</div>
                <h3>Certificate Issued!</h3>
                <p>The certificate has been successfully issued and the student has been notified.</p>

                <div className="ic-success-cert">
                  <div style={{ fontSize:".65rem", letterSpacing:"3px", color:"rgba(0,255,136,.4)", fontFamily:"'Orbitron',sans-serif", marginBottom:".5rem" }}>
                    CERTIFICATE NUMBER
                  </div>
                  <div className="ic-success-num">{issuedData.certificateNumber}</div>
                  <div className="ic-success-grid">
                    {[
                      { label:"Student",    val: issuedData.studentName },
                      { label:"Course",     val: issuedData.courseName || issuedData.name },
                      { label:"Issue Date", val: new Date(issuedData.issueDate).toLocaleDateString() },
                      { label:"Instructor", val: issuedData.instructorName },
                      { label:"Grade",      val: issuedData.grade      || "—" },
                      { label:"Score",      val: issuedData.score      || "—" },
                    ].map((f,i) => (
                      <div className="ic-success-field" key={i}>
                        <div className="ic-success-label">{f.label}</div>
                        <div className="ic-success-val">{f.val}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="ic-success-actions">
                  <button className="ic-success-btn ic-success-btn-primary"
                    onClick={() => { setStep(1); setSelected(null); setIssuedData(null); fetchApproved();
                      setForm({ certificateNumber:"", issueDate:"", grade:"", score:"", duration:"", instructorName:"", remarks:"" }); }}>
                    Issue Another
                  </button>
                  <button className="ic-success-btn ic-success-btn-outline"
                    onClick={() => navigate("/admin/verify-requests")}>
                    View All Requests
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </>
  );
};

export default IssueCertificate;