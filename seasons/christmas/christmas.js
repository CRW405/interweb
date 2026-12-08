import { theme as christmasTheme } from "./theme.js";

const asset = (name) => new URL(`./assets/${name}`, import.meta.url).href;
const state = {
	active: false,
	nodes: new Set(),
	snowmen: new Set(),
	decorations: new Map(),
	observer: null,
	animationFrame: null,
	santaFrame: null,
	statusContent: null,
};

export const theme = {
	"--wallpaper-image": `url("${new URL("../../medias/bg/christmas.webp", import.meta.url).href}")`,
	...christmasTheme,
};

function addNode(node) {
	state.nodes.add(node);
	document.body.append(node);
	return node;
}

function createImage(className, filename) {
	const image = document.createElement("img");
	image.className = className;
	image.src = asset(filename);
	image.alt = "";
	image.setAttribute("aria-hidden", "true");
	image.draggable = false;
	return image;
}

function addStatusVideo() {
	const statusWindow = document.querySelector("#status");
	if (!statusWindow) return;
	const content =
		statusWindow.querySelector(":scope > .window-content") ?? statusWindow;
	const section = document.createElement("div");
	const heading = document.createElement("h3");
	const video = document.createElement("video");
	const source = document.createElement("source");

	section.className = "christmas-status-content";
	heading.textContent = "Christmas";
	video.className = "status-video border ok";
	video.controls = true;
	video.preload = "metadata";
	video.playsInline = true;
	video.setAttribute("aria-label", "JustaWeek video");
	source.src = asset("justaweek.mp4");
	source.type = "video/mp4";
	video.append(source);
	section.append(heading, video);
	content.append(section);
	state.statusContent = section;
}

function addWindowDecorations() {
	if (!state.active) return;
	document.querySelectorAll("window").forEach((windowElement) => {
		if (state.decorations.has(windowElement)) return;
		const lights = addNode(
			createImage(
				"christmas-effect christmas-lights",
				"christmas_lights_string_border.gif",
			),
		);
		const icicles = addNode(
			createImage("christmas-effect christmas-icicles", "icicle_border.gif"),
		);
		state.decorations.set(windowElement, { lights, icicles });
	});
}

function updateWindowDecorations() {
	state.decorations.forEach(({ lights, icicles }, windowElement) => {
		const status = windowElement.getAttribute("status");
		if (
			!windowElement.isConnected ||
			windowElement.hidden ||
			status === "closed" ||
			status === "minimized"
		) {
			lights.hidden = true;
			icicles.hidden = true;
			return;
		}

		const rect = windowElement.getBoundingClientRect();
		const parentZIndex = Number.parseInt(
			getComputedStyle(windowElement).zIndex,
			10,
		);
		const zIndex = String(Number.isFinite(parentZIndex) ? parentZIndex + 1 : 1);
		const controls = windowElement.querySelector(":scope > window-controls");
		const lightsTop = controls
			? controls.getBoundingClientRect().bottom + 1
			: rect.top + 1;
		lights.hidden = false;
		icicles.hidden = false;
		lights.style.left = `${rect.left}px`;
		lights.style.top = `${lightsTop}px`;
		lights.style.width = `${rect.width}px`;
		lights.style.zIndex = zIndex;
		icicles.style.left = `${rect.left}px`;
		icicles.style.top = `${rect.bottom - 1}px`;
		icicles.style.width = `${rect.width}px`;
		icicles.style.zIndex = zIndex;
	});
}

function trackWindowDecorations() {
	if (!state.active) return;
	addWindowDecorations();
	updateWindowDecorations();
	state.animationFrame = requestAnimationFrame(trackWindowDecorations);
}

function addSnowmen() {
	["#welcome", "#controls", "#status"].forEach((selector) => {
		const windowElement = document.querySelector(
			`${selector}:not([floating]):not(.image-window)`,
		);
		if (
			!windowElement ||
			windowElement.querySelector(":scope > .christmas-snowman")
		) {
			return;
		}
		const snowman = createImage("christmas-snowman", "dancesnowman.gif");
		windowElement.append(snowman);
		state.snowmen.add(snowman);
	});
}

function addSnowflakes() {
	for (let index = 0; index < 25; index += 1) {
		const snowflake = addNode(
			createImage("christmas-effect christmas-snowflake", "snowflake.gif"),
		);
		snowflake.style.left = `${Math.random() * 100}vw`;
		snowflake.style.setProperty(
			"--snow-duration",
			`${10 + Math.random() * 12}s`,
		);
		snowflake.style.setProperty(
			"--snow-drift",
			`${Math.round(Math.random() * 120 - 60)}px`,
		);
		snowflake.style.animationDelay = `${-Math.random() * 20}s`;
	}
}

function addSanta() {
	const santa = addNode(
		createImage("christmas-effect christmas-santa", "santa_anim.gif"),
	);
	let x = Math.random() * Math.max(0, window.innerWidth - 180);
	let y = Math.random() * Math.max(0, window.innerHeight - 100);
	let dx = 1.4 + Math.random() * 1.2;
	let dy = 0.6 + Math.random() * 0.8;
	let lastTime = 0;

	const move = (now) => {
		if (!state.active || !santa.isConnected) return;
		const elapsed = lastTime ? Math.min((now - lastTime) / 16.67, 3) : 1;
		lastTime = now;
		const width = santa.offsetWidth || 180;
		const height = santa.offsetHeight || 62;
		x += dx * elapsed;
		y += dy * elapsed;
		if (x <= 0 || x + width >= window.innerWidth) dx *= -1;
		if (y <= 0 || y + height >= window.innerHeight) dy *= -1;
		x = Math.max(0, Math.min(x, window.innerWidth - width));
		y = Math.max(0, Math.min(y, window.innerHeight - height));
		santa.style.left = `${x}px`;
		santa.style.top = `${y}px`;
		santa.style.transform = `scaleX(${dx < 0 ? 1 : -1})`;
		state.santaFrame = requestAnimationFrame(move);
	};
	state.santaFrame = requestAnimationFrame(move);
}

function stopChristmas() {
	if (!state.active) return;
	state.active = false;
	if (state.animationFrame !== null) {
		cancelAnimationFrame(state.animationFrame);
	}
	if (state.santaFrame !== null) cancelAnimationFrame(state.santaFrame);
	state.animationFrame = null;
	state.santaFrame = null;
	state.observer?.disconnect();
	state.observer = null;
	if (state.statusContent) {
		state.statusContent.querySelector("video")?.pause();
		state.statusContent.remove();
		state.statusContent = null;
	}
	state.nodes.forEach((node) => node.remove());
	state.nodes.clear();
	state.decorations.clear();
	state.snowmen.forEach((snowman) => snowman.remove());
	state.snowmen.clear();
}

function startChristmas() {
	if (state.active) return;
	state.active = true;
	addStatusVideo();
	state.observer = new MutationObserver(addWindowDecorations);
	state.observer.observe(document.body, { childList: true, subtree: true });
	addWindowDecorations();
	addSnowmen();
	addSnowflakes();
	addSanta();
	state.animationFrame = requestAnimationFrame(trackWindowDecorations);
}

export const season = {
	start: startChristmas,
	stop: stopChristmas,
};
