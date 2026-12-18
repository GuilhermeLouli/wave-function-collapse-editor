//TODO add frequency to each tile, also to each rotated tile
//So I can say a left-asset can appear 80% more than a right-asset, or something like that

import { RuleComponent } from "./rule.js"

export class TileComponent {

    static tiles = []

    static init() {
        this.$optionsGroup = document.getElementById("optionsGroup");
        this.$preview = document.getElementById("preview");

        this.$preview.addEventListener('contextmenu', (event) => {
            event.preventDefault();
        });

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
        tile.$container.remove();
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
            const orientations = tile.getOrientationRules();
            orientations.forEach(orientation => {
                rules.push({
                    tileIndex: index,
                    rotation: orientation.rotation,
                    rules: orientation.rules
                });
            });
        });

        return {
            tileImages: images,
            rules
        };
    }
}


class Tile {

    static COLORS = [
        "#ffffff",
        "#ff0000", "#00ff1a", "#0000ff",
        "#ff00ff", "#ffff00", "#00ffff",
        "#ff8000", "#33aa00", "#0080ff",
        "#ff0080", "#ccff00", "#8000ff",
        "#000000", "#808080", "#804000"
    ];

    constructor(id, container, imageSource) {
        this.id = id;
        this.$container = container;
        this.imageSource = imageSource;
    }

    static createSideButtons(count, position) {
        const $container = document.createElement("div");
        $container.classList.add("side-buttons", position);

        for (let i = 0; i < count; i++) $container.appendChild(this.createColorButton());

        if (count === 1) $container.classList.add("single");

        return $container;
    }

    static createColorButton() {
        const $button = document.createElement("button");
        $button.classList.add("side-button");

        $button.dataset.colorIndex = "0";
        $button.style.backgroundColor = this.COLORS[0];
        $button.style.color = this.getTextColor(this.COLORS[0]);
        $button.textContent = "0";

        $button.addEventListener("mousedown", (event) => this.onColorButtonClick(event, $button));
        $button.oncontextmenu = e => e.preventDefault();

        return $button;
    }

    static onColorButtonClick(event, $button) {
        event.preventDefault();

        let currentColorIndex = parseInt($button.dataset.colorIndex, 10);
        let newColorIndex = (event.button === 2) ? (currentColorIndex - 1 + this.COLORS.length) % this.COLORS.length : (currentColorIndex + 1) % this.COLORS.length;

        $button.dataset.colorIndex = String(newColorIndex);
        $button.style.backgroundColor = this.COLORS[newColorIndex];
        $button.style.color = this.getTextColor(this.COLORS[newColorIndex]);
        $button.textContent = newColorIndex;

        RuleComponent.showRulesChanged();
    }

    static toggleRotatedImage($content, imageSource, angle, $button) {
        const id = `rotated-${angle}`;
        const $rotatedImage = $content.querySelector(`[data-rotate-id="${id}"]`);
        if ($rotatedImage) {
            $rotatedImage.parentElement.remove();
            $button.classList.remove("active-rotation");

            RuleComponent.showRulesChanged();
            return;
        }

        this.addRotatedImage($content, imageSource, angle, id, $button);
        const $wrappers = Array.from($content.querySelectorAll(".preview-wrapper:has([data-rotate-id])"));

        $wrappers.sort((a, b) => { //Keep rotated images in order, even if added in random order
            const angleA = parseInt(a.querySelector("[data-rotate-id]").dataset.rotateId.replace("rotated-", ""));
            const angleB = parseInt(b.querySelector("[data-rotate-id]").dataset.rotateId.replace("rotated-", ""));
            return angleA - angleB;
        });

        $wrappers.forEach($wrapper => $content.appendChild($wrapper));

        RuleComponent.showRulesChanged();
    }

    static addRotatedImage($content, imageSource, angle, id, $button) {
        const $rotatedImage = document.createElement("img");
        $rotatedImage.src = imageSource;
        $rotatedImage.classList.add("rotated-image");
        $rotatedImage.dataset.rotateId = id;
        $rotatedImage.style.transform = `rotate(${angle}deg)`;

        const $wrapper = document.createElement("div");
        $wrapper.classList.add("preview-wrapper");
        $wrapper.appendChild($rotatedImage);

        $content.appendChild($wrapper);
        $button.classList.add("active-rotation");
    }

    static getTextColor(hex) {
        const r = parseInt(hex.substr(1, 2), 16);
        const g = parseInt(hex.substr(3, 2), 16);
        const b = parseInt(hex.substr(5, 2), 16);

        //Perceived brightness
        return ((r * 299 + g * 587 + b * 114) / 1000) > 150
            ? "black"
            : "white";
    }

    static rotateClockwise(sides, steps) {
        steps = steps % 4; //Number of directions
        const rotatedSides = sides.slice();
        for (let i = 0; i < steps; i++) {
            const temp = rotatedSides[0];
            rotatedSides[0] = rotatedSides[3]; // Left → Top
            rotatedSides[3] = rotatedSides[2]; // Bottom → Left
            rotatedSides[2] = rotatedSides[1]; // Right → Bottom
            rotatedSides[1] = temp;     // Top → Right
        }
        return rotatedSides;
    }

    updateSideButtons(count) {
        const $wrapper = this.$container.querySelector(".preview-wrapper");
        if (!$wrapper) return;

        $wrapper.querySelectorAll(".side-buttons").forEach($sideButton => $sideButton.remove());

        $wrapper.appendChild(Tile.createSideButtons(count, "side-top"));
        $wrapper.appendChild(Tile.createSideButtons(count, "side-bottom"));
        $wrapper.appendChild(Tile.createSideButtons(count, "side-left"));
        $wrapper.appendChild(Tile.createSideButtons(count, "side-right"));
    }

    getOrientationRules() {
        const sides = this.getSides();
        const orientations = [];
        orientations.push({ rotation: 0, rules: sides.slice() }); // 0°

        const angles = [90, 180, 270];
        for (const angle of angles) {
            if (!this.$container.querySelector(`[data-rotate-id="rotated-${angle}"]`)) continue; //exists?

            const steps = angle / 90;
            const rotated = Tile.rotateClockwise(sides, steps);

            orientations.push({ rotation: angle, rules: rotated });
        }

        return orientations;
    }

    getSides() {
        const $wrapper = this.$container.querySelector(".preview-wrapper");

        let top = Array.from($wrapper.querySelectorAll(".side-top .side-button"));
        let right = Array.from($wrapper.querySelectorAll(".side-right .side-button"));
        let bottom = Array.from($wrapper.querySelectorAll(".side-bottom .side-button")).reverse(); // FIX
        let left = Array.from($wrapper.querySelectorAll(".side-left .side-button")).reverse();     // FIX

        const convert = side => side
            .map($button => String.fromCharCode(65 + parseInt($button.dataset.colorIndex))) // 0->A, 1->B ... 15->P
            .join("");

        return [convert(top), convert(right), convert(bottom), convert(left)]; //Example: ["AA", "BB", "CC", "DD"]
    }
}
