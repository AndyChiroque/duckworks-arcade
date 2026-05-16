// Polyfill para roundRect (compatibilidad con navegadores antiguos)
if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
        if (w < 2 * r) r = w / 2;
        if (h < 2 * r) r = h / 2;
        this.moveTo(x + r, y);
        this.arcTo(x + w, y, x + w, y + h, r);
        this.arcTo(x + w, y + h, x, y + h, r);
        this.arcTo(x, y + h, x, y, r);
        this.arcTo(x, y, x + w, y, r);
        return this;
    };
}

// Configuración del juego
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');

// Tamaño de cada celda y cantidad de celdas
const CELL_SIZE = 20;
const CELL_COUNT = canvas.width / CELL_SIZE;

// Estado del juego
let snake = [];
let food = { x: 0, y: 0 };
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameInterval = null;
let isRunning = false;
let isPaused = false;
let gameSpeed = 100;

// Inicializar high score
highScoreElement.textContent = highScore;

// Inicializar serpiente
function initSnake() {
    snake = [
        { x: 5, y: 10 },
        { x: 4, y: 10 },
        { x: 3, y: 10 }
    ];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    score = 0;
    scoreElement.textContent = score;
}

// Generar comida en posición aleatoria
function spawnFood() {
    let validPosition = false;
    while (!validPosition) {
        food.x = Math.floor(Math.random() * CELL_COUNT);
        food.y = Math.floor(Math.random() * CELL_COUNT);
        
        // Verificar que la comida no aparezca sobre la serpiente
        validPosition = !snake.some(segment => 
            segment.x === food.x && segment.y === food.y
        );
    }
}

// Dibujar celda
function drawCell(x, y, color, isRounded = false) {
    ctx.fillStyle = color;
    const padding = 1;
    const size = CELL_SIZE - padding * 2;
    
    if (isRounded) {
        const radius = size / 4;
        const xPos = x * CELL_SIZE + padding;
        const yPos = y * CELL_SIZE + padding;
        ctx.beginPath();
        ctx.roundRect(xPos, yPos, size, size, radius);
        ctx.fill();
    } else {
        ctx.fillRect(
            x * CELL_SIZE + padding,
            y * CELL_SIZE + padding,
            size,
            size
        );
    }
}

// Dibujar la serpiente
function drawSnake() {
    snake.forEach((segment, index) => {
        // Cabeza más brillante, cuerpo con gradiente
        const green = Math.floor(222 - (index * 2));
        const color = index === 0 
            ? '#4ade80' 
            : `rgb(34, ${Math.max(green, 100)}, 94)`;
        drawCell(segment.x, segment.y, color, true);
        
        // Ojos en la cabeza
        if (index === 0) {
            ctx.fillStyle = '#fff';
            const eyeSize = 4;
            const eyeOffset = 5;
            
            if (direction.x === 1 || direction.x === -1) {
                // Movimiento horizontal
                const eyeX = segment.x * CELL_SIZE + (direction.x === 1 ? 14 : 6);
                ctx.fillRect(eyeX, segment.y * CELL_SIZE + 5, eyeSize, eyeSize);
                ctx.fillRect(eyeX, segment.y * CELL_SIZE + 11, eyeSize, eyeSize);
            } else {
                // Movimiento vertical
                const eyeY = segment.y * CELL_SIZE + (direction.y === 1 ? 14 : 6);
                ctx.fillRect(segment.x * CELL_SIZE + 5, eyeY, eyeSize, eyeSize);
                ctx.fillRect(segment.x * CELL_SIZE + 11, eyeY, eyeSize, eyeSize);
            }
        }
    });
}

