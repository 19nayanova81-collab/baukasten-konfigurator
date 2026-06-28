import type { Scene, CatalogPart, Vec3 } from "./types";

export function createScene(): Scene {
  return { nodes: [] };
}

export function addPart(
  scene: Scene,
  partId: string,
  opts: { nodeId?: string; position?: Vec3; length_mm?: number } = {},
): Scene {
  const nodeId = opts.nodeId ?? `n${scene.nodes.length + 1}`;
  const node = {
    nodeId,
    partId,
    position: opts.position ?? ([0, 0, 0] as Vec3),
    rotation: [0, 0, 0] as Vec3,
    length_mm: opts.length_mm ?? null,
    parentNodeId: null,
    parentFangpunktId: null,
    ownFangpunktId: null,
  };
  return { nodes: [...scene.nodes, node] };
}

function worldFangpunkt(nodePos: Vec3, local: Vec3): Vec3 {
  return [nodePos[0] + local[0], nodePos[1] + local[1], nodePos[2] + local[2]];
}

export function snapPart(
  scene: Scene,
  catalog: Record<string, CatalogPart>,
  parent: { nodeId: string; fangpunktId: string },
  child: { partId: string; fangpunktId: string; nodeId?: string; length_mm?: number },
): Scene {
  const parentNode = scene.nodes.find((n) => n.nodeId === parent.nodeId);
  if (!parentNode) throw new Error("unknown parent node");
  const parentPart = catalog[parentNode.partId];
  const parentFp = parentPart?.fangpunkte.find((f) => f.id === parent.fangpunktId);
  if (!parentFp) throw new Error("unknown fangpunkt");

  const childPart = catalog[child.partId];
  const childFp = childPart?.fangpunkte.find((f) => f.id === child.fangpunktId);
  if (!childFp) throw new Error("unknown fangpunkt");

  const target = worldFangpunkt(parentNode.position, parentFp.position);
  const position: Vec3 = [
    target[0] - childFp.position[0],
    target[1] - childFp.position[1],
    target[2] - childFp.position[2],
  ];

  const nodeId = child.nodeId ?? `n${scene.nodes.length + 1}`;
  const node = {
    nodeId,
    partId: child.partId,
    position,
    rotation: [0, 0, 0] as Vec3,
    length_mm: child.length_mm ?? null,
    parentNodeId: parent.nodeId,
    parentFangpunktId: parent.fangpunktId,
    ownFangpunktId: child.fangpunktId,
  };
  return { nodes: [...scene.nodes, node] };
}