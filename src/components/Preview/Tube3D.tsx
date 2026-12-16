import { useEffect, useMemo, useState } from 'react';
import { Canvas as ThreeCanvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { LabelProfile } from '../../profiles/builtins';
import type { TubeModel } from '../../tubes/models';

interface Props {
  model: TubeModel;
  profile: LabelProfile;
  /** Rendered label PNG (data URL); null until the first render finishes. */
  pngDataUrl: string | null;
}

function useLabelTexture(pngDataUrl: string | null): THREE.Texture | null {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    if (!pngDataUrl) {
      setTexture(null);
      return;
    }
    let cancelled = false;
    new THREE.TextureLoader().load(pngDataUrl, (tex) => {
      if (cancelled) return;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      setTexture(tex);
    });
    return () => {
      cancelled = true;
    };
  }, [pngDataUrl]);
  return texture;
}

function lathePoints(profile: [number, number][]): THREE.Vector2[] {
  return profile.map(([r, z]) => new THREE.Vector2(r, z));
}

const TUBE_MATERIAL = (
  <meshPhysicalMaterial
    color="#dcdcde"
    roughness={0.4}
    transmission={0}
    transparent
    opacity={0.92}
    side={THREE.DoubleSide}
  />
);

function TubeMesh({ model }: { model: TubeModel }) {
  const bodyGeo = useMemo(
    () => new THREE.LatheGeometry(lathePoints(model.body), 64),
    [model],
  );
  const capGeo = useMemo(
    () => (model.cap ? new THREE.LatheGeometry(lathePoints(model.cap), 64) : null),
    [model],
  );
  return (
    <group>
      <mesh geometry={bodyGeo}>{TUBE_MATERIAL}</mesh>
      {capGeo && (
        <mesh geometry={capGeo}>
          <meshStandardMaterial color="#c8c8cc" roughness={0.5} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

/** Side label wrapped around the tube at true scale (1mm of label = 1mm of arc). */
function WrappedLabel({
  model,
  profile,
  texture,
}: {
  model: TubeModel;
  profile: LabelProfile;
  texture: THREE.Texture | null;
}) {
  const r = model.labelRadiusMm + 0.08; // sit just proud of the tube wall
  const thetaLength = Math.min(profile.labelWidthMm / r, Math.PI * 2);
  const geo = useMemo(() => {
    const g = new THREE.CylinderGeometry(
      r,
      r,
      profile.labelHeightMm,
      96,
      1,
      true,
      -thetaLength / 2,
      thetaLength,
    );
    return g;
  }, [r, profile.labelHeightMm, thetaLength]);

  return (
    <mesh geometry={geo} position={[0, model.labelBottomZMm + profile.labelHeightMm / 2, 0]}>
      <meshStandardMaterial
        map={texture ?? undefined}
        color={texture ? '#ffffff' : '#f5f5f0'}
        roughness={0.6}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

/** Circular cap-spot label as a flat decal on the cap top. */
function CapSpotLabel({
  model,
  profile,
  texture,
}: {
  model: TubeModel;
  profile: LabelProfile;
  texture: THREE.Texture | null;
}) {
  const cap = model.capTop;
  if (!cap) return null;
  const radius = Math.min(profile.labelWidthMm / 2, cap.radiusMm);
  return (
    <mesh position={[0, cap.zMm + 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[radius, 64]} />
      <meshStandardMaterial
        map={texture ?? undefined}
        color={texture ? '#ffffff' : '#f5f5f0'}
        roughness={0.6}
      />
    </mesh>
  );
}

export default function Tube3D({ model, profile, pngDataUrl }: Props) {
  const texture = useLabelTexture(pngDataUrl);
  const isCapSpot = profile.shape === 'circle';

  const labelCenterY = isCapSpot
    ? (model.capTop?.zMm ?? model.heightMm)
    : model.labelBottomZMm + profile.labelHeightMm / 2;
  const camDist = model.heightMm * 2.2;
  const camY = isCapSpot ? labelCenterY + model.heightMm * 0.7 : labelCenterY;

  return (
    <ThreeCanvas
      // Remount when the model changes so the camera reframes.
      key={model.id + (isCapSpot ? '-cap' : '')}
      camera={{ position: [0, camY, camDist], fov: 35, near: 1, far: 2000 }}
      dpr={[1, 2]}
    >
      <color attach="background" args={['#1c1c1f']} />
      <ambientLight intensity={1.1} />
      <directionalLight position={[60, 120, 100]} intensity={1.6} />
      <directionalLight position={[-80, 40, -60]} intensity={0.5} />
      <TubeMesh model={model} />
      {isCapSpot ? (
        <CapSpotLabel model={model} profile={profile} texture={texture} />
      ) : (
        <WrappedLabel model={model} profile={profile} texture={texture} />
      )}
      <OrbitControls target={[0, labelCenterY, 0]} enablePan={false} />
    </ThreeCanvas>
  );
}
