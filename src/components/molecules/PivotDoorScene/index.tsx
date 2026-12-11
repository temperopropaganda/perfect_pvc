import { ContactShadows, Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Component,
  type PointerEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useMemo,
  useRef,
} from "react";
import {
  BackSide,
  CanvasTexture,
  type Group,
  MathUtils,
  NeutralToneMapping,
  RepeatWrapping,
  SRGBColorSpace,
} from "three";

// Medidas em metros, iguais às do desenho estático (PivotDoor). Vão de 1,00 x 1,80 m centrado
// em x = 0, com o piso em y = 0 e a face do marco em z = 0; a câmera olha para -z.
const OPENING_WIDTH = 1;
const OPENING_HEIGHT = 1.8;
const FRAME_WIDTH = 0.06;
const FRAME_DEPTH = 0.14;
const LEAF_GAP = 0.01;
const LEAF_WIDTH = OPENING_WIDTH - 2 * LEAF_GAP;
const LEAF_HEIGHT = OPENING_HEIGHT - 2 * LEAF_GAP;
const LEAF_THICKNESS = 0.05;
// Eixo do pivô a 78% da largura da folha, contando do lado do trinco (esquerdo).
const AXIS_FRACTION = 0.78;
const AXIS_X = -LEAF_WIDTH / 2 + AXIS_FRACTION * LEAF_WIDTH;
const ALCOVE_DEPTH = 1.1;

// O canvas passa do vão para caber a folha aberta e a sombra no piso. As margens são frações do
// vão, e a câmera é posicionada para o vão cair exatamente sobre o desenho estático.
const VIEW = { side: 0.25, top: 0.08, bottom: 0.12 };
const VIEW_HEIGHT = OPENING_HEIGHT * (1 + VIEW.top + VIEW.bottom);
const CAMERA_DISTANCE = 6;
const CAMERA_Y = -VIEW.bottom * OPENING_HEIGHT + VIEW_HEIGHT / 2;
const CAMERA_FOV = MathUtils.radToDeg(2 * Math.atan(VIEW_HEIGHT / 2 / CAMERA_DISTANCE));

// Ângulos em graus; positivo leva o lado do trinco para dentro, em direção à parede. Com o mouse,
// a porta só balança alguns graus em torno da posição aberta.
const OPEN_ANGLE = 62;
const SWAY_ANGLE = 5;
const OPEN_DELAY_MS = 600;
// Mola amortecida: abre sem quicar e segue o mouse sem tremer.
const SPRING = { stiffness: 38, damping: 14, mass: 1.2 };
const REST_EPSILON = 0.0004;

// three.js não lê classes do Tailwind: as cores vêm dos tokens CSS em tempo de execução.
const readTokens = () => {
  const styles = getComputedStyle(document.documentElement);
  const token = (name: string) => styles.getPropertyValue(name).trim();
  return {
    leaf: token("--graphite-800"),
    frame: token("--graphite-800"),
    groove: token("--graphite-950"),
    metal: token("--graphite-300"),
    brick: token("--graphite-300"),
    mortar: token("--graphite-200"),
    plaster: token("--graphite-200"),
    floor: token("--graphite-300"),
    bounce: token("--graphite-400"),
  };
};

type Tokens = ReturnType<typeof readTokens>;

// Parede de tijolos desenhada num canvas. A variação de tom de cada tijolo usa uma sequência
// fixa (não Math.random), para a parede ser sempre a mesma.
const BRICK_COLUMNS = 4;
const BRICK_ROWS = 8;
const BRICK_TILE = { width: 0.88, height: 0.52 };

const createBrickTextures = (tokens: Tokens) => {
  const size = 512;
  const color = document.createElement("canvas");
  const bump = document.createElement("canvas");
  color.width = color.height = bump.width = bump.height = size;
  const colorContext = color.getContext("2d");
  const bumpContext = bump.getContext("2d");
  if (!colorContext || !bumpContext) return null;

  colorContext.fillStyle = tokens.mortar;
  colorContext.fillRect(0, 0, size, size);
  bumpContext.fillStyle = "black";
  bumpContext.fillRect(0, 0, size, size);

  const brickWidth = size / BRICK_COLUMNS;
  const brickHeight = size / BRICK_ROWS;
  const mortar = 5;
  let seed = 7;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  for (let row = 0; row < BRICK_ROWS; row += 1) {
    const offset = row % 2 === 0 ? 0 : brickWidth / 2;
    for (let column = -1; column <= BRICK_COLUMNS; column += 1) {
      const x = column * brickWidth + offset + mortar / 2;
      const y = row * brickHeight + mortar / 2;
      const width = brickWidth - mortar;
      const height = brickHeight - mortar;
      colorContext.fillStyle = tokens.brick;
      colorContext.fillRect(x, y, width, height);
      const shade = next();
      colorContext.fillStyle = shade > 0.5 ? "white" : "black";
      colorContext.globalAlpha = Math.abs(shade - 0.5) * 0.14;
      colorContext.fillRect(x, y, width, height);
      colorContext.globalAlpha = 1;
      bumpContext.fillStyle = "white";
      bumpContext.fillRect(x, y, width, height);
    }
  }

  const repeatX = OPENING_WIDTH / BRICK_TILE.width;
  const repeatY = OPENING_HEIGHT / BRICK_TILE.height;
  const map = new CanvasTexture(color);
  map.colorSpace = SRGBColorSpace;
  const bumpMap = new CanvasTexture(bump);
  [map, bumpMap].forEach((texture) => {
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
    texture.anisotropy = 8;
  });
  return { map, bumpMap };
};

