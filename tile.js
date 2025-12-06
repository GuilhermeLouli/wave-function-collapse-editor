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

        if (!this.previewContainer || !this.optionsGroup) {
            console.warn("TileComponent.init: DOM nodes missing, retrying...");
            setTimeout(() => this.init(), 50);
            return;
        }

        this.optionsGroup.addEventListener("change", () => {
            const option = this.getOptionsPerSide();
            this.tiles.forEach(t => t.updateSideButtons(option));
        });
    }

    // BACK TO RADIO MODE
    static getOptionsPerSide() {
        const el = document.querySelector('input[name="option"]:checked');
        if (!el) return 1;
        return parseInt(el.value, 10);
    }

    static addTile(imgSrc) {
        if (!this.previewContainer) {
            console.warn("TileComponent.addTile: previewContainer not ready, retrying...");
            setTimeout(() => this.addTile(imgSrc), 30);
            return;
        }

        const option = this.getOptionsPerSide();

        // The main preview box
        const content = document.createElement("div");
        content.classList.add("preview-content");

        // Rotation buttons (kept your CSS class names)
        const leftButtons = document.createElement("div");
        leftButtons.classList.add("preview-right-buttons");

        [90, 180, 270].forEach(angle => {
            const btn = document.createElement("button");
            btn.classList.add("right-btn");
            btn.textContent = `Rotate ${angle}°`;

            btn.addEventListener("click", () => {
                Tile.toggleRotatedImage(content, imgSrc, angle, btn);
            });

            leftButtons.appendChild(btn);
        });

        content.appendChild(leftButtons);

        // Wrapper for the image and side buttons
        const wrapper = document.createElement("div");
        wrapper.classList.add("preview-wrapper");

        const img = document.createElement("img");
        img.src = imgSrc;
        img.classList.add("preview-image");
        wrapper.appendChild(img);

        // side button groups
        wrapper.appendChild(Tile.createSideButtons(option, "side-top"));
        wrapper.appendChild(Tile.createSideButtons(option, "side-bottom"));
        wrapper.appendChild(Tile.createSideButtons(option, "side-left"));
        wrapper.appendChild(Tile.createSideButtons(option, "side-right"));

        content.appendChild(wrapper);

        // Append to the tile manager (previewContainer)
        this.previewContainer.appendChild(content);

        // ALSO add it to the list visually below
        const tileListItem = document.createElement("div");
        tileListItem.classList.add("tile-list-item");
        tileListItem.textContent = imgSrc.split("/").pop(); // filename

        const tileObj = new Tile(content, imgSrc);
        this.tiles.push(tileObj);
    }
}

/* -----------------------------
   Tile instance helper class
------------------------------ */

class Tile {
    constructor(contentEl, imgSrc) {
        this.contentEl = contentEl;
        this.imgSrc = imgSrc;
    }

    static createSideButtons(count, position) {
        const container = document.createElement("div");
        container.classList.add("side-buttons", position);

        for (let i = 0; i < count; i++) {
            const btn = document.createElement("button");
            btn.classList.add("side-button");

            btn.dataset.colorIndex = "0";
            btn.style.backgroundColor = TileComponent.COLORS[0];
            btn.style.color = Tile.getTextColor(TileComponent.COLORS[0]);
            btn.textContent = "0";

            btn.addEventListener("mousedown", (e) => {
                e.preventDefault();
                let index = parseInt(btn.dataset.colorIndex, 10);

                if (e.button === 2)
                    index = (index - 1 + TileComponent.COLORS.length) % TileComponent.COLORS.length;
                else
                    index = (index + 1) % TileComponent.COLORS.length;

                btn.dataset.colorIndex = String(index);
                btn.style.backgroundColor = TileComponent.COLORS[index];
                btn.style.color = Tile.getTextColor(TileComponent.COLORS[index]);
                btn.textContent = index;
            });

            btn.oncontextmenu = e => e.preventDefault();
            container.appendChild(btn);
        }

        if (count === 1) container.classList.add("single");
        return container;
    }

    updateSideButtons(count) {
        const wrapper = this.contentEl.querySelector(".preview-wrapper");
        if (!wrapper) return;

        wrapper.querySelectorAll(".side-buttons").forEach(el => el.remove());

        wrapper.appendChild(Tile.createSideButtons(count, "side-top"));
        wrapper.appendChild(Tile.createSideButtons(count, "side-bottom"));
        wrapper.appendChild(Tile.createSideButtons(count, "side-left"));
        wrapper.appendChild(Tile.createSideButtons(count, "side-right"));
    }

    static toggleRotatedImage(content, src, angle, btn) {
        const id = "rotated-" + angle;
        const existing = content.querySelector(`[data-rotate-id="${id}"]`);

        if (existing) {
            existing.parentElement.remove();
            btn.classList.remove("active-rotation");
            return;
        }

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
        return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? "black" : "white";
    }
}
