const garden = document.getElementById("garden");
const preview = document.getElementById("preview");
const plotPreview = document.getElementById("plot-preview");

const flowerImages = new Map();
const background = document.createElement("canvas");
let gardenWidth = 0;
let gardenHeight = 0;

function randomGenerator(seed) {
  return function () {
    const number = Math.sin(seed++) * 10000;
    return number - Math.floor(number);
  };
}

function petalPath(context, width, height, random) {
  context.beginPath();

  for (let i = 0; i <= 50; i++) {
    const angle = i / 50 * Math.PI * 2;
    const edge = 0.92 + random() * 0.12;
    const x = Math.cos(angle) * width * edge;
    const y = Math.sin(angle) * height * edge;

    if (i === 0) {
      context.moveTo(x, y);
    } else {
      context.lineTo(x, y);
    }
  }

  context.closePath();
}

function paintPetal(context, width, height, pigment, random) {
  context.fillStyle = pigment;

  for (let layer = 0; layer < 4; layer++) {
    context.save();
    context.translate(random() * 4 - 2, random() * 4 - 2);
    context.globalAlpha = 0.12;
    petalPath(context, width, height, random);
    context.fill();
    context.globalAlpha = 0.07;
    context.strokeStyle = pigment;
    context.lineWidth = 0.7;
    context.stroke();
    context.restore();
  }

  context.save();
  petalPath(context, width * 0.94, height * 0.94, random);
  context.clip();

  for (let i = 0; i < 45; i++) {
    context.globalAlpha = 0.03 + random() * 0.10;
    context.fillRect(
      (random() - 0.5) * width * 2,
      (random() - 0.5) * height * 2,
      0.6 + random() * 2,
      1 + random() * 8
    );
  }

  context.restore();
}

function flowerImage(flower) {
  if (flowerImages.has(flower.seed)) {
    return flowerImages.get(flower.seed);
  }

  const canvas = document.createElement("canvas");
  canvas.width = 360;
  canvas.height = 520;
  const context = canvas.getContext("2d");
  const random = randomGenerator(flower.seed);
  const bend = random() * 45 - 22;

  for (let i = 0; i < 4; i++) {
    context.beginPath();
    context.moveTo(180 + i, 510);
    context.quadraticCurveTo(155 + bend, 330, 180, 145);
    context.strokeStyle = "#6c8059";
    context.globalAlpha = 0.18;
    context.lineWidth = 1.5 + random() * 2;
    context.stroke();
  }

  context.globalAlpha = 1;

  // Point on the stem curve (t = 0 at the soil, 1 at the bloom).
  function stemPoint(t) {
    const u = 1 - t;
    return {
      x: u * u * 180 + 2 * u * t * (155 + bend) + t * t * 180,
      y: u * u * 510 + 2 * u * t * 330 + t * t * 145
    };
  }

  // A leaf grows out of the stem and leans away from it, so its base
  // touches the stem instead of lying across it.
  function paintLeaf(t, side, lean, width, height, pigment) {
    const base = stemPoint(t);
    const dx = side * Math.sin(lean);
    const dy = -Math.cos(lean);

    context.save();
    context.translate(base.x + dx * height * 0.92, base.y + dy * height * 0.92);
    context.rotate(Math.atan2(-dx, dy));
    paintPetal(context, width, height, pigment, random);
    context.restore();
  }

  paintLeaf(0.22, -1, 0.95, 17, 48, "#758761");
  paintLeaf(0.5, 1, 1.0, 15, 42, "#829472");

  context.translate(180, 145);
  context.rotate(random() * 0.5);

  for (let i = 0; i < flower.petals; i++) {
    context.save();
    context.rotate(i * Math.PI * 2 / flower.petals);
    context.translate(random() * 6 - 3, -43);

    let width = 27;
    let height = 41;

    if (flower.shape === "daisy") {
      width = 14;
    }

    if (flower.shape === "star") {
      width = 18;
      height = 49;
      context.rotate(random() * 0.3 - 0.15);
    }

    paintPetal(context, width, height, flower.color, random);
    context.restore();
  }

  paintPetal(context, 17, 16, "#b39650", random);

  for (let i = 0; i < 28; i++) {
    context.beginPath();
    context.arc(
      (random() - 0.5) * 25,
      (random() - 0.5) * 25,
      0.6 + random() * 1.4,
      0,
      Math.PI * 2
    );
    context.fillStyle = "#776443";
    context.globalAlpha = 0.15 + random() * 0.3;
    context.fill();
  }

  flowerImages.set(flower.seed, canvas);
  return canvas;
}

