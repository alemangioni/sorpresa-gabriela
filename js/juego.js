"use strict";
{
/* ============================================================
   Guardia de Nochebuena
   Para cambiar respuestas, pistas o mensajes, editá ESTUDIOS.
   Ojo: los códigos de "ecg" y "placa" son también las posiciones
   de las letras en el árbol del voucher (generar_voucher.py).
   ============================================================ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const espera = ms => new Promise(r => setTimeout(r, ms));
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

const ORDEN = ["ecg", "placa", "blister", "pez", "final"];
const ESTUDIOS = {
  ecg: {
    nombre: "Monitor", clave: "2314", resultado: "2 · 3 · 1 · 4",
    logro: "Cuatro latidos, cuatro números. Quedan anotados en la historia clínica.",
    errores: { "2512": "Navidad, claro. Pero este paciente no es tan obvio.", "2412": "Buena fecha, mal código. Mirá el trazado.", "3436": "Contaste también las extrasístoles. Esas no van." },
    pistas: ["Fijate en los silencios. Las pausas largas separan un número del siguiente.", "Son cuatro grupos. En cada uno contá solo los latidos finitos y prolijos; los anchos y deformes son extrasístoles.", "Normales por grupo: dos, tres, uno y cuatro. El código es 2314."]
  },
  placa: {
    nombre: "Placa", clave: "623", resultado: "6 · 2 · 3",
    logro: "Placa informada. Ese día ya sabíamos que ibas a ser la mejor.",
    errores: { "326": "Los números están. El orden, no.", "632": "Casi. Revisá el orden del pedido." },
    pistas: ["Empezá por las esquinas. Lo que en la placa se ve claro, en la vida real es oscuro.", "El aula figura en un cartel, arriba a la derecha. Los corazones están debajo del estetoscopio.", "Aula 6, dos corazones y tres sonrisas. El código es 623."]
  },
  blister: {
    nombre: "Medicación", resultado: "Vía aérea",
    logro: "Las pastillas que faltaban eran un avión. Vía de administración: aérea.",
    pistas: ["Empezá por la columna del medio: pide siete seguidas y hay siete lugares.", "Después resolvé la fila que pide 5 y la que pide 2 1 2. El dibujo es igual de los dos lados.", "Es un avión visto desde arriba. Por filas, sacá: la 4; la 4; de la 3 a la 5; de la 2 a la 6; 1, 2, 4, 6 y 7; la 4; de la 3 a la 5."]
  },
  pez: {
    nombre: "Testigo", claves: ["PESCADORABIOSO", "ELPESCADORABIOSO"], resultado: "Pescado Rabioso",
    logro: "¡PESCADO RABIOSO! Declaración tomada. Ningún otro médico de la guardia lo habría entendido.",
    errores: { PEZ: "Eso es lo que es. ¿Pero qué está diciendo?", PESCADO: "¡Vas bien! Te falta la mitad.", RABIOSO: "¡Vas bien! Te falta la mitad.", GLUGLU: "Muy técnico. No.", NEMO: "Se ofendió. No es ese.", FELIZNAVIDAD: "Es educado, pero no está diciendo eso.", TENGOHAMBRE: "Siempre. Pero no es eso." },
    pistas: ["Esto no se deduce, se recuerda. Pensá en la familia jugando al dígalo con mímica.", "Uno abría y cerraba la boca, nada más, y todos gritamos la respuesta. Nos sabíamos las tarjetas de memoria.", "PESCADO RABIOSO. Y que conste que te lo tuvimos que decir."]
  },
  final: {
    nombre: "Historia clínica", claves: ["ABUDHABI", "ABUDABI"], resultado: "Abu Dhabi",
    logro: "Diagnóstico firmado. El último candado acaba de ceder.",
    errores: { NAVIDAD: "Es la causa, no el diagnóstico.", DUBAI: "Muy cerca. Pero son ocho letras.", EMIRATOS: "Ocho letras, sí. Pero leé el cartel." },
    pistas: ["Buscá en el voucher algo que parezca un adorno y sea, en realidad, un cartel de oculista.", "El árbol de letras tiene ocho renglones. Los siete números que anotaste dicen qué letra leer en cada uno, desde el segundo renglón y contando de izquierda a derecha.", "Las letras son A, B, U, D, H, A, B, I. Sí: Abu Dhabi."]
  }
};
const FIRMAS = ["Opina Alejandro, que no es médico", "Opina Daniela, que tiene más criterio", "Resuelve la jefa de guardia"];
const NOES = ["El candado ni se inmutó.", "No es por ahí, colega.", "El paciente te mira raro. No.", "Negativo. Repetir el estudio."];

/* ---------- Estado ---------- */
const CAJON = "guardia-gabi-v1";
const nuevo = () => ({ empezo: false, seg: 0, hecho: {}, pistas: {}, orden: null, armado: false, past: null, abierto: false });
let E = nuevo();
try { E = { ...E, ...JSON.parse(localStorage.getItem(CAJON) || "{}") }; } catch { /* sin almacenamiento: se juega igual */ }
const guardar = () => { try { localStorage.setItem(CAJON, JSON.stringify(E)); } catch { /* idem */ } };

/* ---------- Sonido ---------- */
let audio = null, suena = true;
function nota(f, dur = .15, vol = .12, tipo = "sine", cuando = 0) {
  if (!suena) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    const t = audio.currentTime + cuando, o = audio.createOscillator(), g = audio.createGain();
    o.type = tipo; o.frequency.value = f;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur + .02);
  } catch { /* navegador sin audio */ }
}
const clic = () => nota(420, .05, .06, "square");
const mal = () => { nota(170, .2, .1, "sawtooth"); nota(130, .28, .1, "sawtooth", .12); };
const bien = () => [523, 659, 784, 1047].forEach((f, i) => nota(f, .5, .13, "triangle", i * .1));
function cascabeles() {
  const [C, D, Mi, G] = [523.250, 587.330, 659.250, 783.990];
  let t = .05;
  for (const [f, l] of [[Mi,1],[Mi,1],[Mi,2],[Mi,1],[Mi,1],[Mi,2],[Mi,1],[G,1],[C,1.500],[D,.5],[Mi,4]]) {
    nota(f, l * .2 + .4, .16, "triangle", t); nota(f * 2, l * .2 + .3, .045, "sine", t); t += l * .2;
  }
}

