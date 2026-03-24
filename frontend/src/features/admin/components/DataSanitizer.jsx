import { useState,useEffect } from "react";
import { adminAPI } from "@/services/api";
export default function DataSanitizer({ workspaces }) {
  const [dirtyProblems, setDirtyProblems] = useState([]);

  useEffect(() => {
    adminAPI.getDirtyData().then(res => setDirtyProblems(res.data));
  }, []);

  return (
    <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-6">
      <h2 className="text-xl font-bold text-white mb-2">Metadata Sanitizer</h2>
      <p className="text-slate-400 text-sm mb-6">Repair problems missing difficulty or metadata tags</p>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="text-slate-500 text-[10px] uppercase tracking-widest border-b border-slate-800">
              <th className="pb-4 px-4">Problem Name</th>
              <th className="pb-4 px-4">Missing Field</th>
              <th className="pb-4 px-4">Action</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {dirtyProblems.map(p => (
              <tr key={p.id} className="border-b border-slate-800/50 hover:bg-white/5">
                <td className="py-4 px-4 font-bold">{p.title}</td>
                <td className="py-4 px-4">
                  <span className="text-red-400 bg-red-400/10 px-2 py-0.5 rounded text-[10px] uppercase font-black">
                    Difficulty Missing
                  </span>
                </td>
                <td className="py-4 px-4">
                   <select className="bg-[#0f172a] border border-slate-700 text-xs rounded px-2 py-1 outline-none">
                     <option>Assign...</option>
                     <option>EASY</option>
                     <option>MEDIUM</option>
                     <option>HARD</option>
                   </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}