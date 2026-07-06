import React, {
  useMemo,
  useRef,
  useState,
  useEffect,
  useCallback,
} from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Environment, OrbitControls } from "@react-three/drei";
import { useControls, folder, Leva } from "leva";
import * as THREE from "three";

/* ------------------------------------------------------------------ *
 * ASSUMPTIONS ABOUT room_setting_json (documented up front because   *
 * the schema is bespoke and there's no way to fully infer intent):   *
 *                                                                     *
 * - room.objectList[i] entries with product_surface "wall" | "floor" *
 *   are planar quads: position = quad CENTER, rotation = Euler        *
 *   (radians, 'XYZ' order, matching THREE.Object3D.rotation.set),     *
 *   scale applied on top, mesh_size.width/height = local plane size   *
 *   (width along local X, height along local Y before rotation).      *
 * - There is exactly one "floor" object, and its footprint (the       *
 *   quad traced out by width/height in its own rotated plane)          *
 *   defines the room's horizontal perimeter. The ceiling is built as   *
 *   a copy of that same footprint, translated straight up to the      *
 *   highest wall-top elevation. This guarantees "no gaps with          *
 *   surrounding walls" as required, since it literally reuses the      *
 *   floor's traced perimeter.                                         *
 * - camera.cameraTransform is a row-major camera-to-world 4x4 matrix   *
 *   (rotation + translation), directly compatible with                *
 *   THREE.Matrix4.set(...) argument order and a Y-up, right-handed     *
 *   three.js world (this matches ARKit/RoomPlan-style captures).       *
 *   verticalFieldOfView is in radians.                                 *
 * ------------------------------------------------------------------ */

// ---- geometry helpers ------------------------------------------------

function eulerToQuaternion(rot) {
  return new THREE.Quaternion().setFromEuler(
    new THREE.Euler(rot.x, rot.y, rot.z, "XYZ")
  );
}

/** Clamp a hole to stay fully inside the ceiling rectangle, and reject
 * (return null) if it would overlap any other hole. */
function resolveHolePlacement(candidate, others, ceilW, ceilH) {
  const halfW = candidate.width / 2;
  const halfH = candidate.height / 2;

  const maxU = ceilW / 2 - halfW;
  const maxV = ceilH / 2 - halfH;

  // If the hole is simply too big for the ceiling, refuse the move.
  if (maxU < -halfW || maxV < -halfH) return null;

  const u = THREE.MathUtils.clamp(candidate.u, -maxU, maxU);
  const v = THREE.MathUtils.clamp(candidate.v, -maxV, maxV);

  for (const other of others) {
    if (other.id === candidate.id) continue;
    const overlapsU = Math.abs(u - other.u) < halfW + other.width / 2;
    const overlapsV = Math.abs(v - other.v) < halfH + other.height / 2;
    if (overlapsU && overlapsV) {
      return null; // reject — caller should keep the previous position
    }
  }

  return { u, v };
}

function buildCeilingShape(ceilW, ceilH, holes) {
  const w = ceilW / 2;
  const h = ceilH / 2;

  const shape = new THREE.Shape();
  shape.moveTo(-w, -h);
  shape.lineTo(w, -h);
  shape.lineTo(w, h);
  shape.lineTo(-w, h);
  shape.closePath();

  for (const hole of holes) {
    const hw = hole.width / 2;
    const hh = hole.height / 2;
    const path = new THREE.Path();
    path.moveTo(hole.u - hw, hole.v - hh);
    path.lineTo(hole.u + hw, hole.v - hh);
    path.lineTo(hole.u + hw, hole.v + hh);
    path.lineTo(hole.u - hw, hole.v + hh);
    path.closePath();
    shape.holes.push(path);
  }

  return shape;
}

// ---- Wall / floor reconstruction --------------------------------------

function SurfaceMesh({ object, color }) {
  const geometry = useMemo(
    () =>
      new THREE.PlaneGeometry(
        object.mesh_size.width,
        object.mesh_size.height
      ),
    [object.mesh_size.width, object.mesh_size.height]
  );

  useEffect(() => () => geometry.dispose(), [geometry]);

  const quaternion = useMemo(() => eulerToQuaternion(object.rotation), [
    object.rotation,
  ]);

  return (
    <mesh
      geometry={geometry}
      position={[object.position.x, object.position.y, object.position.z]}
      quaternion={quaternion}
      scale={[object.scale.x, object.scale.y, object.scale.z]}
      receiveShadow
    >
      <meshStandardMaterial color={color} side={THREE.DoubleSide} />
    </mesh>
  );
}

