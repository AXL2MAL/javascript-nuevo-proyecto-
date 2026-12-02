import {
  BoxGeometry,
  Mesh,
  MeshNormalMaterial,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from "three";

export function mountMemory(host, reduceMotion) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) throw new Error("WebGL 2 no disponible.");
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 80);
  camera.position.set(9, 6, 13);
  camera.lookAt(0, 0, 0);
  const geometry = new BoxGeometry(0.88, 0.88, 0.88);
  const material = new MeshNormalMaterial();
  const blocks = Array.from({ length: 16 }, (_, i) => {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(
      (i % 4) - 1.5,
      (Math.floor(i / 4) % 2) - 0.5,
      Math.floor(i / 8) - 0.5,
    );
    scene.add(mesh);
    return mesh;
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  host.append(renderer.domElement);
  host.classList.add("has-webgl");
  const draw = () => {
    const width = host.clientWidth,
      height = host.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    renderer.render(scene, camera);
  };
  const resize = new ResizeObserver(draw);
  resize.observe(host);
  const move = (event) => {
    if (reduceMotion.matches) return;
    camera.position.x =
      6 +
      (6 * (event.clientX - host.getBoundingClientRect().left)) /
        host.clientWidth;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  };
  host.addEventListener("pointermove", move);
  draw();
  return {
    group(grouped) {
      blocks.forEach((mesh, i) => {
        mesh.position.x = ((i % 4) - 1.5) * (grouped ? 1 : 2);
      });
      draw();
    },
    dispose() {
      resize.disconnect();
      host.removeEventListener("pointermove", move);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
      host.classList.remove("has-webgl");
    },
  };
}
