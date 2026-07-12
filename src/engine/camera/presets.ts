import type { CameraState } from './types';

export const CameraPresets: Record<string, CameraState> = {
  cinematic: {
    x: 0, y: 0, z: -100,
    rotX: 15, rotY: 0, rotZ: 0,
    fov: 35, zoom: 1.2,
    focusX: 0.5, focusY: 0.5,
    near: 0.1, far: 1000
  },
  documentary: {
    x: 0, y: 0, z: 0,
    rotX: 0, rotY: 0, rotZ: 0,
    fov: 50, zoom: 1.0,
    focusX: 0.5, focusY: 0.5,
    near: 0.1, far: 1000
  },
  broadcast: {
    x: 0, y: 0, z: -50,
    rotX: 0, rotY: 0, rotZ: 0,
    fov: 45, zoom: 1.0,
    focusX: 0.5, focusY: 0.5,
    near: 0.1, far: 1000
  },
  overhead: {
    x: 0, y: 500, z: 0,
    rotX: -90, rotY: 0, rotZ: 0,
    fov: 60, zoom: 0.8,
    focusX: 0.5, focusY: 0.5,
    near: 0.1, far: 1000
  },
  closeUp: {
    x: 0, y: 0, z: 50,
    rotX: 0, rotY: 0, rotZ: 0,
    fov: 25, zoom: 2.5,
    focusX: 0.5, focusY: 0.5,
    near: 0.1, far: 1000
  },
  establishing: {
    x: 0, y: 0, z: -500,
    rotX: 0, rotY: 0, rotZ: 0,
    fov: 70, zoom: 0.5,
    focusX: 0.5, focusY: 0.5,
    near: 0.1, far: 5000
  }
};

export const CameraSequences = {
  dollyIn: (duration: number) => {},
  pullBackReveal: (duration: number) => {},
  orbitSubject: (duration: number) => {}
};
