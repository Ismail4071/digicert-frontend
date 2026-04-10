import { useState, useEffect, forwardRef } from "react";
import { useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useCertificates } from "../../context/CertificateContext";

const COURSE_OPTIONS = [
  "React Developer Certification",
  "Node.js Backend Professional",
  "Full Stack Web Development",
  "UI/UX Design Fundamentals",
  "Python Data Science",
  "DevOps & Cloud Engineering",
  "Cybersecurity Essentials",
  "Machine Learning Fundamentals",
  "Mobile App Development",
  "Database Administration",
  "Other",
];

const RequestCertificate = () => {
  const navigate = useNavigate();
  const { submitRequest, loading } = useCertificates();

  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(1);
  const [focused, setFocused] = useState("");
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    studentName:    "",
    email:          "",
    phone:          "",
    courseName:     "",
    customCourse:   "",
    institution:    "",
    completionDate: null,
    grade:          "",
    description:    "",
  });

  useEffect(() => { setTimeout(() => setVisible(true), 50); }, []);

  const update = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const formatDate = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

  const validate = () => {
    const e = {};
    if (!form.studentName.trim())  e.studentName    = "Student name is required";
    if (!form.email.trim())        e.email          = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Invalid email format";
    if (form.phone.trim() && !/^[6-9]\d{9}$/.test(form.phone.trim()))
                                   e.phone          = "Enter a valid 10-digit mobile number";
    if (!form.courseName)          e.courseName     = "Please select a course";
    if (form.courseName === "Other" && !form.customCourse.trim())
                                   e.customCourse   = "Please enter course name";
    if (!form.institution.trim())  e.institution    = "Institution name is required";
    if (!form.completionDate)      e.completionDate = "Completion date is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => { if (validate()) setStep(2); };

  const DateInput = forwardRef(({ value, onClick, onFocus, onBlur, placeholder }, ref) => (
    <div style={{ position: "relative" }}>
      <span className="rc-field-icon">📅</span>
      <input
        ref={ref}
        className="rc-input"
        value={value}
        placeholder={placeholder}
        readOnly
        onClick={onClick}
        onFocus={(e) => { setFocused("completionDate"); onFocus?.(e); }}
        onBlur={(e) => { setFocused(""); onBlur?.(e); }}
        style={inputStyle("completionDate")}
      />
      <div className="rc-input-line" style={{ width: focused === "completionDate" ? "100%" : "0%" }} />
    </div>
  ));

  const handleSubmit = async () => {
    const payload = {
      ...form,
      courseName: form.courseName === "Other" ? form.customCourse : form.courseName,
      completionDate: form.completionDate ? formatDate(form.completionDate) : "",
    };
    const result = await submitRequest(payload);
    if (result.success) setStep(3);
  };

  const inputStyle = (field) => ({
    width: "100%",
    padding: "0.85rem 1rem 0.85rem 2.8rem",
    background: "rgba(0,0,0,0.3)",
    border: `1px solid ${errors[field] ? "rgba(255,77,77,0.4)" : focused === field ? "#00d2ff" : "rgba(0,210,255,0.15)"}`,
    borderRadius: "10px",
    color: "white",
    fontFamily: "'Rajdhani', sans-serif",
    fontSize: "1rem",
    outline: "none",
    transition: "all 0.3s ease",
    boxShadow: focused === field ? "0 0 0 3px rgba(0,210,255,0.1)" : "none",
  });

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;600&display=swap');

        .rc-wrap { opacity:0; transform:translateY(16px); transition:opacity .5s,transform .5s; max-width:760px; }
        .rc-wrap.visible { opacity:1; transform:none; }

        .rc-header { margin-bottom:2rem; animation:fadeUp .5s .1s ease both; }
        .rc-title { font-family:'Orbitron',sans-serif; font-size:1.3rem; font-weight:900; color:white; letter-spacing:1px; }
        .rc-title span { background:linear-gradient(90deg,#00d2ff,#0062ff); background-size:200%; -webkit-background-clip:text; -webkit-text-fill-color:transparent; animation:shimmer 3s linear infinite; }
        @keyframes shimmer{0%{background-position:0%}100%{background-position:200%}}
        .rc-sub { font-size:.85rem; color:rgba(160,210,240,.45); margin-top:4px; }

        .rc-steps { display:flex; align-items:center; margin-bottom:2rem; animation:fadeUp .5s .15s ease both; }
        .rc-step { display:flex; flex-direction:column; align-items:center; gap:5px; }
        .rc-step-circle { width:34px; height:34px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-family:'Orbitron',sans-serif; font-size:.72rem; font-weight:700; border:1px solid rgba(0,210,255,.2); color:rgba(0,210,255,.3); background:rgba(0,0,0,.3); transition:all .4s; }
        .rc-step-circle.active { border-color:#00d2ff; color:#00d2ff; background:rgba(0,210,255,.1); box-shadow:0 0 15px rgba(0,210,255,.25); }
        .rc-step-circle.done { border-color:#00ff88; color:#00ff88; background:rgba(0,255,136,.1); }
        .rc-step-label { font-size:.6rem; letter-spacing:1.5px; text-transform:uppercase; color:rgba(255,255,255,.25); font-family:'Orbitron',sans-serif; }
        .rc-step-line { flex:1; height:1px; background:rgba(0,210,255,.1); margin:0 8px 18px; transition:background .4s; }
        .rc-step-line.done { background:rgba(0,255,136,.3); }

        .rc-card { background:rgba(0,210,255,.03); border:1px solid rgba(0,210,255,.1); border-radius:18px; overflow:hidden; animation:fadeUp .5s .2s ease both; }
        .rc-card::before { content:''; display:block; height:2px; background:linear-gradient(90deg,transparent,#00d2ff,#0062ff,transparent); }
        .rc-card-body { padding:2rem; }

        .rc-section { margin-bottom:1.8rem; }
        .rc-section-title { font-family:'Orbitron',sans-serif; font-size:.68rem; letter-spacing:3px; text-transform:uppercase; color:rgba(0,210,255,.5); margin-bottom:1rem; display:flex; align-items:center; gap:8px; }
        .rc-section-line { flex:1; height:1px; background:rgba(0,210,255,.08); }

        .rc-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:1rem; }
        @media(max-width:600px){ .rc-grid-2{grid-template-columns:1fr} }

        .rc-field { position:relative; }
        .rc-label { display:block; font-size:.68rem; letter-spacing:2px; text-transform:uppercase; color:rgba(0,210,255,.55); margin-bottom:.45rem; font-family:'Orbitron',sans-serif; font-weight:400; }
        .rc-field-icon { position:absolute; left:13px; top:50%; transform:translateY(-50%); font-size:.95rem; opacity:.45; pointer-events:none; }
        .rc-error-msg { font-size:.72rem; color:#ff6b6b; margin-top:4px; letter-spacing:.5px; }
        .rc-input-line { position:absolute; bottom:-1px; left:0; height:1px; background:linear-gradient(90deg,#00d2ff,#0062ff); border-radius:1px; transition:width .4s; }

        select.rc-select { width:100%; padding:.85rem 1rem .85rem 2.8rem; background:rgba(0,0,0,.3); border:1px solid rgba(0,210,255,.15); border-radius:10px; color:rgba(200,230,255,.85); font-family:'Rajdhani',sans-serif; font-size:1rem; outline:none; cursor:pointer; transition:all .3s; appearance:none; }
        select.rc-select:focus { border-color:#00d2ff; box-shadow:0 0 0 3px rgba(0,210,255,.1); }
        select.rc-select option { background:#020b18; }

        textarea.rc-textarea { width:100%; padding:.85rem 1rem; min-height:90px; resize:vertical; background:rgba(0,0,0,.3); border:1px solid rgba(0,210,255,.15); border-radius:10px; color:white; font-family:'Rajdhani',sans-serif; font-size:1rem; outline:none; transition:all .3s; }
        textarea.rc-textarea::placeholder { color:rgba(255,255,255,.2); }
        textarea.rc-textarea:focus { border-color:#00d2ff; box-shadow:0 0 0 3px rgba(0,210,255,.1); }

        .rc-actions { display:flex; gap:1rem; margin-top:1.5rem; justify-content:flex-end; }
        .rc-btn-back { padding:.8rem 1.8rem; border-radius:10px; border:1px solid rgba(0,210,255,.2); background:transparent; color:rgba(0,210,255,.6); font-family:'Orbitron',sans-serif; font-size:.75rem; letter-spacing:2px; cursor:pointer; transition:all .25s; }
        .rc-btn-back:hover { background:rgba(0,210,255,.08); color:#00d2ff; }
        .rc-btn-next { padding:.8rem 2rem; border-radius:10px; border:none; background:linear-gradient(135deg,#00d2ff,#0062ff); color:#020b18; font-family:'Orbitron',sans-serif; font-size:.75rem; font-weight:700; letter-spacing:2px; cursor:pointer; transition:all .3s; box-shadow:0 0 20px rgba(0,210,255,.3); position:relative; overflow:hidden; display:flex; align-items:center; gap:8px; }
        .rc-btn-next::before { content:''; position:absolute; top:0; left:-100%; width:100%; height:100%; background:linear-gradient(90deg,transparent,rgba(255,255,255,.25),transparent); transition:left .5s; }
        .rc-btn-next:hover::before { left:100%; }
        .rc-btn-next:hover { transform:translateY(-2px); box-shadow:0 0 35px rgba(0,210,255,.5); }
        .rc-btn-next:disabled { opacity:.45; cursor:not-allowed; transform:none !important; }
        .rc-spinner { width:14px; height:14px; border:2px solid rgba(2,11,24,.4); border-top-color:#020b18; border-radius:50%; animation:spin .7s linear infinite; }
        @keyframes spin{to{transform:rotate(360deg)}}

        .rc-confirm-grid { display:grid; grid-template-columns:1fr 1fr; gap:.7rem; margin-bottom:1.5rem; }
        @media(max-width:500px){ .rc-confirm-grid{grid-template-columns:1fr} }
        .rc-confirm-item { background:rgba(0,0,0,.2); border:1px solid rgba(0,210,255,.08); border-radius:10px; padding:.75rem 1rem; }
        .rc-confirm-label { font-family:'Orbitron',sans-serif; font-size:.58rem; letter-spacing:2px; text-transform:uppercase; color:rgba(0,210,255,.4); margin-bottom:3px; }
        .rc-confirm-value { font-size:.9rem; color:rgba(200,230,255,.85); font-family:'Rajdhani',sans-serif; font-weight:600; }
        .rc-confirm-note { display:flex; gap:10px; padding:.9rem 1rem; background:rgba(255,170,0,.06); border:1px solid rgba(255,170,0,.2); border-radius:10px; margin-bottom:1.5rem; }
        .rc-confirm-note-text { font-size:.83rem; color:rgba(255,200,100,.7); line-height:1.5; }

        .rc-success { text-align:center; padding:1rem 0; animation:fadeUp .5s ease both; }
        .rc-success-ring { width:80px; height:80px; border-radius:50%; margin:0 auto 1.2rem; background:rgba(0,255,136,.07); border:2px solid rgba(0,255,136,.35); display:flex; align-items:center; justify-content:center; font-size:2.2rem; box-shadow:0 0 30px rgba(0,255,136,.2); animation:popIn .5s ease both; }
        @keyframes popIn{from{transform:scale(0);opacity:0}to{transform:scale(1);opacity:1}}
        .rc-success h3 { font-family:'Orbitron',sans-serif; font-size:1.1rem; color:#00ff88; margin-bottom:.6rem; letter-spacing:2px; }
        .rc-success p { color:rgba(160,210,240,.55); font-size:.9rem; line-height:1.6; margin-bottom:1.5rem; }
        .rc-success-actions { display:flex; gap:.8rem; justify-content:center; flex-wrap:wrap; }
        .rc-success-btn { padding:.75rem 1.5rem; border-radius:10px; font-family:'Orbitron',sans-serif; font-size:.72rem; font-weight:700; letter-spacing:2px; cursor:pointer; transition:all .3s; text-decoration:none; display:inline-block; }
        .rc-success-btn-primary { background:linear-gradient(135deg,#00d2ff,#0062ff); color:#020b18; border:none; box-shadow:0 0 20px rgba(0,210,255,.3); }
        .rc-success-btn-primary:hover { transform:translateY(-2px); box-shadow:0 0 35px rgba(0,210,255,.5); }
        .rc-success-btn-outline { background:transparent; color:rgba(0,210,255,.6); border:1px solid rgba(0,210,255,.25); }
        .rc-success-btn-outline:hover { background:rgba(0,210,255,.08); color:#00d2ff; }

        @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
      `}</style>

      <div className={`rc-wrap ${visible ? "visible" : ""}`}>

        <div className="rc-header">
          <div className="rc-title">Request <span>Certificate</span></div>
          <div className="rc-sub">Fill in your details — admin will review and approve</div>
        </div>

        <div className="rc-steps">
          {["Details", "Confirm", "Done"].map((label, i) => (
            <div key={i} style={{ display:"flex", alignItems:"center", flex: i < 2 ? 1 : "none" }}>
              <div className="rc-step">
                <div className={`rc-step-circle ${step > i+1 || (step === 3 && i === 2) ? "done" : step === i+1 ? "active" : ""}`}>
                  {step > i+1 || (step === 3 && i < 3) ? "✓" : i+1}
                </div>
                <span className="rc-step-label">{label}</span>
              </div>
              {i < 2 && <div className={`rc-step-line ${step > i+1 ? "done" : ""}`} />}
            </div>
          ))}
        </div>

        <div className="rc-card">
          <div className="rc-card-body">

            {/* ══ STEP 1 ══ */}
            {step === 1 && (
              <>
                <div className="rc-section">
                  <div className="rc-section-title">
                    👤 Personal Information
                    <div className="rc-section-line" />
                  </div>
                  <div className="rc-grid-2">
                    <div className="rc-field">
                      <label className="rc-label">Full Name *</label>
                      <div style={{ position:"relative" }}>
                        <span className="rc-field-icon">👤</span>
                        <input style={inputStyle("studentName")} type="text" placeholder="Your full name"
                          value={form.studentName} onChange={(e) => update("studentName", e.target.value)}
                          onFocus={() => setFocused("studentName")} onBlur={() => setFocused("")} />
                        <div className="rc-input-line" style={{ width: focused === "studentName" ? "100%" : "0%" }} />
                      </div>
                      {errors.studentName && <div className="rc-error-msg">⚠ {errors.studentName}</div>}
                    </div>

                    <div className="rc-field">
                      <label className="rc-label">Email Address *</label>
                      <div style={{ position:"relative" }}>
                        <span className="rc-field-icon">✉️</span>
                        <input style={inputStyle("email")} type="email" placeholder="you@example.com"
                          value={form.email} onChange={(e) => update("email", e.target.value)}
                          onFocus={() => setFocused("email")} onBlur={() => setFocused("")} />
                        <div className="rc-input-line" style={{ width: focused === "email" ? "100%" : "0%" }} />
                      </div>
                      {errors.email && <div className="rc-error-msg">⚠ {errors.email}</div>}
                    </div>

                    <div className="rc-field">
                      <label className="rc-label">Phone Number</label>
                      <div style={{ position:"relative" }}>
                        <span className="rc-field-icon">📱</span>
                        <input
                          style={inputStyle("phone")}
                          type="tel"
                          placeholder="+91 99999 99999"
                          value={form.phone}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, "").slice(0, 10);
                            update("phone", val);
                          }}
                          onFocus={() => setFocused("phone")}
                          onBlur={() => setFocused("")}
                        />
                        <div className="rc-input-line" style={{ width: focused === "phone" ? "100%" : "0%" }} />
                      </div>
                      {errors.phone && <div className="rc-error-msg">⚠ {errors.phone}</div>}
                    </div>

                    <div className="rc-field">
                      <label className="rc-label">Institution *</label>
                      <div style={{ position:"relative" }}>
                        <span className="rc-field-icon">🏛️</span>
                        <input style={inputStyle("institution")} type="text" placeholder="College / University name"
                          value={form.institution} onChange={(e) => update("institution", e.target.value)}
                          onFocus={() => setFocused("institution")} onBlur={() => setFocused("")} />
                        <div className="rc-input-line" style={{ width: focused === "institution" ? "100%" : "0%" }} />
                      </div>
                      {errors.institution && <div className="rc-error-msg">⚠ {errors.institution}</div>}
                    </div>
                  </div>
                </div>

                <div className="rc-section">
                  <div className="rc-section-title">
                    🎓 Course Information
                    <div className="rc-section-line" />
                  </div>
                  <div className="rc-grid-2" style={{ marginBottom:"1rem" }}>
                    <div className="rc-field">
                      <label className="rc-label">Course Name *</label>
                      <div style={{ position:"relative" }}>
                        <span className="rc-field-icon">🎓</span>
                        <input
                          className="rc-input"
                          type="text"
                          list="course-options"
                          placeholder="Search or select a course..."
                          value={form.courseName}
                          onChange={(e) => update("courseName", e.target.value)}
                          onFocus={() => setFocused("courseName")}
                          onBlur={() => setFocused("")}
                          style={inputStyle("courseName")}
                        />
                        <datalist id="course-options">
                          {COURSE_OPTIONS.map((c) => (
                            <option key={c} value={c} />
                          ))}
                        </datalist>
                        <div className="rc-input-line" style={{ width: focused === "courseName" ? "100%" : "0%" }} />
                      </div>
                      {errors.courseName && <div className="rc-error-msg">⚠ {errors.courseName}</div>}
                    </div>

                    <div className="rc-field">
                      <label className="rc-label">Completion Date *</label>
                      <div style={{ position:"relative" }}>
                        <span className="rc-field-icon">📅</span>
                        <DatePicker
                          selected={form.completionDate}
                          onChange={(date) => update("completionDate", date)}
                          maxDate={new Date()}
                          placeholderText="Select completion date"
                          dateFormat="yyyy-MM-dd"
                          showPopperArrow={false}
                          customInput={<DateInput />}
                        />
                        <div className="rc-input-line" style={{ width: focused === "completionDate" ? "100%" : "0%" }} />
                      </div>
                      {errors.completionDate && <div className="rc-error-msg">⚠ {errors.completionDate}</div>}
                    </div>
                  </div>

                  {form.courseName === "Other" && (
                    <div className="rc-field" style={{ marginBottom:"1rem" }}>
                      <label className="rc-label">Custom Course Name *</label>
                      <div style={{ position:"relative" }}>
                        <span className="rc-field-icon">✏️</span>
                        <input style={inputStyle("customCourse")} type="text" placeholder="Enter your course name"
                          value={form.customCourse} onChange={(e) => update("customCourse", e.target.value)}
                          onFocus={() => setFocused("customCourse")} onBlur={() => setFocused("")} />
                      </div>
                      {errors.customCourse && <div className="rc-error-msg">⚠ {errors.customCourse}</div>}
                    </div>
                  )}

                  <div className="rc-grid-2">
                    <div className="rc-field">
                      <label className="rc-label">Grade / Score</label>
                      <div style={{ position:"relative" }}>
                        <span className="rc-field-icon">⭐</span>
                        <input style={inputStyle("grade")} type="text" placeholder="e.g. A+, 95%, Distinction"
                          value={form.grade} onChange={(e) => update("grade", e.target.value)}
                          onFocus={() => setFocused("grade")} onBlur={() => setFocused("")} />
                      </div>
                    </div>

                    <div className="rc-field">
                      <label className="rc-label">Additional Notes</label>
                      <textarea className="rc-textarea" placeholder="Any additional information..."
                        value={form.description} onChange={(e) => update("description", e.target.value)}
                        style={{ minHeight:"46px" }} />
                    </div>
                  </div>
                </div>

                <div className="rc-actions">
                  <button className="rc-btn-next" onClick={handleNext}>
                    Review Request →
                  </button>
                </div>
              </>
            )}

            {/* ══ STEP 2 ══ */}
            {step === 2 && (
              <>
                <div className="rc-section-title" style={{ marginBottom:"1.2rem" }}>
                  🔍 Review Your Request
                  <div className="rc-section-line" />
                </div>

                <div className="rc-confirm-note">
                  <span style={{ fontSize:"1.2rem" }}>ℹ️</span>
                  <div className="rc-confirm-note-text">
                    Please review all details carefully before submitting. Once submitted, the admin will review your request within 2-3 business days.
                  </div>
                </div>

                <div className="rc-confirm-grid">
                  {[
                    { label:"Student Name",    value: form.studentName },
                    { label:"Email",           value: form.email },
                    { label:"Phone",           value: form.phone || "—" },
                    { label:"Institution",     value: form.institution },
                    { label:"Course",          value: form.courseName === "Other" ? form.customCourse : form.courseName },
                    { label:"Completion Date", value: form.completionDate instanceof Date ? formatDate(form.completionDate) : "—" },
                    { label:"Grade",           value: form.grade || "—" },
                    { label:"Notes",           value: form.description || "—" },
                  ].map((item, i) => (
                    <div className="rc-confirm-item" key={i}>
                      <div className="rc-confirm-label">{item.label}</div>
                      <div className="rc-confirm-value">{item.value}</div>
                    </div>
                  ))}
                </div>

                <div className="rc-actions">
                  <button className="rc-btn-back" onClick={() => setStep(1)}>← Edit</button>
                  <button className="rc-btn-next" onClick={handleSubmit} disabled={loading}>
                    {loading
                      ? <><div className="rc-spinner" /> Submitting...</>
                      : <>🚀 Submit Request</>
                    }
                  </button>
                </div>
              </>
            )}

            {/* ══ STEP 3 ══ */}
            {step === 3 && (
              <div className="rc-success">
                <div className="rc-success-ring">📋</div>
                <h3>Request Submitted!</h3>
                <p>
                  Your certificate request has been submitted successfully.<br />
                  Admin will review and approve within <strong style={{ color:"white" }}>2-3 business days</strong>.<br />
                  You'll be notified once it's ready.
                </p>
                <div className="rc-success-actions">
                  <button className="rc-success-btn rc-success-btn-primary"
                    onClick={() => navigate("/user/my-certificates")}>
                    View My Certificates
                  </button>
                  <button className="rc-success-btn rc-success-btn-outline"
                    onClick={() => {
                      setStep(1);
                      setForm({ studentName:"", email:"", phone:"", courseName:"", customCourse:"", institution:"", completionDate: null, grade:"", description:"" });
                    }}>
                    New Request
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

export default RequestCertificate;