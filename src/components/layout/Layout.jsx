import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

const Layout = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --cyan: #00d2ff;
          --blue: #0062ff;
          --dark: #020b18;
          --darker: #010610;
          --border: rgba(0,210,255,0.1);
        }
        body {
          background: var(--dark);
          font-family: 'Rajdhani', sans-serif;
          color: white;
          overflow-x: hidden;
        }

        .layout-wrap {
          display: flex;
          min-height: 100vh;
        }

        /* Main content shifts right based on sidebar width */
        .layout-main {
          margin-left: ${collapsed ? "72px" : "240px"};
          margin-top: 64px;
          flex: 1;
          min-height: calc(100vh - 64px);
          padding: 2rem;
          transition: margin-left 0.3s cubic-bezier(0.4,0,0.2,1);
          position: relative;
        }

        /* subtle grid background */
        .layout-main::before {
          content: '';
          position: fixed;
          inset: 0; z-index: 0;
          background-image:
            linear-gradient(rgba(0,210,255,0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,210,255,0.02) 1px, transparent 1px);
          background-size: 40px 40px;
          pointer-events: none;
        }

        /* page content above grid */
        .layout-content {
          position: relative; z-index: 1;
        }

        /* scanlines */
        .layout-scanlines {
          position: fixed; inset: 0; pointer-events: none; z-index: 0;
          background: repeating-linear-gradient(
            0deg, transparent, transparent 2px,
            rgba(0,0,0,0.015) 2px, rgba(0,0,0,0.015) 4px
          );
        }
      `}</style>

      <div className="layout-wrap">
        {/* Scanlines overlay */}
        <div className="layout-scanlines" />

        {/* Sidebar */}
        <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

        {/* Topbar */}
        <Topbar collapsed={collapsed} />

        {/* Page content */}
        <main className="layout-main">
          <div className="layout-content">
            {/* <Outlet /> renders the matched child route */}
            <Outlet />
          </div>
        </main>
      </div>
    </>
  );
};

export default Layout;