/* ---------- Escena ---------- */
const COLORES = ["#ff7db4", "#ffd257", "#7fe3d4", "#fff3d6"];
{
  let s = '<path d="', luces = "";
  for (let i = -6; i < 9; i++) {
    const x = i * 80; s += `M${x} 66q40 34 80 0`;
    [.18, .5, .82].forEach((p, k) => {
      const y = 66 + 4 * 17 * p * (1 - p), c = COLORES[((i * 3 + k) % 4 + 4) % 4];
      luces += `<ellipse class="foquito" style="animation-delay:${-((i + 6) * 3 + k) % 5 * .4}s" cx="${x + 80 * p}" cy="${y + 7}" rx="4.500" ry="6.500" fill="${c}"/>`;
    });
  }
  $("#guirnalda").innerHTML = s + '" fill="none" stroke="#0a2a32" stroke-width="2.500"/>' + luces;
}
$("#candados").innerHTML = ORDEN.map(k => `<li data-c="${k}"><svg><use href="#candado"/></svg></li>`).join("");
$("#cerrojos").innerHTML = ORDEN.map((k, i) => `<g class="cerrojo" data-c="${k}"><use href="#candado" x="${88 + i * 32}" y="432" width="26" height="32"/></g>`).join("");

const faltan = () => ORDEN.filter(k => !E.hecho[k]).length;
function pintar() {
  for (const k of ORDEN) {
    const ok = !!E.hecho[k];
    const li = $(`#candados [data-c=${k}]`);
    li.classList.toggle("abierto", ok); li.setAttribute("aria-label", `${ESTUDIOS[k].nombre}: ${ok ? "abierto" : "cerrado"}`);
    $(`.zona[data-abre=${k}]`).classList.toggle("hecha", ok);
  }
  document.body.classList.toggle("sinempezar", !E.empezo);
  $("#ingreso").hidden = E.empezo;
  const n = faltan(), r = $("#regalo");
  r.classList.toggle("lista", n === 0); r.setAttribute("tabindex", n ? "-1" : "0");
  $("#aviso").textContent = n === 5 ? "Empezá por donde quieras." : n > 1 ? `Quedan ${n} candados.` : n === 1 ? (E.hecho.final ? "Queda un candado." : "Falta uno. Mirá la historia clínica.") : "Se abrió todo. ¡Tirá del moño!";
  hora();
}
function hora() { $("#reloj").textContent = `${String(E.seg / 60 | 0).padStart(2, "0")}:${String(E.seg % 60).padStart(2, "0")}`; }
setInterval(() => { if (E.empezo && !document.hidden && faltan()) { E.seg++; hora(); if (E.seg % 5 === 0) guardar(); } }, 1000);

