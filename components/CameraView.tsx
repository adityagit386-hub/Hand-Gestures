
import React, { useEffect, useRef, useState } from 'react';
import { Landmark, SystemMetrics } from '../types';

interface CameraViewProps {
  onResults: (landmarks: Landmark[]) => void;
  onMetricsUpdate: (metrics: SystemMetrics) => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onResults, onMetricsUpdate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // @ts-ignore
    const hands = new window.Hands({
      locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
    });

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.7,
    });

    let lastTime = performance.now();

    hands.onResults((results: any) => {
      const currentTime = performance.now();
      const fps = Math.round(1000 / (currentTime - lastTime));
      lastTime = currentTime;

      onMetricsUpdate({
        fps,
        latency: Math.round(results.multiHandLandmarks.length > 0 ? 5 : 0), // Simulated latency
        isModelLoaded: true
      });

      if (canvasRef.current && videoRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (!ctx) return;

        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
          const landmarks = results.multiHandLandmarks[0];
          onResults(landmarks);

          // @ts-ignore
          window.drawConnectors(ctx, landmarks, window.HAND_CONNECTIONS, {
            color: '#00FF00',
            lineWidth: 3
          });
          // @ts-ignore
          window.drawLandmarks(ctx, landmarks, { color: '#FF0000', lineWidth: 1 });
        } else {
          onResults([]);
        }
      }
    });

    if (videoRef.current) {
      // @ts-ignore
      const camera = new window.Camera(videoRef.current, {
        onFrame: async () => {
          if (videoRef.current) {
            await hands.send({ image: videoRef.current });
          }
        },
        width: 640,
        height: 480,
      });
      camera.start().then(() => setIsReady(true));
    }

    return () => {
      hands.close();
    };
  }, []);

  return (
    <div className="relative w-full aspect-video bg-slate-900 rounded-xl overflow-hidden border-2 border-slate-700 shadow-2xl shadow-indigo-500/10">
      {!isReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900 z-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 mx-auto mb-4"></div>
            <p className="text-slate-400 font-medium">Initializing Vision Models...</p>
          </div>
        </div>
      )}
      <video
        ref={videoRef}
        className="hidden"
        playsInline
        muted
      />
      <canvas
        ref={canvasRef}
        width={640}
        height={480}
        className="w-full h-full object-cover scale-x-[-1]"
      />
      <div className="absolute top-4 left-4 flex gap-2">
        <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs font-bold rounded border border-green-500/30 backdrop-blur-md">
          LIVE FEED
        </span>
        <span className="px-2 py-1 bg-indigo-500/20 text-indigo-400 text-xs font-bold rounded border border-indigo-500/30 backdrop-blur-md">
          MEDIAPIPE V1
        </span>
      </div>
    </div>
  );
};

export default CameraView;
