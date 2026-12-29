import { useRef, useState } from "react";
import { Camera, Lock, Save, UserRound, X, LoaderCircle } from "lucide-react";
import { supabase } from "./lib/supabase";
import { useLanguage } from "./LanguageContext.jsx";

export default function ProfileSettings({ user, onClose, inline = false }) {
  const { t } = useLanguage();
  const [name, setName] = useState(user.user_metadata?.full_name || user.user_metadata?.name || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const fileRef = useRef(null);
  const avatar = user.user_metadata?.avatar_url || user.user_metadata?.picture || "";

  async function saveName(event) {
    event.preventDefault();
    setBusy("name"); setMessage("");
    const { error } = await supabase.auth.updateUser({ data: { full_name: name.trim(), name: name.trim() } });
    setBusy("");
    setMessageType(error ? "error" : "success");
    setMessage(error ? error.message : t("Your profile name has been updated."));
  }

  async function uploadAvatar(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { setMessageType("error"); setMessage(t("Choose an image file.")); return; }
    if (file.size > 3 * 1024 * 1024) { setMessageType("error"); setMessage(t("Choose an image smaller than 3 MB.")); return; }
    setBusy("avatar"); setMessage("");
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = user.id + "/" + Date.now() + "." + ext;
    const { error: uploadError } = await supabase.storage.from("avatars").upload(path, file, { upsert: true, contentType: file.type });
    if (uploadError) {
      setBusy(""); setMessageType("error");
      setMessage(uploadError.message.includes("Bucket not found") ? t("The avatars storage bucket has not been created yet. Follow the setup SQL instructions.") : uploadError.message);
      return;
    }
    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    const { error } = await supabase.auth.updateUser({ data: { avatar_url: data.publicUrl } });
    setBusy(""); setMessageType(error ? "error" : "success");
    setMessage(error ? error.message : t("Your profile picture has been updated."));
  }

  async function changePassword(event) {
    event.preventDefault();
    if (password.length < 8) { setMessageType("error"); setMessage(t("Use at least 8 characters for your new password.")); return; }
    if (password !== confirmPassword) { setMessageType("error"); setMessage(t("The passwords do not match.")); return; }
    setBusy("password"); setMessage("");
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(""); setPassword(""); setConfirmPassword("");
    setMessageType(error ? "error" : "success");
    setMessage(error ? error.message : t("Your password has been changed successfully."));
  }

  return <div className={inline ? "profile-overlay profile-inline" : "profile-overlay"} onMouseDown={e => { if (!inline && e.target === e.currentTarget) onClose?.(); }}>
    <section className="profile-modal" role="dialog" aria-modal="true" aria-labelledby="profile-title">
      <div className="profile-modal-head"><div><div className="step-label">{t("YOUR ACCOUNT")}</div><h2 id="profile-title">{t("Profile settings")}</h2></div>{!inline && <button className="profile-close" onClick={onClose} aria-label={t("Close profile settings")}><X size={20}/></button>}</div>
      <div className="profile-avatar-row">
        <div className="profile-avatar">{avatar ? <img src={avatar} alt="Profile"/> : <UserRound size={30}/>}</div>
        <div className="profile-avatar-copy"><strong>{t("Profile picture")}</strong><span>{t("JPG, PNG or WebP · up to 3 MB")}</span><button type="button" onClick={() => fileRef.current?.click()} disabled={busy === "avatar"}>{busy === "avatar" ? <LoaderCircle className="spin" size={15}/> : <Camera size={15}/>} {busy === "avatar" ? t("Uploading...") : t("Upload photo")}</button><input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={uploadAvatar}/></div>
      </div>
      <form className="profile-form" onSubmit={saveName}>
        <label>{t("Full name")}<input value={name} onChange={e => setName(e.target.value)} placeholder={t("Your name")} maxLength={80}/></label>
        <label>{t("Email address")}<input value={user.email || ""} readOnly/></label>
        <button className="profile-primary" type="submit" disabled={busy !== "" || !name.trim()}>{busy === "name" ? <LoaderCircle className="spin" size={16}/> : <Save size={16}/>} {t("Save profile")}</button>
      </form>
      <div className="profile-section-title"><Lock size={16}/> {t("Change password")}</div>
      <form className="profile-form" onSubmit={changePassword}>
        <label>{t("New password")}<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder={t("At least 8 characters")} minLength={8} autoComplete="new-password"/></label>
        <label>{t("Confirm new password")}<input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder={t("Enter the password again")} minLength={8} autoComplete="new-password"/></label>
        <button className="profile-secondary" type="submit" disabled={busy !== "" || !password || !confirmPassword}>{busy === "password" ? <LoaderCircle className="spin" size={16}/> : <Lock size={16}/>}{t("Update password")}</button>
      </form>
      {message && <p className={"auth-message " + messageType} role="status">{message}</p>}
      <p className="profile-footnote">{t("Password changes apply to email/password sign-in. Google sign-in users continue to authenticate with Google.")}</p>
    </section>
  </div>;
}
