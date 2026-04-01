import React, { useState, useRef, useEffect } from 'react';
import { 
  X, Camera, Save, Loader2, Zap, Check, 
  AlertCircle, Shield, Brain, LayoutGrid, List, 
  Home, Map, Link as LinkIcon, ChevronDown, 
  Eye, EyeOff, CalendarClock, Activity
} from 'lucide-react';
import { useAuth } from '@context/AuthContext';
import { updateProfile } from '@services/api';
import { default_revision_interval } from '@/config';

export default function ProfileModal({ isOpen, onClose }) {
  const { user } = useAuth();
  const fileInputRef = useRef(null);
  
  const [formData, setFormData] = useState({
    username: user?.username || '',
    name: user?.name || '', 
    newPassword: '',
    confirmPassword: '',
    landing_settings: user?.preferences?.landing_page || {
        show_stats: true,
        default_view: 'grid',
        landing_path: '/' 
    },
    preferences: {
      has_leetcode_plus: user?.preferences?.has_leetcode_plus || false,
      fallback_provider: user?.preferences?.fallback_provider || 'gfg',

      revision_intervals: user?.preferences?.revision_intervals || default_revision_interval
    },
    profile_pic: null 
  });

  const [showPasswords, setShowPasswords] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(user?.profile_picture || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user && isOpen) {
      setFormData({
        username: user.username || '',
        name: user.name || '',
        newPassword: '',
        confirmPassword: '',
        landing_settings: user.preferences?.landing_page || { 
          show_stats: true, 
          default_view: 'grid',
          landing_path: '/'
        },
        preferences: {
          has_leetcode_plus: user.preferences?.has_leetcode_plus || false,
          fallback_provider: user.preferences?.fallback_provider || 'gfg',
          revision_intervals: user.preferences?.revision_intervals || {
            easy: 15,
            medium: 7,
            hard: 3
          }
        },
        profile_pic: null
      });
      setPreviewUrl(user.profile_picture);
    }
  }, [user, isOpen]);

  if (!isOpen) return null;

  const handleIntervalChange = (difficulty, value) => {
    setFormData(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        revision_intervals: {
          ...prev.preferences.revision_intervals,
          [difficulty]: parseInt(value) || 1
        }
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
      setError("Security Mismatch: Passwords do not match");
      return;
    }
    setLoading(true);
    const data = new FormData();
    data.append('name', formData.name);
    data.append('landing_page', JSON.stringify(formData.landing_settings));
    data.append('preferences', JSON.stringify(formData.preferences));
    if (formData.newPassword) data.append('password', formData.newPassword);
    if (formData.profile_pic) data.append('profile_pic', formData.profile_pic);

    try {
      await updateProfile(data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-3 bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-[#0f172a] border border-slate-800 w-full max-w-2xl max-h-[92vh] rounded-[2rem] shadow-2xl overflow-y-auto relative custom-scrollbar flex flex-col">
        <div className="sticky top-0 z-10 px-6 py-4 md:py-6 border-b border-slate-800/50 flex justify-between items-center bg-[#0f172a]/95 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="bg-orange-500/20 p-2 rounded-xl">
              <Shield className="text-orange-500" size={18} />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-black text-white italic tracking-tight uppercase leading-none">Identity Vault</h2>
              <p className="text-[8px] text-slate-500 font-black uppercase tracking-[0.2em] mt-1">Advanced Configuration</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 md:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            <div className="space-y-5">
              <div className="flex flex-col items-center gap-3 p-4 bg-slate-900/30 rounded-[1.5rem] border border-slate-800/50">
                <div className="relative group">
                  <div className="w-20 h-20 md:w-24 md:h-24 rounded-full border-2 border-indigo-500/20 overflow-hidden bg-slate-800 shadow-xl">
                    {previewUrl ? (
                      <img src={previewUrl} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-600 bg-slate-950 font-black text-2xl uppercase">
                        {formData.username.charAt(0)}
                      </div>
                    )}
                  </div>
                  <button type="button" onClick={() => fileInputRef.current.click()} className="absolute bottom-0 right-0 p-2 bg-indigo-600 rounded-full text-white shadow-lg hover:bg-indigo-500 transition-all">
                    <Camera size={14} />
                  </button>
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      setFormData({ ...formData, profile_pic: file });
                      setPreviewUrl(URL.createObjectURL(file));
                    }
                  }} />
                </div>
                <p className="text-white font-bold text-[10px] uppercase tracking-tighter opacity-60">@{formData.username}</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[9px] font-black text-slate-500 uppercase mb-1.5 ml-1 tracking-widest">Full Name</label>
                  <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-4 text-xs text-white focus:border-indigo-500 outline-none transition-all" />
                </div>
                
                <div className="space-y-2">
                  <label className="block text-[9px] font-black text-slate-500 uppercase mb-1.5 ml-1 tracking-widest">Update Security Key</label>
                  <input 
                    type={showPasswords ? "text" : "password"} 
                    placeholder="New Password" 
                    value={formData.newPassword}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-4 text-xs text-white focus:border-indigo-500 outline-none mb-1 transition-all" 
                    onChange={(e) => setFormData({...formData, newPassword: e.target.value})} 
                  />
                  <div className="relative">
                    <input 
                      type={showPasswords ? "text" : "password"} 
                      placeholder="Confirm Password" 
                      value={formData.confirmPassword}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-4 pr-10 text-xs text-white focus:border-indigo-500 outline-none transition-all" 
                      onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})} 
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowPasswords(!showPasswords)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-indigo-400 transition-colors"
                    >
                      {showPasswords ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-5">
              <div className="p-4 bg-slate-900/30 rounded-[1.5rem] border border-slate-800/50 space-y-4">
                <div className="flex items-center gap-2 mb-1">
                  <CalendarClock size={16} className="text-orange-500" />
                  <span className="text-[10px] font-black text-white uppercase tracking-widest">Revision Cycles (Days)</span>
                </div>
                
                <div className="grid grid-cols-1 gap-3">
                  {[
                    { key: 'easy', label: 'Easy Threshold', color: 'text-emerald-500', border: 'focus:border-emerald-500/50' },
                    { key: 'medium', label: 'Medium Threshold', color: 'text-amber-500', border: 'focus:border-amber-500/50' },
                    { key: 'hard', label: 'Hard Threshold', color: 'text-red-500', border: 'focus:border-red-500/50' }
                  ].map((item) => (
                    <div key={item.key} className="relative">
                      <label className={`absolute left-3 top-1/2 -translate-y-1/2 text-[8px] font-black uppercase tracking-tighter ${item.color}`}>
                        {item.label}
                      </label>
                      <input 
                        type="number"
                        min="1"
                        value={formData.preferences.revision_intervals[item.key]}
                        onChange={(e) => handleIntervalChange(item.key, e.target.value)}
                        className={`w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-24 pr-4 text-xs text-white font-black text-right outline-none transition-all ${item.border} [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* <div>
                <label className="block text-[9px] font-black text-slate-500 uppercase mb-1.5 ml-1 tracking-widest">Landing Path</label>
                <div className="relative">
                   <div className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-400">
                      {formData.landing_settings.landing_path === '/' ? <Home size={14}/> : <Map size={14}/>}
                   </div>
                   <select 
                    value={formData.landing_settings.landing_path}
                    onChange={(e) => setFormData({
                      ...formData, 
                      landing_settings: { ...formData.landing_settings, landing_path: e.target.value }
                    })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-8 text-xs text-white focus:border-indigo-500 outline-none appearance-none cursor-pointer font-bold"
                  >
                    <option value="/">Main Dashboard</option>
                    <option value="/patterns">Pattern Hub</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none" size={12} />
                </div>
              </div> */}

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setFormData({...formData, preferences: { ...formData.preferences, has_leetcode_plus: !formData.preferences.has_leetcode_plus }})}
                  className={`w-full p-3 rounded-xl border text-left transition-all flex items-center justify-between group ${
                    formData.preferences.has_leetcode_plus ? 'bg-amber-500/5 border-amber-500/20' : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-1.5 rounded-lg ${formData.preferences.has_leetcode_plus ? 'bg-amber-500 text-black' : 'bg-slate-800 text-slate-500'}`}>
                      <Zap size={14} fill={formData.preferences.has_leetcode_plus ? "currentColor" : "none"} />
                    </div>
                    <div>
                      <h4 className={`text-xs font-black ${formData.preferences.has_leetcode_plus ? 'text-amber-500' : 'text-slate-300'}`}>Leetcode Plus</h4>
                      <p className="text-[8px] text-slate-600 font-bold uppercase mt-0.5 tracking-tighter leading-none">Premium Links Active</p>
                    </div>
                  </div>
                  <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${formData.preferences.has_leetcode_plus ? 'bg-amber-500 border-amber-500' : 'border-slate-800'}`}>
                    {formData.preferences.has_leetcode_plus && <Check size={10} className="text-black stroke-[4px]" />}
                  </div>
                </button>

                <div className="space-y-1.5">
                  <div className={`relative transition-all duration-300 ${formData.preferences.has_leetcode_plus ? 'opacity-20 pointer-events-none grayscale' : 'opacity-100'}`}>
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                        <LinkIcon size={12}/>
                    </div>
                    <select 
                      value={formData.preferences.fallback_provider}
                      onChange={(e) => setFormData({...formData, preferences: { ...formData.preferences, fallback_provider: e.target.value }})}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-9 text-[10px] text-white focus:border-indigo-500 outline-none appearance-none font-black uppercase tracking-tighter"
                    >
                      <option value="gfg">GeeksForGeeks</option>
                      <option value="coding_ninja">Coding Ninjas</option>
                      <option value="interviewbit">InterviewBit</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none" size={12} />
                  </div>
                </div>
              </div>

              {/* <div className="space-y-3 pt-1 border-t border-slate-800/50">
                <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg"><Activity size={14} /></div>
                    <span className="text-[11px] font-bold text-slate-300 tracking-tight">Stats Analytics</span>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setFormData({...formData, landing_settings: { ...formData.landing_settings, show_stats: !formData.landing_settings.show_stats }})}
                    className={`w-8 h-4 rounded-full relative transition-colors ${formData.landing_settings.show_stats ? 'bg-indigo-600' : 'bg-slate-800'}`}
                  >
                    <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${formData.landing_settings.show_stats ? 'left-[18px]' : 'left-0.5'}`} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {['grid', 'list'].map((view) => (
                    <button
                      key={view}
                      type="button"
                      onClick={() => setFormData({...formData, landing_settings: { ...formData.landing_settings, default_view: view }})}
                      className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-[9px] font-black uppercase transition-all ${
                        formData.landing_settings.default_view === view ? 'border-indigo-500 bg-indigo-500/10 text-indigo-400' : 'border-slate-800 bg-slate-950 text-slate-600'
                      }`}
                    >
                      {view === 'grid' ? <LayoutGrid size={12} /> : <List size={12} />}
                      {view} View
                    </button>
                  ))}
                </div>
              </div> */}
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-[10px] font-black uppercase flex items-center gap-3 animate-in slide-in-from-top-2 duration-300">
              <AlertCircle size={14} /> {error}
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading} 
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black py-4 rounded-xl transition-all flex items-center justify-center gap-3 shadow-xl shadow-indigo-900/20 text-[10px] uppercase tracking-[0.2em] active:scale-95"
          >
            {loading ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
            Synchronize Identity
          </button>
        </form>
      </div>
    </div>
  );
}