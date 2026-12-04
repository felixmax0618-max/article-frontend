import React, { useEffect } from 'react';
import './Notification.css';

const TYPE_META = {
  success: { icon: '✓', defaultTitle: 'Success' },
  error: { icon: '✕', defaultTitle: 'Error' },
  warning: { icon: '⚠', defaultTitle: 'Warning' },
  info: { icon: 'ℹ', defaultTitle: 'Notice' },
};

export default function Notification({
  open = false,
  type = 'info', // 'success' | 'error' | 'warning' | 'info'
  title,
  message = '',
  duration = 3200,
  onClose,
}) {
  useEffect(() => {
    if (!open || !onClose || duration <= 0) return;

    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [open, duration, onClose]);

  if (!open) return null;

  const meta = TYPE_META[type] || TYPE_META.info;
  const progressDuration = `${Math.max(duration, 1000)}ms`;

  return (
    <div className="toast-viewport" role="status" aria-live="polite">
      <div className={`toast-card toast-${type}`}>
        <div className="toast-main">
          <div className="toast-icon-badge" aria-hidden="true">
            {meta.icon}
          </div>

          <div className="toast-content">
            <div className="toast-title">{title || meta.defaultTitle}</div>
            {message && <div className="toast-message">{message}</div>}
          </div>

          {onClose && (
            <button
              type="button"
              className="toast-close-btn"
              onClick={onClose}
              aria-label="Close notification"
            >
              ×
            </button>
          )}
        </div>

        {duration > 0 && (
          <div
            className="toast-progress-bar"
            style={{ animationDuration: progressDuration }}
          />
        )}
      </div>
    </div>
  );
}