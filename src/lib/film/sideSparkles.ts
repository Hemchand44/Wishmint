// ============================================================
// Side Sparkles Emitter — Left & Right festive sparkles
// Triggered on any "Next step" or "Continue" button click.
// Emits luminous golden sparkles from left and right screen edges
// arcing diagonally inward and upward towards the center.
// ============================================================

interface SparkleParticle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    rotation: number;
    rotationSpeed: number;
    size: number;
    color: string;
    type: "star" | "disc" | "diamond";
    duration: number; // ms
    birthTime: number; // ms
}

const SPARKLE_PALETTE = [
    "#FFD700", // pure gold
    "#FFE082", // champagne gold
    "#FFFFFF", // diamond white
    "#FFA726", // warm amber
    "#FFD54F", // bright sunflower
    "#FF80AB", // soft rose sparkle
];

function draw4PointStar(ctx: CanvasRenderingContext2D, size: number) {
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
        const outerAngle = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(outerAngle) * size, Math.sin(outerAngle) * size);
        const innerAngle = outerAngle + Math.PI / 4;
        ctx.lineTo(Math.cos(innerAngle) * (size * 0.25), Math.sin(innerAngle) * (size * 0.25));
    }
    ctx.closePath();
    ctx.fill();
}

function drawDiamond(ctx: CanvasRenderingContext2D, size: number) {
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.6, 0);
    ctx.lineTo(0, size);
    ctx.lineTo(-size * 0.6, 0);
    ctx.closePath();
    ctx.fill();
}

let activeCanvas: HTMLCanvasElement | null = null;
let activeCtx: CanvasRenderingContext2D | null = null;
let particles: SparkleParticle[] = [];
let rafId: number | null = null;

function removeCanvas() {
    if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
    }
    particles = [];
    if (activeCanvas && activeCanvas.parentNode) {
        activeCanvas.parentNode.removeChild(activeCanvas);
    }
    activeCanvas = null;
    activeCtx = null;
}

function setupCanvas(): boolean {
    if (typeof window === "undefined" || typeof document === "undefined") {
        return false;
    }

    if (!activeCanvas) {
        activeCanvas = document.createElement("canvas");
        activeCanvas.className = "fixed inset-0 pointer-events-none";
        activeCanvas.style.position = "fixed";
        activeCanvas.style.top = "0";
        activeCanvas.style.left = "0";
        activeCanvas.style.width = "100vw";
        activeCanvas.style.height = "100vh";
        activeCanvas.style.zIndex = "99999";
        activeCanvas.style.pointerEvents = "none";
        activeCanvas.setAttribute("aria-hidden", "true");
        document.body.appendChild(activeCanvas);

        activeCtx = activeCanvas.getContext("2d");
    }

    if (!activeCanvas || !activeCtx) return false;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    activeCanvas.width = Math.round(w * dpr);
    activeCanvas.height = Math.round(h * dpr);
    activeCtx.setTransform(1, 0, 0, 1, 0, 0);
    activeCtx.scale(dpr, dpr);

    return true;
}

function tick(now: number) {
    if (!activeCtx || !activeCanvas) {
        removeCanvas();
        return;
    }

    const w = window.innerWidth;
    const h = window.innerHeight;

    activeCtx.clearRect(0, 0, w, h);

    const gravity = 0.20;
    const drag = 0.966;
    let aliveCount = 0;

    for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const elapsed = now - p.birthTime;
        if (elapsed >= p.duration) continue;

        aliveCount++;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= drag;
        p.vy = p.vy * drag + gravity;
        p.rotation += p.rotationSpeed;

        const progress = Math.min(1, elapsed / p.duration);
        // Smooth quadratic ease-out decay
        const opacity = Math.max(0, 1 - Math.pow(progress, 1.8));

        activeCtx.save();
        activeCtx.translate(p.x, p.y);
        activeCtx.rotate(p.rotation);
        activeCtx.globalAlpha = opacity;
        activeCtx.shadowColor = p.color;
        activeCtx.shadowBlur = 6;
        activeCtx.fillStyle = p.color;

        if (p.type === "star") {
            draw4PointStar(activeCtx, p.size);
        } else if (p.type === "diamond") {
            drawDiamond(activeCtx, p.size);
        } else {
            activeCtx.beginPath();
            activeCtx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
            activeCtx.fill();
        }

        activeCtx.restore();
    }

    if (aliveCount > 0) {
        rafId = requestAnimationFrame(tick);
    } else {
        removeCanvas();
    }
}

/**
 * Triggers a dual left-and-right sparkle explosion across the screen.
 * Respects prefers-reduced-motion (does nothing if enabled).
 */
export function triggerSideSparkles(): void {
    if (typeof window === "undefined") return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    if (!setupCanvas()) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const now = performance.now();

    const isDesktop = w >= 768;
    const perSideCount = isDesktop ? 30 : 18;

    // Left cannon: bursts from left edge inward-upward
    const leftOriginX = 0;
    const leftOriginY = h * 0.55;

    // Right cannon: bursts from right edge inward-upward
    const rightOriginX = w;
    const rightOriginY = h * 0.55;

    for (let i = 0; i < perSideCount; i++) {
        // Left: angle between -65 deg and -20 deg (shooting up and right)
        const leftAngle = -Math.PI / 4 + (Math.random() - 0.5) * 0.7;
        const leftSpeed = 7.5 + Math.random() * 8.5;
        const leftRand = Math.random();
        const leftType: SparkleParticle["type"] = leftRand < 0.4 ? "star" : leftRand < 0.7 ? "diamond" : "disc";

        particles.push({
            x: leftOriginX + (Math.random() * 20),
            y: leftOriginY + (Math.random() - 0.5) * 60,
            vx: Math.cos(leftAngle) * leftSpeed,
            vy: Math.sin(leftAngle) * leftSpeed,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.18,
            size: 3 + Math.random() * 5, // 3px to 8px
            color: SPARKLE_PALETTE[Math.floor(Math.random() * SPARKLE_PALETTE.length)],
            type: leftType,
            duration: 1000 + Math.random() * 350,
            birthTime: now,
        });

        // Right: angle between -160 deg and -115 deg (shooting up and left)
        const rightAngle = -Math.PI * 3 / 4 + (Math.random() - 0.5) * 0.7;
        const rightSpeed = 7.5 + Math.random() * 8.5;
        const rightRand = Math.random();
        const rightType: SparkleParticle["type"] = rightRand < 0.4 ? "star" : rightRand < 0.7 ? "diamond" : "disc";

        particles.push({
            x: rightOriginX - (Math.random() * 20),
            y: rightOriginY + (Math.random() - 0.5) * 60,
            vx: Math.cos(rightAngle) * rightSpeed,
            vy: Math.sin(rightAngle) * rightSpeed,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.18,
            size: 3 + Math.random() * 5,
            color: SPARKLE_PALETTE[Math.floor(Math.random() * SPARKLE_PALETTE.length)],
            type: rightType,
            duration: 1000 + Math.random() * 350,
            birthTime: now,
        });
    }

    if (!rafId) {
        rafId = requestAnimationFrame(tick);
    }
}