$("#empezar").onclick = () => { E.empezo = true; guardar(); pintar(); bien(); };
$("#sonido").onclick = e => { suena = !suena; e.currentTarget.textContent = `Sonido: ${suena ? "sí" : "no"}`; e.currentTarget.setAttribute("aria-pressed", suena); };
const activar = (el, fn) => { el.addEventListener("click", fn); el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } }); };
$$(".zona").forEach(z => activar(z, () => abrir(z.dataset.abre)));

/* ---------- Hoja de estudio ---------- */
const hoja = $("#hoja");
let actual = null, recien = null;
function abrir(k) {
  if (!E.empezo) return;
  actual = k; clic();
  $$("section[data-estudio]", hoja).forEach(s => s.classList.toggle("activa", s.dataset.estudio === k));
  $("#t-hoja").textContent = $(`[data-estudio=${k}]`).dataset.titulo;
  preparar[k]?.(); refrescar();
  hoja.showModal(); hoja.scrollTop = 0;
  if (k === "ecg") monitor();
}
function refrescar() {
  const ok = !!E.hecho[actual], d = ESTUDIOS[actual];
  $("#logrado").hidden = !ok; $("#logro").textContent = d.logro;
  $$(".cerradura, .palabra", $(`[data-estudio=${actual}]`)).forEach(x => x.hidden = ok);
  const n = E.pistas[actual] || 0;
  $("#opiniones").innerHTML = d.pistas.slice(0, n).map((p, i) => `<li><b>${FIRMAS[i]}</b><span class="nota">${p}</span></li>`).join("");
  $("#pedir").textContent = n === 0 ? "Pedir una interconsulta" : n === 1 ? "Pedir otra opinión" : "Que lo resuelva la jefa de guardia";
  $("#pedir").hidden = ok || n >= 3 || (actual === "final" && $("#f-listo").hidden);
  $("#consulta").hidden = ok || ($("#pedir").hidden && !n);
}
$("#pedir").onclick = () => { E.pistas[actual] = (E.pistas[actual] || 0) + 1; guardar(); refrescar(); clic(); $("#consulta").scrollIntoView({ block: "end", behavior: calmo ? "auto" : "smooth" }); };
$("#cerrar").onclick = $("#volver").onclick = () => hoja.close();
hoja.addEventListener("click", e => { if (e.target === hoja) hoja.close(); });
hoja.addEventListener("close", async () => {
  if (!recien) return;
  const k = recien; recien = null;
  await espera(250);
  const c = $(`.cerrojo[data-c=${k}]`); c.classList.add("cae"); nota(900, .06, .1, "square"); nota(1300, .1, .08, "square", .07); nota(110, .25, .2, "sine", .95);
  tiembla($("#regalo")); pintar();
});
function tiembla(el, c = "tiembla") { el.classList.remove(c); void el.getBoundingClientRect(); el.classList.add(c); setTimeout(() => el.classList.remove(c), 600); }
function resolver(k) {
  E.hecho[k] = true; recien = k; guardar(); bien(); refrescar();
  document.activeElement?.blur?.();
  $("#logrado").scrollIntoView({ block: "end", behavior: calmo ? "auto" : "smooth" });
}
function fallar(k, dicho, cartel, el) {
  cartel.textContent = ESTUDIOS[k].errores?.[dicho] || NOES[Math.random() * NOES.length | 0];
  mal(); tiembla(el, "niega");
}

