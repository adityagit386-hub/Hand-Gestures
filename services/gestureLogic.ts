
import { GestureType, Landmark } from '../types';

/**
 * Calculates Euclidean distance between two 3D points
 */
const getDistance = (p1: Landmark, p2: Landmark): number => {
  return Math.sqrt(
    Math.pow(p1.x - p2.x, 2) + 
    Math.pow(p1.y - p2.y, 2) + 
    Math.pow(p1.z - p2.z, 2)
  );
};

/**
 * Detects if a specific finger is open based on tip vs mcp/pip height
 */
const isFingerOpen = (landmarks: Landmark[], tipIdx: number, dipIdx: number): boolean => {
  // In screen coordinates, smaller Y is higher up
  return landmarks[tipIdx].y < landmarks[dipIdx].y;
};

export const recognizeGesture = (landmarks: Landmark[]): { gesture: GestureType; confidence: number } => {
  if (!landmarks || landmarks.length < 21) return { gesture: GestureType.NONE, confidence: 0 };

  const thumbTip = landmarks[4];
  const indexTip = landmarks[8];
  const middleTip = landmarks[12];
  const ringTip = landmarks[16];
  const pinkyTip = landmarks[20];
  
  const indexPip = landmarks[6];
  const middlePip = landmarks[10];
  const ringPip = landmarks[14];
  const pinkyPip = landmarks[18];

  // 1. PINCH Detection (Thumb + Index distance)
  const pinchDist = getDistance(thumbTip, indexTip);
  const isPinching = pinchDist < 0.05;

  // 2. Finger State Detection
  const indexOpen = isFingerOpen(landmarks, 8, 6);
  const middleOpen = isFingerOpen(landmarks, 12, 10);
  const ringOpen = isFingerOpen(landmarks, 16, 14);
  const pinkyOpen = isFingerOpen(landmarks, 20, 18);

  // Gesture Classification Hierarchy
  
  // PINCH Logic (Select/Zoom)
  if (isPinching) {
    // If other fingers are extended while pinching, it might be a zoom intent
    // But per prompt, "Pinch" is select. 
    // We'll handle Zoom separately via tracking the change in distance over time in the component
    if (!middleOpen && !ringOpen && !pinkyOpen) {
        return { gesture: GestureType.PINCH, confidence: 0.95 };
    }
  }

  // TWO FINGERS EXTENDED (Scroll Right)
  if (indexOpen && middleOpen && !ringOpen && !pinkyOpen) {
    return { gesture: GestureType.TWO_FINGERS, confidence: 0.9 };
  }

  // OPEN PALM (Scroll Up)
  if (indexOpen && middleOpen && ringOpen && pinkyOpen) {
    return { gesture: GestureType.OPEN_PALM, confidence: 0.98 };
  }

  // CLOSED FIST (Scroll Down)
  if (!indexOpen && !middleOpen && !ringOpen && !pinkyOpen) {
    return { gesture: GestureType.CLOSED_FIST, confidence: 0.92 };
  }

  return { gesture: GestureType.NONE, confidence: 0 };
};
