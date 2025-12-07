import { RuleComponent } from "./rule.js"

export class WFCComponent {

    static init() {
        this.ruleViewer = document.getElementById("ruleViewer");
        this.ruleViewer.style.display = "none";

        this.ruleContent = document.getElementById("ruleContent");

        this.wfcButton = document.getElementById("wfcButton");
        this.wfcButton.addEventListener("click", () => this.generate());
    }

    static async generate() {

        const rules = RuleComponent.rules
        const adjacency = RuleComponent.adjacency

        // 2. Grid size
        const gridW = 40;
        const gridH = 40;

        // 3. Create WFC instance
        let wfc = new WFC(gridW, gridH, adjacency);
        let ok = wfc.run();

        // Retry until success
        while (!ok) {
            wfc = new WFC(gridW, gridH, adjacency);
            ok = wfc.run();
        }

        // 4. Draw to canvas
        const canvas = document.getElementById("wfcCanvas");
        const ctx = canvas.getContext("2d");

        const cellSize = Math.floor(canvas.width / gridW);

        // Preload all images first
        const imgCache = await Promise.all(
            rules.tileImages.map(src => {
                const img = new Image();
                img.src = src;
                return new Promise(resolve => {
                    img.onload = () => resolve(img);
                });
            })
        );

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Render each collapsed tile
        for (let y = 0; y < gridH; y++) {
            for (let x = 0; x < gridW; x++) {

                const cell = wfc.grid[y * gridW + x];
                const tileID = [...cell.possible][0];
                const [tileIndex, orientation] = tileID.split(":").map(Number);

                const img = imgCache[tileIndex];
                const size = cellSize;

                ctx.save();
                ctx.translate(x * size + size / 2, y * size + size / 2);
                ctx.rotate((Math.PI / 180) * orientation);

                ctx.drawImage(
                    img,
                    -size / 2,
                    -size / 2,
                    size,
                    size
                );

                ctx.restore();
            }
        }
    }
}

export class WFC {

    constructor(width, height, adjacency) {
        this.width = width;
        this.height = height;

        this.adjacency = adjacency;
        this.tileIDs = Object.keys(adjacency); // ["0:0", "0:1", "1:0", ...]

        // Create empty grid
        this.grid = new Array(width * height).fill(null).map(() => ({
            possible: new Set(this.tileIDs), // all tiles possible initially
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
