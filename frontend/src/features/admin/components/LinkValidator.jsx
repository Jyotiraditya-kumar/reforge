import { useState } from "react";
import { adminAPI } from "@/services/api";

export default function LinkValidator() {
  const [isScanning, setIsScanning] = useState(false);
  const [brokenLinks, setBrokenLinks] = useState([]);

  const startScan = async () => {
    setIsScanning(true);
    try {
      const res = await adminAPI.validateLinks(); 
      setBrokenLinks(res.data.broken);
    } finally { setIsScanning(false); }
  };

  return (
    <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-xl font-bold text-white">Integrity Scanner</h2>
          <p className="text-slate-400 text-sm">Verify all external problem links are still active</p>
        </div>
        <button 
          onClick={startScan}
          disabled={isScanning}
          className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 disabled:opacity-50"
        >
          {isScanning ? 'Scanning...' : 'Start Global Scan'}
        </button>
      </div>

      {brokenLinks.length > 0 ? (
        <div className="space-y-3">
          {brokenLinks.map(link => (
            <div key={link.id} className="bg-red-500/5 border border-red-500/20 p-4 rounded-xl flex items-center justify-between">
              <div>
                <p className="font-bold text-red-400">{link.title}</p>
                <code className="text-[10px] text-slate-500">{link.url}</code>
              </div>
              <button className="text-xs bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg font-bold">Fix URL</button>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-12 text-center text-slate-600 border-2 border-dashed border-slate-800 rounded-2xl">
          All links currently verified. No dead branches found.
        </div>
      )}
    </div>
  );
}