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

        const wfc = this.generateWFC();
        if (wfc == null) return;

        await this.draw(wfc, tileSize);
    }

    static generateWFC() {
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

    static async draw(wfc, tileSize) {
        const $context = this.getContext(tileSize);
        const images = await this.preloadImages();

        for (let y = 0; y < this.gridHeightValue; y++) {
            for (let x = 0; x < this.gridWidthValue; x++) {

                const position = y * this.gridWidthValue + x;
                const [tileIndex, orientation] = wfc.grid[position].values().next().value.split(":").map(Number);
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
}

export class WFC {

    constructor(width, height, adjacency) {
        this.width = width;
        this.height = height;

        this.adjacency = adjacency;
        this.tileIDs = Object.keys(adjacency);

        this.grid = new Array(width * height).fill(null).map(() => new Set(this.tileIDs));
    }

    run() {
        while (true) {
            const cellIndex = this.findLowestEntropyCell();
            if (cellIndex === null) return true; //If there are no more cells with entropy > 1
            this.collapseCell(cellIndex);
            if (!this.propagate()) return false;
        }
    };

    findLowestEntropyCell() {
        let lowestEntropyIndex = null;
        let lowestEntropy = Infinity;

        for (let cellIndex = 0; cellIndex < this.grid.length; cellIndex++) {
            const entropy = this.grid[cellIndex].size; //number of possible states

            if (entropy > 1 && entropy < lowestEntropy) { //why "> 1"? because cells with entropy 1 are already "collapsed"
                lowestEntropy = entropy;
                lowestEntropyIndex = cellIndex;
            }
        }

        return lowestEntropyIndex; // null if everything is collapsed
    }

    collapseCell(cellIndex) {
        const cell = this.grid[cellIndex];
        const choice = [...cell][Math.floor(Math.random() * cell.size)]; //Cant do positional access in Set(), like Set[0]
        cell.clear();
        cell.add(choice);
    };

    propagate() {
        //TODO I dont need to re-add all entropy 1 cells again.
        const queue = [];
        for (let i = 0; i < this.grid.length; i++)
            if (this.grid[i].size == 1) //If cell is collapsed, add index to queue
                queue.push(i);

        const directions = [ // (offsetX, offsetY, direction)
            [0, -1, "up"], //vertical is inverted
            [1, 0, "right"],
            [0, 1, "down"], //vertical is inverted
            [-1, 0, "left"]
        ];

        while (queue.length > 0) {
            const cellIndex = queue.shift();

            const cell = this.grid[cellIndex];
            const cellX = cellIndex % this.width;
            const cellY = Math.floor(cellIndex / this.width);

            for (const [offsetX, offsetY, direction] of directions) {
                const neighbourX = cellX + offsetX;
                const neighbourY = cellY + offsetY;

                // If coordinate is outside of the grid
                if (neighbourX < 0 || neighbourY < 0 || neighbourX >= this.width || neighbourY >= this.height) continue;

                const neighbourIndex = neighbourY * this.width + neighbourX;
                const neighbourCell = this.grid[neighbourIndex];

                //Given the tile in the current cell, which tiles are allowed in the neighbouring cell in this direction?
                const allowedNeighbourTiles = new Set([...cell].flatMap(tile => this.adjacency[tile][direction]));

                // Remove impossible tiles from neighbour
                let possibilitiesChanged = false;
                for (const tile of [...neighbourCell]) {
                    if (!allowedNeighbourTiles.has(tile)) {
                        neighbourCell.delete(tile);
                        possibilitiesChanged = true;
                    }
                }

                if (neighbourCell.size === 0) return false; // Contradiction
                if (possibilitiesChanged) queue.push(neighbourIndex);
            }
        }

        return true;
    }
}


//WFC
//  {
//      "width": 16,
//      "height": 9,
//      "adjacency": {
//          "0:0": { //Tile 0:0 can have
//              "up": [ //On the up direction
//                  "0:0", //Tile 0:0
//                  "1:90" //And tile 1:90
//              ],
//              "right": [
//                  "0:0",
//                  "1:180"
//              ],
//              "down": [
//                  "0:0",
//                  "1:270"
//              ],
//              "left": [
//                  "0:0",
//                  "1:0"
//              ]
//          },
//          "1:0": {
//              "up": [
//                  "1:0",
//                  "1:180",
//                  "1:270"
//              ],
//              "right": [
//                   "0:0",
//                   "1:180"
//              ],
//              "down": [
//                   "1:0",
//                   "1:90",
//                   "1:180"
//              ],
//              "left": [
//                  "1:90",
//                  "1:180",
//                  "1:270"
//              ]
//          },
//          "1:90": {
//              "up": [
//                  "1:0",
//                  "1:180",
//                  "1:270"
//              ],
//              "right": [
//                  "1:0",
//                  "1:90",
//                  "1:270"
//              ],
//              "down": [
//                  "0:0",
//                  "1:270"
//              ],
//              "left": [
//                  "1:90",
//                  "1:180",
//                  "1:270"
//              ]
//          },
//          "1:180": {
//              "up": [
//                  "1:0",
//                  "1:180",
//                  "1:270"
//              ],
//              "right": [
//                  "1:0",
//                  "1:90",
//                  "1:270"
//              ],
//              "down": [
//                  "1:0",
//                  "1:90",
//                  "1:180"
//              ],
//              "left": [
//                  "0:0",
//                  "1:0"
//              ]
//          },
//          "1:270": {
//              "up": [
//                  "0:0",
//                  "1:90"
//              ],
//              "right": [
//                  "1:0",
//                  "1:90",
//                  "1:270"
//              ],
//              "down": [
//                  "1:0",
//                  "1:90",
//                  "1:180"
//              ],
//              "left": [
//                  "1:90",
//                  "1:180",
//                  "1:270"
//              ]
//          }
//      },
//      "tileIDs": [
//          "0:0",
//          "1:0",
//          "1:90",
//          "1:180",
//          "1:270"
//      ],
//      "grid": [ //example
//          { "0:0" }
//          { "1:0" }
//          { "1:90" }
//          { "1:180" }
//          { "1:270" }
//      ]
//  }
