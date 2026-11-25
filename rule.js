import { TileComponent } from "./tile.js";

export class RuleComponent {

    static rules = null;
    static adjacency = null;

    static init() {
        this.ruleChangeTextPositive = document.getElementById("ruleChangeTextPositive");
        this.ruleChangeTextNegative = document.getElementById("ruleChangeTextNegative");
        this.ruleChangeTextPositive.style.display = "none";
        this.ruleChangeTextNegative.style.display = "none";

        this.ruleViewerButton = document.getElementById("ruleViewerButton");
        this.ruleViewerButton.addEventListener("click", () => this.hideRules());

        this.ruleContent = document.getElementById("ruleContent");

        this.ruleButton = document.getElementById("ruleButton");
        this.ruleButton.addEventListener("click", () => this.createRules());

        this.ruleCopyButton = document.getElementById("ruleCopyButton");
        this.ruleCopyButton.addEventListener("click", () => this.copyRulesToClipboard());
    }

    static async copyRulesToClipboard() {

        const json = JSON.stringify({ rules: this.rules, adjacency: this.adjacency }, null, 4);

        try {
            await navigator.clipboard.writeText(json);
            console.log("Rules JSON copied to clipboard!");
        } catch (err) {
            console.error("Failed to copy:", err);
        }
    }

    static createRules() {

        const rules = TileComponent.exportRules();

        RuleComponent.rules = rules;

        this.buildAdjacency(rules);

        if (this.ruleChangeTextPositive.style.display != "") this.ruleContent.textContent = "Click to view rules JSON"

        this.showRulesSaved();
    }

    static hideRules() {
        if (this.ruleContent.textContent == "Click to view rules JSON") this.ruleContent.textContent = JSON.stringify({ rules: this.rules, adjacency: this.adjacency }, null, 4);
        else this.ruleContent.textContent = "Click to view rules JSON"
    }

    static buildAdjacency(rules) {

        const tiles = rules.rules.map(r => ({
            id: `${r.tileIndex}:${r.rotation}`,
            tileIndex: r.tileIndex,
            edges: r.rules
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

        this.adjacency = adjacency;
    }

    static showRulesSaved() {
        this.ruleChangeTextPositive.style.display = "";
        this.ruleChangeTextNegative.style.display = "none";
    }

    static showRulesChanged() {
        this.ruleChangeTextNegative.style.display = "";
        this.ruleChangeTextPositive.style.display = "none";
    }

    static hideChanged() {
        this.ruleChangeTextPositive.style.display = "none";
        this.ruleChangeTextNegative.style.display = "none";
    }
}
