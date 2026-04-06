class Tile {


    static imageCache = new Map();
    static imagePromises = new Map();

    propositions = {
        x: 1,
        y: 1.5
    }
    img;

    constructor({ id, x, y, z, type, size }) {
        this.id = id;

        // размер
        this.size = size;
        this.width = size * this.propositions.x;
        this.height = size * this.propositions.y;

        // позиция
        this.x = x;
        this.y = y;
        this.z = z;

        // логика
        this.type = type;
        this.removed = false;

        // состояние UI
        this.selected = false;
        this.hovered = false;
    }

    getImagePath() {
        let path = './assets/tiles/';
        if (this.selected) path += 'selected/';
        else if (this.hovered) path += 'hovered/';
        else path += 'default/';
        return `${path}${this.type}.png`;
    }

    async ensureImageLoaded() {
        const path = this.getImagePath();
        await Tile.loadImage(path);
    }

    static loadImage(path) {
        if (Tile.imageCache.has(path)) return Promise.resolve(Tile.imageCache.get(path));
        if (Tile.imagePromises.has(path)) return Tile.imagePromises.get(path);

        const p = new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                Tile.imageCache.set(path, img);
                Tile.imagePromises.delete(path);
                resolve(img);
            };
            img.onerror = reject;
            img.src = path;
        });

        Tile.imagePromises.set(path, p);
        return p;
    }

    async draw(ctx, minX, maxX, minY, maxY) {
        if (this.removed) return;

        const sceneWidth = (maxX - minX + 1) * this.width;
        const sceneHeight = (maxY - minY + 1) * this.height;
        const offsetX = (canvas.width - sceneWidth) / 2;
        const offsetY = (canvas.height - sceneHeight) / 2;

        this.drawX = this.x * this.width + offsetX - this.z * 5;
        this.drawY = this.y * this.height - this.z * 10 + offsetY;

        const path = this.getImagePath();
        const img = await Tile.loadImage(path);
        ctx.drawImage(img, this.drawX, this.drawY, this.width, this.height);
    }

    

    /*draw(ctx, minX, maxX, minY, maxY) {
        if (this.removed) return;

        this.img = './assets/tiles/';
        if (this.selected) {
            this.img += 'selected/';
        } else if (this.hovered) {
            this.img += 'hovered/';
        } else {
            this.img += 'default/';
        }

        const sceneWidth = (maxX - minX + 1) * this.width;
        const sceneHeight = (maxY - minY + 1) * this.height;
        const offsetX = (canvas.width - sceneWidth) / 2;
        const offsetY = (canvas.height - sceneHeight) / 2;

        this.img += `${this.type}.png`;
        const cover = new Image()
        cover.src = this.img


        this.drawX = this.x * this.width + offsetX - this.z * 5;
        this.drawY = this.y * this.height - this.z * 10 + offsetY;


        //this.x = this.x * this.width + offsetX;
        //this.y = this.y * this.height - this.z * 10 + offsetY; // Смещение по высоте в зависимости от уровня


        cover.onload = () => {
           ctx.drawImage(cover, this.drawX, this.drawY, this.width, this.height) 
        }

    }*/

}
