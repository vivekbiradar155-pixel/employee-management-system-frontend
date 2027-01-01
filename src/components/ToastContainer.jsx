import React from 'react';
import { X } from 'lucide-react';
import { useAppBus } from '../context/AppBusContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useAppBus();
  if (!toasts.length) return null;

  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`}>
          <span>{t.message}</span>
          <button
            onClick={() => dismissToast(t.id)}
            style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