// Oclusão de ambiente pintada: cada face do nicho escurece perto das bordas, como um canto real
// que recebe menos luz rebatida. Só afeta a luz indireta (hemisfério e ambiente).
const createCornerShade = () => {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.fillStyle = "white";
  context.fillRect(0, 0, size, size);
  const edge = size * 0.22;
  const sides: [number, number, number, number, number, number, number, number][] = [
    [0, 0, edge, 0, 0, 0, edge, size],
    [size, 0, size - edge, 0, size - edge, 0, edge, size],
    [0, 0, 0, edge, 0, 0, size, edge],
    [0, size, 0, size - edge, 0, size - edge, size, edge],
  ];
  context.globalAlpha = 0.8;
  sides.forEach(([x0, y0, x1, y1, rx, ry, rw, rh]) => {
    const gradient = context.createLinearGradient(x0, y0, x1, y1);
    gradient.addColorStop(0, "black");
    gradient.addColorStop(1, "transparent");
    context.fillStyle = gradient;
    context.fillRect(rx, ry, rw, rh);
  });
  return new CanvasTexture(canvas);
};

type SpringState = { angle: number; velocity: number };

type DoorProps = {
  tokens: Tokens;
  target: RefObject<number>;
  onFirstFrame: () => void;
};

// Folha com espessura e cantos arredondados de 4 mm, puxador embutido, fechadura e os pinos do
// pivô em cima e embaixo. Gira em torno de AXIS_X com uma mola, quadro a quadro. Ela projeta
// sombra, mas não recebe: a sombra dura da travessa cortava a folha escura na diagonal.
const Door = ({ tokens, target, onFirstFrame }: DoorProps) => {
  const pivot = useRef<Group>(null);
  const spring = useRef<SpringState>({ angle: MathUtils.degToRad(target.current), velocity: 0 });
  const firstFrame = useRef(true);
  const leafX = -AXIS_X;
  const faceZ = LEAF_THICKNESS / 2 + 0.0006;
  const along = (fraction: number) => leafX - LEAF_WIDTH / 2 + fraction * LEAF_WIDTH;

  useFrame(({ invalidate }, delta) => {
    if (firstFrame.current) {
      firstFrame.current = false;
      requestAnimationFrame(onFirstFrame);
    }
    const state = spring.current;
    const goal = MathUtils.degToRad(target.current);
    const step = Math.min(delta, 1 / 30);
    const force = SPRING.stiffness * (goal - state.angle) - SPRING.damping * state.velocity;
    state.velocity += (force / SPRING.mass) * step;
    state.angle += state.velocity * step;
    if (pivot.current) pivot.current.rotation.y = -state.angle;
    if (Math.abs(goal - state.angle) > REST_EPSILON || Math.abs(state.velocity) > REST_EPSILON) {
      invalidate();
    }
  });

  return (
    <group ref={pivot} position={[AXIS_X, 0, 0]}>
      <RoundedBox
        args={[LEAF_WIDTH, LEAF_HEIGHT, LEAF_THICKNESS]}
        radius={0.004}
        smoothness={3}
        position={[leafX, LEAF_GAP + LEAF_HEIGHT / 2, 0]}
        castShadow
      >
        <meshStandardMaterial color={tokens.leaf} roughness={0.68} metalness={0.05} />
      </RoundedBox>
      {/* Junta vertical do painel e o puxador embutido, nas duas faces. */}
      {[1, -1].map((side) => (
        <group key={side} position={[0, 0, side * faceZ]}>
          <mesh position={[along(0.18), LEAF_GAP + LEAF_HEIGHT / 2, 0]}>
            <boxGeometry args={[0.003, LEAF_HEIGHT * 0.999, 0.0012]} />
            <meshStandardMaterial color={tokens.groove} roughness={0.8} />
          </mesh>
          <mesh position={[along(0.27), LEAF_GAP + LEAF_HEIGHT / 2, 0]}>
            <boxGeometry args={[LEAF_WIDTH * 0.06, LEAF_HEIGHT * 0.8, 0.0012]} />
            <meshStandardMaterial color={tokens.groove} roughness={0.9} />
          </mesh>
        </group>
      ))}
      <mesh position={[along(0.3425), LEAF_GAP + LEAF_HEIGHT * 0.415, faceZ + 0.002]} castShadow>
        <boxGeometry args={[0.022, 0.05, 0.006]} />
        <meshStandardMaterial color={tokens.metal} roughness={0.3} metalness={0.9} />
      </mesh>
      {[LEAF_GAP / 2, OPENING_HEIGHT - LEAF_GAP / 2].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[0.009, 0.009, LEAF_GAP, 16]} />
          <meshStandardMaterial color={tokens.metal} roughness={0.25} metalness={1} />
        </mesh>
      ))}
    </group>
  );
};

