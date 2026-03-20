import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCertificates } from "../../context/CertificateContext";

const CORRECTION_TYPES = [
  "Name Spelling Error",
  "Wrong Course Name",
  "Incorrect Date",
  "Wrong Grade / Score",
  "Institution Name Error",
  "Certificate ID Mismatch",
  "Other",
];

const STATUS_STYLE = {
  issued:     { bg:"rgba(0,255,136,0.1)",   color:"#00ff88", border:"rgba(0,255,136,0.25)"   },
  approved:   { bg:"rgba(0,210,255,0.1)",   color:"#00d2ff", border:"rgba(0,210,255,0.25)"   },
  pending:    { bg:"rgba(255,170,0,0.1)",   color:"#ffaa00", border:"rgba(255,170,0,0.25)"   },
  correction: { bg:"rgba(255,107,157,0.1)", color:"#ff6b9d", border:"rgba(255,107,157,0.25)" },
  rejected:   { bg:"rgba(255,77,77,0.1)",   color:"#ff4d4d", border:"rgba(255,77,77,0.25)"   },
};

const CorrectionRequest = () => {
  const navigate = useNavigate();
  const { certificates, submitCorrection, loading } = useCertificates();

  const [visible, setVisible]       = useState(false);
  const [step, setStep]             = useState(1);
  const [selectedCert, setSelected] = useState(null);
  const [focused, setFocused]       = useState("");
  const [errors, setErrors]         = useState({});
  const [form, setForm]             = useState({
    correctionType: "",
    currentValue:   "",
    correctValue:   "",
    reason:         "",
  });
  const [proofFile, setProofFile]   = useState(null);

  useEffect(() => { setTimeout(() => setVisible(true), 50); }, []);

  const eligibleCerts = certificates.filter(
    (c) => c.status === "issued" || c.status === "approved"
  );

  const update = (field, value) => {
    setForm((p) => ({ ...p, [field]: value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.correctionType)      e.correctionType = "Please select correction type";
    if (!form.correctValue.trim()) e.correctValue   = "Please enter the correct value";
    if (!form.reason.trim())       e.reason         = "Please explain the issue";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    const fullReason = `[${form.correctionType}] Current: "${form.currentValue}" → Correct: "${form.correctValue}". ${form.reason}`;

    const body = new FormData();
    body.append("reason", fullReason);
    if (proofFile) body.append("proof", proofFile);

    const result = await submitCorrection(selectedCert._id, body);
    if (result.success) {
      setStep(3);
      setProofFile(null);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;600&display=swap');

        .cr-wrap{opacity:0;transform:translateY(16px);transition:opacity .5s,transform .5s;max-width:720px}
        .cr-wrap.visible{opacity:1;transform:none}
        .cr-header{margin-bottom:2rem;animation:fadeUp .5s .1s ease both}
        .cr-title{font-family:'Orbitron',sans-serif;font-size:1.3rem;font-weight:900;color:white;letter-spacing:1px}
        .cr-title span{background:linear-gradient(90deg,#ff6b9d,#ffaa00);background-size:200%;-webkit-background-clip:text;-webkit-text-fill-color:transparent;animation:shimmer 3s linear infinite}
        @keyframes shimmer{0%{background-position:0%}100%{background-position:200%}}
        .cr-sub{font-size:.85rem;color:rgba(160,210,240,.45);margin-top:4px}

        .cr-steps{display:flex;align-items:center;margin-bottom:2rem;animation:fadeUp .5s .15s ease both}
        .cr-step{display:flex;flex-direction:column;align-items:center;gap:5px}
        .cr-step-circle{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:'Orbitron',sans-serif;font-size:.72rem;font-weight:700;border:1px solid rgba(255,107,157,.2);color:rgba(255,107,157,.3);background:rgba(0,0,0,.3);transition:all .4s}
        .cr-step-circle.active{border-color:#ff6b9d;color:#ff6b9d;background:rgba(255,107,157,.1);box-shadow:0 0 15px rgba(255,107,157,.2)}
        .cr-step-circle.done{border-color:#00ff88;color:#00ff88;background:rgba(0,255,136,.1)}
        .cr-step-label{font-size:.6rem;letter-spacing:1.5px;text-transform:uppercase;color:rgba(255,255,255,.25);font-family:'Orbitron',sans-serif}
        .cr-step-line{flex:1;height:1px;background:rgba(255,107,157,.1);margin:0 8px 18px;transition:background .4s}
        .cr-step-line.done{background:rgba(0,255,136,.3)}

        .cr-card{background:rgba(255,107,157,.02);border:1px solid rgba(255,107,157,.12);border-radius:18px;overflow:hidden;animation:fadeUp .5s .2s ease both}
        .cr-card::before{content:'';display:block;height:2px;background:linear-gradient(90deg,transparent,#ff6b9d,#ffaa00,transparent)}
        .cr-card-body{padding:2rem}

        .cr-section-title{font-family:'Orbitron',sans-serif;font-size:.68rem;letter-spacing:3px;text-transform:uppercase;color:rgba(255,107,157,.55);margin-bottom:1rem;display:flex;align-items:center;gap:8px}
        .cr-section-line{flex:1;height:1px;background:rgba(255,107,157,.08)}

        .cr-cert-list{display:flex;flex-direction:column;gap:.7rem;margin-bottom:1.5rem}
        .cr-cert-item{display:flex;align-items:center;gap:1rem;padding:1rem 1.2rem;border-radius:12px;border:1px solid rgba(255,107,157,.1);background:rgba(0,0,0,.2);cursor:pointer;transition:all .25s;position:relative;overflow:hidden}
        .cr-cert-item:hover{border-color:rgba(255,107,157,.3);background:rgba(255,107,157,.04);transform:translateX(4px)}
        .cr-cert-item.selected{border-color:#ff6b9d;background:rgba(255,107,157,.07);box-shadow:0 0 20px rgba(255,107,157,.1)}
        .cr-cert-item.selected::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:linear-gradient(180deg,#ff6b9d,#ffaa00)}
        .cr-cert-icon{font-size:1.5rem;flex-shrink:0}
        .cr-cert-info{flex:1;min-width:0}
        .cr-cert-name{font-family:'Orbitron',sans-serif;font-size:.78rem;font-weight:700;color:rgba(220,240,255,.85);margin-bottom:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .cr-cert-id{font-size:.72rem;color:rgba(160,210,240,.4);letter-spacing:1px}
        .cr-cert-badge{display:inline-flex;align-items:center;gap:5px;padding:2px 9px;border-radius:20px;font-size:.6rem;letter-spacing:1.5px;text-transform:uppercase;font-family:'Orbitron',sans-serif;font-weight:700;flex-shrink:0}
        .cr-cert-radio{width:18px;height:18px;border-radius:50%;border:1px solid rgba(255,107,157,.3);display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:all .25s}
        .cr-cert-radio.checked{border-color:#ff6b9d;background:rgba(255,107,157,.15)}
        .cr-cert-radio-dot{width:8px;height:8px;border-radius:50%;background:#ff6b9d}

        .cr-empty{text-align:center;padding:3rem;color:rgba(160,210,240,.3)}
        .cr-empty-icon{font-size:3rem;margin-bottom:.8rem;opacity:.3}
        .cr-empty-txt{font-family:'Orbitron',sans-serif;font-size:.75rem;letter-spacing:2px;margin-bottom:.5rem}
        .cr-empty-sub{font-size:.82rem;color:rgba(160,210,240,.2)}

        .cr-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
        @media(max-width:580px){.cr-grid-2{grid-template-columns:1fr}}
        .cr-field{margin-bottom:1.1rem}
        .cr-label{display:block;font-size:.68rem;letter-spacing:2px;text-transform:uppercase;color:rgba(255,107,157,.55);margin-bottom:.45rem;font-family:'Orbitron',sans-serif}
        .cr-field-wrap{position:relative}
        .cr-field-icon{position:absolute;left:13px;top:50%;transform:translateY(-50%);font-size:.9rem;opacity:.4;pointer-events:none}
        .cr-input{width:100%;padding:.82rem 1rem .82rem 2.7rem;background:rgba(0,0,0,.3);border:1px solid rgba(255,107,157,.15);border-radius:10px;color:white;font-family:'Rajdhani',sans-serif;font-size:1rem;outline:none;transition:all .3s}
        .cr-input::placeholder{color:rgba(255,255,255,.2)}
        .cr-input:focus{border-color:#ff6b9d;background:rgba(255,107,157,.04);box-shadow:0 0 0 3px rgba(255,107,157,.08)}
        .cr-input.error{border-color:rgba(255,77,77,.4)}
        select.cr-input{appearance:none;cursor:pointer}
        select.cr-input option{background:#020b18}
        textarea.cr-textarea{width:100%;padding:.82rem 1rem;min-height:100px;resize:vertical;background:rgba(0,0,0,.3);border:1px solid rgba(255,107,157,.15);border-radius:10px;color:white;font-family:'Rajdhani',sans-serif;font-size:1rem;outline:none;transition:all .3s}
        textarea.cr-textarea::placeholder{color:rgba(255,255,255,.2)}
        textarea.cr-textarea:focus{border-color:#ff6b9d;background:rgba(255,107,157,.04);box-shadow:0 0 0 3px rgba(255,107,157,.08)}
        textarea.cr-textarea.error{border-color:rgba(255,77,77,.4)}
        .cr-error-msg{font-size:.72rem;color:#ff6b6b;margin-top:4px}

        .cr-selected-preview{display:flex;align-items:center;gap:12px;padding:.9rem 1.1rem;background:rgba(255,107,157,.05);border:1px solid rgba(255,107,157,.2);border-radius:12px;margin-bottom:1.5rem}
        .cr-preview-icon{font-size:1.4rem}
        .cr-preview-name{font-family:'Orbitron',sans-serif;font-size:.8rem;color:rgba(220,240,255,.85)}
        .cr-preview-id{font-size:.72rem;color:rgba(255,107,157,.5);margin-top:2px}
        .cr-preview-change{margin-left:auto;font-size:.7rem;color:rgba(255,107,157,.5);cursor:pointer;letter-spacing:1px;background:none;border:none;font-family:'Orbitron',sans-serif;transition:color .2s}
        .cr-preview-change:hover{color:#ff6b9d}

        .cr-warn{display:flex;gap:10px;padding:.85rem 1rem;background:rgba(255,170,0,.06);border:1px solid rgba(255,170,0,.2);border-radius:10px;margin-bottom:1.3rem}
        .cr-warn-text{font-size:.82rem;color:rgba(255,200,100,.7);line-height:1.5}

        .cr-actions{display:flex;gap:.8rem;margin-top:1.5rem;justify-content:flex-end}
        .cr-btn-back{padding:.78rem 1.6rem;border-radius:10px;border:1px solid rgba(255,107,157,.2);background:transparent;color:rgba(255,107,157,.6);font-family:'Orbitron',sans-serif;font-size:.72rem;letter-spacing:2px;cursor:pointer;transition:all .25s}
        .cr-btn-back:hover{background:rgba(255,107,157,.08);color:#ff6b9d}
        .cr-btn-next{padding:.78rem 1.8rem;border-radius:10px;border:none;background:linear-gradient(135deg,#ff6b9d,#ffaa00);color:#020b18;font-family:'Orbitron',sans-serif;font-size:.75rem;font-weight:700;letter-spacing:2px;cursor:pointer;transition:all .3s;box-shadow:0 0 20px rgba(255,107,157,.25);display:flex;align-items:center;gap:8px}
        .cr-btn-next:hover{transform:translateY(-2px);box-shadow:0 0 35px rgba(255,107,157,.4)}
        .cr-btn-next:disabled{opacity:.45;cursor:not-allowed;transform:none!important}
        .cr-spinner{width:14px;height:14px;border:2px solid rgba(2,11,24,.4);border-top-color:#020b18;border-radius:50%;animation:spin .7s linear infinite}
        @keyframes spin{to{transform:rotate(360deg)}}

        .cr-success{text-align:center;padding:1rem 0;animation:fadeUp .5s ease both}
        .cr-success-ring{width:80px;height:80px;border-radius:50%;margin:0 auto 1.2rem;background:rgba(0,255,136,.07);border:2px solid rgba(0,255,136,.35);display:flex;align-items:center;justify-content:center;font-size:2.2rem;box-shadow:0 0 30px rgba(0,255,136,.2);animation:popIn .5s ease both}
        @keyframes popIn{from{transform:scale(0);opacity:0}to{transform:scale(1);opacity:1}}
        .cr-success h3{font-family:'Orbitron',sans-serif;font-size:1.1rem;color:#00ff88;margin-bottom:.6rem;letter-spacing:2px}
        .cr-success p{color:rgba(160,210,240,.55);font-size:.9rem;line-height:1.6;margin-bottom:1.5rem}
        .cr-success-actions{display:flex;gap:.8rem;justify-content:center;flex-wrap:wrap}
        .cr-success-btn{padding:.72rem 1.5rem;border-radius:10px;font-family:'Orbitron',sans-serif;font-size:.72rem;font-weight:700;letter-spacing:2px;cursor:pointer;transition:all .3s}
        .cr-success-btn-primary{background:linear-gradient(135deg,#00d2ff,#0062ff);color:#020b18;border:none;box-shadow:0 0 20px rgba(0,210,255,.3)}
        .cr-success-btn-primary:hover{transform:translateY(-2px)}
        .cr-success-btn-outline{background:transparent;color:rgba(0,210,255,.6);border:1px solid rgba(0,210,255,.25)}
        .cr-success-btn-outline:hover{background:rgba(0,210,255,.08);color:#00d2ff}

        @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
      `}</style>

      <div className={`cr-wrap ${visible ? "visible" : ""}`}>

        {/* HEADER */}
        <div className="cr-header">
          <div className="cr-title">Correction <span>Request</span></div>
          <div className="cr-sub">Report an error in your issued certificate</div>
        </div>

        {/* STEPS */}
        <div className="cr-steps">
          {["Select Cert", "Details", "Done"].map((label, i) => (
            <div key={i} style={{ display:"flex", alignItems:"center", flex: i < 2 ? 1 : "none" }}>
              <div className="cr-step">
                <div className={`cr-step-circle ${step > i+1 ? "done" : step === i+1 ? "active" : ""}`}>
                  {step > i+1 ? "✓" : i+1}
                </div>
                <span className="cr-step-label">{label}</span>
              </div>
              {i < 2 && <div className={`cr-step-line ${step > i+1 ? "done" : ""}`} />}
            </div>
          ))}
        </div>

        <div className="cr-card">
          <div className="cr-card-body">

            {/* STEP 1 — SELECT */}
            {step === 1 && (
              <>
                <div className="cr-section-title">
                  🎓 Select Certificate to Correct
                  <div className="cr-section-line" />
                </div>

                {eligibleCerts.length === 0 ? (
                  <div className="cr-empty">
                    <div className="cr-empty-icon">📭</div>
                    <div className="cr-empty-txt">No eligible certificates</div>
                    <div className="cr-empty-sub">Only issued or approved certificates can be corrected</div>
                  </div>
                ) : (
                  <div className="cr-cert-list">
                    {eligibleCerts.map((cert) => {
                      const sc = STATUS_STYLE[cert.status] || STATUS_STYLE.pending;
                      const isSel = selectedCert?._id === cert._id;
                      return (
                        <div key={cert._id} className={`cr-cert-item ${isSel ? "selected" : ""}`}
                          onClick={() => setSelected(cert)}>
                          <span className="cr-cert-icon">🎓</span>
                          <div className="cr-cert-info">
                            <div className="cr-cert-name">{cert.courseName || cert.name}</div>
                            <div className="cr-cert-id">
                              {cert.certNumber || cert._id?.slice(-8).toUpperCase()} · {new Date(cert.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                          <span className="cr-cert-badge"
                            style={{ background:sc.bg, color:sc.color, border:`1px solid ${sc.border}` }}>
                            {cert.status}
                          </span>
                          <div className={`cr-cert-radio ${isSel ? "checked" : ""}`}>
                            {isSel && <div className="cr-cert-radio-dot" />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="cr-actions">
                  <button className="cr-btn-next" onClick={() => { if (selectedCert) setStep(2); }} disabled={!selectedCert}>
                    Next → Fill Details
                  </button>
                </div>
              </>
            )}

            {/* STEP 2 — FORM */}
            {step === 2 && (
              <>
                <div className="cr-selected-preview">
                  <span className="cr-preview-icon">🎓</span>
                  <div>
                    <div className="cr-preview-name">{selectedCert?.courseName || selectedCert?.name}</div>
                    <div className="cr-preview-id">{selectedCert?.certNumber || selectedCert?._id?.slice(-8).toUpperCase()}</div>
                  </div>
                  <button className="cr-preview-change" onClick={() => setStep(1)}>← Change</button>
                </div>

                <div className="cr-warn">
                  <span style={{ fontSize:"1.1rem" }}>⚠️</span>
                  <div className="cr-warn-text">
                    Please provide accurate information so admin can fix it quickly.
                  </div>
                </div>

                <div className="cr-section-title">
                  ✏️ Correction Details
                  <div className="cr-section-line" />
                </div>

                <div className="cr-field">
                  <label className="cr-label">Type of Correction *</label>
                  <div className="cr-field-wrap">
                    <span className="cr-field-icon">🔧</span>
                    <select className={`cr-input ${errors.correctionType ? "error" : ""}`}
                      value={form.correctionType} onChange={(e) => update("correctionType", e.target.value)}>
                      <option value="">Select correction type...</option>
                      {CORRECTION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  {errors.correctionType && <div className="cr-error-msg">⚠ {errors.correctionType}</div>}
                </div>

                <div className="cr-grid-2">
                  <div className="cr-field">
                    <label className="cr-label">Current (Wrong) Value</label>
                    <div className="cr-field-wrap">
                      <span className="cr-field-icon">❌</span>
                      <input className="cr-input" type="text" placeholder="What's currently wrong"
                        value={form.currentValue} onChange={(e) => update("currentValue", e.target.value)} />
                    </div>
                  </div>
                  <div className="cr-field">
                    <label className="cr-label">Correct Value *</label>
                    <div className="cr-field-wrap">
                      <span className="cr-field-icon">✅</span>
                      <input className={`cr-input ${errors.correctValue ? "error" : ""}`}
                        type="text" placeholder="What it should be"
                        value={form.correctValue} onChange={(e) => update("correctValue", e.target.value)} />
                    </div>
                    {errors.correctValue && <div className="cr-error-msg">⚠ {errors.correctValue}</div>}
                  </div>
                </div>

                <div className="cr-field">
                  <label className="cr-label">Explanation *</label>
                  <textarea className={`cr-textarea ${errors.reason ? "error" : ""}`}
                    placeholder="Describe the issue in detail..."
                    value={form.reason} onChange={(e) => update("reason", e.target.value)} />
                  {errors.reason && <div className="cr-error-msg">⚠ {errors.reason}</div>}
                </div>

                <div className="cr-field">
                  <label className="cr-label">Proof (optional)</label>
                  <div className="cr-field-wrap">
                    <label className="cr-input cr-file-label">
                      <span className="cr-field-icon">📎</span>
                      <span>{proofFile ? proofFile.name : "Attach proof (image/pdf)"}</span>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                      />
                    </label>
                  </div>
                  {proofFile && <div style={{ marginTop: "0.35rem", fontSize: ".78rem", color: "rgba(160,210,240,.6)" }}>
                    Selected: {proofFile.name} ({(proofFile.size/1024).toFixed(1)} KB)
                  </div>}
                </div>

                <div className="cr-actions">
                  <button className="cr-btn-back" onClick={() => setStep(1)}>← Back</button>
                  <button className="cr-btn-next" onClick={handleSubmit} disabled={loading}>
                    {loading ? <><div className="cr-spinner" /> Submitting...</> : <>✏️ Submit Correction</>}
                  </button>
                </div>
              </>
            )}

            {/* STEP 3 — SUCCESS */}
            {step === 3 && (
              <div className="cr-success">
                <div className="cr-success-ring">✏️</div>
                <h3>Correction Submitted!</h3>
                <p>
                  Admin will review and fix within{" "}
                  <strong style={{ color:"white" }}>1-2 business days</strong>.<br />
                  Certificate status updated to{" "}
                  <strong style={{ color:"#ff6b9d" }}>Correction</strong>.
                </p>
                <div className="cr-success-actions">
                  <button className="cr-success-btn cr-success-btn-primary"
                    onClick={() => navigate("/user/my-certificates")}>
                    View My Certificates
                  </button>
                  <button className="cr-success-btn cr-success-btn-outline"
                    onClick={() => { setStep(1); setSelected(null); setForm({ correctionType:"", currentValue:"", correctValue:"", reason:"" }); }}>
                    New Correction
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

export default CorrectionRequest;