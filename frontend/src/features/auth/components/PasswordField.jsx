import { useState } from 'react'
import { ShowPasswordButton } from './ShowPasswordButton';
export function PasswordField({ name, value, onChange ,enableShowPassword=false }) {
  const [showConfirm, setShowConfirm] = useState(false)
  return (

    <div>
      <label className="block text-[9px] font-black uppercase tracking-widest text-slate-500 mb-1.5 ml-1">Password</label>
      <div className="relative group">
        <input
          name={name}
          type={showConfirm ? "text" : "password"}
          required
          value={value}
          placeholder="••••••••"
          className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 outline-none focus:border-indigo-500 text-slate-200 transition-all text-sm placeholder:text-slate-700"
          onChange={onChange}
        />
        {enableShowPassword &&(<ShowPasswordButton onClick={() => setShowConfirm(!showConfirm)} showConfirm={showConfirm}></ShowPasswordButton>)}
      </div>
    </div>
  );
};