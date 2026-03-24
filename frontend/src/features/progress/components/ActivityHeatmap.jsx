import React, { useMemo } from 'react';
import CalendarHeatmap from 'react-calendar-heatmap';
import { Tooltip } from 'react-tooltip';
import 'react-calendar-heatmap/dist/styles.css';
import 'react-tooltip/dist/react-tooltip.css';

const format = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'No activity';

export default function ActivityHeatmap({ data = [] }) {
  const { today, startDate } = useMemo(() => {
    const t = new Date();
    return { today: t, startDate: new Date(new Date().setMonth(t.getMonth() - 3)) }; 
  }, []);

  const { fullData, thresholds } = useMemo(() => {
    const dataMap = new Map(data.map(i => [i.date, i]));
    const result = [];
    for (let d = new Date(startDate); d <= today; d.setDate(d.getDate() + 1)) {
      const s = d.toISOString().split('T')[0];
      const ex = dataMap.get(s);
      result.push({ date: s, total: ex?.total_count || 0, new: ex?.new_count || 0, rev: ex?.revision_count || 0 });
    }
    const counts = data.map(d => Number(d.total_count)).filter(c => c > 0).sort((a, b) => a - b);
    return { 
      fullData: result, 
      thresholds: [0.25, 0.5, 0.75].map(p => counts[Math.floor(counts.length * p)] || 0) 
    };
  }, [data, startDate, today]);

  return (
    <div className="bg-[#1e293b] border border-slate-800 p-4 rounded-2xl shadow-xl w-full max-w-xl">
      <div className="flex items-center justify-between mb-4 text-slate-400 uppercase font-bold text-[10px] tracking-widest">
        <h3>Activity</h3>
        <div className="flex gap-1 items-center">
          <div className="flex gap-[2px]">{[1,2,3,4,5].map(i => <div key={i} className={`w-2 h-2 rounded-[1px] bg-heat-${i}`} />)}</div>
        </div>
      </div>


      <div className="heatmap-mini-scale">
        <CalendarHeatmap
          startDate={startDate}
          endDate={today}
          values={fullData}
          gutterSize={1.5} 
          classForValue={(v) => {
            if (!v || v.total === 0) return 'fill-[#0f172a]';
            const i = thresholds.findIndex(t => v.total <= t);
            return `fill-heat-${i === -1 ? 5 : i + 2}`;
          }}
          tooltipDataAttrs={(v) => ({
            'data-tooltip-id': 'h-tip',
            'data-tooltip-content': v.total ? `${format(v.date)}: ${v.new}N, ${v.rev}R` : `${format(v.date)}: Rest`
          })}
        />
      </div>
      
      <Tooltip id="h-tip" className="!bg-[#0f172a]/95 !text-[10px] !py-1 !px-2 !rounded !border-indigo-500/50" />

      <style>{`
        .react-calendar-heatmap rect { rx: 1; ry: 1; transition: fill 0.2s; }
        .bg-heat-1 { fill: #0f172a; } 
        .fill-heat-2 { fill: #0e4429; } .fill-heat-3 { fill: #006d32; }
        .fill-heat-4 { fill: #26a641; } .fill-heat-5 { fill: #39d353; }
        .react-calendar-heatmap .month { fill: #64748b; font-size: 7px; }
      `}</style>
    </div>
  );
}