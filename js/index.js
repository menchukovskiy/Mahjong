//Глобальные переменные

//Получаем ссылку на элемент canvas и его контекст
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

//Устанавливаем размеры canvas на весь экран
canvas.width = innerWidth;
canvas.height = innerHeight;

//Создания фона canvas
const background = new Sprite({
    position: {
        x: 0,
        y: 0,
    },
    imageSrc: './assets/game_bg.png',
    size: {
        width: canvas.width,
        height: canvas.height,
        center: true,
        resize: true
    }
})

//Обьект состояния игры
const gameState = {
    level: 1,
    isGameOver: false,
    isGameStarted: false,
    countTiles: 0,
    tilesKit: [],
    tilesSize: 100,
    TILES: [],
    BOARD: null,
    currentLevel: null,
    fit: 0.5,


    initStartScreen() {
        const startWindow = document.createElement('div')
        startWindow.classList.add('start-window')
        startWindow.innerHTML = `
            <div id="logo">
            <img src="assets/logo.svg" alt="Logo">
            </div>
            <button id="start-button">Start Game</button>  
        `
        document.body.appendChild(startWindow)
    },

    initEndLevel() {
        const endWindow = document.createElement('div')
        endWindow.classList.add('start-window')
        endWindow.innerHTML = `
            <div id="end-logo">
            <h2>Level ${this.level} Completed!</h2>
            </div>
            <button id="start-button">Next Level</button>  
        `
        document.body.appendChild(endWindow)

        const startButton = document.getElementById('start-button');
        startButton.addEventListener('click', () => {
            endWindow.classList.add('anime');
            endWindow.addEventListener('animationend', () => {
                endWindow.remove();
                gameState.level++;
                gameState.initStartGame();
            });
        });
    },

    createTilesFromLayout(layers) {
        const tiles = [];
        let id = 0;

        layers.forEach((layer, z) => {
            layer.forEach((row, y) => {
                row.split('').forEach((cell, x) => {

                    if (cell == '1') {

                        tiles.push(new Tile({
                            id: id++,
                            x,
                            y,
                            z,
                            type: null,
                            size: this.tilesSize
                        }));
                    }
                });
            });
        });

        return tiles;
    },

    async initStartGame() {
        // Инициализация игрового процесса.
        this.isGameStarted = true;
        const currentLevel = gameMaps.find(level => level.level === this.level);
        if (currentLevel) {
            this.currentLevel = currentLevel;
            // Инициализация уровня

            this.countTiles = currentLevel.countTiles //Получаем количество плиток для текущего уровня
            this.tilesKit = generateTileTypes(this.countTiles) //Генерируем набор плиток для текущего уровня

            console.log("TILES KIT", this.tilesKit);

            if ( currentLevel.width > 6 || currentLevel.height > 6) {
                this.fit = 0.9;
            }

            this.tilesSize = Math.min(canvas.width / currentLevel.width, canvas.height / currentLevel.height) * this.fit //Устанавливаем размер плиток в зависимости от размера экрана
            this.TILES = this.createTilesFromLayout(currentLevel.layout) //Создаем плитки на основе разметки уровня
            this.BOARD = new Board(this.TILES);
            this.BOARD.generateAndApplySolvableTypes(this.tilesKit, 500);
            await this.BOARD.loadBoard();

        }

    }
}




//Инициализация игры
const init = () => {
    // Создаем фон игры
    background.draw();

    // Отрисовываем начальный экран
    if (!gameState.isGameStarted) {
        gameState.initStartScreen();
    }

}


//Обработчики событий

//Обработчик изменения размера окна
window.addEventListener('resize', async () => {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    background.width = canvas.width;
    background.height = canvas.height;
    background.update();
    gameState.tilesSize = Math.min(canvas.width / gameState.currentLevel.width, canvas.height / gameState.currentLevel.height) * gameState.fit //Устанавливаем размер плиток в зависимости от размера экрана
    await gameState.BOARD.resizeBoard(gameState.tilesSize);

});

window.addEventListener('click', (event) => {
    const startButton = document.getElementById('start-button');
    if (event.target === startButton) {
        gameState.isGameStarted = true;
        const startWindow = document.querySelector('.start-window');
        startWindow.classList.add('anime');
        startWindow.addEventListener('animationend', () => {
            startWindow.remove();
            gameState.initStartGame();
        });
    }
});

canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    gameState.BOARD.handleClick(mouseX, mouseY);

    if (gameState.BOARD.endLevel) {
        gameState.initEndLevel();
        //gameState.level++;
        //gameState.initStartGame();
    }

    console.log("CLICK", gameState.BOARD.score);

});

canvas.addEventListener('mousemove', async (event) => {
    if (!gameState.BOARD || !gameState.isGameStarted) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;

    await gameState.BOARD.handleMouseMove(mouseX, mouseY);
});

canvas.addEventListener('mouseleave', async () => {
    if (!gameState.BOARD || !gameState.isGameStarted) return;
    await gameState.BOARD.clearHover();
});




//Инициализация игры
window.onload = () => {
    init();
}


console.log("TEST", Math.ceil((60 - 144) / 144));


