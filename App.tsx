
import React, { useState, useCallback, useRef } from 'react';
import CameraView from './components/CameraView';
import DashboardContent from './components/DashboardContent';
import { recognizeGesture } from './services/gestureLogic';
import { GestureType, Landmark, SystemMetrics } from './types';

const App: React.FC = () => {
  const [currentGesture, setCurrentGesture] = useState<GestureType>(GestureType.NONE);
  const [confidence, setConfidence] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [metrics, setMetrics] = useState<SystemMetrics>({ fps: 0, latency: 0, isModelLoaded: false });
  const [history, setHistory] = useState<string[]>([]);
  
  const lastGestureRef = useRef<GestureType>(GestureType.NONE);
  const lastPinchDistRef = useRef<number | null>(null);

  const handleResults = useCallback((landmarks: Landmark[]) => {
    const { gesture, confidence: conf } = recognizeGesture(landmarks);
    
    // Zoom Logic Enhancement: Detect distance changes during a "close to pinch" state
    if (landmarks.length >= 21) {
        const thumbTip = landmarks[4];
        const indexTip = landmarks[8];
        const dist = Math.sqrt(Math.pow(thumbTip.x - indexTip.x, 2) + Math.pow(thumbTip.y - indexTip.y, 2));
        
        if (lastPinchDistRef.current !== null && dist > 0.05 && dist < 0.2) {
            const diff = dist - lastPinchDistRef.current;
            if (Math.abs(diff) > 0.01) {
                setZoomLevel(prev => Math.min(Math.max(prev + diff * 2, 0.5), 2.0));
            }
        }
        lastPinchDistRef.current = dist;
    }

    if (gesture !== lastGestureRef.current) {
      if (gesture !== GestureType.NONE) {
        setHistory(prev => [gesture, ...prev].slice(0, 10));
      }
      setCurrentGesture(gesture);
      lastGestureRef.current = gesture;
    }
    setConfidence(conf);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-indigo-500/30">
      {/* Top Navbar */}
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg shadow-lg shadow-indigo-600/20">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
            </div>
            <div>
              <h1 className="text-lg font-bold leading-none tracking-tight">VisionControl <span className="text-indigo-500">HCI</span></h1>
              <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mt-1">Industrial Grade Gesture System</p>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="hidden md:flex gap-4 items-center">
              <div className="text-right">
                <p className="text-[10px] text-slate-500 font-bold uppercase">System FPS</p>
                <p className={`text-sm font-mono font-bold ${metrics.fps > 20 ? 'text-emerald-400' : 'text-rose-400'}`}>{metrics.fps}</p>
              </div>
              <div className="h-8 w-px bg-slate-800"></div>
              <div className="text-right">
                <p className="text-[10px] text-slate-500 font-bold uppercase">Model Status</p>
                <p className="text-sm font-mono text-indigo-400 font-bold">{metrics.isModelLoaded ? 'READY' : 'LOADING'}</p>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-[1600px] mx-auto p-6 grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Column: Visual Feedback */}
        <div className="xl:col-span-4 space-y-6">
          <CameraView onResults={handleResults} onMetricsUpdate={setMetrics} />
          
          {/* Recognition Status */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Active Inference</h3>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-[10px] text-emerald-400 font-bold">REAL-TIME</span>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Detected Gesture</p>
                  <p className="text-2xl font-mono font-black text-white italic">
                    {currentGesture === GestureType.NONE ? '--' : currentGesture}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Confidence</p>
                  <p className="text-xl font-mono font-bold text-indigo-400">
                    {(confidence * 100).toFixed(0)}%
                  </p>
                </div>
              </div>
              
              <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-indigo-500 transition-all duration-300"
                  style={{ width: `${confidence * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Gesture History */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Action History</h3>
            <div className="space-y-2 max-h-40 overflow-auto pr-2">
              {history.length === 0 && <p className="text-slate-600 text-xs italic">No actions recorded...</p>}
              {history.map((h, i) => (
                <div key={i} className="flex items-center justify-between text-xs font-mono py-1 border-b border-slate-800/50 last:border-0">
                  <span className="text-slate-400">{h}</span>
                  <span className="text-[10px] text-slate-600">t - {i}f</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Demo Area */}
        <div className="xl:col-span-8 space-y-6">
          <DashboardContent currentGesture={currentGesture} zoomLevel={zoomLevel} />
          
          {/* Tutorial / Legend */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { g: 'Open Palm', a: 'Scroll Up', color: 'bg-emerald-500' },
              { g: 'Closed Fist', a: 'Scroll Down', color: 'bg-rose-500' },
              { g: 'Two Fingers', a: 'Scroll Right', color: 'bg-blue-500' },
              { g: 'Pinch', a: 'Select / Click', color: 'bg-indigo-500' },
              { g: 'Move Pinch', a: 'Zoom In/Out', color: 'bg-amber-500' },
              { g: 'No Hand', a: 'Idle State', color: 'bg-slate-500' },
            ].map((item, idx) => (
              <div key={idx} className="bg-slate-900 border border-slate-800 p-3 rounded-lg text-center">
                <div className={`w-1.5 h-1.5 rounded-full ${item.color} mx-auto mb-2`}></div>
                <p className="text-[10px] font-bold text-white mb-0.5">{item.g}</p>
                <p className="text-[9px] text-slate-500 uppercase tracking-tighter">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="mt-12 border-t border-slate-800 py-8 px-6 bg-slate-900/30">
        <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row justify-between items-start gap-8">
            <div className="max-w-md">
                <h4 className="text-sm font-bold text-slate-300 mb-2">Technical Summary</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                    This Human-Computer Interaction (HCI) prototype leverages the MediaPipe BlazePalm model for real-time 21-point hand landmark extraction. 
                    The classification engine utilizes a rule-based heuristic combined with dynamic temporal smoothing to map finger states 
                    to browser-level control signals.
                </p>
            </div>
            <div className="grid grid-cols-2 gap-x-12 gap-y-2">
                <p className="text-[10px] font-bold text-slate-600 uppercase">Engine: V8 / React 18</p>
                <p className="text-[10px] font-bold text-slate-600 uppercase">Latency: ~5ms Inference</p>
                <p className="text-[10px] font-bold text-slate-600 uppercase">Vision: MediaPipe Hands</p>
                <p className="text-[10px] font-bold text-slate-600 uppercase">Stack: Tailwind/TypeScript</p>
            </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
