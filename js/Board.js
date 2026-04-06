// ...existing code...


class Board {
    constructor(tiles) {
        this.tiles = tiles;
        this.minX = Math.min(...this.tiles.map(t => t.x));
        this.maxX = Math.max(...this.tiles.map(t => t.x));
        this.minY = Math.min(...this.tiles.map(t => t.y));
        this.maxY = Math.max(...this.tiles.map(t => t.y));
        this.rendering = true
        this.selectedTile = null
        this.hoveredTile = null
        this.score = 0;
        this.endLevel = false;
    }

    static keyOf(x, y, z) {
        return `${x}|${y}|${z}`;
    }

    static shuffle(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = (Math.random() * (i + 1)) | 0;
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    static isFreeInState(tile, presentKeys) {
        const keyOf = Board.keyOf;

        const blockedAbove = presentKeys.has(keyOf(tile.x, tile.y, tile.z + 1));
        if (blockedAbove) return false;

        const leftBlocked = presentKeys.has(keyOf(tile.x - 1, tile.y, tile.z));
        const rightBlocked = presentKeys.has(keyOf(tile.x + 1, tile.y, tile.z));

        return !leftBlocked || !rightBlocked;
    }

    static generateSolvableAssignment(tiles, pairTypes, maxRestarts = 50) {
        const keyOf = Board.keyOf;
        const tileById = new Map(tiles.map(t => [t.id, t]));
        const ids = tiles.map(t => t.id);

        if (pairTypes.length * 2 !== tiles.length) {
            throw new Error('pairTypes должен содержать tiles.length / 2 элементов.');
        }

        const buildPresentKeys = (presentIds) => {
            const keys = new Set();
            for (const id of presentIds) {
                const t = tileById.get(id);
                keys.add(keyOf(t.x, t.y, t.z));
            }
            return keys;
        };

        for (let restart = 0; restart < maxRestarts; restart++) {
            const types = Board.shuffle([...pairTypes]);
            const assignment = new Map();
            const present = new Set(ids); // текущее состояние поля (что еще не "снято")

            const dfs = (step) => {
                if (step === types.length) return true;

                const presentKeys = buildPresentKeys(present);

                let freeIds = [...present].filter(id => {
                    const t = tileById.get(id);
                    return Board.isFreeInState(t, presentKeys);
                });

                if (freeIds.length < 2) return false;
                Board.shuffle(freeIds);

                const type = types[step];

                for (let i = 0; i < freeIds.length; i++) {
                    for (let j = i + 1; j < freeIds.length; j++) {
                        const aId = freeIds[i];
                        const bId = freeIds[j];

                        // назначаем пару и "снимаем" ее
                        assignment.set(aId, type);
                        assignment.set(bId, type);
                        present.delete(aId);
                        present.delete(bId);

                        if (dfs(step + 1)) return true;

                        // откат
                        present.add(aId);
                        present.add(bId);
                        assignment.delete(aId);
                        assignment.delete(bId);
                    }
                }

                return false;
            };

            if (dfs(0) && assignment.size === tiles.length) {
                return assignment;
            }
        }

        throw new Error('Не удалось сгенерировать решаемую раскладку. Увеличьте maxRestarts.');
    }

    // tileTypes = полный набор (как generateTileTypes(countTiles), где типы уже идут парами)
    generateAndApplySolvableTypes(tileTypes, maxRestarts = 1000) {
        if (this.tiles.length % 2 !== 0) {
            throw new Error('Количество плиток должно быть четным.');
        }

        console.log("TILES KIT", this.tiles.length, tileTypes.length);

        if (!Array.isArray(tileTypes) || tileTypes.length !== this.tiles.length) {
            throw new Error('tileTypes должен быть массивом длиной tiles.length.');
        }

        const pairTypes = [];
        for (let i = 0; i < tileTypes.length; i += 2) {
            pairTypes.push(tileTypes[i]);
        }

        const assignment = Board.generateSolvableAssignment(this.tiles, pairTypes, maxRestarts);

        this.tiles.forEach(tile => {
            tile.type = assignment.get(tile.id);
        });

        return assignment;
    }

    getActiveTiles() {
        return this.tiles.filter(t => !t.removed);
    }

    static buildPairTypesFromTiles(tiles) {
        const counts = new Map();
        for (const t of tiles) {
            counts.set(t.type, (counts.get(t.type) || 0) + 1);
        }

        const pairTypes = [];
        for (const [type, count] of counts.entries()) {
            if (count % 2 !== 0) {
                throw new Error(`Нечетное количество плиток типа "${type}"`);
            }
            for (let i = 0; i < count / 2; i++) {
                pairTypes.push(type);
            }
        }
        return pairTypes;
    }

    hasAvailableMoves() {
        const active = this.getActiveTiles();
        if (active.length < 2) return false;

        const presentKeys = new Set(
            active.map(t => Board.keyOf(t.x, t.y, t.z))
        );

        const freeTiles = active.filter(t => Board.isFreeInState(t, presentKeys));

        const freeByType = new Map();
        for (const t of freeTiles) {
            const n = (freeByType.get(t.type) || 0) + 1;
            if (n >= 2) return true;
            freeByType.set(t.type, n);
        }

        return false;
    }

    async shuffleRemaining({ onlyIfDeadEnd = false, maxRestarts = 300 } = {}) {
        if (this.rendering) return false;

        const active = this.getActiveTiles();
        if (active.length < 2) return false;

        if (onlyIfDeadEnd && this.hasAvailableMoves()) {
            return false;
        }

        const pairTypes = Board.buildPairTypesFromTiles(active);
        const assignment = Board.generateSolvableAssignment(active, pairTypes, maxRestarts);

        for (const tile of active) {
            tile.type = assignment.get(tile.id);
            tile.selected = false;
            tile.hovered = false;
        }

        this.selectedTile = null;
        this.hoveredTile = null;

        await this.updateBoard();
        return true;
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async renderBoard({ animate = false } = {}) {
        this.rendering = true;
        try {
            const orderedTiles = [...this.tiles]
                .filter(t => !t.removed)
                .sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x);

            // Для обычного update: сначала грузим всё, чтобы не было пустого кадра
            if (!animate) {
                await Promise.all(orderedTiles.map(tile => tile.ensureImageLoaded()));
            }

            ctx.clearRect(0, 0, canvas.width, canvas.height);
            background.draw();

            for (const tile of orderedTiles) {
                if (animate) {
                    await this.delay(tile.z * 10);
                }
                await tile.draw(ctx, this.minX, this.maxX, this.minY, this.maxY);
            }
        } finally {
            this.rendering = false;
        }
    }

    async loadBoard() {
        await this.renderBoard({ animate: true });
    }

    async updateBoard() {
        await this.renderBoard({ animate: false });
    }

    async resizeBoard(size) {
        this.tiles.forEach(tile => {
            tile.size = size;
            tile.width = tile.size * tile.propositions.x;
            tile.height = tile.size * tile.propositions.y;
        });
        await this.renderBoard({ animate: false });
    }

    getTile(x, y, z) {
        return this.tiles.find(t => !t.removed && t.x === x && t.y === y && t.z === z) || null;
    }

    isPointInTile(tile, x, y) {
        const tileX = tile.drawX;
        const tileY = tile.drawY;

        // Убираем прозрачные/декоративные края спрайта из зоны клика
        const padLeft = 6;
        const padRight = 10;
        const padTop = 6;
        const padBottom = 4;

        return (
            x >= tileX + padLeft &&
            x <= tileX + tile.width - padRight &&
            y >= tileY + padTop &&
            y <= tileY + tile.height - padBottom
        );
    }


    getTileAtPosition(x, y) {
        const sorted = [...this.tiles]
            .filter(t => !t.removed)
            .sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x);

        // Ищем сверху вниз первую СВОБОДНУЮ плитку под курсором
        for (let i = sorted.length - 1; i >= 0; i--) {
            const tile = sorted[i];
            if (this.isPointInTile(tile, x, y) && this.isTileFree(tile)) {
                return tile;
            }
        }

        return null;
    }

