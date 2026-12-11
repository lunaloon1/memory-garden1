const form = document.getElementById("form");
const memory = document.getElementById("memory");
const shape = document.getElementById("shape");
const color = document.getElementById("color");
const fullness = document.getElementById("fullness");
const status = document.getElementById("status");
const project = document.getElementById("project");
const painting = document.getElementById("painting-section");
const paintingActions = document.getElementById("painting-actions");
const plotName = document.getElementById("plot-name");
const storageKey = "bloom-watercolor-v1";
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let flowers = [];
let animation = 0;
let growingSeed = null;
let growth = 1;
let markedSeed = null;
let canSaveGarden = true;

function renderGarden() {
  const projecting = document.body.classList.contains("projection");
  drawGarden(flowers, growingSeed, growth, markedSeed, projecting);
}

function resizeAndRenderGarden() {
  resizeGardenCanvas();
  renderGarden();
}

function updatePreview() {
  const flower = {
    shape: shape.value,
    color: color.value,
    petals: Number(fullness.value),
    seed: 123
  };

  drawFlowerPreview(flower);

  document.querySelectorAll(".swatch").forEach(function (button) {
    const selected = button.dataset.color === color.value;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function updateCount() {
  let text = "A garden waiting to grow";

  if (flowers.length === 1) {
    text = "1 moment, painted here";
  }

  if (flowers.length > 1) {
    text = flowers.length + " moments, painted together";
  }

  document.getElementById("count").textContent = text;
  garden.setAttribute(
    "aria-label",
    "Collective watercolor painting with " + flowers.length + " contributed flowers"
  );
}

function validFlower(flower) {
  return flower &&
    ["daisy", "cosmos", "star"].includes(flower.shape) &&
    /^#[0-9a-f]{6}$/i.test(flower.color) &&
    Number.isInteger(flower.petals) && flower.petals >= 6 && flower.petals <= 16 &&
    Number.isFinite(flower.x) && flower.x >= 0 && flower.x <= 1 &&
    Number.isFinite(flower.depth) && flower.depth >= 0 && flower.depth <= 1 &&
    Number.isInteger(flower.seed) && flower.seed > 123 && flower.seed <= 1000000124;
}

function useTemporaryGarden() {
  canSaveGarden = false;
  document.getElementById("storage-note").textContent =
    "Browser storage is unavailable. Flowers stay until you reload.";
}

function loadGarden() {
  let saved;

  try {
    saved = localStorage.getItem(storageKey);
  } catch (error) {
    useTemporaryGarden();
    updateCount();
    return;
  }

  try {
    const parsed = JSON.parse(saved);
    flowers = Array.isArray(parsed) ? parsed.filter(validFlower).slice(-100) : [];
  } catch (error) {
    flowers = [];
  }

  flowerImages.clear();
  updateCount();
}

function saveGarden(updatedFlowers) {
  if (canSaveGarden) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(updatedFlowers));
    } catch (error) {
      useTemporaryGarden();
    }
  }

  flowers = updatedFlowers;
}

function animateFlower(seed) {
  cancelAnimationFrame(animation);
  growingSeed = seed;
  const start = performance.now();

  function frame(now) {
    const progress = Math.min((now - start) / 1400, 1);
    growth = 1 - Math.pow(1 - progress, 3);

    if (progress === 1) {
      growingSeed = null;
    }

    renderGarden();

    if (progress < 1) {
      animation = requestAnimationFrame(frame);
    }
  }

  animation = requestAnimationFrame(frame);
}

form.addEventListener("submit", function (event) {
  event.preventDefault();

  if (!memory.value.trim()) {
    status.textContent = "Leave a little thought before planting.";
    memory.focus();
    return;
  }

  if (flowers.length >= 100) {
    status.textContent = "This painting is full. Begin a new painting when you are ready.";
    return;
  }

  const selectedPlot = form.querySelector('input[name="plot"]:checked');
  const plot = Number(selectedPlot.value);
  let seed = 124 + Math.floor(Math.random() * 1000000000);

  while (flowers.some(flower => flower.seed === seed)) {
    seed = 124 + (seed - 123) % 1000000000;
  }

  const random = randomGenerator(seed);
  const columnPositions = [0.15, 0.5, 0.85];
  const rowDepths = [0.24, 0.58, 0.9];

  const flower = {
    shape: shape.value,
    color: color.value,
    petals: Number(fullness.value),
    x: columnPositions[plot % 3] + (random() - 0.5) * 0.16,
    depth: rowDepths[Math.floor(plot / 3)] + (random() - 0.5) * 0.14,
    seed: seed
  };

  saveGarden(flowers.concat(flower));
  memory.value = "";
  document.getElementById("characters").textContent = "0";

  const spot = selectedPlot.getAttribute("aria-label").toLowerCase();
  status.textContent = "Your flower is in the " + spot + ". Your words have been cleared.";
  markedSeed = seed;
  paintingActions.hidden = false;

  updateCount();
  painting.setAttribute("tabindex", "-1");
  painting.focus({ preventScroll: true });
  painting.scrollIntoView({ block: "start", behavior: "instant" });

  if (reducedMotion.matches) {
    renderGarden();
  } else {
    animateFlower(flower.seed);
  }
});

form.querySelectorAll('input[name="plot"]').forEach(function (input) {
  input.addEventListener("change", function () {
    plotName.textContent = input.getAttribute("aria-label");
  });
});

document.getElementById("hide-marker").addEventListener("click", function () {
  markedSeed = null;
  paintingActions.hidden = true;
  painting.focus({ preventScroll: true });
  renderGarden();
});

function toggleProjection() {
  const projecting = document.body.classList.toggle("projection");
  project.textContent = projecting ? "Return to Bloom" : "View as installation";
  project.setAttribute("aria-pressed", String(projecting));
  requestAnimationFrame(resizeAndRenderGarden);
}

project.addEventListener("click", toggleProjection);

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && document.body.classList.contains("projection")) {
    toggleProjection();
  }
});

memory.addEventListener("input", function () {
  document.getElementById("characters").textContent = memory.value.length;
});

[shape, color, fullness].forEach(function (input) {
  input.addEventListener("input", updatePreview);
});

document.querySelectorAll(".swatch").forEach(function (button) {
  button.addEventListener("click", function () {
    color.value = button.dataset.color;
    updatePreview();
  });
});

document.getElementById("reset").addEventListener("click", function () {
  if (!flowers.length || !confirm("Clear the flowers and begin a new painting?")) {
    return;
  }

  cancelAnimationFrame(animation);
  growingSeed = null;
  markedSeed = null;
  paintingActions.hidden = true;
  saveGarden([]);
  flowerImages.clear();
  updateCount();
  renderGarden();
  status.textContent = "A fresh canvas. A new beginning.";
});

window.addEventListener("resize", resizeAndRenderGarden);

window.addEventListener("storage", function (event) {
  if (canSaveGarden && (event.key === storageKey || event.key === null)) {
    cancelAnimationFrame(animation);
    growingSeed = null;
    loadGarden();

    if (!flowers.some(flower => flower.seed === markedSeed)) {
      markedSeed = null;
      paintingActions.hidden = true;
    }

    renderGarden();
  }
});

loadGarden();
updatePreview();
resizeAndRenderGarden();