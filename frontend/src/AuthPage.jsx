import { useState } from "react";
import { ArrowRight, Lock, Mail, ShieldCheck, UserRound, Sparkles, Languages, History, LoaderCircle } from "lucide-react";
import { supabase } from "./lib/supabase";
import { useLanguage } from "./LanguageContext.jsx";

export default function AuthPage() {
  const { language, setLanguage, t } = useLanguage();
  const [mode, setMode] = useState("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: name.trim() } }
        });
        if (error) throw error;
        setMessageType("success");
        setMessage(data.session
          ? "Your account has been created. Welcome to ScamShield!"
          : "Account created. Check your email for a confirmation link, then sign in.");
        if (!data.session) setMode("signin");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
      }
    } catch (error) {
      setMessageType("error");
      setMessage(error.message || "We could not complete that request. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function signInWithGoogle() {
    setBusy(true);
    setMessage("");
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin }
      });
      if (error) throw error;
    } catch (error) {
      setMessageType("error");
      setMessage(error.message || "Google sign-in could not be started. Please try again.");
      setBusy(false);
    }
  }

  async function resetPassword() {
    if (!email.trim()) {
      setMessageType("error");
      setMessage("Enter your email address first, then choose Forgot password.");
      return;
    }
    setBusy(true);
    setMessage("");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin });
    setBusy(false);
    setMessageType(error ? "error" : "success");
    setMessage(error ? error.message : "If an account exists for this email, a password reset link has been sent.");
  }

  return <div className="auth-shell">
    <div className="auth-brand"><label className="auth-language"><Languages size={15}/><select aria-label="Website language" value={language} onChange={e=>setLanguage(e.target.value)}><option value="English">English</option><option value="Telugu">తెలుగు</option><option value="Hindi">हिन्दी</option></select></label><span className="brand-icon"><ShieldCheck size={23} /></span><span>Scam<span className="brand-accent">Shield</span></span></div>
    <div className="auth-layout">
      <section className="auth-intro">
        <div className="eyebrow"><Sparkles size={14} /> {t("DIGITAL SAFETY, IN YOUR LANGUAGE")}</div>
        <h1>{t("Pause. Check.")}<br /><span>{t("Stay protected.")}</span></h1>
        <p>{t("Understand suspicious messages, see potential warning signs and keep your personal safety reports together.")}</p>
        <div className="auth-points">
          <span><ShieldCheck size={17} /> {t("Private account history")}</span>
          <span><Languages size={17} /> English · తెలుగు · हिन्दी</span>
          <span><History size={17} /> {t("Your reports, whenever you need them")}</span>
        </div>
      </section>
      <section className="auth-card">
        <div className="auth-card-heading"><div className="auth-icon"><ShieldCheck size={22} /></div><div><div className="step-label">{t("YOUR DIGITAL SAFETY SPACE")}</div><h2>{mode === "signin" ? t("Welcome back") : t("Create your account")}</h2></div></div>
        <p className="auth-subtitle">{mode === "signin" ? "Sign in to continue to ScamShield." : "Create an account to keep your safety reports together."}</p>
        <button type="button" className="auth-google" onClick={signInWithGoogle} disabled={busy}>
          <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.91c-.58 2.96-2.26 5.48-4.74 7.18l7.72 5.99c4.51-4.17 7.09-10.31 7.09-17.64Z"/><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.54 2.56 10.78l7.97-6.19Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.81l-7.72-5.99c-2.14 1.45-4.89 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 43.62 14.62 48 24 48Z"/></svg>
          Continue with Google
        </button>
        <div className="auth-divider"><span>{t("OR CONTINUE WITH EMAIL")}</span></div>
        <form onSubmit={submit} className="auth-form">
          {mode === "signup" && <label>{t("Full name")}<div className="auth-input"><UserRound size={17} /><input value={name} onChange={e => setName(e.target.value)} placeholder={t("Your name")} autoComplete="name" required /></div></label>}
          <label>{t("Email address")}<div className="auth-input"><Mail size={17} /><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required /></div></label>
          <label>{t("Password")}<div className="auth-input"><Lock size={17} /><input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder={t("At least 6 characters")} minLength={6} autoComplete={mode === "signup" ? "new-password" : "current-password"} required /></div></label>
          {mode === "signin" && <button type="button" className="auth-forgot" onClick={resetPassword} disabled={busy}>{t("Forgot password?")}</button>}
          <button className="auth-submit" type="submit" disabled={busy}>{busy ? <><LoaderCircle className="spin" size={18} /> Please wait...</> : <>{mode === "signin" ? t("Sign in") : t("Create account")} <ArrowRight size={18} /></>}</button>
        </form>
        {message && <p className={"auth-message " + messageType} role="status">{message}</p>}
        <p className="auth-switch">{mode === "signin" ? "New to ScamShield?" : "Already have an account?"} <button type="button" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setMessage(""); }}>{mode === "signin" ? "Create an account" : "Sign in"}</button></p>
        <p className="auth-privacy"><Lock size={13} /> {t("Your reports are private to your account.")}</p>
      </section>
    </div>
    <footer className="auth-footer">{t("SCAMSHIELD · DIGITAL SAFETY")} <span>{t("Pause before you pay.")}</span></footer>
  </div>;
}
