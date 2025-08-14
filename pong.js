const canvas = document.getElementById("pong");
const ctx = canvas.getContext("2d");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

const paddleWidth = 20;
const paddleHeight = 110;
const paddleRadius = 14;
const ballRadius = 16;

// Neon Colors
const neonBlue = "#00fff6";
const neonPink = "#ff29d6";
const neonPurple = "#7a12ff";
const neonGreen = "#29ffbe";
const neonGlow = "#00fff6";

const leftPaddle = {
    x: 32,
    y: HEIGHT / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    speed: 520, // pixels/sec
    color: neonBlue
};

const rightPaddle = {
    x: WIDTH - paddleWidth - 32,
    y: HEIGHT / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    speed: 450,
    color: neonPink
};

const ball = {
    x: WIDTH / 2,
    y: HEIGHT / 2,
    radius: ballRadius,
    baseSpeed: 510,
    speed: 510,
    dx: 0,
    dy: 0,
    color: "#fff"
};

let scoreLeft = 0;
let scoreRight = 0;

// Ball pause state
let ballPaused = false;
let pauseCountdown = 0;
let pauseDirection = 1;
let countdownStartTime = 0;

// For glowing trail
const trailLength = 10;
let ballTrail = [];

function resetBall(direction = 1) {
    ball.x = WIDTH / 2;
    ball.y = HEIGHT / 2;
    let angle = (Math.random() * Math.PI / 2) - (Math.PI / 4); // -45° to +45°
    let speed = ball.baseSpeed + Math.random() * 50;
    ball.speed = speed;
    ball.dx = direction * speed * Math.cos(angle);
    ball.dy = speed * Math.sin(angle);
    ballTrail = [];
}

function freezeBallWithCountdown(direction) {
    ballPaused = true;
    pauseCountdown = 3;
    pauseDirection = direction;
    countdownStartTime = performance.now();
    ball.dx = 0;
    ball.dy = 0;
    ball.x = WIDTH / 2;
    ball.y = HEIGHT / 2;
    ballTrail = [];
}

function handleCountdownAnimation(now) {
    let elapsed = (now - countdownStartTime) / 1000;
    let count = 3 - Math.floor(elapsed);

    if (count > 0) {
        pauseCountdown = count;
    } else {
        ballPaused = false;
        resetBall(pauseDirection);
    }
}

