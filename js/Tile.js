class Tile {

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

    draw() {
        if (this.removed) return;

        this.img = './assets/tiles/';
        if (this.selected) {
            this.img += 'selected/';
        } else if (this.hovered) {
            this.img += 'hovered/';
        } else {
            this.img += 'default/';
        }
        
        this.img += `${this.type}.png`;
        
    }

}
