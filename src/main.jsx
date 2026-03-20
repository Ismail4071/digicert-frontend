import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";

import { AuthProvider } from "./context/AuthContext";
import { CertificateProvider } from "./context/CertificateContext";

import "./styles/global.css";
import "./styles/theme.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <AuthProvider>
      <CertificateProvider>
        <App />
      </CertificateProvider>
    </AuthProvider>
  </BrowserRouter>
);