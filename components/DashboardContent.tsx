
import React, { useRef, useEffect } from 'react';
import { GestureType } from '../types';

interface DashboardContentProps {
  currentGesture: GestureType;
  zoomLevel: number;
}

const DashboardContent: React.FC<DashboardContentProps> = ({ currentGesture, zoomLevel }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Simulate System Actions
  useEffect(() => {
    if (!scrollRef.current) return;

    switch (currentGesture) {
      case GestureType.OPEN_PALM:
        scrollRef.current.scrollBy({ top: -40, behavior: 'smooth' });
        break;
      case GestureType.CLOSED_FIST:
        scrollRef.current.scrollBy({ top: 40, behavior: 'smooth' });
        break;
      case GestureType.TWO_FINGERS:
        scrollRef.current.scrollBy({ left: 40, behavior: 'smooth' });
        break;
      default:
        break;
    }
  }, [currentGesture]);

  const cards = Array.from({ length: 24 }).map((_, i) => ({
    id: i,
    title: `Data Node ${i + 1000}`,
    val: (Math.random() * 100).toFixed(2),
    status: Math.random() > 0.5 ? 'Active' : 'Standby'
  }));

  return (
    <div 
      ref={scrollRef}
      className="h-[600px] overflow-auto rounded-xl bg-slate-800/50 p-6 border border-slate-700/50 transition-transform duration-300 ease-out"
      style={{ transform: `scale(${zoomLevel})` }}
    >
      <div className="mb-8">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">System Dashboard</h2>
        <p className="text-slate-400">Control this interface using hand gestures in the camera feed.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-[150%]">
        {cards.map((card) => (
          <div 
            key={card.id}
            className={`p-5 rounded-lg border border-slate-700 hover:border-indigo-500/50 transition-all duration-200 ${
              currentGesture === GestureType.PINCH ? 'ring-2 ring-indigo-500 cursor-pointer scale-95' : ''
            } bg-slate-900/50 group`}
            onClick={() => alert(`Selected ${card.title}`)}
          >
            <div className="flex justify-between items-start mb-4">
              <div className="h-10 w-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${card.status === 'Active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                {card.status}
              </span>
            </div>
            <h3 className="font-mono text-slate-300 group-hover:text-white transition-colors">{card.title}</h3>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-100">{card.val}</span>
              <span className="text-xs text-slate-500 font-mono">ms/req</span>
            </div>
            <div className="mt-4 h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500/50 rounded-full" style={{ width: `${card.val}%` }}></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardContent;
