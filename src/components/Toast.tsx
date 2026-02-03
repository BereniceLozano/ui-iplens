import { useEffect } from "react";

interface ToastProps {
  message: string;
  type: "error" | "success" | "info";
  onClose: () => void;
  duration?: number;
}

export function Toast({ message, type, onClose, duration = 3000 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const bgColor = type === "error" ? "var(--color-error)" : type === "success" ? "var(--color-success)" : "var(--color-info)";

  return (
    <div
      className="toast"
      style={{
        backgroundColor: bgColor,
      }}
    >
      <span>{message}</span>
      <button
        onClick={onClose}
        className="toast-close-btn"
      >
        ×
      </button>
    </div>
  );
}