    exists(x, y, z) {
        return !!this.getTile(x, y, z);
    }

    isTileFree(tile) {

        const blockedAbove = this.exists(tile.x, tile.y, tile.z + 1);
        if (blockedAbove) return false;

        const leftBlocked = this.exists(tile.x - 1, tile.y, tile.z);
        const rightBlocked = this.exists(tile.x + 1, tile.y, tile.z);

        return !leftBlocked || !rightBlocked;
    }

    async handleMouseMove(mouseX, mouseY) {
        if (this.rendering) return;

        const nextTile = this.getTileAtPosition(mouseX, mouseY); // у вас тут только свободные плитки
        if (nextTile === this.hoveredTile) return; // ничего не изменилось

        if (this.hoveredTile && this.hoveredTile !== this.selectedTile) {
            this.hoveredTile.hovered = false;
        }

        this.hoveredTile = null;

        if (nextTile && nextTile !== this.selectedTile) {
            nextTile.hovered = true;
            this.hoveredTile = nextTile;
        }

        await this.updateBoard();
    }

    async clearHover() {
        if (this.rendering) return;
        if (!this.hoveredTile) return;

        if (this.hoveredTile !== this.selectedTile) {
            this.hoveredTile.hovered = false;
        }
        this.hoveredTile = null;

        await this.updateBoard();
    }

    async handleClick(mouseX, mouseY) {
        if (this.rendering) return;

        const tile = this.getTileAtPosition(mouseX, mouseY);
        if (!tile) return;

        if (!this.selectedTile) {
            tile.selected = true;
            this.selectedTile = tile;
            if (tile.hovered) tile.hovered = false;
            await this.updateBoard();
            return;
        }

        if (tile === this.selectedTile) {
            tile.selected = false;
            this.selectedTile = null;
            await this.updateBoard();
            return;
        }

        if (tile.type === this.selectedTile.type) {
            tile.removed = true;
            this.selectedTile.removed = true;
            this.score += 2; // Увеличиваем счет за каждую пару

            console.log("SCORE", this.tiles.length);

            if ( this.score >=  this.tiles.length){
                this.endLevel = true;
            }

            if (this.hoveredTile === tile || this.hoveredTile === this.selectedTile) {
                this.hoveredTile = null;
            }

            this.selectedTile = null;
            await this.updateBoard();

            // автоподмешивание при тупике
            if (this.getActiveTiles().length > 0 && !this.hasAvailableMoves()) {
                await this.shuffleRemaining({ onlyIfDeadEnd: true, maxRestarts: 800 });
            }
        } else {
            this.selectedTile.selected = false;
            this.selectedTile = null;
            await this.updateBoard();
        }
    }


    
}