function paintBackground() {
  background.width = garden.width;
  background.height = garden.height;
  const context = background.getContext("2d");
  const random = randomGenerator(42);

  context.scale(garden.width / gardenWidth, garden.height / gardenHeight);
  context.fillStyle = "#f4eee0";
  context.fillRect(0, 0, gardenWidth, gardenHeight);

  const pigments = ["#d8bcaf", "#cab9ce", "#c2cbb5", "#9aa891", "#dbccaa"];

  for (let i = 0; i < 100; i++) {
    const x = random() * gardenWidth;
    const y = gardenHeight * (0.47 + random() * 0.6);

    context.beginPath();
    context.ellipse(
      x,
      y,
      60 + random() * gardenWidth * 0.2,
      15 + random() * gardenHeight * 0.12,
      random() * 0.3,
      0,
      Math.PI * 2
    );
    context.fillStyle = pigments[i % pigments.length];
    context.globalAlpha = 0.025 + random() * 0.025;
    context.fill();
  }

  for (let i = 0; i < 65; i++) {
    const x = random() * gardenWidth;
    const y = gardenHeight * (0.8 + random() * 0.2);

    context.beginPath();
    context.moveTo(x, y);
    context.quadraticCurveTo(
      x - 10,
      y - 30,
      x + random() * 24 - 12,
      y - 20 - random() * gardenHeight * 0.15
    );
    context.strokeStyle = "#8a9874";
    context.globalAlpha = 0.08;
    context.lineWidth = 0.5 + random();
    context.stroke();
  }

  for (let i = 0; i < 6500; i++) {
    context.fillStyle = i % 2 === 0 ? "#7c705e" : "#ffffff";
    context.globalAlpha = 0.02 + random() * 0.04;
    context.fillRect(
      random() * gardenWidth,
      random() * gardenHeight,
      0.5 + random(),
      0.5 + random()
    );
  }
}

function drawGarden(flowers, growingSeed, growth, markedSeed, projecting) {
  const context = garden.getContext("2d");
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.drawImage(background, 0, 0);
  context.scale(garden.width / gardenWidth, garden.height / gardenHeight);

  const orderedFlowers = flowers.slice().sort(function (a, b) {
    return a.depth - b.depth;
  });

  let marker;

  for (const flower of orderedFlowers) {
    const variation = 0.75 + randomGenerator(flower.seed + 7)() * 0.7;
    const size = gardenHeight * (0.28 + flower.depth * 0.40) * variation;
    const width = size * 360 / 520;
    const x = width / 2 + flower.x * Math.max(0, gardenWidth - width);
    const y = gardenHeight * (0.66 + flower.depth * 0.32);
    let amount = 1;

    if (flower.seed === growingSeed) {
      amount = growth;
    }

    context.save();
    context.translate(x, y);
    context.scale(amount, amount);
    context.globalAlpha = amount;
    context.drawImage(flowerImage(flower), -width / 2, -size, width, size);
    context.restore();

    if (flower.seed === markedSeed && amount > 0.8) {
      marker = {
        x: x,
        y: y - size * 0.72,
        radius: Math.max(13, width * 0.30)
      };
    }
  }

  if (!growingSeed) {
    const map = plotPreview.getContext("2d");
    map.drawImage(garden, 0, 0, plotPreview.width, plotPreview.height);
  }

  if (marker && !projecting) {
    context.beginPath();
    context.arc(marker.x, marker.y, marker.radius, 0, Math.PI * 2);
    context.strokeStyle = "#fffdf7";
    context.lineWidth = 4;
    context.stroke();
    context.strokeStyle = "#4f5d45";
    context.lineWidth = 1.5;
    context.stroke();
  }
}

function resizeGardenCanvas() {
  const bounds = garden.getBoundingClientRect();
  gardenWidth = Math.max(1, bounds.width);
  gardenHeight = Math.max(1, bounds.height);
  const resolution = Math.min(window.devicePixelRatio || 1, 2);

  garden.width = Math.round(gardenWidth * resolution);
  garden.height = Math.round(gardenHeight * resolution);
  paintBackground();
}

function drawFlowerPreview(flower) {
  flowerImages.delete(123);
  const context = preview.getContext("2d");
  context.clearRect(0, 0, preview.width, preview.height);
  context.drawImage(flowerImage(flower), 35, 0, 290, 420);
}