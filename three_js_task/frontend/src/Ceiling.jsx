import { useState, useMemo, useEffect, useRef } from 'react';
import { useControls } from 'leva';
import { Geometry, Base, Subtraction } from '@react-three/csg';
import { useThree } from '@react-three/fiber';
import { useDrag } from '@use-gesture/react';
import * as THREE from 'three';

export default function Ceiling({ objects }) {
  // 1. Calculate dimensions
  const { ceilingY, ceilingWidth, ceilingDepth, ceilingCenter } = useMemo(() => {
    let maxY = -Infinity;
    let floorObj = null;

    objects.forEach(obj => {
      if (obj.product_surface === 'wall') {
        const topY = obj.position.y + (obj.mesh_size.height / 2);
        if (topY > maxY) maxY = topY;
      }
      if (obj.product_surface === 'floor') floorObj = obj;
    });

    return {
      ceilingY: maxY,
      ceilingWidth: floorObj.mesh_size.width,
      ceilingDepth: floorObj.mesh_size.height,
      ceilingCenter: [floorObj.position.x, maxY, floorObj.position.z]
    };
  }, [objects]);

  // 2. Leva Controls
  const { num_holes, hole_width, hole_height } = useControls({
    num_holes: { value: 1, min: 0, max: 5, step: 1 },
    hole_width: { value: 1, min: 0.5, max: 3, step: 0.1 },
    hole_height: { value: 1, min: 0.5, max: 3, step: 0.1 },
  });

  // 3. State management for interactive coordinates
  const [holes, setHoles] = useState([]);

  useEffect(() => {
    setHoles(prev => {
      const newHoles = [...prev];
      if (num_holes > prev.length) {
        for (let i = prev.length; i < num_holes; i++) {
          newHoles.push({ x: (i - (num_holes - 1) / 2) * 1.5, y: 0 });
        }
      } else if (num_holes < prev.length) {
        newHoles.splice(num_holes);
      }
      return newHoles;
    });
  }, [num_holes]);

  const updateHole = (index, newX, newY) => {
    setHoles(prev => {
      const updated = [...prev];
      updated[index] = { x: newX, y: newY };
      return updated;
    });
  };

  return (
    <group>
      {/* --- THE VISIBLE CEILING AND CUTOUTS --- */}
      <mesh position={ceilingCenter} rotation={[-Math.PI / 2, 0, 0]}>
        <Geometry>
          <Base>
            <boxGeometry args={[ceilingWidth, ceilingDepth, 0.1]} />
          </Base>
          {holes.map((hole, i) => (
            <Subtraction key={`cutout-${i}`} position={[hole.x, hole.y, 0]}>
              <boxGeometry args={[hole_width, hole_height, 2]} />
            </Subtraction>
          ))}
        </Geometry>
        <meshStandardMaterial color="#eeeeee" side={THREE.DoubleSide} roughness={0.9} />
      </mesh>

      {/* --- THE INVISIBLE HITBOXES FOR DRAGGING --- */}
      {holes.map((hole, i) => (
        <Hitbox
          key={`hitbox-${i}`}
          index={i}
          hole={hole}
          updateHole={updateHole}
          ceilingCenter={ceilingCenter}
          ceilingWidth={ceilingWidth}
          ceilingDepth={ceilingDepth}
          holeWidth={hole_width}
          holeHeight={hole_height}
          ceilingY={ceilingY}
        />
      ))}
    </group>
  );
}

// 4. Helper Component to handle the drag logic & resource disposal per hole
// 4. Helper Component to handle the drag logic & resource disposal per hole
function Hitbox({ index, hole, updateHole, ceilingCenter, ceilingWidth, ceilingDepth, holeWidth, holeHeight, ceilingY }) {
  const controls = useThree((state) => state.controls);
  const geomRef = useRef();
  const matRef = useRef();
  
  // Store the distance between the mouse click and the hole's center
  const dragOffset = useRef({ x: 0, z: 0 });
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'grab' : 'auto';
    return () => { document.body.style.cursor = 'auto'; };
  }, [hovered]);

  useEffect(() => {
    return () => {
      if (geomRef.current) geomRef.current.dispose();
      if (matRef.current) matRef.current.dispose();
    };
  }, []);

  // Notice we added 'first' to the destructured arguments from useDrag
  const bind = useDrag(({ active, event, first }) => {
    if (controls) controls.enabled = !active;
    document.body.style.cursor = active ? 'grabbing' : (hovered ? 'grab' : 'auto');

    if (event && event.point) {
      event.stopPropagation(); 

      // 1. Calculate the exact 3D world coordinate of the mouse
      const worldX = event.point.x - ceilingCenter[0];
      const worldZ = event.point.z - ceilingCenter[2];

      // 2. ONLY ON THE FIRST CLICK: Save the distance between the mouse and the hole's center
      if (first) {
        dragOffset.current.x = worldX - hole.x;
        dragOffset.current.z = worldZ - hole.y;
      }

      // 3. ON DRAG: Apply that offset so it drags smoothly without snapping to center
      if (active) {
        let newX = worldX - dragOffset.current.x;
        let newY = worldZ - dragOffset.current.z;

        const maxX = (ceilingWidth / 2) - (holeWidth / 2);
        const maxY = (ceilingDepth / 2) - (holeHeight / 2);

        newX = Math.max(-maxX, Math.min(maxX, newX));
        newY = Math.max(-maxY, Math.min(maxY, newY));

        updateHole(index, newX, newY);
      }
    }
  });

  // LOWER THE HITBOX SLIGHTLY (-0.05) SO IT DOES NOT FIGHT WITH THE CEILING
  const hitBoxY = ceilingY - 0.05;

  return (
    <mesh
      position={[ceilingCenter[0] + hole.x, hitBoxY, ceilingCenter[2] + hole.y]}
      rotation={[-Math.PI / 2, 0, 0]}
      {...bind()}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={(e) => { e.stopPropagation(); setHovered(false); }}
    >
      {/* MAKE THE HITBOX 0.5 UNITS LARGER SO IT IS VERY EASY TO GRAB */}
      <planeGeometry ref={geomRef} args={[holeWidth + 0.5, holeHeight + 0.5]} />
      <meshBasicMaterial ref={matRef} transparent opacity={0} depthWrite={false} /> 
    </mesh>
  );
}