import { ExportComponent } from "./export.js";
import { RuleComponent } from "./rule.js"

export class WFCComponent {

    static init() {
        this.$wfcButton = document.getElementById("wfcButton");
        this.$tileSizeInput = document.getElementById("wfcTileSize");
        this.$gridWidthInput = document.getElementById("wfcGridWidth");
        this.$gridHeightInput = document.getElementById("wfcGridHeight");
        this.$imageWidthInput = document.getElementById("wfcImageWidth");
        this.$imageHeightInput = document.getElementById("wfcImageHeight");
        this.$aspectWidthInput = document.getElementById("wfcAspectWidth");
        this.$aspectHeightInput = document.getElementById("wfcAspectHeight");
        this.$canvas = document.getElementById("wfcCanvas");

        this.tileSizeValue = parseInt(this.$tileSizeInput.value) || 0;
        this.gridWidthValue = parseInt(this.$gridWidthInput.value) || 0;
        this.gridHeightValue = parseInt(this.$gridHeightInput.value) || 0;
        this.$canvas.style.display = "none";

        this.$tileSizeInput.addEventListener("input", () => {
            this.tileSizeValue = parseInt(this.$tileSizeInput.value) || 0
            this.recalculateOutput();
        });
        this.$gridWidthInput.addEventListener("input", () => {
            this.gridWidthValue = parseInt(this.$gridWidthInput.value) || 0
            this.recalculateOutput();
        });
        this.$gridHeightInput.addEventListener("input", () => {
            this.gridHeightValue = parseInt(this.$gridHeightInput.value) || 0
            this.recalculateOutput();
        });
        this.$wfcButton.addEventListener("click", () => this.render());
    }

    static recalculateOutput() {
        if (this.tileSizeValue == 0 || this.gridWidthValue == 0 || this.gridHeightValue == 0) {
            this.$imageWidthInput.value = ""
            this.$imageHeightInput.value = ""
            this.$aspectWidthInput.value = ""
            this.$aspectHeightInput.value = ""

            ExportComponent.render();
            return;
        }

        const imageWidth = this.tileSizeValue * this.gridWidthValue;
        const imageHeight = this.tileSizeValue * this.gridHeightValue;

        this.$imageWidthInput.value = imageWidth;
        this.$imageHeightInput.value = imageHeight;

        const gcd = (a, b) => b === 0 ? a : gcd(b, a % b); //greatest common divisor
        const divisor = gcd(imageWidth, imageHeight);
        this.$aspectWidthInput.value = imageWidth / divisor;
        this.$aspectHeightInput.value = imageHeight / divisor;

        ExportComponent.render();
    }

    static async render() {
        const tileSize = parseInt(this.$tileSizeInput.value);
        if (isNaN(tileSize) || tileSize == 0) return;

        const wfc = this.generate();
        if (wfc == null) return;

        const $context = this.getContext(tileSize);
        const images = await this.preloadImages();

        for (let y = 0; y < this.gridHeightValue; y++) {
            for (let x = 0; x < this.gridWidthValue; x++) {

                const cell = wfc.grid[y * this.gridWidthValue + x];
                const tileID = [...cell.possible][0];
                const [tileIndex, orientation] = tileID.split(":").map(Number);
                const image = images[tileIndex];

                $context.save();
                $context.translate(x * tileSize + tileSize / 2, y * tileSize + tileSize / 2);
                $context.rotate((Math.PI / 180) * orientation);
                $context.drawImage(image, -tileSize / 2, -tileSize / 2, tileSize, tileSize);
                $context.restore();
            }
        }
    }

    static getContext(tileSize) {
        this.$canvas.style.display = "block";
        this.$canvas.width = this.gridWidthValue * tileSize;
        this.$canvas.height = this.gridHeightValue * tileSize;

        const $context = this.$canvas.getContext("2d");
        $context.clearRect(0, 0, this.$canvas.width, this.$canvas.height);
        return $context;
    }

    static async preloadImages() {
        return Promise.all(
            RuleComponent.rules.tileImages.map(src => {
                const image = new Image();
                image.src = src;
                return new Promise(resolve => image.onload = () => resolve(image));
            })
        );
    }
    static generate() {
        let wfc;
        let retries = 0;

        while (retries < 10000) {
            wfc = new WFC(this.gridWidthValue, this.gridHeightValue, RuleComponent.adjacency);
            if (wfc.run()) return wfc;
            retries++;
        }

        alert("Failed to generate the image after 10000 attempts. This may indicate inconsistencies in the tile's rules. Generation has been aborted.")
        return null;
    }
}

export class WFC {

    constructor(width, height, adjacency) {
        this.width = width;
        this.height = height;

        this.adjacency = adjacency;
        this.tileIDs = Object.keys(adjacency);

        this.grid = new Array(width * height).fill(null).map(() => ({ //THIS GAVE THE ERROR
            possible: new Set(this.tileIDs),
            collapsed: false
        }));
    }

    run = function () {
        while (true) {
            const targetIndex = this.findLowestEntropyCell();

            // No uncollapsed cells: success!
            if (targetIndex === null) {
                return true;
            }

            this.collapseCell(targetIndex);

            const ok = this.propagate();
            if (!ok) {
                // Contradiction: fail
                return false;
            }
        }
    };

    index(x, y) {
        return y * this.width + x;
    }

    getEntropy(cell) {
        return cell.possible.size;
    }

    findLowestEntropyCell() {
        let bestIndex = null;
        let bestEntropy = Infinity;

        for (let i = 0; i < this.grid.length; i++) {
            const cell = this.grid[i];
            if (cell.collapsed) continue;
            const e = this.getEntropy(cell);
            if (e > 1 && e < bestEntropy) {
                bestEntropy = e;
                bestIndex = i;
            }
        }

        return bestIndex; // null if everything is collapsed
    };

    collapseCell(i) {
        const cell = this.grid[i];
        const arr = [...cell.possible];
        const choice = arr[Math.floor(Math.random() * arr.length)];

        cell.possible = new Set([choice]);
        cell.collapsed = true;

        return choice; // tile ID like "2:1"
    };

    propagate() {
        const queue = [];

        // Add all collapsed cells to the queue initially
        for (let i = 0; i < this.grid.length; i++) {
            if (this.grid[i].collapsed) queue.push(i);
        }

        while (queue.length > 0) {
            const i = queue.shift();
            const x = i % this.width;
            const y = Math.floor(i / this.width);
            const cell = this.grid[i];

            // For each direction
            const dirs = [
                [0, -1, "up", "down"],    // (dx, dy, A.direction, B.opposite)
                [1, 0, "right", "left"],
                [0, 1, "down", "up"],
                [-1, 0, "left", "right"]
            ];

            for (const [dx, dy, dirA, dirB] of dirs) {
                const nx = x + dx;
                const ny = y + dy;

                // Outside grid?
                if (nx < 0 || ny < 0 || nx >= this.width || ny >= this.height) continue;

                const ni = this.index(nx, ny);
                const neighbor = this.grid[ni];

                // Allowed tiles for A -> B
                const allowedFromA = new Set();
                for (const tileA of cell.possible) {
                    for (const tileB of this.adjacency[tileA][dirA]) {
                        allowedFromA.add(tileB);
                    }
                }

                // Remove impossible tiles from neighbor
                let changed = false;
                for (const t of [...neighbor.possible]) {
                    if (!allowedFromA.has(t)) {
                        neighbor.possible.delete(t);
                        changed = true;
                    }
                }

                if (neighbor.possible.size === 0) return false; // contradiction

                if (changed) queue.push(ni);
            }
        }

        return true;
    };
}
