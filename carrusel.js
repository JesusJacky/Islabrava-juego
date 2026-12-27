// El vídeo va primero; después, las fotos pasan solas hasta que alguien elige una.
const PIEZAS = [
	["video", "76 segundos de juego de verdad"],
	["02", "El calamar gigante no respeta ni a los piratas"],
	["05", "La isla en invierno"],
	["07", "Seis jugadores, de noche"],
	["01", "Un rival te propone un cambio"],
	["09", "Fuego en el trigo"],
	["06", "Una carta de reto"],
	["08", "Terremoto"],
	["10", "El perro y su rebaño"],
	["04", "Un suceso de verano"],
	["11", "La Fortaleza del Guardián, sobre la mesa de quien la gana"],
	["03", "El reparto, tras los dados"],
	["12", "El anuncio de un premio"],
];
const ESPERA = 6000;

const [marco, video, foto, ver, pie, tira] = ["marco", "video", "foto", "ver", "pie", "tira"].map((id) => document.getElementById(id));
let actual = 0;
let solo = !matchMedia("(prefers-reduced-motion: reduce)").matches;
let reloj = 0;

const minis = PIEZAS.map(([nombre, texto], i) => {
	const boton = document.createElement("button");
	boton.type = "button";
	boton.title = texto;
	boton.className = nombre === "video" ? "es-video" : "";
	const mini = new Image(320, 180);
	mini.src = `fotos/${nombre}-mini.jpg`;
	mini.alt = texto;
	boton.append(mini);
	boton.onclick = () => elige(i);
	tira.append(boton);
	return boton;
});

function ensena(i) {
	actual = (i + PIEZAS.length) % PIEZAS.length;
	const [nombre, texto] = PIEZAS[actual];
	const es_video = nombre === "video";
	if (!es_video) {
		video.pause();
		foto.src = `fotos/${nombre}.jpg`;
		foto.alt = texto;
		marco.style.backgroundImage = `url(fotos/${nombre}-mini.jpg)`; // se ve mientras llega la grande
	}
	video.hidden = !es_video;
	foto.hidden = es_video;
	ver.hidden = !es_video || video.controls;
	pie.textContent = texto;
	minis.forEach((m, k) => m.setAttribute("aria-current", k === actual));
	const mini = minis[actual];
	tira.scrollTo({ left: mini.offsetLeft - tira.offsetLeft - (tira.clientWidth - mini.offsetWidth) / 2, behavior: solo ? "smooth" : "auto" });
	new Image().src = `fotos/${(PIEZAS[actual + 1] || PIEZAS[1])[0]}.jpg`; // la siguiente, ya cargada
	programa();
}

// Solo las fotos corren solas: al vídeo se le deja terminar.
function programa() {
	clearTimeout(reloj);
	if (solo && !foto.hidden) reloj = setTimeout(pasa, ESPERA);
}

function pasa() {
	if (marco.matches(":hover") || document.hidden) programa();
	else ensena(actual + 1);
}

function elige(i) {
	solo = false;
	ensena(i);
	if (!video.hidden) video.play().catch(() => {});
}

document.getElementById("antes").onclick = () => elige(actual - 1);
document.getElementById("despues").onclick = () => elige(actual + 1);
ver.onclick = () => video.play();
foto.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : marco.requestFullscreen?.().catch(() => {}));
video.onplay = () => { ver.hidden = true; video.controls = true; };
video.onended = () => {
	video.controls = false;
	ver.textContent = "Verlo otra vez";
	if (solo) ensena(1);
	else ver.hidden = false;
};
document.onkeydown = (e) => {
	if (e.target === video || e.ctrlKey || e.altKey || e.metaKey) return;
	if (e.key === "ArrowLeft") elige(actual - 1);
	if (e.key === "ArrowRight") elige(actual + 1);
};
let toque = 0;
foto.ontouchstart = (e) => { toque = e.touches[0].clientX; };
foto.ontouchend = (e) => {
	const paso = e.changedTouches[0].clientX - toque;
	if (Math.abs(paso) > 40) elige(actual + (paso < 0 ? 1 : -1));
};

ensena(0);
video.play().catch(() => {});
