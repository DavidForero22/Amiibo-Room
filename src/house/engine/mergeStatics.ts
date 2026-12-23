import { BufferAttribute, Color, Mesh, type BufferGeometry, type Material, type MeshStandardMaterial } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/**
 * Joins the pieces that never move apart and have the same finish into one, so
 * furniture made of many parts costs a single draw call. Colours are painted on
 * the vertices, so they can differ. The originals stay, hidden, because the
 * pointer still needs to know which piece it is over.
 * @returns what it created, for whoever frees it.
 */
export const mergeStatics = (meshes: readonly Mesh[]): (BufferGeometry | Material)[] => {
	const families = new Map<string, Mesh[]>();
	for (const mesh of meshes) {
		const material = mesh.material as Material;
		const key = [mesh.parent?.uuid, material.userData.finish ?? material.uuid, mesh.castShadow, mesh.receiveShadow].join(" ");
		families.set(key, [...(families.get(key) ?? []), mesh]);
	}

	const created: (BufferGeometry | Material)[] = [];
	for (const family of families.values()) {
		if (family.length < 2) continue;
		const [first] = family;
		const isPainted = family.some(({ material }) => material !== first.material);
		const pieces = family.map((mesh) => {
			mesh.updateMatrix();
			const piece = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
			piece.clearGroups();
			if (isPainted) paintVertices(piece, (mesh.material as MeshStandardMaterial).color);
			return piece.applyMatrix4(mesh.matrix);
		});
		const geometry = mergeGeometries(pieces);
		pieces.forEach((piece) => piece.dispose());
		created.push(geometry);

		let material = first.material as MeshStandardMaterial;
		if (isPainted) {
			material = material.clone();
			material.color.set(0xffffff);
			material.vertexColors = true;
			created.push(material);
		}
		const merged = new Mesh(geometry, material);
		merged.castShadow = first.castShadow;
		merged.receiveShadow = first.receiveShadow;
		first.parent!.add(merged);
		family.forEach((mesh) => (mesh.visible = false));
	}
	return created;
};

const paintVertices = (geometry: BufferGeometry, { r, g, b }: Color) => {
	const { count } = geometry.getAttribute("position");
	const colors = new Float32Array(count * 3);
	for (let i = 0; i < count; i++) colors.set([r, g, b], i * 3);
	geometry.setAttribute("color", new BufferAttribute(colors, 3));
};
