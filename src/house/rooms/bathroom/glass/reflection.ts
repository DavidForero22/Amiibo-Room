/** The size everything on the glass is drawn for. */
export const GLASS = { width: 1080, height: 880 };

const TILES_FROM = 560;
const DOOR = { x: 662, y: 176, width: 268 };
const WINDOW = { x: 424, y: 150, width: 178, height: 250 };

const disc = (context: CanvasRenderingContext2D, color: string, x: number, y: number, across: number, down = across) => {
	context.fillStyle = color;
	context.beginPath();
	context.ellipse(x, y, across, down, 0, 0, Math.PI * 2);
	context.fill();
};

/** The other side of the bathroom, which is only seen here. Its window tells whether it is night. */
export const drawReflection = (context: CanvasRenderingContext2D, isNight: boolean) => {
	const { width, height } = GLASS;
	const wash = (from: string, to: string, box: readonly [number, number, number, number], isAcross = false) => {
		const [x, y, across, down] = box;
		const gradient = context.createLinearGradient(x, y, isAcross ? x + across : x, isAcross ? y : y + down);
		gradient.addColorStop(0, from);
		gradient.addColorStop(1, to);
		context.fillStyle = gradient;
		context.fillRect(...box);
	};

	wash("#1b3238", "#3c6067", [0, 0, width, TILES_FROM]);
	context.fillStyle = "#4f8070";
	context.fillRect(0, TILES_FROM, width, height - TILES_FROM);
	context.fillStyle = "#24433f";
	for (let x = -22; x < width; x += 92) context.fillRect(x, TILES_FROM, 4, height - TILES_FROM);
	for (let y = 618; y < height; y += 78) context.fillRect(0, y, width, 4);
	context.fillStyle = "#b4503b";
	context.fillRect(0, TILES_FROM - 12, width, 18);

	context.fillStyle = "#6d432a";
	context.fillRect(DOOR.x, DOOR.y, DOOR.width, height);
	wash("#3a7473", "#285557", [DOOR.x + 28, DOOR.y + 28, DOOR.width - 56, height], true);
	context.strokeStyle = "#1c4245";
	context.lineWidth = 5;
	context.strokeRect(DOOR.x + 60, 240, 148, 240);
	context.strokeRect(DOOR.x + 60, 610, 148, 260);
	disc(context, "#d8a84f", DOOR.x + 52, TILES_FROM, 9, 11);

	// The lamp, and a shelf with bottles
	const glow = context.createRadialGradient(290, 130, 10, 290, 130, 480);
	glow.addColorStop(0, "rgba(255,233,194,0.8)");
	glow.addColorStop(0.12, "rgba(255,217,160,0.4)");
	glow.addColorStop(1, "rgba(255,207,150,0)");
	context.fillStyle = glow;
	context.fillRect(0, 0, width, height);
	context.fillStyle = "#c79a4b";
	context.fillRect(284, 0, 12, 70);
	disc(context, "#fff3da", 290, 130, 62);
	context.fillStyle = "#8a5a38";
	context.fillRect(80, 470, 300, 20);
	for (const [x, color, tall] of [[120, "#c9573f", 92], [180, "#e8a03a", 64], [238, "#d9d2c2", 110], [308, "#3f8f86", 78]] as const) {
		context.fillStyle = color;
		context.beginPath();
		context.roundRect(x, 470 - tall, 44, tall, 10);
		context.fill();
	}

	context.fillStyle = "#6d432a";
	context.fillRect(WINDOW.x, WINDOW.y, WINDOW.width, WINDOW.height);
	wash(isNight ? "#050b1c" : "#6fb7e0", isNight ? "#1a2a4c" : "#d9eef2", [WINDOW.x + 14, WINDOW.y + 14, WINDOW.width - 28, WINDOW.height - 28]);
	if (isNight) {
		disc(context, "#f4ecd0", 548, 212, 21);
		disc(context, "#081024", 539, 206, 18);
		for (const [x, y] of [[462, 190], [486, 250], [566, 290], [456, 330], [520, 350]]) disc(context, "#cfd8f0", x, y, 2);
	} else {
		for (const [x, y, across] of [[480, 230, 26], [505, 222, 24], [530, 232, 28]]) disc(context, "#fff", x, y, across, 13);
	}
	context.fillStyle = "#6d432a";
	context.fillRect(WINDOW.x + 84, WINDOW.y, 10, WINDOW.height);
	context.fillRect(WINDOW.x, WINDOW.y + 120, WINDOW.width, 10);

	// The shine of the glass
	context.fillStyle = "rgba(223,240,240,0.06)";
	for (const [x, thick] of [[420, 120], [600, 40]]) {
		context.beginPath();
		context.moveTo(x + 240, 0);
		context.lineTo(x + 240 + thick, 0);
		context.lineTo(x - 180 + thick, height);
		context.lineTo(x - 180, height);
		context.fill();
	}
	if (!isNight) return;
	context.fillStyle = "rgba(4,10,16,0.3)";
	context.fillRect(0, 0, width, height);
};

const YOU = "M-330 890C-322 752 -250 712 -120 682C-62 666 -58 640 -60 600C-84 582 -94 548 -96 522C-114 524 -118 470 -98 472C-106 420 -78 372 -34 366Q-20 350 -6 362Q22 348 40 368C84 380 104 424 98 472C118 470 114 524 96 522C94 548 84 582 60 600C58 640 62 666 120 682C250 712 322 752 330 890Z";

/** Whoever looks, against the light. `lean`, from -1 to 1, is where they lean. */
export const drawYou = (context: CanvasRenderingContext2D, lean: number, alpha: number) => {
	if (alpha <= 0.01) return;
	context.save();
	context.globalAlpha = alpha;
	context.translate(430 + lean * 26, 0);
	const gradient = context.createLinearGradient(-200, 300, 240, 700);
	gradient.addColorStop(0, "#1f353a");
	gradient.addColorStop(0.5, "#0d1a1e");
	gradient.addColorStop(1, "#071013");
	context.fillStyle = gradient;
	context.fill(new Path2D(YOU));
	context.restore();
};
