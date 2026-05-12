import React from "react";
import { X } from "lucide-react";

/**
 * Shared Modal for all Management Actions
 * @param {boolean} isOpen - Control visibility
 * @param {function} onClose - Close handler
 * @param {string} title - Modal heading
 * @param {React.ReactNode} children - Modal content
 * @param {React.ReactNode} footer - Optional action buttons
 * @param {string} type - 'info', 'success', 'danger', 'warning'
 * @param {JSX.Element} icon - Lucide icon to display in header
 */
const ManagerModal = ({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  footer, 
  type = 'info', 
  icon: Icon 
}) => {
  if (!isOpen) return null;

  const typeStyles = {
    info: "text-slate-400 bg-slate-50",
    success: "text-green-500 bg-green-50",
    danger: "text-red-500 bg-red-50",
    warning: "text-orange-500 bg-orange-50",
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300" 
        onClick={onClose} 
      />
      
      {/* Modal Container */}
      <div className="relative bg-white w-full max-w-lg rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-slate-50">
          <div className="flex items-center gap-3">
             {Icon && (
               <div className={`p-2 rounded-lg ${typeStyles[type]}`}>
                 <Icon size={20} />
               </div>
             )}
             <div>
                <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest">{title}</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Manager Authorization Required</p>
             </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-white rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-8">
           {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="px-8 py-5 bg-slate-50 border-t border-gray-100 flex items-center justify-end gap-3 font-black text-[10px] uppercase tracking-widest">
             {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManagerModal;