// ---- Procedural, cut-out ceiling ---------------------------------------

function Ceiling({ floorObject, ceilingY, holes, setHoles }) {
  const ceilW = floorObject.mesh_size.width;
  const ceilH = floorObject.mesh_size.height;

  const groupQuaternion = useMemo(
    () => eulerToQuaternion(floorObject.rotation),
    [floorObject.rotation]
  );

  const groupPosition = [
    floorObject.position.x,
    ceilingY,
    floorObject.position.z,
  ];

  // The literal cut-out geometry: a rectangle shape with a hole path
  // punched out for every opening. This is a real topological hole,
  // not a texture/decal, so nothing renders inside it.
  const ceilingGeometry = useMemo(() => {
    const shape = buildCeilingShape(ceilW, ceilH, holes);
    return new THREE.ShapeGeometry(shape);
  }, [ceilW, ceilH, holes]);

  useEffect(() => () => ceilingGeometry.dispose(), [ceilingGeometry]);

  // Full-size invisible plane used purely to raycast drag positions,
  // including over hole areas where the real ceiling has no geometry.
  const dragPlaneGeometry = useMemo(
    () => new THREE.PlaneGeometry(ceilW, ceilH),
    [ceilW, ceilH]
  );
  useEffect(() => () => dragPlaneGeometry.dispose(), [dragPlaneGeometry]);

  const [draggingId, setDraggingId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const holesRef = useRef(holes);
  holesRef.current = holes;

  const onDragMove = useCallback(
    (e) => {
      if (!draggingId) return;
      e.stopPropagation();
      // e.point is already in world space; the drag-plane mesh converts
      // it to this group's local XY, which is exactly the (u, v) space
      // the hole rectangles are defined in.
      const local = e.object.worldToLocal(e.point.clone());

      setHoles((prev) => {
        const current = prev.find((h) => h.id === draggingId);
        if (!current) return prev;
        const resolved = resolveHolePlacement(
          { ...current, u: local.x, v: local.y },
          prev,
          ceilW,
          ceilH
        );
        if (!resolved) return prev; // out of bounds or overlapping — reject
        return prev.map((h) =>
          h.id === draggingId ? { ...h, u: resolved.u, v: resolved.v } : h
        );
      });
    },
    [draggingId, ceilW, ceilH, setHoles]
  );

  const stopDrag = useCallback(() => setDraggingId(null), []);

  return (
    <group position={groupPosition} quaternion={groupQuaternion}>
      <mesh geometry={ceilingGeometry} receiveShadow>
        <meshStandardMaterial
          color="#d8d8d8"
          side={THREE.DoubleSide}
          polygonOffset
          polygonOffsetFactor={1}
        />
      </mesh>

      <mesh
        geometry={dragPlaneGeometry}
        position={[0, 0, -0.005]}
        onPointerMove={onDragMove}
        onPointerUp={stopDrag}
        onPointerLeave={stopDrag}
      >
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {holes.map((hole) => {
        const active = hole.id === draggingId || hole.id === hoveredId;
        return (
          <mesh
            key={hole.id}
            position={[hole.u, hole.v, 0.006]}
            onPointerDown={(e) => {
              e.stopPropagation();
              setDraggingId(hole.id);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredId(hole.id);
            }}
            onPointerOut={() => setHoveredId((id) => (id === hole.id ? null : id))}
          >
            <planeGeometry args={[hole.width, hole.height]} />
            <meshBasicMaterial
              color={active ? "#ffd54a" : "#ffffff"}
              transparent
              opacity={active ? 0.25 : 0.06}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
}

// ---- Camera reconstructed from the JSON's extrinsics/FOV ---------------

function ReconstructedCamera({ cameraJson }) {
  const { camera, size } = useThree();

  useEffect(() => {
    const m = new THREE.Matrix4();
    const t = cameraJson.cameraTransform;
    // Row-major 4x4 camera-to-world transform.
    m.set(
      t[0][0], t[0][1], t[0][2], t[0][3],
      t[1][0], t[1][1], t[1][2], t[1][3],
      t[2][0], t[2][1], t[2][2], t[2][3],
      t[3][0], t[3][1], t[3][2], t[3][3]
    );

    const position = new THREE.Vector3();
    const quaternion = new THREE.Quaternion();
    const scale = new THREE.Vector3();
    m.decompose(position, quaternion, scale);

    camera.position.copy(position);
    camera.quaternion.copy(quaternion);

    if (camera.isPerspectiveCamera) {
      camera.fov = THREE.MathUtils.radToDeg(cameraJson.verticalFieldOfView);
      camera.aspect =
        cameraJson.imageWidth && cameraJson.imageHeight
          ? cameraJson.imageWidth / cameraJson.imageHeight
          : size.width / size.height;
      camera.updateProjectionMatrix();
    }
  }, [camera, cameraJson, size]);

  return null;
}

// ---- Scene: ties reconstruction + ceiling + Leva controls together ----

function Scene({ room_setting_json }) {
  const objects = room_setting_json.room.objectList;
  const walls = useMemo(
    () => objects.filter((o) => o.product_surface === "wall"),
    [objects]
  );
  const floorObject = useMemo(
    () => objects.find((o) => o.product_surface === "floor"),
    [objects]
  );

  const ceilingY = useMemo(
    () =>
      Math.max(
        ...walls.map((w) => w.position.y + (w.mesh_size.height / 2) * w.scale.y)
      ),
    [walls]
  );

  const { num_holes, hole_width, hole_height } = useControls({
    "Ceiling Cutouts": folder({
      num_holes: { value: 3, min: 0, max: 12, step: 1 },
      hole_width: { value: 1, min: 0.2, max: 6, step: 0.1 },
      hole_height: { value: 1, min: 0.2, max: 6, step: 0.1 },
    }),
  });

  const [holes, setHoles] = useState([]);
  const nextId = useRef(0);

  // Add/remove holes to match num_holes, spreading new ones out along
  // the ceiling so they don't spawn on top of each other.
  useEffect(() => {
    if (!floorObject) return;
    const ceilW = floorObject.mesh_size.width;

    setHoles((prev) => {
      if (num_holes === prev.length) return prev;

      if (num_holes < prev.length) {
        return prev.slice(0, num_holes);
      }

      const next = [...prev];
      const toAdd = num_holes - prev.length;
      for (let i = 0; i < toAdd; i++) {
        const index = prev.length + i;
        const u =
          -ceilW / 2 + ((index + 1) * ceilW) / (num_holes + 1);
        next.push({
          id: `hole-${nextId.current++}`,
          u,
          v: 0,
          width: hole_width,
          height: hole_height,
        });
      }
      return next;
    });
    // Only re-run when the count changes; size changes handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [num_holes, floorObject]);

  // Resize all holes uniformly when the Leva size controls change.
  useEffect(() => {
    if (!floorObject) return;
    const ceilW = floorObject.mesh_size.width;
    const ceilH = floorObject.mesh_size.height;
    setHoles((prev) =>
      prev.map((h) => {
        const resolved = resolveHolePlacement(
          { ...h, width: hole_width, height: hole_height },
          prev,
          ceilW,
          ceilH
        ) || { u: h.u, v: h.v };
        return { ...h, width: hole_width, height: hole_height, ...resolved };
      })
    );
  }, [hole_width, hole_height, floorObject]);

  if (!floorObject) return null;

  return (
    <>
      <ReconstructedCamera cameraJson={room_setting_json.camera} />

      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 6, 2]} intensity={0.8} castShadow />

      {walls.map((wall) => (
        <SurfaceMesh key={wall.name} object={wall} color="#f0efe9" />
      ))}
      <SurfaceMesh object={floorObject} color="#b9ab92" />

      <Ceiling
        floorObject={floorObject}
        ceilingY={ceilingY}
        holes={holes}
        setHoles={setHoles}
      />

      {/* Equirectangular / HDR environment shown through the cutouts.
          Swap the `files` prop for your own .hdr, or use `preset`. */}
      <Environment files="/umhlanga_sunrise_1k.hdr" background={true} />
    </>
  );
}

// ---- Public component ---------------------------------------------------

export default function RoomBuilder({ room_setting_json }) {
  if (!room_setting_json?.room?.objectList) {
    return null;
  }

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      <Leva collapsed={false} />
      <Canvas shadows camera={{ fov: 60, near: 0.05, far: 100 }}>
        <Scene room_setting_json={room_setting_json} />
        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}
