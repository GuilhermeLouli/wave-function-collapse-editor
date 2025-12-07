export class TileComponent {

    static COLORS = [
        "#ffffff",
        "#ff0000", "#00ff1a", "#0000ff",
        "#ff00ff", "#ffff00", "#00ffff",
        "#ff8000", "#33aa00", "#0080ff",
        "#ff0080", "#ccff00", "#8000ff",
        "#000000", "#808080", "#804000"
    ];

    static init() {
        this.optionsGroup = document.getElementById("optionsGroup");
        this.previewContainer = document.getElementById("previewContainer");

        this.tiles = [];

        this.optionsGroup.addEventListener("change", () => {
            const option = this.getOptionsPerSide();
            this.tiles.forEach(t => t.updateSideButtons(option));
        });
    }

    static getOptionsPerSide() {
        const element = document.querySelector('input[name="option"]:checked');
        return element ? parseInt(element.value, 10) : 1;
    }

    static addTile(imgSrc) {
        const option = this.getOptionsPerSide();

        const content = this.createPreviewContent();
        const leftButtons = this.createRotationButtons(content, imgSrc);
        const wrapper = this.createTileWrapper(imgSrc, option);

        content.appendChild(leftButtons);
        content.appendChild(wrapper);
        this.previewContainer.appendChild(content);

        this.tiles.push(new Tile(content, imgSrc));
    }

    static createPreviewContent() {
        const content = document.createElement("div");
        content.classList.add("preview-content");
        return content;
    }

    static createRotationButtons(content, imgSrc) {
        const box = document.createElement("div");
        box.classList.add("preview-right-buttons");

        box.appendChild(this.createRotationButton(content, imgSrc, 90))
        box.appendChild(this.createRotationButton(content, imgSrc, 180))
        box.appendChild(this.createRotationButton(content, imgSrc, 270))

        return box;
    }

    static createRotationButton(content, imgSrc, angle) {
        const btn = document.createElement("button");
        btn.classList.add("right-btn");
        btn.textContent = `Rotate ${angle}°`;
        btn.addEventListener("click", () => Tile.toggleRotatedImage(content, imgSrc, angle, btn));
        return btn;
    }

    static createTileWrapper(imgSrc, option) {
        const wrapper = document.createElement("div");
        wrapper.classList.add("preview-wrapper");

        const img = document.createElement("img");
        img.src = imgSrc;
        img.classList.add("preview-image");

        wrapper.appendChild(img);
        wrapper.appendChild(Tile.createSideButtons(option, "side-top"));
        wrapper.appendChild(Tile.createSideButtons(option, "side-bottom"));
        wrapper.appendChild(Tile.createSideButtons(option, "side-left"));
        wrapper.appendChild(Tile.createSideButtons(option, "side-right"));

        return wrapper;
    }

    static exportRules() {
        return this.tiles.map(tile => tile.getRule());
    }



}


class Tile {
    constructor(contentEl, imgSrc) {
        this.contentEl = contentEl;
        this.imgSrc = imgSrc;
    }

    static createSideButtons(count, position) {
        const container = document.createElement("div");
        container.classList.add("side-buttons", position);

        for (let i = 0; i < count; i++) container.appendChild(this.createColorButton());

        if (count === 1) container.classList.add("single");

        return container;
    }

    static createColorButton() {
        const btn = document.createElement("button");
        btn.classList.add("side-button");

        btn.dataset.colorIndex = "0";
        btn.style.backgroundColor = TileComponent.COLORS[0];
        btn.style.color = this.getTextColor(TileComponent.COLORS[0]);
        btn.textContent = "0";

        btn.addEventListener("mousedown", (e) => this.onColorButtonClick(e, btn));
        btn.oncontextmenu = e => e.preventDefault();

        return btn;
    }

    static onColorButtonClick(e, btn) {
        e.preventDefault();

        let index = parseInt(btn.dataset.colorIndex, 10);
        const max = TileComponent.COLORS.length;

        index = (e.button === 2)
            ? (index - 1 + max) % max
            : (index + 1) % max;

        btn.dataset.colorIndex = String(index);
        btn.style.backgroundColor = TileComponent.COLORS[index];
        btn.style.color = this.getTextColor(TileComponent.COLORS[index]);
        btn.textContent = index;
    }

    updateSideButtons(count) {
        const wrapper = this.contentEl.querySelector(".preview-wrapper");
        if (!wrapper) return;

        this.removeExistingSideButtons(wrapper);
        this.addNewSideButtons(wrapper, count);
    }

    removeExistingSideButtons(wrapper) {
        wrapper.querySelectorAll(".side-buttons").forEach(el => el.remove());
    }

    addNewSideButtons(wrapper, count) {
        wrapper.appendChild(Tile.createSideButtons(count, "side-top"));
        wrapper.appendChild(Tile.createSideButtons(count, "side-bottom"));
        wrapper.appendChild(Tile.createSideButtons(count, "side-left"));
        wrapper.appendChild(Tile.createSideButtons(count, "side-right"));
    }

    getRule() {
        const wrapper = this.contentEl.querySelector(".preview-wrapper");
        const sides = [
            wrapper.querySelector(".side-top"),
            wrapper.querySelector(".side-right"),
            wrapper.querySelector(".side-bottom"),
            wrapper.querySelector(".side-left")
        ];

        // Convert each side into a string of color indexes
        const values = sides.map(side => {
            const buttons = [...side.querySelectorAll(".side-button")];
            return buttons.map(btn => btn.dataset.colorIndex).join("");
        });

        return {
            image: this.imgSrc,
            rules: values   // [top, right, bottom, left]
        };
    }

    static toggleRotatedImage(content, src, angle, btn) {
        const id = `rotated-${angle}`;
        const existing = content.querySelector(`[data-rotate-id="${id}"]`);

        if (existing) return this.removeRotatedImage(existing, btn);

        this.addRotatedImage(content, src, angle, id, btn);
    }

    static removeRotatedImage(existing, btn) {
        existing.parentElement.remove();
        btn.classList.remove("active-rotation");
    }

    static addRotatedImage(content, src, angle, id, btn) {
        const rotated = document.createElement("img");
        rotated.src = src;
        rotated.classList.add("rotated-image");
        rotated.dataset.rotateId = id;
        rotated.style.transform = `rotate(${angle}deg)`;

        const wrapper = document.createElement("div");
        wrapper.classList.add("preview-wrapper");
        wrapper.appendChild(rotated);

        content.appendChild(wrapper);
        btn.classList.add("active-rotation");
    }

    static getTextColor(hex) {
        const r = parseInt(hex.substr(1, 2), 16);
        const g = parseInt(hex.substr(3, 2), 16);
        const b = parseInt(hex.substr(5, 2), 16);

        return (r * 299 + g * 587 + b * 114) / 1000 > 150
            ? "black"
            : "white";
    }
}
