// Small in-view UI kit: modal, confirm, toast. No Nocoly dialogs.
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const UICtx = createContext(null);
export const useUI = () => useContext(UICtx);

export function UIProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null);
  const idRef = useRef(0);
  const toast = useCallback((text, kind = 'info') => {
    const id = ++idRef.current;
    setToasts((t) => t.concat([{ id, text: String(text), kind }]));
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 6000 : 3000);
  }, []);
  const confirm = useCallback((opts) => new Promise((resolve) => {
    setDialog({ ...(typeof opts === 'string' ? { message: opts } : opts), resolve });
  }), []);
  const close = (v) => { if (dialog) dialog.resolve(v); setDialog(null); };
  return (
    <UICtx.Provider value={{ toast, confirm }}>
      {children}
      {dialog && (
        <Modal title={dialog.title || 'Please confirm'} onClose={() => close(false)} width="max-w-md"
          footer={<>
            <Btn onClick={() => close(false)}>{dialog.cancelText || 'Cancel'}</Btn>
            <Btn kind={dialog.danger ? 'danger' : 'primary'} onClick={() => close(true)} autoFocus>{dialog.okText || 'OK'}</Btn>
          </>}>
          <div className="p-4 text-sm whitespace-pre-wrap">{dialog.message}</div>
        </Modal>)}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 items-center pointer-events-none">
        {toasts.map((t) => (
          <div key={t.id} className={'px-4 py-2 rounded-lg text-sm shadow-lg text-white ' + (t.kind === 'error' ? 'bg-rose-600' : t.kind === 'success' ? 'bg-emerald-600' : 'bg-slate-900')}>{t.text}</div>))}
      </div>
    </UICtx.Provider>);
}

export function Modal({ title, onClose, children, footer, width = 'max-w-2xl', z = 'z-50' }) {
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose && onClose(); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className={'fixed inset-0 bg-black/40 flex items-center justify-center p-4 ' + z} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose && onClose(); }}>
      <div className={'bg-white rounded-xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-xl ' + width}>
        <div className="px-4 py-3 border-b font-semibold flex justify-between items-center gap-3">
          <span className="truncate">{title}</span>
          {onClose && <button onClick={onClose} className="text-slate-400 hover:text-slate-700 text-lg leading-none">✕</button>}
        </div>
        <div className="flex-1 overflow-y-auto min-h-0">{children}</div>
        {footer && <div className="px-4 py-3 border-t flex justify-end gap-2 bg-slate-50">{footer}</div>}
      </div>
    </div>);
}

export function Btn({ kind = 'default', className = '', ...p }) {
  const k = {
    default: 'border border-slate-300 bg-white hover:bg-slate-50 text-slate-700',
    primary: 'bg-[#714B67] hover:bg-[#5e3d55] text-white',
    danger: 'bg-rose-600 hover:bg-rose-700 text-white',
    ghost: 'hover:bg-slate-100 text-slate-600',
  }[kind];
  return <button {...p} className={'px-3 py-1.5 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed ' + k + ' ' + className} />;
}

export const Spinner = ({ text = 'Loading…' }) => <div className="p-8 text-center text-sm text-slate-400">{text}</div>;
export const ErrorBox = ({ error, onRetry }) => (
  <div className="p-8 flex flex-col items-center gap-3 text-center">
    <div className="text-rose-600 font-medium text-sm">{String(error)}</div>
    {onRetry && <Btn onClick={onRetry}>Try again</Btn>}
  </div>);
