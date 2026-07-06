import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import roomJson from './RoomSettingData.json';
import CameraSetup from './CameraSetup';
import Room from './Room';
import Ceiling from './Ceiling'; // Add this import

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#1a1a1a' }}>
      <Canvas>
        <CameraSetup cameraData={roomJson.camera} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        
        <Room objects={roomJson.room.objectList} />
        
        {/* Mount the ceiling generator and pass the object list */}
        <Ceiling objects={roomJson.room.objectList} />
        
        <Environment files="/umhlanga_sunrise_1k.hdr" background={true} />
        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}