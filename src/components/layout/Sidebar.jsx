import { Link, useLocation, useNavigate } from "react-router-dom";
import { logout, getRole } from "../../utils/auth";

const USER_MENU = [
  { icon:"⚡", label:"Dashboard",           path:"/user/dashboard" },
  { icon:"🎓", label:"My Certificates",     path:"/user/my-certificates" },
  { icon:"📋", label:"Request Certificate", path:"/user/request-certificate" },
  { icon:"✏️",  label:"Correction Request",  path:"/user/correction-request" },
  { icon:"👤", label:"Profile",             path:"/user/profile" },
  { icon:"🔍", label:"Verify Certificate",  path:"/verify" },
];

const ADMIN_MENU = [
  { icon:"⚡", label:"Dashboard",           path:"/admin/dashboard" },
  { icon:"📋", label:"Verify Requests",     path:"/admin/verify-requests" },
  { icon:"🎓", label:"Issue Certificate",   path:"/admin/issue-certificate" },
  { icon:"📜", label:"Audit Logs",          path:"/admin/audit-logs" },
  { icon:"🔍", label:"Verify Certificate",  path:"/verify" },
];

const Sidebar = ({ collapsed, setCollapsed }) => {
  const location = useLocation();
  const navigate  = useNavigate();
  const role      = getRole();
  const menuItems = role === "admin" ? ADMIN_MENU : USER_MENU;

  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;600&display=swap');
        .sb-wrap{position:fixed;top:0;left:0;height:100vh;width:${collapsed?"72px":"240px"};background:rgba(2,8,20,0.97);border-right:1px solid rgba(0,210,255,0.12);display:flex;flex-direction:column;transition:width 0.3s cubic-bezier(0.4,0,0.2,1);z-index:200;overflow:hidden;}
        .sb-wrap::before{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,#00d2ff,#0062ff,transparent);}
        .sb-logo{display:flex;align-items:center;gap:10px;padding:1.4rem 1.2rem;border-bottom:1px solid rgba(0,210,255,0.08);text-decoration:none;overflow:hidden;}
        .sb-logo-img-wrap{
          width:36px;height:36px;flex-shrink:0;
          border-radius:8px;
          background:#000;
          display:flex;align-items:center;justify-content:center;
          overflow:hidden;
        }
        .sb-logo-img{
          width:34px;height:34px;
          object-fit:contain;
          mix-blend-mode:screen;
          filter:drop-shadow(0 0 6px rgba(0,210,255,0.7)) brightness(1.1);
        }
        .sb-logo-text{font-family:'Orbitron',sans-serif;font-size:.95rem;font-weight:900;letter-spacing:3px;white-space:nowrap;background:linear-gradient(90deg,#00d2ff,#0062ff);-webkit-background-clip:text;-webkit-text-fill-color:transparent;}
        .sb-collapse{display:flex;align-items:center;justify-content:${collapsed?"center":"flex-end"};padding:.6rem ${collapsed?"0":"1rem"};border-bottom:1px solid rgba(0,210,255,0.06);}
        .sb-collapse-btn{width:28px;height:28px;border-radius:7px;background:rgba(0,210,255,0.06);border:1px solid rgba(0,210,255,0.15);color:rgba(0,210,255,0.6);cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:.8rem;transition:all .25s;}
        .sb-collapse-btn:hover{background:rgba(0,210,255,0.12);color:#00d2ff;}
        .sb-role{margin:${collapsed?"8px auto":"8px 1rem"};display:inline-flex;align-items:center;gap:6px;padding:.28rem ${collapsed?".4rem":".8rem"};border-radius:50px;font-family:'Orbitron',sans-serif;font-size:.58rem;letter-spacing:2px;text-transform:uppercase;border:1px solid;white-space:nowrap;overflow:hidden;justify-content:center;}
        .sb-role.admin{background:rgba(167,139,250,.1);color:#a78bfa;border-color:rgba(167,139,250,.25)}
        .sb-role.user{background:rgba(0,210,255,.08);color:#00d2ff;border-color:rgba(0,210,255,.2)}
        .sb-role-dot{width:5px;height:5px;border-radius:50%;background:currentColor;flex-shrink:0;animation:pulse 1.5s infinite}
        @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(1.5)}}
        .sb-section{font-family:'Orbitron',sans-serif;font-size:.55rem;letter-spacing:3px;text-transform:uppercase;color:rgba(0,210,255,0.25);padding:.7rem 1.2rem .3rem;white-space:nowrap;overflow:hidden;}
        .sb-menu{flex:1;overflow-y:auto;overflow-x:hidden;padding:.5rem 0;}
        .sb-menu::-webkit-scrollbar{width:3px}
        .sb-menu::-webkit-scrollbar-thumb{background:rgba(0,210,255,.2);border-radius:2px}
        .sb-item{display:flex;align-items:center;gap:12px;padding:.72rem 1.2rem;margin:.15rem .6rem;border-radius:10px;text-decoration:none;color:rgba(160,210,240,0.5);transition:all 0.2s;position:relative;overflow:hidden;white-space:nowrap;}
        .sb-item:hover{background:rgba(0,210,255,0.07);color:rgba(0,210,255,0.85);}
        .sb-item.active{background:rgba(0,210,255,0.1);color:#00d2ff;border:1px solid rgba(0,210,255,0.2);}
        .sb-item.active::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:linear-gradient(180deg,#00d2ff,#0062ff);border-radius:0 2px 2px 0;}
        .sb-item-icon{font-size:1.1rem;flex-shrink:0;width:22px;text-align:center;}
        .sb-item-label{font-family:'Rajdhani',sans-serif;font-size:.95rem;font-weight:600;letter-spacing:.5px;}
        .sb-footer{padding:.8rem .6rem;border-top:1px solid rgba(0,210,255,0.08);}
        .sb-logout{display:flex;align-items:center;gap:12px;padding:.72rem 1.2rem;border-radius:10px;color:rgba(255,100,100,0.5);cursor:pointer;background:none;border:none;width:100%;transition:all .25s;white-space:nowrap;}
        .sb-logout:hover{background:rgba(255,77,77,0.08);color:#ff6b6b;}
        .sb-logout-icon{font-size:1.1rem;flex-shrink:0;width:22px;text-align:center;}
        .sb-logout-label{font-family:'Rajdhani',sans-serif;font-size:.95rem;font-weight:600;letter-spacing:.5px;}
      `}</style>

      <div className="sb-wrap">
        {/* LOGO */}
        <Link to={role === "admin" ? "/admin/dashboard" : "/user/dashboard"} className="sb-logo">
          <div className="sb-logo-img-wrap">
            <img src="/logo.png" alt="logo" className="sb-logo-img" />
          </div>
          {!collapsed && <span className="sb-logo-text">DigiCert</span>}
        </Link>

        {/* COLLAPSE */}
        <div className="sb-collapse">
          <button className="sb-collapse-btn" onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? "→" : "←"}
          </button>
        </div>

        {/* ROLE BADGE */}
        <div className={`sb-role ${role}`}>
          <div className="sb-role-dot" />
          {!collapsed && (role === "admin" ? "Admin" : "User")}
        </div>

        {/* MENU */}
        <nav className="sb-menu">
          {!collapsed && <div className="sb-section">// Main Menu</div>}
          {menuItems.map((item) => (
            <Link key={item.path} to={item.path}
              className={`sb-item ${location.pathname === item.path ? "active" : ""}`}>
              <span className="sb-item-icon">{item.icon}</span>
              {!collapsed && <span className="sb-item-label">{item.label}</span>}
            </Link>
          ))}
        </nav>

        {/* LOGOUT */}
        <div className="sb-footer">
          <button className="sb-logout" onClick={handleLogout}>
            <span className="sb-logout-icon">🚪</span>
            {!collapsed && <span className="sb-logout-label">Logout</span>}
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;