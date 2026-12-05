import { TileComponent } from "./tile.js";

export class RuleComponent {

    static rules = null;
    static adjacency = null;

    static init() {
        this.$ruleChangeTextPositive = document.getElementById("ruleChangeTextPositive");
        this.$ruleChangeTextNegative = document.getElementById("ruleChangeTextNegative");
        this.$ruleChangeTextConflict = document.getElementById("ruleChangeTextConflict");
        this.$ruleViewerButton = document.getElementById("ruleViewerButton");
        this.$ruleContent = document.getElementById("ruleContent");
        this.$ruleButton = document.getElementById("ruleButton");
        this.$ruleCopyButton = document.getElementById("ruleCopyButton");

        this.$ruleChangeTextPositive.style.display = "none";
        this.$ruleChangeTextNegative.style.display = "none";
        this.$ruleChangeTextConflict.style.display = "none";

        this.$ruleCopyButton.addEventListener("click", () => this.copyRulesToClipboard());
        this.$ruleViewerButton.addEventListener("click", () => this.hideRules());
        this.$ruleButton.addEventListener("click", () => this.generateRules());
    }

    static async copyRulesToClipboard() {
        const json = JSON.stringify({ rules: this.rules, adjacency: this.adjacency }, null, 4);
        await navigator.clipboard.writeText(json);
    }

    static hideRules() {
        if (this.$ruleContent.textContent != "Click to view rules JSON") this.$ruleContent.textContent = "Click to view rules JSON";
        else this.$ruleContent.textContent = JSON.stringify({ rules: this.rules, adjacency: this.adjacency }, null, 4);
    }

    static showRulesSaved() {
        this.$ruleChangeTextPositive.style.display = "";
        this.$ruleChangeTextNegative.style.display = "none";
        this.$ruleChangeTextConflict.style.display = "none";
    }

    static showRulesChanged() {
        this.$ruleChangeTextNegative.style.display = "";
        this.$ruleChangeTextPositive.style.display = "none";
        this.$ruleChangeTextConflict.style.display = "none";
    }

    static hideChanged() {
        this.$ruleChangeTextPositive.style.display = "none";
        this.$ruleChangeTextNegative.style.display = "none";
        this.$ruleChangeTextConflict.style.display = "none";
    }

    static showRuleConflict(text) {
        this.$ruleChangeTextConflict.textContent = "Contradiction detected: " + text;

        this.$ruleChangeTextPositive.style.display = "none";
        this.$ruleChangeTextNegative.style.display = "none";
        this.$ruleChangeTextConflict.style.display = "";
    }

    static generateRules() {
        const rules = TileComponent.exportRules();
        const adjancency = this.buildAdjacency(rules);

        const error = this.validateAdjacency(adjancency);
        if (error) {
            this.showRuleConflict(error);
            return;
        }

        this.rules = rules;
        this.adjacency = adjancency;

        this.$ruleContent.textContent = "Click to view rules JSON";
        this.showRulesSaved();
    }

    static buildAdjacency(rules) {
        const tiles = rules.rules.map(rule => ({
            id: `${rule.tileIndex}:${rule.rotation}`,
            tileIndex: rule.tileIndex,
            edges: rule.rules
        }));

        const reverse = s => s.split("").reverse().join("");

        const adjacency = {};
        for (const tileA of tiles) {

            adjacency[tileA.id] = { up: [], right: [], down: [], left: [] };

            for (const tileB of tiles) {
                if (tileA.edges[0] === reverse(tileB.edges[2])) adjacency[tileA.id].up.push(tileB.id);
                if (tileA.edges[1] === reverse(tileB.edges[3])) adjacency[tileA.id].right.push(tileB.id);
                if (tileA.edges[2] === reverse(tileB.edges[0])) adjacency[tileA.id].down.push(tileB.id);
                if (tileA.edges[3] === reverse(tileB.edges[1])) adjacency[tileA.id].left.push(tileB.id);
            }
        }

        return adjacency;
    }

    static validateAdjacency(adjacency) {

        //TODOOOOOO this is not enough to catch contradictions, 2 tiles, one with up 1 and the other with left 1
        //break the wfc, but are not detected in this validation

        const tiles = Object.entries(adjacency);
        const directions = ["up", "right", "down", "left"];

        for (const direction of directions) {
            if (tiles.every(([_, adjacency]) => adjacency[direction].length === 0))
                return `No tiles can be placed in the ${direction} direction.`
        }

        for (const [tile, adjacency] of tiles) {
            if (directions.every(direction => adjacency[direction].length === 0))
                return `Tile ${Number(tile.split(":")[0]) + 1} has no possible neighbors.`
        }

        return null;
    }
}

//Tile example:
//  [
//      { id: "0:0",  tileIndex: 0, edges: ["AA", "AA", "AA", "AA"] },
//      { id: "1:0",  tileIndex: 1, edges: ["BB", "AA", "BB", "AA"] },
//      { id: "1:90", tileIndex: 1, edges: ["AA", "BB", "AA", "BB"] }
//  ]

//Adjacency example:
// {
//     "0:0": { //tile 0 with rotation 0
//         "up": [ //allows above it
//             "0:0", //tile 0 with rotation 0
//             "1:90" //tile 1 with rotation 90
//         ],
//         "right": [
//             "0:0",
//             "1:0"
//         ],
//         "down": [
//             "0:0",
//             "1:90"
//         ],
//         "left": [
//             "0:0",
//             "1:0"
//         ]
//     },
//     "1:0": {
//         "up": [
//             "1:0"
//         ],
//         "right": [
//             "0:0",
//             "1:0"
//         ],
//         "down": [
//             "1:0"
//         ],
//         "left": [
//             "0:0",
//             "1:0"
//         ]
//     },
//     "1:90": {
//         "up": [
//             "0:0",
//             "1:90"
//         ],
//         "right": [
//             "1:90"
//         ],
//         "down": [
//             "0:0",
//             "1:90"
//         ],
//         "left": [
//             "1:90"
//         ]
//         }
//     }
// }