/* ---------- Candados numéricos ---------- */
const flecha = a => `<svg viewBox="0 0 18 11" aria-hidden="true"><path d="${a ? "M2 9l7-7 7 7" : "M2 2l7 7 7-7"}" fill="none" stroke="#4d3300" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
$$(".cerradura").forEach(c => {
  const k = c.closest("section").dataset.estudio, n = +c.dataset.ruedas, v = Array(n).fill(0);
  c.innerHTML = `<div class="ruedas">${v.map((_, i) => `<div class="rueda"><button type="button" data-i="${i}" data-d="1" aria-label="Subir dígito ${i + 1}">${flecha(1)}</button><output aria-label="Dígito ${i + 1}">0</output><button type="button" data-i="${i}" data-d="-1" aria-label="Bajar dígito ${i + 1}">${flecha(0)}</button></div>`).join("")}</div><p class="veredicto" role="status"></p><button class="boton" type="button">Probar</button>`;
  c.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.d) { const i = +b.dataset.i; v[i] = (v[i] + +b.dataset.d + 10) % 10; $$("output", c)[i].textContent = v[i]; clic(); return; }
    const dicho = v.join("");
    if (dicho === ESTUDIOS[k].clave) resolver(k); else fallar(k, dicho, $(".veredicto", c), $(".ruedas", c));
  });
});

/* ---------- Respuestas con palabras ---------- */
const limpia = s => s.normalize("NFD").replace(/[^A-Za-z]/g, "").toUpperCase();
$$(".palabra").forEach(f => f.addEventListener("submit", e => {
  e.preventDefault();
  const k = f.dataset.palabra, dicho = limpia($("input", f).value);
  if (!dicho) return;
  if (ESTUDIOS[k].claves.includes(dicho)) resolver(k); else fallar(k, dicho, $(".veredicto", f), $("input", f));
}));

/* ---------- Electrocardiograma ---------- */
const GRUPOS = ["NVN", "NNVN", "VNV", "NNVNVN"];   // N: normal, V: extrasístole ventricular
const PASO = .72, PAUSA = 2.400;
const latidos = []; let fin = .7;
GRUPOS.forEach(g => {
  [...g].forEach(t => { if (t === "V") { latidos.push({ t: fin - .1, v: 1 }); fin += PASO + .12; } else { latidos.push({ t: fin }); fin += PASO; } });
  fin += PAUSA - PASO;
});
fin -= .7;
const G = (x, m, s) => Math.exp(-(((x - m) / s) ** 2) / 2);
function senal(t) {
  let y = 0;
  for (const l of latidos) {
    const x = t - l.t; if (x < -.4 || x > .62) continue;
    y += l.v ? 1.150 * G(x, 0, .05) - .75 * G(x, .15, .055) - .32 * G(x, .34, .06)
             : .13 * G(x, -.17, .026) - .13 * G(x, -.032, .009) + G(x, 0, .012) - .24 * G(x, .034, .011) + .27 * G(x, .25, .045);
  }
  return y;
}
{
  const px = 78, an = Math.ceil(fin * px); let d = "";
  for (let x = 0; x <= an; x += .5) d += `${x ? "L" : "M"}${x} ${(90 - senal(x / px) * 64).toFixed(1)}`;
  const s = $("#papel"); s.setAttribute("width", an); s.setAttribute("viewBox", `0 0 ${an} 150`);
  s.innerHTML = `<path d="${d}" fill="none" stroke="#17262b" stroke-width="1.900" stroke-linejoin="round"/>`;
}
function monitor() {
  const c = $("#pantalla"), dpr = Math.min(devicePixelRatio || 1, 2), an = c.clientWidth;
  c.width = an * dpr; c.height = 116 * dpr;
  const x = c.getContext("2d"); x.scale(dpr, dpr);
  const VENT = an / 95, t0 = performance.now(); let previo = 0;
  (function cuadro(ahora) {
    if (!hoja.open || actual !== "ecg") return;
    const T = Math.max(0, (ahora - t0) / 1000), t = T % fin;
    for (const l of latidos) if (l.t > previo && l.t <= t && !E.hecho.ecg) l.v ? nota(300, .12, .07, "triangle") : nota(960, .08, .06);
    previo = t;
    x.clearRect(0, 0, an, 116); x.strokeStyle = "#5dffa9"; x.lineWidth = 2.200; x.lineJoin = "round"; x.beginPath();
    const cab = T % VENT * 95; let pluma = false;
    for (let p = 0; p < an; p += 1) {
      const atras = p <= cab ? (cab - p) / 95 : (cab - p) / 95 + VENT;
      const tt = T - atras;
      if ((p > cab && p < cab + 18) || tt < 0) { pluma = false; continue; }
      const y = 72 - senal(tt % fin) * 50; pluma ? x.lineTo(p, y) : x.moveTo(p, y); pluma = true;
    }
    x.stroke(); x.fillStyle = "#d9ffe9"; x.beginPath(); x.arc(cab, 72 - senal(t) * 50, 3.500, 0, 7); x.fill();
    requestAnimationFrame(cuadro);
  })(t0);
}

/* ---------- Blíster (nonograma) ---------- */
const AVION = ["0001000", "0001000", "0011100", "0111110", "1101011", "0001000", "0011100"];
const grupos = s => s.split("0").filter(Boolean).map(x => x.length);
const fila = i => AVION[i], colu = i => AVION.map(f => f[i]).join("");
function blister() {
  E.past ??= Array(49).fill(0);          // 0: puesta, 1: sacada, 2: marcada
  if (E.hecho.blister) E.past = [...AVION.join("")].map(Number);
  const caja = $("#pastillas"); caja.classList.remove("vuela");
  let h = "<span></span>";
  for (let c = 0; c < 7; c++) h += `<div class="pista col" data-col="${c}">${grupos(colu(c)).map(n => `<span>${n}</span>`).join("")}</div>`;
  for (let f = 0; f < 7; f++) {
    h += `<div class="pista" data-fila="${f}">${grupos(fila(f)).map(n => `<span>${n}</span>`).join("")}</div>`;
    for (let c = 0; c < 7; c++) h += `<button type="button" class="past" data-p="${f * 7 + c}"></button>`;
  }
  caja.innerHTML = h; $("#reponer").hidden = !!E.hecho.blister; pintarPast();
}
function pintarPast() {
  const s = E.past.map(v => v === 1 ? "1" : "0");
  $$(".past").forEach((b, i) => { b.classList.toggle("fuera", E.past[i] === 1); b.classList.toggle("cruz", E.past[i] === 2); b.setAttribute("aria-label", `Fila ${(i / 7 | 0) + 1}, columna ${i % 7 + 1}: ${["puesta", "sacada", "marcada"][E.past[i]]}`); });
  let ok = true;
  for (let i = 0; i < 7; i++) {
    const f = grupos(s.slice(i * 7, i * 7 + 7).join("")) + "" === grupos(fila(i)) + "", c = grupos(s.filter((_, j) => j % 7 === i).join("")) + "" === grupos(colu(i)) + "";
    $(`[data-fila="${i}"]`).classList.toggle("ok", f); $(`[data-col="${i}"]`).classList.toggle("ok", c); ok &&= f && c;
  }
  return ok;
}
$("#pastillas").addEventListener("click", async e => {
  const b = e.target.closest(".past"); if (!b || E.hecho.blister) return;
  const i = +b.dataset.p; E.past[i] = (E.past[i] + 1) % 3; nota(E.past[i] === 1 ? 640 : 320, .05, .08, "square"); guardar();
  if (pintarPast()) {
    E.hecho.blister = true; recien = "blister"; guardar(); $("#reponer").hidden = true;
    $("#pastillas").classList.add("vuela"); nota(180, 1.800, .07, "sawtooth", .4);
    await espera(calmo ? 100 : 1900); if (hoja.open && actual === "blister") resolver("blister");
  }
});
$("#reponer").onclick = () => { E.past = Array(49).fill(0); guardar(); pintarPast(); clic(); };

/* ---------- Placa ---------- */
let elegido = null;
function placa() {
  if (!E.orden) { do { E.orden = [...Array(12).keys()].sort(() => Math.random() - .5); } while (E.orden.some((v, i) => v === i)); guardar(); }
  elegido = null; const r = $("#rompe"), listo = E.armado || E.hecho.placa;
  $("#p-armar").hidden = listo; $("#p-leer").hidden = !listo;
  r.innerHTML = listo ? '<img src="img/foto.jpg" alt="Alejandro, Gabi y Daniela el día en que Gabi se recibió de médica">' :
    E.orden.map((v, i) => `<button type="button" class="pedazo" data-i="${i}" aria-label="Lugar ${i + 1}: pedazo ${v + 1}" style="background-position:${v % 4 / 3 * 100}% ${(v / 4 | 0) / 2 * 100}%"></button>`).join("");
}
$("#rompe").addEventListener("click", e => {
  const b = e.target.closest(".pedazo"); if (!b) return;
  const i = +b.dataset.i; clic();
  if (elegido === null) { elegido = i; b.classList.add("elegido"); return; }
  if (elegido !== i) {
    [E.orden[i], E.orden[elegido]] = [E.orden[elegido], E.orden[i]];
    if (E.orden.every((v, j) => v === j)) { E.armado = true; bien(); }
    guardar();
  }
  placa(); if (!E.armado) $(`.pedazo[data-i="${i}"]`)?.focus({ preventScroll: true });
});

/* ---------- Historia clínica ---------- */
function historia() {
  const previos = ORDEN.slice(0, 4), listo = previos.every(k => E.hecho[k]);
  const filas = { ecg: "Latidos", placa: "Placa", blister: "Medicación", pez: "Testigo" };
  $("#resultados").innerHTML = previos.map(k => `<div class="${E.hecho[k] ? "" : "pend"}"><dt>${filas[k]}</dt><dd>${E.hecho[k] ? ESTUDIOS[k].resultado : "Pendiente"}</dd></div>`).join("");
  $("#f-faltan").hidden = listo; $("#f-listo").hidden = !listo;
}
const preparar = { blister, placa, final: historia };

/* ---------- Apertura ---------- */
let abriendo = false;
activar($("#regalo"), async () => {
  if (faltan()) { tiembla($("#regalo")); $("#aviso").textContent = "Está bien cerrado. Primero, los estudios."; return; }
  if (abriendo) return; abriendo = true;
  const r = $("#regalo"), b = $("#caja").getBoundingClientRect();
  r.classList.add("abre"); $("#aviso").textContent = ""; nota(240, .5, .12, "sawtooth"); await espera(500); cascabeles();
  await espera(calmo ? 100 : 1000);
  E.abierto = true; guardar(); revelar(b.left + b.width / 2, b.top);
});
function revelar(x, y) {
  const a = $("#alta"); a.hidden = false; scrollTo(0, 0); parte();
  const cerrar = () => { $("#guardia").hidden = true; a.classList.remove("brota"); };
  if (x === undefined || calmo) cerrar();
  else { a.style.setProperty("--x", x + "px"); a.style.setProperty("--y", y + "px"); a.classList.add("brota"); setTimeout(cerrar, 1550); }
  if (!calmo) confeti();
}
function parte() {
  const m = Math.max(1, Math.round(E.seg / 60)), p = Object.values(E.pistas).reduce((a, b) => a + b, 0);
  $("#parte").textContent = `Alta firmada en ${m} ${m === 1 ? "minuto" : "minutos"}, ${p === 0 ? "sin pedir ninguna interconsulta" : p === 1 ? "con una interconsulta" : `con ${p} interconsultas`}.`;
}
$("#bajar").onclick = () => $(".arena").scrollIntoView({ behavior: calmo ? "auto" : "smooth" });
$("#reiniciar").onclick = () => { if (confirm("¿Empezar la guardia de nuevo? Se borra el avance.")) { E = nuevo(); guardar(); location.reload(); } };

/* Confeti de pastillas y estrellas */
function confeti() {
  const c = $("#confeti"), x = c.getContext("2d"); c.width = innerWidth; c.height = innerHeight;
  const col = ["#ee4f98", "#ffd257", "#ffffff", "#7fe3d4", "#ffb3cf"];
  const ps = Array.from({ length: Math.min(150, innerWidth / 5 | 0) }, (_, i) => ({ x: Math.random() * c.width, y: -Math.random() * c.height * 1.200 - 20, v: 2.200 + Math.random() * 3, dx: Math.random() * 2 - 1, r: Math.random() * 6, dr: Math.random() * .12 - .06, s: 5 + Math.random() * 5, a: col[i % 5], b: col[(i + 2) % 5], e: i % 4 === 0 }));
  (function cuadro() {
    x.clearRect(0, 0, c.width, c.height); let vivos = 0;
    for (const p of ps) {
      p.y += p.v; p.x += p.dx; p.r += p.dr; if (p.y > c.height + 20) continue; vivos++;
      x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.a; x.beginPath();
      if (p.e) { for (let i = 0; i < 10; i++) { const R = i % 2 ? p.s * .45 : p.s, g = Math.PI / 5 * i; x.lineTo(Math.sin(g) * R, -Math.cos(g) * R); } x.fill(); }
      else { const s = p.s * .55; x.arc(-s, 0, s, Math.PI / 2, Math.PI * 1.500); x.lineTo(0, -s); x.lineTo(0, s); x.fill(); x.fillStyle = p.b; x.beginPath(); x.arc(s, 0, s, -Math.PI / 2, Math.PI / 2); x.lineTo(0, s); x.lineTo(0, -s); x.fill(); }
      x.restore();
    }
    vivos ? requestAnimationFrame(cuadro) : x.clearRect(0, 0, c.width, c.height);
  })();
}

/* ---------- Abu Dhabi al amanecer ---------- */
{
  const cupula = (cx, y, w, h) => { const p = `M${cx - w} ${y}C${cx - w * 1.300} ${y - h * .5} ${cx - w * .55} ${y - h * .8} ${cx} ${y - h}`; return `<path d="${p}C${cx + w * .55} ${y - h * .8} ${cx + w * 1.300} ${y - h * .5} ${cx + w} ${y}z" fill="#fffaf3"/><path d="M${cx} ${y - h}C${cx + w * .55} ${y - h * .8} ${cx + w * 1.300} ${y - h * .5} ${cx + w} ${y}H${cx + w * .3}C${cx + w * .75} ${y - h * .5} ${cx + w * .35} ${y - h * .8} ${cx} ${y - h}z" fill="#f2bfc0"/><path d="M${cx} ${y - h + 2}v${-h * .24}" stroke="#f5b301" stroke-width="3" stroke-linecap="round"/><circle cx="${cx}" cy="${y - h - h * .12}" r="3.500" fill="#f5b301"/>`; };
  const alminar = x => `<rect x="${x - 11}" y="250" width="22" height="170" fill="#fffaf3"/><rect x="${x + 3}" y="250" width="8" height="170" fill="#f2bfc0"/><rect x="${x - 15}" y="244" width="30" height="8" fill="#fffaf3"/><rect x="${x - 8}" y="180" width="16" height="64" fill="#fffaf3"/><rect x="${x + 2}" y="180" width="6" height="64" fill="#f2bfc0"/><rect x="${x - 11}" y="174" width="22" height="7" fill="#fffaf3"/><rect x="${x - 5}" y="140" width="10" height="34" fill="#fffaf3"/>${cupula(x, 141, 6, 16)}`;
  let arcos = ""; for (let i = 0; i < 17; i++) { const x = 418 + i * 22; if (i > 6 && i < 10) continue; arcos += `<path d="M${x} 420v-26c0-8 3-12 6-15 3 3 6 7 6 15v26z" fill="#d9718a"/>`; }
  $("#ciudad").innerHTML = `
    <defs><linearGradient id="d1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb98c"/><stop offset="1" stop-color="#ec7f73"/></linearGradient><linearGradient id="d2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ee8474"/><stop offset="1" stop-color="#c9566a"/></linearGradient></defs>
    <circle cx="790" cy="330" r="74" fill="#fff0c4"/>
    <g fill="#f09a96"><path d="M96 440V214l40-26v252zM150 440V170l46-30v300zM210 440V244l36-22v218zM268 440V292h38v148zM318 440V262q18-26 36 0v178z"/><path d="M866 440V250q24-34 48 0v190zM928 440V188l44-34v286zM986 440V226l38-26v240zM1040 440V282h44v158zM1098 440V236q20-28 40 0v204z"/></g>
    <g fill="#e27f8b"><path d="M176 440V156l20-16v300zM228 440V233l18-11v218zM952 440V170l20-16v286zM1006 440V213l18-13v227z"/></g>
    <g transform="translate(-130 88)"><g id="avion"><path d="M250 118L640 40" stroke="#fff" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round" opacity=".8"/><g transform="translate(646 22) rotate(-11) scale(1.150)"><path d="M44 24c0-2-3-3-6-3h-9L18 5h-5l5 16H9l-4-5H2l2 8-2 8h3l4-5h9l-5 16h5l11-16h9c3 0 6-1 6-3z" fill="#fff"/></g></g></g>
    ${alminar(392)}${alminar(808)}
    <rect x="404" y="368" width="392" height="60" fill="#fffaf3"/><rect x="404" y="362" width="392" height="8" fill="#f2bfc0"/>${arcos}
    <rect x="486" y="318" width="228" height="104" fill="#fffaf3"/><rect x="640" y="318" width="74" height="104" fill="#f7d3cf"/>
    ${cupula(518, 318, 27, 54)}${cupula(682, 318, 27, 54)}<rect x="556" y="286" width="88" height="34" fill="#fffaf3"/><rect x="616" y="286" width="28" height="34" fill="#f2bfc0"/>${cupula(600, 287, 48, 100)}
    ${cupula(440, 364, 16, 30)}${cupula(760, 364, 16, 30)}
    <path d="M570 422v-48c0-18 14-32 30-44 16 12 30 26 30 44v48z" fill="#d9718a"/><path d="M582 422v-42c0-13 9-23 18-31 9 8 18 18 18 31v42z" fill="#0f3c46"/>
    <path d="M-10 436c160-46 300-26 460-10s300 30 460-6 220-20 300-6v120H-10z" fill="url(#d1)"/>
    <path d="M-10 486c140-10 250-60 430-40s260 56 420 36 260-40 370-16v60H-10z" fill="url(#d2)"/>
    <path d="M420 446c-60 24-120 50-200 80h640c-120-36-300-40-440-80z" fill="#c9566a"/>`;
}

/* ---------- Inicio ---------- */
history.scrollRestoration = "manual";
ORDEN.forEach(k => { if (E.hecho[k]) $(`.cerrojo[data-c=${k}]`).style.display = "none"; });
pintar(); document.body.classList.remove("cargando");
if (E.abierto) revelar();
}
