import { useState } from "react";

export function UserNameField({ name, value, onChange }) {

    return (

        <div>
            <label className="block text-[9px] font-black uppercase tracking-widest text-slate-500 mb-1.5 ml-1">
                Email
            </label>
            <input
                name={name}
                type="email"
                required
                placeholder="entity@domain.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 outline-none focus:border-indigo-500 text-slate-200 transition-all text-sm placeholder:text-slate-700"
                value={value}
                onChange={onChange}
            />
        </div>
    );
};