// Dibujar comida
function drawFood() {
    const centerX = food.x * CELL_SIZE + CELL_SIZE / 2;
    const centerY = food.y * CELL_SIZE + CELL_SIZE / 2;
    
    // Brillo exterior
    ctx.fillStyle = 'rgba(239, 68, 68, 0.3)';
    ctx.beginPath();
    ctx.arc(centerX, centerY, CELL_SIZE / 2 + 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Manzana
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(centerX, centerY, CELL_SIZE / 2 - 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Hoja
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(centerX + 3, centerY - 7, 4, 2, Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();
}

// Dibujar grid
function drawGrid() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    
    for (let i = 0; i <= CELL_COUNT; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, canvas.height);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(canvas.width, i * CELL_SIZE);
        ctx.stroke();
    }
}

// Actualizar estado del juego
function update() {
    // Aplicar dirección
    direction = { ...nextDirection };
    
    // Calcular nueva cabeza
    const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y
    };
    
    // Verificar colisiones con paredes
    if (head.x < 0 || head.x >= CELL_COUNT || head.y < 0 || head.y >= CELL_COUNT) {
        gameOver();
        return;
    }
    
    // Verificar colisión con el cuerpo
    if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        return;
    }
    
    // Agregar nueva cabeza
    snake.unshift(head);
    
    // Verificar si come
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        spawnFood();
        
        // Aumentar velocidad cada 50 puntos
        if (score % 50 === 0 && gameSpeed > 50) {
            gameSpeed -= 5;
            clearInterval(gameInterval);
            gameInterval = setInterval(gameLoop, gameSpeed);
        }
    } else {
        // Eliminar cola si no comió
        snake.pop();
    }
}

// Renderizar
function render() {
    // Limpiar canvas
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    drawGrid();
    drawFood();
    drawSnake();
}

// Loop principal del juego
function gameLoop() {
    if (!isPaused) {
        update();
        render();
    }
}

// Iniciar juego
function startGame() {
    initSnake();
    spawnFood();
    gameSpeed = 100;
    isRunning = true;
    isPaused = false;
    
    if (gameInterval) {
        clearInterval(gameInterval);
    }
    
    gameInterval = setInterval(gameLoop, gameSpeed);
    startBtn.textContent = 'Reiniciar';
    pauseBtn.disabled = false;
    pauseBtn.textContent = 'Pausa';
}

// Pausar/Reanudar
function togglePause() {
    isPaused = !isPaused;
    pauseBtn.textContent = isPaused ? 'Reanudar' : 'Pausa';
}

// Game Over
function gameOver() {
    clearInterval(gameInterval);
    isRunning = false;
    
    // Actualizar high score
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        highScoreElement.textContent = highScore;
    }
    
    // Mostrar overlay de game over
    const overlay = document.createElement('div');
    overlay.className = 'game-over-overlay';
    overlay.innerHTML = `
        <div class="game-over-content">
            <h2>¡Game Over!</h2>
            <p>Puntuación: ${score}</p>
            ${score >= highScore && score > 0 ? '<p style="color: #4ade80;">🏆 ¡Nuevo Récord!</p>' : ''}
            <button onclick="this.closest('.game-over-overlay').remove(); startGame();">Jugar de Nuevo</button>
        </div>
    `;
    document.body.appendChild(overlay);
    
    startBtn.textContent = 'Iniciar Juego';
    pauseBtn.disabled = true;
}

// Controles de teclado
document.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    
    // Prevenir scroll con flechas
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase()) || 
        ['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(e.key)) {
        e.preventDefault();
    }
    
    // Controles de dirección
    switch (key) {
        case 'arrowup':
        case 'w':
            if (direction.y !== 1) nextDirection = { x: 0, y: -1 };
            break;
        case 'arrowdown':
        case 's':
            if (direction.y !== -1) nextDirection = { x: 0, y: 1 };
            break;
        case 'arrowleft':
        case 'a':
            if (direction.x !== 1) nextDirection = { x: -1, y: 0 };
            break;
        case 'arrowright':
        case 'd':
            if (direction.x !== -1) nextDirection = { x: 1, y: 0 };
            break;
        case ' ':
            if (isRunning) togglePause();
            break;
    }
});

// Botones
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', togglePause);

// Render inicial
render();