// --- Drawing ---
function drawNeonRoundedRect(x, y, w, h, r, color, glow, pulse = false) {
    ctx.save();
    ctx.shadowColor = glow;
    ctx.shadowBlur = pulse
        ? 32 + 16 * Math.abs(Math.sin(performance.now()/300))
        : 24;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

function drawNeonBall(now) {
    // Trail
    for (let i = ballTrail.length - 1; i >= 0; i--) {
        let t = ballTrail[i];
        let fade = (i + 1) / ballTrail.length;
        ctx.save();
        ctx.globalAlpha = 0.18 * fade;
        ctx.shadowColor = neonGreen;
        ctx.shadowBlur = 16 * fade;
        ctx.beginPath();
        ctx.arc(t.x, t.y, ball.radius * (0.92 + fade * 0.2), 0, Math.PI * 2);
        ctx.fillStyle = neonGlow;
        ctx.fill();
        ctx.restore();
    }

    // Ball
    ctx.save();
    let pulse = 0.67 + 0.33 * Math.abs(Math.sin(now/220));
    ctx.shadowColor = neonGlow;
    ctx.shadowBlur = 32 + Math.abs(ball.dx + ball.dy) / 3;
    let grad = ctx.createRadialGradient(ball.x, ball.y, 2, ball.x, ball.y, ball.radius + 2);
    grad.addColorStop(0, "#fff");
    grad.addColorStop(0.4, neonGreen);
    grad.addColorStop(1, neonGlow + "00");
    ctx.globalAlpha = pulse;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius * (0.97 + 0.07*pulse), 0, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Countdown overlay
    if (ballPaused && pauseCountdown > 0) {
        ctx.save();
        ctx.font = "bold 64px Orbitron, Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#fff";
        ctx.globalAlpha = 0.92;
        ctx.shadowColor = neonBlue;
        ctx.shadowBlur = 32;
        ctx.fillText(pauseCountdown, ball.x, ball.y);
        ctx.restore();
    }
}

function drawNeonNet(now) {
    ctx.save();
    let pulse = 0.7 + 0.3 * Math.abs(Math.sin(now/500));
    ctx.strokeStyle = neonPurple;
    ctx.shadowColor = neonPurple;
    ctx.shadowBlur = 22 * pulse;
    ctx.lineWidth = 6;
    ctx.setLineDash([20, 36]);
    ctx.beginPath();
    ctx.moveTo(WIDTH / 2, 0);
    ctx.lineTo(WIDTH / 2, HEIGHT);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
}

function drawNeonWalls(now) {
    ctx.save();
    let pulse = 0.8 + 0.2 * Math.abs(Math.sin(now/350));
    ctx.shadowColor = neonBlue;
    ctx.shadowBlur = 18 * pulse;
    ctx.fillStyle = "#00fff677";
    ctx.fillRect(0, 0, WIDTH, 9);
    ctx.fillRect(0, HEIGHT - 9, WIDTH, 9);
    ctx.restore();
}

function draw(now = performance.now()) {
    // Clear
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    drawNeonWalls(now);
    drawNeonNet(now);

    // Paddles (with animated glow)
    drawNeonRoundedRect(
        leftPaddle.x, leftPaddle.y, leftPaddle.width, leftPaddle.height,
        paddleRadius, leftPaddle.color, neonBlue, true
    );
    drawNeonRoundedRect(
        rightPaddle.x, rightPaddle.y, rightPaddle.width, rightPaddle.height,
        paddleRadius, rightPaddle.color, neonPink, true
    );

    // Ball and its trail
    drawNeonBall(now);
}

// --- Mouse/Paddle Control ---
canvas.addEventListener("mousemove", function (e) {
    const rect = canvas.getBoundingClientRect();
    let mouseY = e.clientY - rect.top;
    leftPaddle.y = mouseY - leftPaddle.height / 2;
    if (leftPaddle.y < 9) leftPaddle.y = 9;
    if (leftPaddle.y > HEIGHT - leftPaddle.height - 9) leftPaddle.y = HEIGHT - leftPaddle.height - 9;
});

// --- AI ---
function updateAIPaddle(dt) {
    let paddleCenter = rightPaddle.y + rightPaddle.height / 2;
    if (Math.abs(paddleCenter - ball.y) > 18) {
        if (paddleCenter < ball.y) {
            rightPaddle.y += rightPaddle.speed * dt * (0.92 + Math.random() * 0.1);
        } else if (paddleCenter > ball.y) {
            rightPaddle.y -= rightPaddle.speed * dt * (0.92 + Math.random() * 0.1);
        }
    }
    if (rightPaddle.y < 9) rightPaddle.y = 9;
    if (rightPaddle.y > HEIGHT - rightPaddle.height - 9) rightPaddle.y = HEIGHT - rightPaddle.height - 9;
}

// --- Ball Physics & Collision ---
function updateBall(dt) {
    // Ball trail
    ballTrail.push({ x: ball.x, y: ball.y });
    if (ballTrail.length > trailLength) ballTrail.shift();

    ball.x += ball.dx * dt;
    ball.y += ball.dy * dt;

    // Top/Bottom wall collision
    if (ball.y - ball.radius <= 9) {
        ball.y = 9 + ball.radius;
        ball.dy *= -1.02;
        ball.dx *= 1.01;
    }
    if (ball.y + ball.radius >= HEIGHT - 9) {
        ball.y = HEIGHT - 9 - ball.radius;
        ball.dy *= -1.02;
        ball.dx *= 1.01;
    }

    // Paddle collisions
    // Left (Player)
    if (
        ball.x - ball.radius <= leftPaddle.x + leftPaddle.width &&
        ball.y + ball.radius >= leftPaddle.y &&
        ball.y - ball.radius <= leftPaddle.y + leftPaddle.height &&
        ball.x > leftPaddle.x
    ) {
        ball.x = leftPaddle.x + leftPaddle.width + ball.radius;
        let collidePoint = ((ball.y - (leftPaddle.y + leftPaddle.height / 2)) / (leftPaddle.height / 2));
        let angle = collidePoint * (Math.PI / 3); // up to 60deg
        let direction = 1;
        let speed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy) * 1.08;
        ball.dx = direction * speed * Math.cos(angle);
        ball.dy = speed * Math.sin(angle);
        flashScore(neonBlue);
    }
    // Right (AI)
    if (
        ball.x + ball.radius >= rightPaddle.x &&
        ball.y + ball.radius >= rightPaddle.y &&
        ball.y - ball.radius <= rightPaddle.y + rightPaddle.height &&
        ball.x < rightPaddle.x + rightPaddle.width
    ) {
        ball.x = rightPaddle.x - ball.radius;
        let collidePoint = ((ball.y - (rightPaddle.y + rightPaddle.height / 2)) / (rightPaddle.height / 2));
        let angle = collidePoint * (Math.PI / 3);
        let direction = -1;
        let speed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy) * 1.08;
        ball.dx = direction * speed * Math.cos(angle);
        ball.dy = speed * Math.sin(angle);
        flashScore(neonPink);
    }

    // Left/Right wall (score)
    if (ball.x - ball.radius < 0) {
        scoreRight++;
        document.getElementById("score-right").textContent = scoreRight;
        freezeBallWithCountdown(-1);
    }
    if (ball.x + ball.radius > WIDTH) {
        scoreLeft++;
        document.getElementById("score-left").textContent = scoreLeft;
        freezeBallWithCountdown(1);
    }
}

// Neon Score Flash
function flashScore(color) {
    const score = document.getElementById("score");
    score.style.color = color;
    score.style.textShadow = `
        0 0 24px ${color},
        0 0 64px #fff,
        0 0 30px ${color}`;
    setTimeout(() => {
        score.style.color = neonGlow;
        score.style.textShadow = `
            0 0 16px ${neonGlow},
            0 0 32px #0ff,
            0 0 64px #fff8,
            0 0 6px #0ff,
            0 1px 0 #fff6`;
    }, 300);
}

// --- Game Loop ---
let lastTime = performance.now();
function gameLoop(now = performance.now()) {
    let dt = (now - lastTime) / 1000;
    if (dt > 0.05) dt = 0.05;

    if (ballPaused) {
        handleCountdownAnimation(now);
        // Paddles/AI still move!
        updateAIPaddle(dt);
    } else {
        updateBall(dt);
        updateAIPaddle(dt);
    }
    draw(now);

    lastTime = now;
    requestAnimationFrame(gameLoop);
}

// --- Start Game ---
resetBall(1);
freezeBallWithCountdown(1); // Initial 3 sec pause for ball only
requestAnimationFrame(gameLoop);