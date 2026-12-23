import { BoxGeometry, Color, Euler, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, type Object3D } from "three";
import type { LiveRoom } from "../engine/LiveRoom";
import { randomBetween, randomPick, vec } from "../engine/math";

interface BookRow {
	from: number;
	to: number;
	y: number;
	z: number;
}

/** Rows of books, all in a single draw however many there are. */
export const buildBooks = (room: LiveRoom, colors: readonly number[], rows: readonly BookRow[], parent: Object3D = room.group) => {
	const { materials } = room;
	const books: { matrix: Matrix4; color: Color }[] = [];
	for (const { from, to, y, z } of rows) {
		let x = from;
		while (x < to - 0.2) {
			const [width, height, depth] = [randomBetween(0.1, 0.19), randomBetween(0.78, 1.14), randomBetween(0.44, 0.52)];
			// Now and then one leans, and leaves a gap
			const lean = Math.random() < 0.06 ? 0.16 : 0;
			const turn = new Quaternion().setFromEuler(new Euler(0, 0, lean));
			books.push({
				matrix: new Matrix4().compose(vec(x + width / 2 + lean * 0.6, y + height / 2, z), turn, vec(width - 0.012, height, depth)),
				color: new Color(randomPick(colors)).multiplyScalar(randomBetween(0.75, 1.1)),
			});
			x += width + lean * 1.2;
		}
	}
	const mesh = new InstancedMesh(materials.keep(new BoxGeometry(1, 1, 1)), materials.keep(new MeshStandardMaterial({ roughness: 0.8 })), books.length);
	books.forEach(({ matrix, color }, i) => {
		mesh.setMatrixAt(i, matrix);
		mesh.setColorAt(i, color);
	});
	mesh.castShadow = mesh.receiveShadow = true;
	parent.add(mesh);
	materials.keep({ dispose: () => mesh.dispose() });
	return mesh;
};
