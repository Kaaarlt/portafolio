const API_BASE = "https://portfolio-api-three-black.vercel.app/api/v1";
const ITSON_ID = "260406";

const grid = document.getElementById("projects");
const status = document.getElementById("status");
const template = document.getElementById("project-template");

function initParticles() {
  if (!window.particlesJS || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  particlesJS("particles", {
    particles: {
      number: { value: 45, density: { enable: true, value_area: 900 } },
      color: { value: ["#ff6b9a", "#ffc2d6", "#e84d84"] },
      shape: { type: "circle" },
      opacity: { value: 0.5, random: true },
      size: { value: 6, random: true },
      line_linked: { enable: true, distance: 140, color: "#ff6b9a", opacity: 0.25, width: 1 },
      move: { enable: true, speed: 1.5, out_mode: "out" },
    },
    interactivity: {
      detect_on: "window",
      events: { onhover: { enable: true, mode: "grab" }, resize: true },
      modes: { grab: { distance: 160, line_linked: { opacity: 0.5 } } },
    },
    retina_detect: true,
  });
}

async function getPublicProjects(itsonId) {
  const response = await fetch(`${API_BASE}/publicProjects/${itsonId}`);
  if (!response.ok) throw new Error("Error al obtener proyectos");
  const data = await response.json();
  return Array.isArray(data) ? data : [];
}

function createCard(project) {
  const card = template.content.cloneNode(true);
  const title = project.title ?? "Proyecto";
  const media = card.querySelector(".card__media");
  const image = card.querySelector(".card__image");

  const showPlaceholder = () => {
    image.remove();
    media.classList.add("card__media--empty");
    media.dataset.initial = title.charAt(0).toUpperCase();
  };

  if (project.images?.length) {
    image.src = project.images[0];
    image.alt = title;
    image.addEventListener("error", showPlaceholder);
  } else {
    showPlaceholder();
  }

  card.querySelector(".card__title").textContent = title;
  card.querySelector(".card__description").textContent = project.description ?? "";

  const chips = card.querySelector(".chips");
  (project.technologies ?? []).forEach((technology) => {
    const item = document.createElement("li");
    item.textContent = technology;
    chips.append(item);
  });
  if (!chips.children.length) chips.remove();

  const link = card.querySelector(".card__link");
  if (project.repository) {
    link.href = project.repository;
  } else {
    link.remove();
  }

  return card;
}

function countUp(element, target) {
  if (target === 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    element.textContent = target;
    return;
  }
  const duration = 1000;
  const start = performance.now();
  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    element.textContent = Math.round(progress * target);
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function showStats(projects) {
  const technologies = new Set(
    projects.flatMap((project) => project.technologies ?? []).map((item) => item.trim().toLowerCase())
  );
  countUp(document.getElementById("stat-projects"), projects.length);
  countUp(document.getElementById("stat-tech"), technologies.size);
}

async function init() {
  document.getElementById("year").textContent = new Date().getFullYear();
  initParticles();

  try {
    const projects = await getPublicProjects(ITSON_ID);
    showStats(projects);
    if (projects.length) {
      projects.forEach((project) => grid.append(createCard(project)));
      status.hidden = true;
    } else {
      status.textContent = "Aún no hay proyectos publicados.";
    }
  } catch {
    status.textContent = "No se pudieron cargar los proyectos. Intenta de nuevo más tarde.";
  }

  if (window.AOS) {
    AOS.init({
      duration: 700,
      once: true,
      disable: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
  }
}

init();