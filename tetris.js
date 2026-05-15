const canvas = document.getElementById('tetris');
const context = canvas.getContext('2d');
const nextCanvas = document.getElementById('next-canvas');
const nextContext = nextCanvas.getContext('2d');
const maskCanvas = document.getElementById('mask-canvas');
const maskCtx = maskCanvas.getContext('2d');
const targetImg = document.getElementById('target-image');
const fullBtn = document.getElementById('fullscreen-btn');
const newGirlBtn = document.getElementById('new-girl-btn');
const btnContainer = document.getElementById('button-container');

// Foto configuratie
const IMAGE_FOLDER = "https://md19811.github.io/Manillen/randomM/";
const TOTAL_IMAGES = 200;
const GOAL_LINES = 30;

// Game instellingen
const GRID_WIDTH = 12;
const GRID_HEIGHT = 24;
const BLOCK_SIZE = 20;

context.scale(BLOCK_SIZE, BLOCK_SIZE);
nextContext.scale(20, 20);

const colors = [
    null,
    '#FF1725', // Red
    '#00D4FF', // Cyan
    '#00FF2A', // Green
    '#B51DFF', // Purple
    '#FF9100', // Orange
    '#FFE600', // Yellow
    '#1A5BFF', // Blue
];

function initPhoto() {
    const randomIndex = Math.floor(Math.random() * TOTAL_IMAGES) + 1;
    const fileName = randomIndex.toString().padStart(2, '0') + ".jpg";
    targetImg.src = `${IMAGE_FOLDER}${fileName}`;

    maskCtx.fillStyle = '#000';
    maskCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);
    btnContainer.style.display = 'none';
}

fullBtn.addEventListener('click', () => {
    if (targetImg.requestFullscreen) targetImg.requestFullscreen();
    else if (targetImg.webkitRequestFullscreen) targetImg.webkitRequestFullscreen();
});

// New Girl actie: Nieuwe foto + Snelheidsverhoging
newGirlBtn.addEventListener('click', () => {
    // 1. Laad een nieuwe foto
    const randomIndex = Math.floor(Math.random() * TOTAL_IMAGES) + 1;
    const fileName = randomIndex.toString().padStart(2, '0') + ".jpg";
    targetImg.src = `${IMAGE_FOLDER}${fileName}`;

    // 2. Reset het masker
    maskCtx.fillStyle = '#000';
    maskCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);

    // 3. Verhoog de snelheid (verlaag de interval met 10%)
    dropInterval = Math.max(100, dropInterval * 0.8);

    // 4. Verberg knoppen
    btnContainer.style.display = 'none';
});

function drawRetroBlock(ctx, x, y, colorIndex) {
    const color = colors[colorIndex];
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 1, 1);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    const border = 0.12;
    ctx.fillRect(x, y, 1, border);
    ctx.fillRect(x, y + 1 - border, 1, border);
    ctx.fillRect(x, y, border, 1);
    ctx.fillRect(x + 1 - border, y, border, 1);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.beginPath();
    ctx.moveTo(x + border, y + border);
    ctx.lineTo(x + 1 - border, y + border);
    ctx.lineTo(x + border, y + 1 - border);
    ctx.fill();

    ctx.lineWidth = 0.05;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.beginPath();
    ctx.moveTo(x + border, y + 1 - border);
    ctx.lineTo(x + border, y + border);
    ctx.lineTo(x + 1 - border, y + border);
    ctx.stroke();
}

function revealImage(lines) {
    const step = maskCanvas.height / GOAL_LINES;
    const progress = lines % (GOAL_LINES + 1);
    maskCtx.clearRect(0, 0, maskCanvas.width, progress * step);

    if (lines > 0 && lines % GOAL_LINES === 0) {
        btnContainer.style.display = 'flex';
    }
}

function arenaSweep() {
    let rowCount = 0;
    outer: for (let y = arena.length - 1; y > 0; --y) {
        for (let x = 0; x < arena[y].length; ++x) {
            if (arena[y][x] === 0) continue outer;
        }
        const row = arena.splice(y, 1)[0].fill(0);
        arena.unshift(row);
        ++y;
        rowCount++;
    }
    if (rowCount > 0) {
        player.lines += rowCount;
        updateScore();
        revealImage(player.lines);
    }
}

function collide(arena, player) {
    const [m, o] = [player.matrix, player.pos];
    for (let y = 0; y < m.length; ++y) {
        for (let x = 0; x < m[y].length; ++x) {
            if (m[y][x] !== 0 && (arena[y + o.y] && arena[y + o.y][x + o.x]) !== 0) return true;
        }
    }
    return false;
}