// Marco em três peças (dois montantes e a travessa), com a mesma cor da folha.
const Frame = ({ tokens }: { tokens: Tokens }) => {
  const jambHeight = OPENING_HEIGHT + FRAME_WIDTH;
  const jambX = OPENING_WIDTH / 2 + FRAME_WIDTH / 2;
  return (
    <group>
      {[-jambX, jambX].map((x) => (
        <RoundedBox
          key={x}
          args={[FRAME_WIDTH, jambHeight, FRAME_DEPTH]}
          radius={0.004}
          smoothness={3}
          position={[x, jambHeight / 2, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={tokens.frame} roughness={0.5} metalness={0.05} />
        </RoundedBox>
      ))}
      <RoundedBox
        args={[OPENING_WIDTH + 2 * FRAME_WIDTH, FRAME_WIDTH, FRAME_DEPTH]}
        radius={0.004}
        smoothness={3}
        position={[0, OPENING_HEIGHT + FRAME_WIDTH / 2, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={tokens.frame} roughness={0.5} metalness={0.05} />
      </RoundedBox>
    </group>
  );
};

// Folga das paredes do nicho para dentro do marco: elas começam escondidas atrás dele, sem fresta
// entre marco e parede por onde a luz possa vazar.
const ALCOVE_TUCK = 0.005;

// O que existe do outro lado da porta: um nicho que termina numa parede de tijolos. É uma caixa
// só, vista por dentro (BackSide), para paredes, teto e piso se encontrarem sem emenda. A face da
// frente fica invisível: é o vão.
const Alcove = ({ tokens }: { tokens: Tokens }) => {
  const textures = useMemo(() => createBrickTextures(tokens), [tokens]);
  const shade = useMemo(createCornerShade, []);
  useEffect(
    () => () => {
      textures?.map.dispose();
      textures?.bumpMap.dispose();
      shade?.dispose();
    },
    [textures, shade],
  );
  const occlusion = shade ? { aoMap: shade, aoMapIntensity: 1 } : {};
  const front = FRAME_DEPTH / 2 - 0.02;
  const back = -FRAME_DEPTH / 2 - ALCOVE_DEPTH;
  const depth = front - back;
  const width = OPENING_WIDTH + 2 * ALCOVE_TUCK;
  const height = OPENING_HEIGHT + ALCOVE_TUCK;

  // Ordem das faces da BoxGeometry: +x, -x, +y (teto), -y (piso), +z (vão), -z (tijolos).
  return (
    <mesh position={[0, height / 2, (front + back) / 2]} castShadow receiveShadow>
      <boxGeometry args={[width, height, depth]} />
      <meshStandardMaterial
        attach="material-0"
        side={BackSide}
        {...occlusion}
        color={tokens.plaster}
        roughness={1}
      />
      <meshStandardMaterial
        attach="material-1"
        side={BackSide}
        {...occlusion}
        color={tokens.plaster}
        roughness={1}
      />
      <meshStandardMaterial
        attach="material-2"
        side={BackSide}
        {...occlusion}
        color={tokens.plaster}
        roughness={1}
      />
      <meshStandardMaterial
        attach="material-3"
        side={BackSide}
        {...occlusion}
        color={tokens.floor}
        roughness={0.9}
      />
      <meshBasicMaterial attach="material-4" visible={false} />
      <meshStandardMaterial
        attach="material-5"
        side={BackSide}
        {...occlusion}
        color="white"
        roughness={0.95}
        {...(textures && { map: textures.map, bumpMap: textures.bumpMap, bumpScale: 3 })}
      />
    </mesh>
  );
};

// Reflexos amplos e suaves no PVC acetinado (painéis grandes, sem bordas duras), luz de
// preenchimento que clareia o teto e as laterais do nicho, e o sol que faz as sombras.
const Lights = ({ tokens }: { tokens: Tokens }) => (
  <>
    <Environment resolution={256} frames={1}>
      <Lightformer form="circle" intensity={0.9} position={[-4, 4, 6]} scale={12} />
      <Lightformer form="circle" intensity={0.5} position={[5, 2, 5]} scale={10} />
      <Lightformer form="rect" intensity={0.3} position={[0, 6, 0]} scale={[12, 6, 1]} />
    </Environment>
    <hemisphereLight args={["white", tokens.bounce, 1.15]} />
    {/* Luz de frente, sem sombra: tira o "buraco negro" das faces que o sol não pega. */}
    <directionalLight position={[0.5, 1.2, 6]} intensity={0.7} />
    <directionalLight
      position={[-1.8, 3.2, 6]}
      intensity={1.6}
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-radius={6}
      shadow-bias={-0.0005}
      shadow-normalBias={0.015}
      shadow-camera-left={-1.6}
      shadow-camera-right={1.6}
      shadow-camera-top={2.6}
      shadow-camera-bottom={-0.6}
      shadow-camera-near={1}
      shadow-camera-far={14}
    />
    {/* Sombra de contato no piso: escurece sob a folha, rente às paredes e aos pés do marco. */}
    <ContactShadows
      position={[0, 0.003, -0.3]}
      scale={[1.4, 2.2]}
      resolution={512}
      far={0.6}
      blur={2.2}
      opacity={0.45}
    />
    {/* Piso à frente do vão: só recebe a sombra da porta e do marco. */}
    <mesh position={[0, 0, 0.65]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[3, 1.2]} />
      <shadowMaterial opacity={0.2} />
    </mesh>
  </>
);

type SceneBoundaryProps = { onError: () => void; children: ReactNode };

// Falha no WebGL: a página continua com o desenho estático.
class SceneBoundary extends Component<SceneBoundaryProps, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch() {
    this.props.onError();
  }

  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

type PivotDoorSceneProps = {
  reducedMotion: boolean;
  onReady: () => void;
  onError: () => void;
  className?: string;
};

// A porta fica numa página sem rolagem: o canvas só precisa medir de novo quando a janela muda.
const MEASURE = { scroll: false, debounce: 0 };

// Porta pivotante da 404 em 3D. Ocupa o mesmo lugar do desenho estático e passa das bordas dele
// (VIEW) para a folha aberta e a sombra caberem. Abre sozinha e, com o mouse por cima, balança
// de leve acompanhando o ponteiro. No toque e com movimento reduzido, fica parada e aberta.
export const PivotDoorScene = ({
  reducedMotion,
  onReady,
  onError,
  className,
}: PivotDoorSceneProps) => {
  const target = useRef(reducedMotion ? OPEN_ANGLE : 0);
  const invalidate = useRef<() => void>(() => undefined);
  const tokens = useMemo(readTokens, []);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const aimAt = (angle: number) => {
    target.current = angle;
    invalidate.current();
  };

  const handleFirstFrame = () => {
    onReady();
    if (reducedMotion) return;
    timer.current = window.setTimeout(() => aimAt(OPEN_ANGLE), OPEN_DELAY_MS);
  };

  const followPointer = (event: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType !== "mouse" || target.current === 0) return;
    const box = event.currentTarget.getBoundingClientRect();
    const offset = MathUtils.clamp((event.clientX - box.left) / box.width, 0, 1) * 2 - 1;
    aimAt(OPEN_ANGLE + offset * SWAY_ANGLE);
  };

  const settle = () => {
    if (reducedMotion || target.current === 0) return;
    aimAt(OPEN_ANGLE);
  };

  return (
    <div
      aria-hidden="true"
      onPointerMove={followPointer}
      onPointerLeave={settle}
      className={className}
      style={{
        position: "absolute",
        left: `${-VIEW.side * 100}%`,
        right: `${-VIEW.side * 100}%`,
        top: `${-VIEW.top * 100}%`,
        bottom: `${-VIEW.bottom * 100}%`,
      }}
    >
      <SceneBoundary onError={onError}>
        <Canvas
          resize={MEASURE}
          frameloop="demand"
          shadows="percentage"
          dpr={[1, 2]}
          camera={{
            position: [0, CAMERA_Y, CAMERA_DISTANCE],
            fov: CAMERA_FOV,
            near: 0.1,
            far: 20,
          }}
          gl={{ antialias: true, alpha: true, toneMapping: NeutralToneMapping }}
          onCreated={(state) => {
            state.camera.lookAt(0, CAMERA_Y, 0);
            invalidate.current = state.invalidate;
            state.gl.domElement.addEventListener("webglcontextlost", onError, { once: true });
          }}
        >
          <Lights tokens={tokens} />
          <Frame tokens={tokens} />
          <Alcove tokens={tokens} />
          <Door tokens={tokens} target={target} onFirstFrame={handleFirstFrame} />
        </Canvas>
      </SceneBoundary>
    </div>
  );
};
