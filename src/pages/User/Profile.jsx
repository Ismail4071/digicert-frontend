import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getToken } from "../../utils/auth";
import api from "../../services/api";

const Profile = () => {
  const [visible, setVisible]   = useState(false);
  const [user, setUser]         = useState(null);
  const [loading, setLoading]   = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving]     = useState(false);
  const [toast, setToast]       = useState(null);
  const [form, setForm]         = useState({ name:"", email:"", phone:"", bio:"" });
  const [passForm, setPassForm] = useState({ current:"", newPass:"", confirm:"" });
  const [showPass, setShowPass] = useState({ current:false, new:false, confirm:false });
  const [passLoading, setPassLoading] = useState(false);
  const [passError, setPassError]     = useState("");
  const [activeTab, setActiveTab]     = useState("profile");
  const navigate = useNavigate();

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    setTimeout(() => setVisible(true), 50);
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await api.get("/auth/profile");
      setUser(res.data);
      setForm({ name: res.data.name || "", email: res.data.email || "", phone: res.data.phone || "", bio: res.data.bio || "" });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.put("/auth/profile", { name: form.name, phone: form.phone, bio: form.bio });
      setUser(res.data);
      setEditMode(false);
      showToast("✅ Profile updated successfully!");
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to update.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    setPassError("");
    if (!passForm.current)              { setPassError("Enter current password"); return; }
    if (passForm.newPass.length < 6)    { setPassError("New password min 6 chars"); return; }
    if (passForm.newPass !== passForm.confirm) { setPassError("Passwords don't match"); return; }
    setPassLoading(true);
    try {
      await api.put("/auth/change-password", { currentPassword: passForm.current, newPassword: passForm.newPass });
      setPassForm({ current:"", newPass:"", confirm:"" });
      showToast("🔐 Password changed successfully!");
    } catch (err) {
      setPassError(err?.response?.data?.message || "Failed to change password.");
    } finally {
      setPassLoading(false);
    }
  };

  const initials = (user?.name || "?").split(" ").map(w => w[0]).join("").slice(0,2).toUpperCase();

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;600&display=swap');

        .pf-wrap{opacity:0;transform:translateY(16px);transition:opacity .5s,transform .5s;max-width:680px}
        .pf-wrap.visible{opacity:1;transform:none}

        .pf-toast{position:fixed;top:80px;right:1.5rem;z-index:999;padding:.8rem 1.4rem;border-radius:12px;font-family:'Orbitron',sans-serif;font-size:.72rem;letter-spacing:1.5px;animation:slideIn .3s ease both;box-shadow:0 10px 40px rgba(0,0,0,.4)}
        .pf-toast.success{background:rgba(0,255,136,.1);border:1px solid rgba(0,255,136,.3);color:#00ff88}
        .pf-toast.error{background:rgba(255,77,77,.1);border:1px solid rgba(255,77,77,.3);color:#ff6b6b}
        @keyframes slideIn{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:none}}

        /* HEADER */
        .pf-header{margin-bottom:2rem;animation:fadeUp .5s .1s ease both}
        .pf-title{font-family:'Orbitron',sans-serif;font-size:1.3rem;font-weight:900;color:white;letter-spacing:1px}
        .pf-title span{background:linear-gradient(90deg,#00d2ff,#a78bfa);background-size:200%;-webkit-background-clip:text;-webkit-text-fill-color:transparent;animation:shimmer 3s linear infinite}
        @keyframes shimmer{0%{background-position:0%}100%{background-position:200%}}
        .pf-sub{font-size:.85rem;color:rgba(160,210,240,.45);margin-top:4px}

        /* PROFILE HERO */
        .pf-hero{background:rgba(0,210,255,.03);border:1px solid rgba(0,210,255,.1);border-radius:18px;overflow:hidden;margin-bottom:1.5rem;animation:fadeUp .5s .15s ease both}
        .pf-hero::before{content:'';display:block;height:80px;background:linear-gradient(135deg,rgba(0,210,255,.08),rgba(167,139,250,.06))}
        .pf-hero-body{padding:0 1.8rem 1.8rem;margin-top:-40px}
        .pf-avatar-wrap{position:relative;display:inline-block;margin-bottom:1rem}
        .pf-avatar{width:80px;height:80px;border-radius:50%;background:linear-gradient(135deg,#00d2ff,#a78bfa);display:flex;align-items:center;justify-content:center;font-family:'Orbitron',sans-serif;font-size:1.5rem;font-weight:900;color:#020b18;border:3px solid rgba(2,11,24,.8);box-shadow:0 0 25px rgba(0,210,255,.3)}
        .pf-avatar-ring{position:absolute;inset:-4px;border-radius:50%;border:1px solid rgba(0,210,255,.3);animation:rotate 8s linear infinite}
        @keyframes rotate{to{transform:rotate(360deg)}}
        .pf-online-dot{position:absolute;bottom:4px;right:4px;width:14px;height:14px;border-radius:50%;background:#00ff88;border:2px solid rgba(2,11,24,.8);box-shadow:0 0 8px rgba(0,255,136,.6)}
        .pf-hero-name{font-family:'Orbitron',sans-serif;font-size:1.1rem;font-weight:900;color:white;margin-bottom:3px}
        .pf-hero-email{font-size:.85rem;color:rgba(160,210,240,.5);margin-bottom:.8rem}
        .pf-hero-badges{display:flex;gap:.6rem;flex-wrap:wrap}
        .pf-role-badge{display:inline-flex;align-items:center;gap:5px;padding:.28rem .85rem;border-radius:50px;font-family:'Orbitron',sans-serif;font-size:.62rem;letter-spacing:2px;text-transform:uppercase}
        .pf-joined{font-size:.75rem;color:rgba(160,210,240,.35);margin-top:.5rem;letter-spacing:.5px}

        /* TABS */
        .pf-tabs{display:flex;gap:.5rem;margin-bottom:1.2rem;animation:fadeUp .5s .2s ease both}
        .pf-tab{padding:.45rem 1.2rem;border-radius:50px;font-family:'Orbitron',sans-serif;font-size:.65rem;letter-spacing:2px;text-transform:uppercase;cursor:pointer;border:1px solid rgba(0,210,255,.12);background:rgba(0,0,0,.2);color:rgba(160,210,240,.4);transition:all .25s}
        .pf-tab:hover{border-color:rgba(0,210,255,.3);color:rgba(0,210,255,.7)}
        .pf-tab.active{background:rgba(0,210,255,.1);border-color:rgba(0,210,255,.4);color:#00d2ff}

        /* CARD */
        .pf-card{background:rgba(0,210,255,.02);border:1px solid rgba(0,210,255,.1);border-radius:16px;overflow:hidden;animation:fadeUp .5s .25s ease both}
        .pf-card::before{content:'';display:block;height:2px;background:linear-gradient(90deg,transparent,#00d2ff,#a78bfa,transparent)}
        .pf-card-hd{display:flex;align-items:center;justify-content:space-between;padding:1.1rem 1.4rem;border-bottom:1px solid rgba(0,210,255,.07)}
        .pf-card-title{font-family:'Orbitron',sans-serif;font-size:.7rem;letter-spacing:2px;color:rgba(200,230,255,.7);text-transform:uppercase}
        .pf-edit-btn{padding:.38rem 1rem;border-radius:8px;font-family:'Orbitron',sans-serif;font-size:.65rem;letter-spacing:1px;cursor:pointer;transition:all .25s;border:1px solid rgba(0,210,255,.2);background:transparent;color:rgba(0,210,255,.6)}
        .pf-edit-btn:hover{background:rgba(0,210,255,.08);color:#00d2ff}
        .pf-card-body{padding:1.4rem}

        /* FORM */
        .pf-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
        @media(max-width:540px){.pf-grid-2{grid-template-columns:1fr}}
        .pf-field{margin-bottom:1rem}
        .pf-label{display:block;font-size:.65rem;letter-spacing:2px;text-transform:uppercase;color:rgba(0,210,255,.5);margin-bottom:.4rem;font-family:'Orbitron',sans-serif}
        .pf-wrap-f{position:relative}
        .pf-icon{position:absolute;left:13px;top:50%;transform:translateY(-50%);font-size:.9rem;opacity:.4;pointer-events:none}
        .pf-input{width:100%;padding:.8rem 1rem .8rem 2.6rem;background:rgba(0,0,0,.3);border:1px solid rgba(0,210,255,.12);border-radius:10px;color:white;font-family:'Rajdhani',sans-serif;font-size:1rem;outline:none;transition:all .3s}
        .pf-input::placeholder{color:rgba(255,255,255,.2)}
        .pf-input:focus{border-color:#00d2ff;background:rgba(0,210,255,.04);box-shadow:0 0 0 3px rgba(0,210,255,.08)}
        .pf-input:disabled{opacity:.4;cursor:not-allowed}
        textarea.pf-textarea{width:100%;padding:.8rem 1rem;min-height:80px;resize:vertical;background:rgba(0,0,0,.3);border:1px solid rgba(0,210,255,.12);border-radius:10px;color:white;font-family:'Rajdhani',sans-serif;font-size:1rem;outline:none;transition:all .3s}
        textarea.pf-textarea::placeholder{color:rgba(255,255,255,.2)}
        textarea.pf-textarea:focus{border-color:#00d2ff;background:rgba(0,210,255,.04);box-shadow:0 0 0 3px rgba(0,210,255,.08)}

        /* INFO VIEW */
        .pf-info-grid{display:grid;grid-template-columns:1fr 1fr;gap:.8rem}
        @media(max-width:540px){.pf-info-grid{grid-template-columns:1fr}}
        .pf-info-item{background:rgba(0,0,0,.2);border:1px solid rgba(0,210,255,.07);border-radius:10px;padding:.8rem 1rem}
        .pf-info-label{font-size:.6rem;letter-spacing:2px;text-transform:uppercase;color:rgba(0,210,255,.35);font-family:'Orbitron',sans-serif;margin-bottom:4px}
        .pf-info-val{font-size:.9rem;color:rgba(200,230,255,.8);font-family:'Rajdhani',sans-serif}

        /* SAVE ACTIONS */
        .pf-save-actions{display:flex;gap:.8rem;justify-content:flex-end;margin-top:1.2rem}
        .pf-btn-cancel{padding:.72rem 1.4rem;border-radius:9px;border:1px solid rgba(255,255,255,.1);background:transparent;color:rgba(255,255,255,.4);font-family:'Orbitron',sans-serif;font-size:.65rem;letter-spacing:1.5px;cursor:pointer;transition:all .25s}
        .pf-btn-cancel:hover{border-color:rgba(255,255,255,.2);color:rgba(255,255,255,.7)}
        .pf-btn-save{padding:.72rem 1.8rem;border-radius:9px;border:none;background:linear-gradient(135deg,#00d2ff,#a78bfa);color:#020b18;font-family:'Orbitron',sans-serif;font-size:.7rem;font-weight:700;letter-spacing:2px;cursor:pointer;transition:all .3s;box-shadow:0 0 20px rgba(0,210,255,.25);display:flex;align-items:center;gap:7px}
        .pf-btn-save:hover{transform:translateY(-2px);box-shadow:0 0 30px rgba(0,210,255,.4)}
        .pf-btn-save:disabled{opacity:.4;cursor:not-allowed;transform:none!important}
        .pf-spinner{width:13px;height:13px;border:2px solid rgba(2,11,24,.3);border-top-color:#020b18;border-radius:50%;animation:spin .7s linear infinite}
        @keyframes spin{to{transform:rotate(360deg)}}

        /* PASSWORD TAB */
        .pf-pass-field{margin-bottom:1rem;position:relative}
        .pf-pass-eye{position:absolute;right:12px;top:50%;transform:translateY(-50%);background:none;border:none;color:rgba(255,255,255,.35);cursor:pointer;font-size:.95rem;padding:4px;transition:opacity .2s}
        .pf-pass-eye:hover{color:rgba(255,255,255,.8)}
        .pf-pass-error{display:flex;align-items:center;gap:7px;padding:.65rem 1rem;margin-bottom:1rem;background:rgba(255,77,77,.07);border:1px solid rgba(255,77,77,.25);border-radius:8px;color:#ff6b6b;font-size:.82rem;animation:fadeUp .3s ease both}

        /* SKELETON */
        .pf-skel{background:linear-gradient(90deg,rgba(0,210,255,.04) 25%,rgba(0,210,255,.08) 50%,rgba(0,210,255,.04) 75%);background-size:200% 100%;animation:skel 1.5s infinite;border-radius:8px}
        @keyframes skel{0%{background-position:200% 0}100%{background-position:-200% 0}}

        @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
      `}</style>

      {toast && <div className={`pf-toast ${toast.type}`}>{toast.msg}</div>}

      <div className={`pf-wrap ${visible ? "visible" : ""}`}>

        {/* HEADER */}
        <div className="pf-header">
          <div className="pf-title">My <span>Profile</span></div>
          <div className="pf-sub">Manage your account information</div>
        </div>

        {/* HERO */}
        <div className="pf-hero">
          <div className="pf-hero-body">
            {loading ? (
              <div style={{ display:"flex", gap:"1rem", alignItems:"center" }}>
                <div className="pf-skel" style={{ width:"80px", height:"80px", borderRadius:"50%", flexShrink:0 }} />
                <div style={{ flex:1 }}>
                  <div className="pf-skel" style={{ height:"16px", width:"60%", marginBottom:"8px" }} />
                  <div className="pf-skel" style={{ height:"12px", width:"40%" }} />
                </div>
              </div>
            ) : (
              <>
                <div className="pf-avatar-wrap">
                  <div className="pf-avatar">{initials}</div>
                  <div className="pf-avatar-ring" />
                  <div className="pf-online-dot" />
                </div>
                <div className="pf-hero-name">{user?.name || "—"}</div>
                <div className="pf-hero-email">{user?.email || "—"}</div>
                <div className="pf-hero-badges">
                  <span className="pf-role-badge"
                    style={{ background:"rgba(0,210,255,.1)", color:"#00d2ff", border:"1px solid rgba(0,210,255,.25)" }}>
                    👤 {user?.role || "user"}
                  </span>
                  {user?.certCount !== undefined && (
                    <span className="pf-role-badge"
                      style={{ background:"rgba(0,255,136,.08)", color:"#00ff88", border:"1px solid rgba(0,255,136,.2)" }}>
                      🎓 {user.certCount} Certs
                    </span>
                  )}
                </div>
                <div className="pf-joined">
                  Joined {user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", { year:"numeric", month:"long" }) : "—"}
                </div>
              </>
            )}
          </div>
        </div>

        {/* TABS */}
        <div className="pf-tabs">
          {["profile", "security"].map((t) => (
            <button key={t} className={`pf-tab ${activeTab === t ? "active" : ""}`}
              onClick={() => setActiveTab(t)}>
              {t === "profile" ? "👤 Profile" : "🔐 Security"}
            </button>
          ))}
        </div>

        {/* ── PROFILE TAB ── */}
        {activeTab === "profile" && (
          <div className="pf-card">
            <div className="pf-card-hd">
              <span className="pf-card-title">// Personal Information</span>
              {!editMode && !loading && (
                <button className="pf-edit-btn" onClick={() => setEditMode(true)}>✏️ Edit</button>
              )}
            </div>
            <div className="pf-card-body">
              {loading ? (
                <div style={{ display:"flex", flexDirection:"column", gap:"10px" }}>
                  {[1,2,3,4].map(i => <div key={i} className="pf-skel" style={{ height:"50px" }} />)}
                </div>
              ) : editMode ? (
                <>
                  <div className="pf-grid-2">
                    <div className="pf-field">
                      <label className="pf-label">Full Name</label>
                      <div className="pf-wrap-f">
                        <span className="pf-icon">👤</span>
                        <input className="pf-input" type="text" value={form.name}
                          onChange={(e) => setForm(p=>({...p, name:e.target.value}))}
                          placeholder="Your full name" />
                      </div>
                    </div>
                    <div className="pf-field">
                      <label className="pf-label">Email (read-only)</label>
                      <div className="pf-wrap-f">
                        <span className="pf-icon">✉️</span>
                        <input className="pf-input" type="email" value={form.email} disabled />
                      </div>
                    </div>
                  </div>
                  <div className="pf-field">
                    <label className="pf-label">Phone</label>
                    <div className="pf-wrap-f">
                      <span className="pf-icon">📱</span>
                      <input className="pf-input" type="tel" value={form.phone}
                        onChange={(e) => setForm(p=>({...p, phone:e.target.value}))}
                        placeholder="+91 9999999999" />
                    </div>
                  </div>
                  <div className="pf-field">
                    <label className="pf-label">Bio</label>
                    <textarea className="pf-textarea" value={form.bio}
                      onChange={(e) => setForm(p=>({...p, bio:e.target.value}))}
                      placeholder="Tell us about yourself..." />
                  </div>
                  <div className="pf-save-actions">
                    <button className="pf-btn-cancel" onClick={() => setEditMode(false)}>Cancel</button>
                    <button className="pf-btn-save" onClick={handleSave} disabled={saving}>
                      {saving ? <><div className="pf-spinner" /> Saving...</> : <>💾 Save Changes</>}
                    </button>
                  </div>
                </>
              ) : (
                <div className="pf-info-grid">
                  {[
                    { label:"Full Name", val: user?.name   || "—", icon:"👤" },
                    { label:"Email",     val: user?.email  || "—", icon:"✉️" },
                    { label:"Phone",     val: user?.phone  || "Not set", icon:"📱" },
                    { label:"Role",      val: user?.role   || "user", icon:"🛡" },
                    { label:"Bio",       val: user?.bio    || "Not set", icon:"📝" },
                    { label:"Member Since", val: user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—", icon:"📅" },
                  ].map((f,i) => (
                    <div className="pf-info-item" key={i}
                      style={ f.label === "Bio" ? { gridColumn:"1/-1" } : {} }>
                      <div className="pf-info-label">{f.icon} {f.label}</div>
                      <div className="pf-info-val">{f.val}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── SECURITY TAB ── */}
        {activeTab === "security" && (
          <div className="pf-card">
            <div className="pf-card-hd">
              <span className="pf-card-title">// Change Password</span>
            </div>
            <div className="pf-card-body">
              {passError && <div className="pf-pass-error">⚠️ {passError}</div>}

              {[
                { label:"Current Password", key:"current",  placeholder:"Enter current password",  icon:"🔑" },
                { label:"New Password",     key:"newPass",  placeholder:"Create new password",      icon:"🔒" },
                { label:"Confirm Password", key:"confirm",  placeholder:"Re-enter new password",    icon:"🔐" },
              ].map((f) => (
                <div className="pf-pass-field pf-field" key={f.key}>
                  <label className="pf-label">{f.label}</label>
                  <div className="pf-wrap-f">
                    <span className="pf-icon">{f.icon}</span>
                    <input className="pf-input"
                      type={showPass[f.key] ? "text" : "password"}
                      placeholder={f.placeholder}
                      value={passForm[f.key]}
                      onChange={(e) => setPassForm(p=>({...p, [f.key]:e.target.value}))}
                      style={{ paddingRight:"2.5rem" }} />
                    <button className="pf-pass-eye" type="button"
                      onClick={() => setShowPass(p=>({...p, [f.key]:!p[f.key]}))}>
                      {showPass[f.key] ? "🙈" : "👁️"}
                    </button>
                  </div>
                </div>
              ))}

              <div className="pf-save-actions">
                <button className="pf-btn-save" onClick={handleChangePassword} disabled={passLoading}>
                  {passLoading ? <><div className="pf-spinner" /> Changing...</> : <>🔐 Change Password</>}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Profile;