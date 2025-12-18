import React from 'react';

export default function NavButton({ icon: Icon, label, isActive, onClick }) {
    return (
        <button onClick={onClick} className={`flex flex-col items-center justify-center gap-1 p-2 w-16 transition-all duration-300 ${isActive ? 'text-emerald-400' : 'text-slate-500 hover:text-slate-300'}`}>
            <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
            <span className="text-[9px] font-medium">{label}</span>
        </button>
    );
}
