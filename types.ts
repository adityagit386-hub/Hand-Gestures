
export enum GestureType {
  NONE = 'NONE',
  OPEN_PALM = 'SCROLL_UP',
  CLOSED_FIST = 'SCROLL_DOWN',
  TWO_FINGERS = 'SCROLL_RIGHT',
  PINCH = 'SELECT',
  ZOOM_IN = 'ZOOM_IN',
  ZOOM_OUT = 'ZOOM_OUT'
}

export interface Landmark {
  x: number;
  y: number;
  z: number;
}

export interface GestureState {
  gesture: GestureType;
  confidence: number;
  timestamp: number;
  landmarks: Landmark[];
}

export interface SystemMetrics {
  fps: number;
  latency: number;
  isModelLoaded: boolean;
}
