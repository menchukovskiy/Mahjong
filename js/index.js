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

    initStartGame() {
        // Инициализация игрового процесса.
        this.isGameStarted = true;
        const currentLevel = gameMaps.find(level => level.level === this.level);
        if (currentLevel) {
            // Инициализация уровня
            
            this.countTiles = currentLevel.countTiles //Получаем количество плиток для текущего уровня
            this.tilesKit = generateTileTypes(this.countTiles) //Генерируем набор плиток для текущего уровня
            console.log(this.tilesKit)
        }

    }
}

//Функции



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
window.addEventListener('resize', () => {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    background.width = canvas.width;
    background.height = canvas.height;
    background.update();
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


//Инициализация игры
window.onload = () => {
    init();
}


