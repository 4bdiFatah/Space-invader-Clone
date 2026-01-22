// GAME //
let canvas;
let ctx;
let tileSize = 32;
let cols = 16;
let rows = 16;
let score = 0;
let gameOver = false;
let highscore = 0

// ship //
let shipWidth = tileSize * 2;
let shipHeight = tileSize;
let shipX = tileSize * cols/2 - tileSize;
let shipY = tileSize * rows - 50;
let shipImg = new Image();
let shipVelocityX = 0;
shipImg.src = "ship.png";
let ship = {
    img: shipImg,
    x: shipX,
    y: shipY,
    width: shipWidth,
    height: shipHeight
};

// alien //
let alienArray = [];
let alienWidth = tileSize * 2;
let alienHeight = tileSize;
let alienX = tileSize;
let alienY = tileSize;
let alienImg = new Image();
alienImg.src = "alien-yellow.png";
let alienVelocityX = 1;
let alienCols = 3;
let alienRows = 2;
let alienCount = 0;

// bullet //
let bulletArray = [];
let bulletVelocityY = -10;



window.onload = () => {
    if (gameOver) return;
    canvas = document.querySelector("canvas");
    ctx = canvas.getContext("2d");
    canvas.width = tileSize * cols;
    canvas.height = tileSize * rows;

    
    createAliens();
    requestAnimationFrame(update);  
    addEventListener("keydown", move);
    addEventListener("keyup", shoot);
};


function update() { 
    requestAnimationFrame(update);
    if (gameOver) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // draw canvas //
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // draw ship //
    ship.x += shipVelocityX;
    ship.x = Math.max(ship.x, 0);
    ship.x = Math.min(ship.x, canvas.width - ship.width);
    ctx.drawImage(ship.img, ship.x, ship.y, ship.width, ship.height);


    // draw alien //
    for (let i = 0; i < alienArray.length; i++) {
        const alien = alienArray[i];
        
        if (alien.alive) {
            ctx.drawImage(alien.img, alien.x, alien.y, alien.width, alien.height);
            alien.x += alienVelocityX;

            if (alien.x < 0 || alien.x >= canvas.width - alien.width) {
                alienVelocityX = -alienVelocityX;
                alien.x += alienVelocityX*2;


                for (let j = 0; j < alienArray.length; j++) {
                    alienArray[j].y += alienHeight;
                };
            };
        };

        if (alien.y >= ship.y) {
            gameOver = true;
        };
    };


    // shoot //
    for (let i = 0; i < bulletArray.length; i++) {
        const bullet = bulletArray[i];
        bullet.y += bulletVelocityY;
        ctx.fillStyle = "white"
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);


        for (let j = 0; j < alienArray.length; j++) {
            const alien = alienArray[j];
            if (!bullet.used && alien.alive && detectCollision(bullet, alien)) {
                bullet.used = true;
                alien.alive = false;
                alienCount--;
                score += 100;
            };
        };
    };

    // next level //
    if (alienCount == 0) {
        alienCols = Math.min(alienCols + 1, cols/2-2);
        alienRows = Math.min(alienRows + 1, rows-4);
        alienVelocityX += 0.2;
        alienArray = [];
        bulletArray = [];
        createAliens();
    }

    ctx.fillStyle = "white"
    ctx.font = "bold 10px Arial";
    ctx.fillText("Score: " + score, 5, 20);
    highscore = parseFloat(localStorage.getItem("BestScore")) || [0];
    if (score > highscore) {
        highscore = score;
        localStorage.setItem("BestScore", highscore)
    }
    ctx.fillStyle = "red"
    ctx.font = "bold 10px Arial";
    ctx.fillText("Highscore: " + highscore, 5, 40);
};  

function move(e) {
    if (gameOver) return;
    if (e.code == "ArrowRight") {
        shipVelocityX = 5;
    } 
    else if (e.code == "ArrowLeft") {
        shipVelocityX = -5;
    };
};

function createAliens() {
    if (gameOver) return;
    for (let c = 0; c < alienCols; c++) {
        for (let r = 0; r < alienRows; r++) {
            let alien = {
                img: alienImg,
                x: alienX + c*alienWidth,
                y: alienY + r*alienHeight,
                width: alienWidth,
                height: alienHeight,
                alive: true
            };

            alienArray.push(alien);
        };
    };

    alienCount = alienArray.length;
};

function shoot(e) {
    if (gameOver) return;
    if (e.code == "Space") {
        let bullet = {
            x: ship.x + ship.width * 15/32,
            y: ship.y,
            width: tileSize / 8,
            height: tileSize / 2,
            used: false
        };
        bulletArray.push(bullet);
    };
};

function detectCollision(a, b) {
    if (gameOver) return;
    return          a.x < b.x + b.width &&
                    a.x + a.width > b.x &&
                    a.y < b.y + b.height &&
                    a.y + a.height > b.y
};