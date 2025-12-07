import { TileComponent } from "./tile.js";

export class RuleComponent {

    static rules = null;

    static init() {
        this.ruleViewer = document.getElementById("ruleViewer");
        this.ruleViewer.style.display = "none";

        this.ruleContent = document.getElementById("ruleContent");

        this.ruleButton = document.getElementById("ruleButton");
        this.ruleButton.addEventListener("click", () => this.showRules());
    }

    static showRules() {

        if (this.ruleViewer.style.display == "none") this.ruleViewer.style.display = "block";

        const rules = TileComponent.exportRules();
        RuleComponent.rules = rules;
        this.ruleContent.textContent = JSON.stringify(rules, null, 4);
    }
}
