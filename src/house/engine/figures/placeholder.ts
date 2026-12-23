import type { Figure } from "./figure";

/** A simple silhouette with the initial, for when the photo cannot be downloaded. */
export const placeholderPhoto = ({ id, name }: Figure): Promise<Blob> => {
	const canvas = document.createElement("canvas");
	canvas.width = 240;
	canvas.height = 360;
	const context = canvas.getContext("2d")!;
	context.fillStyle = `hsl(${(parseInt(id.slice(0, 4), 16) * 40) % 360} 45% 45%)`;
	context.beginPath();
	context.arc(120, 90, 72, 0, Math.PI * 2);
	context.fill();
	context.beginPath();
	context.roundRect(50, 130, 140, 200, 50);
	context.fill();
	context.fillStyle = "#fff";
	context.font = "700 96px sans-serif";
	context.textAlign = "center";
	context.fillText(name.charAt(0), 120, 124);
	context.fillStyle = "#333";
	context.fillRect(30, 318, 180, 36);
	return new Promise((resolve, reject) =>
		canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No placeholder"))))
	);
};
