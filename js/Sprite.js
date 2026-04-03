class Sprite {
    static center = false
    static x = 0
    constructor({
        position,
        imageSrc,
        size
    }
    ) {
        this.position = position
        this.image = new Image()
        this.image.src = imageSrc,
            this.width = size.width
        this.height = size.height
        this.resize = size.resize
        this.resizeWidth = 0
        this.resizeHeight = 0
        this.center = size.center
    }

    draw() {
        if (!this.image) return
        if (this.resize) {
            //this.resizeWidth = (this.image.width * this.height) / this.image.height
            //this.resizeHeight = this.height
            const scale = Math.max(this.width / this.image.width, this.height / this.image.height)
            this.resizeWidth = this.image.width * scale
            this.resizeHeight = this.image.height * scale
        } else {
            this.resizeWidth = this.width
            this.resizeHeight = this.height
        }

        if (this.center) {
            this.x = -this.resizeWidth * 0.5 + this.width * 0.5
            this.x = (this.width - this.resizeWidth) / 2;
            this.position.y = (this.height - this.resizeHeight) / 2;
        } else {
            this.x = this.position.x
        }

        ctx.drawImage(this.image, this.x, this.position.y, this.resizeWidth, this.resizeHeight)
    }

    update() {
        this.draw()
    }
}