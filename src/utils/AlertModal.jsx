import React from 'react';
import { createRoot } from 'react-dom/client';
import { AlertCircle, CheckCircle, Info } from 'lucide-react';

export const showAlert = (message, type = 'info') => {
  const container = document.createElement('div');
  document.body.appendChild(container);
  
  const root = createRoot(container);
  
  const close = () => {
    // Adding a short timeout to allow an exit animation to play if we wanted to add one
    setTimeout(() => {
      root.unmount();
      container.remove();
    }, 10);
  };

  root.render(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 animate-in fade-in duration-200" style={{ fontFamily: "Outfit, sans-serif" }}>
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={close} />
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="p-8 text-center">
          <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-6
            ${type === 'success' ? 'bg-emerald-50 text-emerald-500' : 
              type === 'error' ? 'bg-red-50 text-red-500' : 
              'bg-orange-50 text-[#FF8C00]'}`}>
            {type === 'success' && <CheckCircle size={40} />}
            {type === 'error' && <AlertCircle size={40} />}
            {type === 'info' && <Info size={40} />}
          </div>
          <h3 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">
            {type === 'success' ? 'Success' : type === 'error' ? 'Error' : 'Notice'}
          </h3>
          <p className="text-slate-500 text-sm font-medium leading-relaxed mb-8">
            {message}
          </p>
          <button
            onClick={close}
            className={`w-full py-3.5 px-4 rounded-2xl font-bold text-white transition-all active:scale-95 shadow-lg
              ${type === 'success' ? 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/25' : 
                type === 'error' ? 'bg-red-500 hover:bg-red-600 shadow-red-500/25' : 
                'bg-slate-900 hover:bg-black shadow-slate-900/25'}`}
          >
            Okay, got it
          </button>
        </div>
      </div>
    </div>
  );
};
