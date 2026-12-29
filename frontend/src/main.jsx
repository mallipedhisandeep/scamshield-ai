import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { LanguageProvider } from "./LanguageContext.jsx";
import { AuthProvider, useAuth } from "./lib/AuthContext.jsx";
import AuthPage from "./AuthPage.jsx";
import "./styles.css";

function AppGate() {
  const { user, loading } = useAuth();
  if (loading) return <div className="auth-loading"><span className="brand-icon">🛡️</span><p>Preparing your secure ScamShield session...</p></div>;
  return user ? <App /> : <AuthPage />;
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode><LanguageProvider><AuthProvider><AppGate /></AuthProvider></LanguageProvider></React.StrictMode>
);
