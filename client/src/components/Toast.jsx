import { useEffect } from "react";

/* Pop-up message at the top of the screen. toast = { type: "success" | "error", text } */
export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  return (
    <div className={`toast ${toast.type}`} role="status">
      <span className="toast-ico">{toast.type === "success" ? "✓" : "!"}</span>
      <p>{toast.text}</p>
      <button type="button" onClick={onClose} aria-label="Close message">×</button>
    </div>
  );
}
