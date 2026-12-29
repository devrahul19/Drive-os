import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

interface Ctx {
  toast: (message: string) => void;
}
const ToastContext = createContext<Ctx>({ toast: () => {} });

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<{ id: number; text: string } | null>(null);
  const timer = useRef<number>(0);

  const toast = useCallback((text: string) => {
    window.clearTimeout(timer.current);
    setMessage({ id: Date.now(), text });
    timer.current = window.setTimeout(() => setMessage(null), 3600);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {message && (
        <div
          key={message.id}
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed left-1/2 z-50 w-[min(92vw,520px)] animate-toast-in rounded-2xl bg-surface-3/95 px-5 py-3.5 text-center text-[15px] font-medium text-white shadow-2xl backdrop-blur-xl"
          style={{ bottom: 'max(var(--sab), 20px)' }}
        >
          {message.text}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
