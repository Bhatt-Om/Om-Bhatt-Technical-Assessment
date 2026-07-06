import { PerspectiveCamera } from '@react-three/drei';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function CameraSetup({ cameraData }) {
  const cameraRef = useRef();

  useEffect(() => {
    if (cameraRef.current && cameraData.cameraTransform) {
      // The JSON matrix is row-major, so we flatten it and apply it to a Matrix4
      const matrix = new THREE.Matrix4().fromArray(cameraData.cameraTransform.flat());
      // Three.js uses column-major matrices, so we transpose it
      matrix.transpose();
      
      // Apply the decomposed position and rotation to the camera
      matrix.decompose(
        cameraRef.current.position,
        cameraRef.current.quaternion,
        cameraRef.current.scale
      );
    }
  }, [cameraData]);

  // Convert radians to degrees for Three.js FOV
  const fovDegrees = cameraData.verticalFieldOfView * (180 / Math.PI);

  return (
    <PerspectiveCamera 
      ref={cameraRef} 
      makeDefault 
      fov={fovDegrees} 
      near={0.1} 
      far={100} 
    />
  );
}