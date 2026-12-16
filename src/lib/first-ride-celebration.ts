const palette = [
  ["#f9e3b3", "#b88647"],
  ["#f8eed9", "#bea88c"],
  ["#e9bf71", "#9a632f"],
  ["#e9c7aa", "#a57258"],
  ["#f4dab0", "#cb9b5c"],
] as const;

function createConfetti(direction: number, width: number, height: number) {
  const compact = width < 600;
  const count = compact ? 47 : 68;
  const sizeScale = compact ? 0.83 : 1;

  return Array.from({ length: count }, (_, index) => {
    const kind = index % 9 === 0 ? "ribbon" : index % 13 === 0 ? "spark" : "paper";
    const [face, reverse] = palette[index % palette.length] ?? palette[0];
    return {
      direction,
      x: width * (direction === 1 ? 0.025 : 0.975),
      y: height + 14,
      start: (direction === 1 ? 0.19 : 0.26) + Math.random() * 0.14,
      speed: width * (0.19 + Math.random() * 0.62),
      peak: height * (0.025 + Math.random() * 0.39),
      riseTime: 0.64 + Math.random() * 0.46,
      fallSpeed: height * (0.19 + Math.random() * 0.13),
      drift: 8 + Math.random() * 20,
      phase: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 8,
      size: sizeScale * (5 + Math.random() * 7),
      tailLength: sizeScale * (31 + Math.random() * 38),
      face,
      reverse,
      kind,
      round: index % 4 === 0,
    };
  });
}

type Particle = ReturnType<typeof createConfetti>[number];

function drawRibbon(context: CanvasRenderingContext2D, particle: Particle, age: number) {
  const foldCount = 16;
  const phase = particle.phase + age * 5;
  const halfWidth = particle.size * 0.25;
  const amplitude = particle.size * 0.74;

  for (let index = 0; index < foldCount; index++) {
    const start = index / foldCount;
    const end = (index + 1) / foldCount;
    const angle = phase + start * 10;
    const endAngle = phase + end * 10;
    const x = Math.sin(angle) * amplitude;
    const nextX = Math.sin(endAngle) * amplitude;
    const side = halfWidth * (0.25 + 0.75 * Math.abs(Math.cos(angle)));
    const nextSide = halfWidth * (0.25 + 0.75 * Math.abs(Math.cos(endAngle)));
    const y = start * particle.tailLength;
    const nextY = end * particle.tailLength + 0.18;
    context.fillStyle = Math.cos(angle) > 0 ? particle.face : particle.reverse;
    context.beginPath();
    context.moveTo(x - side, y);
    context.lineTo(x + side, y);
    context.lineTo(nextX + nextSide, nextY);
    context.lineTo(nextX - nextSide, nextY);
    context.closePath();
    context.fill();
  }
}

function drawSpark(context: CanvasRenderingContext2D, size: number) {
  context.beginPath();
  context.moveTo(0, -size);
  context.quadraticCurveTo(size * 0.12, -size * 0.12, size * 0.72, 0);
  context.quadraticCurveTo(size * 0.12, size * 0.12, 0, size);
  context.quadraticCurveTo(-size * 0.12, size * 0.12, -size * 0.72, 0);
  context.quadraticCurveTo(-size * 0.12, -size * 0.12, 0, -size);
  context.fill();
}

function drawConfetti(
  context: CanvasRenderingContext2D,
  particle: Particle,
  elapsed: number,
  height: number,
) {
  const age = elapsed - particle.start;
  if (age <= 0) return;

  const rise = Math.min(1, age / particle.riseTime);
  const falling = Math.max(0, age - particle.riseTime);
  const sway = Math.sin(particle.phase + age * 5) - Math.sin(particle.phase);
  const x =
    particle.x +
    (particle.direction * particle.speed * (1 - Math.exp(-1.6 * age))) / 1.6 +
    sway * particle.drift * Math.min(age, 1);
  const y =
    particle.peak +
    (particle.y - particle.peak) * (1 - rise) ** 2 +
    particle.fallSpeed * falling +
    height * 0.055 * falling ** 2;
  if (y > height + particle.tailLength && falling > 0) return;

  context.save();
  context.translate(x, y);
  const fade = Math.max(0, 1 - Math.max(0, age - 2.3) * 0.8);
  context.globalAlpha = 0.92 * fade * Math.min(1, age * 12);
  const tumble = Math.cos(particle.phase + age * (5 + Math.abs(particle.spin)));
  const size = particle.size;
  context.fillStyle = tumble > 0 ? particle.face : particle.reverse;

  if (particle.kind === "ribbon") {
    context.rotate(sway * 0.47 - particle.direction * (1 - rise) * 0.8);
    context.shadowColor = "#100d0b77";
    context.shadowBlur = 2;
    drawRibbon(context, particle, age);
  } else if (particle.kind === "spark") {
    context.rotate(particle.phase + age);
    context.shadowColor = particle.face;
    context.shadowBlur = 9;
    drawSpark(context, size * 0.78);
  } else {
    context.rotate(particle.phase + age * particle.spin);
    const faceWidth = size * (0.18 + 0.82 * Math.abs(tumble));
    if (particle.round) {
      context.beginPath();
      context.ellipse(0, 0, faceWidth / 2, size * 0.45, 0, 0, Math.PI * 2);
      context.fill();
    } else {
      context.fillRect(-faceWidth / 2, -size * 0.56, faceWidth, size * 1.12);
    }
  }

  context.restore();
}

export function playConfetti(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) return;

  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const pixelRatio = Math.min(window.devicePixelRatio, 2);
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const confetti = [...createConfetti(1, width, height), ...createConfetti(-1, width, height)];
  const start = performance.now();
  let frame = 0;
  const render = (now: number) => {
    const elapsed = (now - start) / 1000;
    context.clearRect(0, 0, width, height);
    if (elapsed >= 3.9) return;
    for (const particle of confetti) drawConfetti(context, particle, elapsed, height);
    frame = requestAnimationFrame(render);
  };
  frame = requestAnimationFrame(render);

  return () => {
    cancelAnimationFrame(frame);
    context.clearRect(0, 0, width, height);
  };
}
