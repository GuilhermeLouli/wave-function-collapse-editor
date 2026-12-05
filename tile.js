//TODO add frequency to each tile, also to each rotated tile
//So I can say a left-asset can appear 80% more than a right-asset, or something like that

import { RuleComponent } from "./rule.js"

export class TileComponent {

    static COLORS = [
        "#ffffff",
        "#ff0000", "#00ff1a", "#0000ff",
        "#ff00ff", "#ffff00", "#00ffff",
        "#ff8000", "#33aa00", "#0080ff",
        "#ff0080", "#ccff00", "#8000ff",
        "#000000", "#808080", "#804000"
    ];

    static tiles = []

    static init() {
        this.$optionsGroup = document.getElementById("optionsGroup");
        this.$preview = document.getElementById("preview");

        if (this.tiles.length == 0) this.$preview.innerHTML = "<text>No images selected.</text>"
        this.$optionsGroup.addEventListener("change", () => this.changeOptionCount());
    }

    static changeOptionCount() {
        const $option = this.getOptionsPerSide();
        this.tiles.forEach(t => t.updateSideButtons($option));
    }

    static getOptionsPerSide() {
        const $element = document.querySelector('input[name="option"]:checked');
        if (this.tiles.length > 0) RuleComponent.showRulesChanged();
        return $element ? parseInt($element.value, 10) : 1;
    }

    static addTile(id, imageSource, imgName) {
        const $option = this.getOptionsPerSide();
        const $wrapper = this.createTileWrapper(imageSource, $option);
        const $content = this.createPreviewContent();
        const $leftButtons = this.createRotationButtons($content, imageSource);
        $content.appendChild($leftButtons);
        $content.appendChild($wrapper);

        const $name = this.createPreviewName(imgName);
        const $container = this.createPreviewContainer($name, $content);
        $container.appendChild($name);
        $container.appendChild($content);

        if (this.tiles.length == 0) this.$preview.innerHTML = ""
        this.$preview.appendChild($container);
        this.tiles.push(new Tile(id, $container, imageSource));

        RuleComponent.showRulesChanged();
    }

    static removeTile(id) {
        const index = this.tiles.findIndex(tile => tile.id === id);
        const tile = this.tiles[index];
        tile.container.remove();
        this.tiles.splice(index, 1);

        if (this.tiles.length == 0) {
            this.$preview.innerHTML = "<text>No images selected.</text>"
            RuleComponent.hideChanged();
        }
    }

    static createPreviewName(imageName) {
        const $name = document.createElement("text");
        $name.classList.add("preview-name");
        $name.textContent = imageName;
        return $name;
    }

    static createPreviewContent() {
        const $content = document.createElement("div");
        $content.classList.add("preview-content");
        return $content;
    }

    static createPreviewContainer() {
        const $container = document.createElement("div");
        $container.classList.add("preview-container");
        return $container;
    }

    static createRotationButtons($content, imageSource) {
        const $box = document.createElement("div");
        $box.classList.add("preview-right-buttons");

        $box.appendChild(this.createRotationButton($content, imageSource, 90))
        $box.appendChild(this.createRotationButton($content, imageSource, 180))
        $box.appendChild(this.createRotationButton($content, imageSource, 270))

        return $box;
    }

    static createRotationButton($content, imageSource, angle) {
        const $button = document.createElement("button");
        $button.classList.add("right-btn");
        $button.textContent = `Rotate ${angle}°`;
        $button.addEventListener("click", () => Tile.toggleRotatedImage($content, imageSource, angle, $button));
        return $button;
    }

    static createTileWrapper(imageSource, $option) {
        const $wrapper = document.createElement("div");
        $wrapper.classList.add("preview-wrapper");

        const $image = document.createElement("img");
        $image.src = imageSource;
        $image.classList.add("preview-image");

        $wrapper.appendChild($image);
        $wrapper.appendChild(Tile.createSideButtons($option, "side-top"));
        $wrapper.appendChild(Tile.createSideButtons($option, "side-bottom"));
        $wrapper.appendChild(Tile.createSideButtons($option, "side-left"));
        $wrapper.appendChild(Tile.createSideButtons($option, "side-right"));

        return $wrapper;
    }

    static exportRules() {
        const images = this.tiles.map(t => t.imageSource);
        const rules = [];

        this.tiles.forEach((tile, index) => {
            const variants = tile.getRuleVariants();
            variants.forEach(v => {
                rules.push({
                    tileIndex: index,
                    rotation: v.rotation,
                    rules: v.rules
                });
            });
        });

        return {
            tileImages: images,
            rules
        };
    }

    static rotateClockwise(sides, steps) {
        steps = steps % 4;
        const res = sides.slice();
        for (let i = 0; i < steps; i++) {
            const t = res[0];
            res[0] = res[3];
            res[3] = res[2];
            res[2] = res[1];
            res[1] = t;
        }
        return res;
    }

    static indexToLetter(index) {
        return String.fromCharCode(65 + index); // 0->A, 1->B ... 15->P
    }

}


class Tile {
    constructor(id, container, imageSource) {
        this.id = id;
        this.container = container;
        this.imageSource = imageSource;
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

        RuleComponent.showRulesChanged();
    }

    updateSideButtons(count) {
        const wrapper = this.container.querySelector(".preview-wrapper");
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

    getRuleVariants() {
        const base = this.getBaseSides(); // already letters
        const variants = [];

        // 0°
        variants.push({
            rotation: 0,
            rules: base.slice()
        });

        // check 90, 180, 270 buttons
        const angles = [90, 180, 270];
        for (const angle of angles) {
            const id = `rotated-${angle}`;
            const exists = !!this.container.querySelector(`[data-rotate-id="${id}"]`);
            if (!exists) continue;

            const steps = angle / 90;

            const rotated = TileComponent.rotateClockwise(base, steps);

            variants.push({
                rotation: angle,
                rules: rotated
            });
        }

        return variants;
    }


    getBaseSides() {
        const wrapper = this.container.querySelector(".preview-wrapper");

        let top = wrapper.querySelectorAll(".side-top .side-button");
        let right = wrapper.querySelectorAll(".side-right .side-button");
        let bottom = wrapper.querySelectorAll(".side-bottom .side-button");
        let left = wrapper.querySelectorAll(".side-left .side-button");

        // Convert NodeLists to arrays
        top = Array.from(top);
        right = Array.from(right);
        bottom = Array.from(bottom).reverse(); // FIX
        left = Array.from(left).reverse();     // FIX

        const convert = side => side.map(btn => TileComponent.indexToLetter(parseInt(btn.dataset.colorIndex))).join("");

        return [
            convert(top),
            convert(right),
            convert(bottom),
            convert(left)
        ];
    }

    static toggleRotatedImage(content, src, angle, btn) {
        const id = `rotated-${angle}`;
        const existing = content.querySelector(`[data-rotate-id="${id}"]`);
        if (existing) {
            RuleComponent.showRulesChanged();
            return this.removeRotatedImage(existing, btn);
        }

        this.addRotatedImage(content, src, angle, id, btn);
        const wrappers = Array.from(content.querySelectorAll(".preview-wrapper:has([data-rotate-id])"));

        wrappers.sort((a, b) => {
            const angleA = parseInt(a.querySelector("[data-rotate-id]").dataset.rotateId.replace("rotated-", ""));
            const angleB = parseInt(b.querySelector("[data-rotate-id]").dataset.rotateId.replace("rotated-", ""));
            return angleA - angleB;
        });

        wrappers.forEach(wrapper => content.appendChild(wrapper));

        RuleComponent.showRulesChanged();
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
