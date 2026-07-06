export default function Room({ objects }) {
  return (
    <group name="room-geometry">
      {objects.map((obj, index) => {
        const { position, rotation, mesh_size, product_surface, name } = obj;
        
        // Check if it's the floor to apply a different color for visibility
        const isFloor = product_surface === "floor";

        return (
          <mesh
            key={index}
            name={name}
            // Destructure the x,y,z objects into arrays for R3F props
            position={[position.x, position.y, position.z]}
            rotation={[rotation.x, rotation.y, rotation.z]}
          >
            {/* PlaneGeometry uses the width and height from mesh_size */}
            <planeGeometry args={[mesh_size.width, mesh_size.height]} />
            
            {/* DoubleSide ensures the walls are visible from both inside and outside */}
            <meshStandardMaterial 
              color={isFloor ? "#556b2f" : "#d3d3d3"} 
              side={2} // THREE.DoubleSide
              roughness={0.8}
            />
          </mesh>
        );
      })}
    </group>
  );
}