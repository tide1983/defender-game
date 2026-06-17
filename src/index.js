import './styles.css';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const gameOverDiv = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');
const restartBtn = document.getElementById('restartBtn');

// ========== ИГРОВЫЕ НАСТРОЙКИ ==========
const PLAYER_WIDTH = 40;
const PLAYER_HEIGHT = 30;
const PLAYER_SPEED = 5;
const BULLET_SPEED = 7;
const ENEMY_WIDTH = 30;
const ENEMY_HEIGHT = 30;
const ENEMY_SPEED = 1.5;
const ENEMY_SPAWN_RATE = 30; // кадров между появлением врагов
const MAX_LIVES = 3;

// ========== СОСТОЯНИЕ ИГРЫ ==========
let player = {
    x: canvas.width / 2 - PLAYER_WIDTH / 2,
    y: canvas.height - 60,
    width: PLAYER_WIDTH,
    height: PLAYER_HEIGHT,
};

let bullets = [];
let enemies = [];
let score = 0;
let lives = MAX_LIVES;
let frame = 0;
let gameRunning = true;
let keys = {};

// ========== УПРАВЛЕНИЕ ==========
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (e.key === ' ' && gameRunning) {
        e.preventDefault();
        shoot();
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// ========== ФУНКЦИИ ИГРЫ ==========
function shoot() {
    bullets.push({
        x: player.x + player.width / 2 - 2,
        y: player.y - 10,
        width: 4,
        height: 15,
    });
}

function spawnEnemy() {
    const x = Math.random() * (canvas.width - ENEMY_WIDTH);
    enemies.push({
        x: x,
        y: -ENEMY_HEIGHT,
        width: ENEMY_WIDTH,
        height: ENEMY_HEIGHT,
    });
}

function resetGame() {
    player.x = canvas.width / 2 - PLAYER_WIDTH / 2;
    player.y = canvas.height - 60;
    bullets = [];
    enemies = [];
    score = 0;
    lives = MAX_LIVES;
    frame = 0;
    gameRunning = true;
    gameOverDiv.style.display = 'none';
    updateUI();
}

function updateUI() {
    scoreElement.textContent = `Счёт: ${score}`;
    livesElement.textContent = `❤️ x ${lives}`;
}

function gameOver() {
    gameRunning = false;
    finalScoreElement.textContent = score;
    gameOverDiv.style.display = 'block';
}

// ========== ОБНОВЛЕНИЕ ИГРЫ ==========
function update() {
    if (!gameRunning) return;

    // --- Движение игрока ---
    if (keys['ArrowLeft'] && player.x > 0) {
        player.x -= PLAYER_SPEED;
    }
    if (keys['ArrowRight'] && player.x + player.width < canvas.width) {
        player.x += PLAYER_SPEED;
    }
    if (keys['ArrowUp'] && player.y > 0) {
        player.y -= PLAYER_SPEED;
    }
    if (keys['ArrowDown'] && player.y + player.height < canvas.height) {
        player.y += PLAYER_SPEED;
    }

    // --- Движение пуль ---
    for (let i = bullets.length - 1; i >= 0; i--) {
        bullets[i].y -= BULLET_SPEED;
        if (bullets[i].y + bullets[i].height < 0) {
            bullets.splice(i, 1);
        }
    }

    // --- Движение врагов ---
    for (let i = enemies.length - 1; i >= 0; i--) {
        enemies[i].y += ENEMY_SPEED;

        // Враг достиг низа
        if (enemies[i].y + enemies[i].height > canvas.height) {
            lives--;
            enemies.splice(i, 1);
            updateUI();
            if (lives <= 0) {
                gameOver();
                return;
            }
            continue;
        }
    }

    // --- Проверка столкновений (пули vs враги) ---
    for (let i = bullets.length - 1; i >= 0; i--) {
        for (let j = enemies.length - 1; j >= 0; j--) {
            if (
                bullets[i].x < enemies[j].x + enemies[j].width &&
                bullets[i].x + bullets[i].width > enemies[j].x &&
                bullets[i].y < enemies[j].y + enemies[j].height &&
                bullets[i].y + bullets[i].height > enemies[j].y
            ) {
                // Попадание!
                bullets.splice(i, 1);
                enemies.splice(j, 1);
                score += 10;
                updateUI();
                break;
            }
        }
    }

    // --- Спаун врагов ---
    frame++;
    if (frame % ENEMY_SPAWN_RATE === 0) {
        spawnEnemy();
    }
}

// ========== ОТРИСОВКА ==========
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // --- Сетка (для атмосферы) ---
    ctx.strokeStyle = 'rgba(0, 255, 204, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.width; i += 30) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
    }
    for (let i = 0; i < canvas.height; i += 30) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
    }

    // --- Игрок ---
    ctx.shadowColor = '#00ffcc';
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#00ffcc';
    ctx.fillRect(player.x, player.y, player.width, player.height);
    ctx.shadowBlur = 0;

    // --- Игрок (детали) ---
    ctx.fillStyle = '#00ccaa';
    ctx.fillRect(player.x + 5, player.y - 5, 10, 5);
    ctx.fillRect(player.x + player.width - 15, player.y - 5, 10, 5);

    // --- Пули ---
    ctx.shadowColor = '#ffff00';
    ctx.shadowBlur = 15;
    ctx.fillStyle = '#ffff00';
    for (let bullet of bullets) {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    }

    // --- Враги ---
    ctx.shadowColor = '#ff0044';
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#ff0044';
    for (let enemy of enemies) {
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
        // Глаза врагов
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(enemy.x + 5, enemy.y + 5, 6, 6);
        ctx.fillRect(enemy.x + enemy.width - 11, enemy.y + 5, 6, 6);
        ctx.fillStyle = '#ff0044';
        ctx.shadowBlur = 20;
    }
    ctx.shadowBlur = 0;
}

// ========== ИГРОВОЙ ЦИКЛ ==========
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// ========== ПЕРЕЗАПУСК ==========
restartBtn.addEventListener('click', resetGame);

// ========== СТАРТ ==========
updateUI();
gameLoop();