function createMatrix(w, h) {
    const matrix = [];
    while (h--) matrix.push(new Array(w).fill(0));
    return matrix;
}

function createPiece(type) {
    if (type === 'T') return [[0, 4, 0], [4, 4, 4], [0, 0, 0]];
    if (type === 'O') return [[6, 6], [6, 6]];
    if (type === 'L') return [[0, 5, 0], [0, 5, 0], [0, 5, 5]];
    if (type === 'J') return [[0, 7, 0], [0, 7, 0], [7, 7, 0]];
    if (type === 'I') return [[0, 2, 0, 0], [0, 2, 0, 0], [0, 2, 0, 0], [0, 2, 0, 0]];
    if (type === 'S') return [[0, 3, 3], [3, 3, 0], [0, 0, 0]];
    if (type === 'Z') return [[1, 1, 0], [0, 1, 1], [0, 0, 0]];
}

function draw() {
    context.fillStyle = '#000';
    context.fillRect(0, 0, canvas.width, canvas.height);
    drawMatrix(arena, {x: 0, y: 0}, context);
    drawMatrix(player.matrix, player.pos, context);
}

function drawPreview() {
    nextContext.fillStyle = '#000';
    nextContext.fillRect(0, 0, nextCanvas.width, nextCanvas.height);
    const matrix = player.next;
    const offset = {
        x: (nextCanvas.width / 20 / 2) - (matrix[0].length / 2),
        y: (nextCanvas.height / 20 / 2) - (matrix.length / 2)
    };
    drawMatrix(matrix, offset, nextContext);
}

function drawMatrix(matrix, offset, ctx) {
    matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                drawRetroBlock(ctx, x + offset.x, y + offset.y, value);
            }
        });
    });
}

function merge(arena, player) {
    player.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) arena[y + player.pos.y][x + player.pos.x] = value;
        });
    });
}

function rotate(matrix, dir) {
    for (let y = 0; y < matrix.length; ++y) {
        for (let x = 0; x < y; ++x) [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
    }
    if (dir > 0) matrix.forEach(row => row.reverse());
    else matrix.reverse();
}

function playerDrop() {
    player.pos.y++;
    if (collide(arena, player)) {
        player.pos.y--;
        merge(arena, player);
        playerReset();
        arenaSweep();
    }
    dropCounter = 0;
}

function playerMove(dir) {
    player.pos.x += dir;
    if (collide(arena, player)) player.pos.x -= dir;
}

function playerReset() {
    const pieces = 'ILJOTSZ';
    if (player.next === null) {
        player.next = createPiece(pieces[pieces.length * Math.random() | 0]);
    }
    player.matrix = player.next;
    player.next = createPiece(pieces[pieces.length * Math.random() | 0]);
    player.pos.y = 0;
    player.pos.x = (arena[0].length / 2 | 0) - (player.matrix[0].length / 2 | 0);
    drawPreview();
    if (collide(arena, player)) {
        arena.forEach(row => row.fill(0));
        player.lines = 0;
        dropInterval = 1000;
        updateScore();
        initPhoto();
    }
}

function playerRotate(dir) {
    const pos = player.pos.x;
    let offset = 1;
    rotate(player.matrix, dir);
    while (collide(arena, player)) {
        player.pos.x += offset;
        offset = -(offset + (offset > 0 ? 1 : -1));
        if (offset > player.matrix[0].length) {
            rotate(player.matrix, -dir);
            player.pos.x = pos;
            return;
        }
    }
}

let dropCounter = 0;
let dropInterval = 1000;
let lastTime = 0;

function update(time = 0) {
    const deltaTime = time - lastTime;
    lastTime = time;
    dropCounter += deltaTime;
    if (dropCounter > dropInterval) playerDrop();
    draw();
    requestAnimationFrame(update);
}

function updateScore() {
    document.getElementById('lines').innerText = player.lines;
}

const arena = createMatrix(GRID_WIDTH, GRID_HEIGHT);
const player = { pos: {x: 0, y: 0}, matrix: null, next: null, lines: 0 };

document.addEventListener('keydown', event => {
    if (event.keyCode === 37) playerMove(-1);
    else if (event.keyCode === 39) playerMove(1);
    else if (event.keyCode === 40) playerDrop();
    else if (event.keyCode === 38) playerRotate(1);
});

initPhoto();
playerReset();
updateScore();
update();
