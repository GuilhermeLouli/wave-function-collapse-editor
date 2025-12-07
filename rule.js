import { TileComponent } from "./tile.js";

export class RuleComponent {

    static init() {
        this.ruleViewer = document.getElementById("ruleViewer");
        this.ruleViewer.style.display = "none";

        this.ruleContent = document.getElementById("ruleContent");

        this.ruleButton = document.getElementById("ruleButton");
        this.ruleButton.addEventListener("click", () => this.showRules());
    }

    static showRules() {
        if (this.ruleViewer.style.display == "none") this.ruleViewer.style.display = "block"

        const rules = TileComponent.exportRules();

        console.log(rules)

        this.ruleContent.textContent = rules;
    }
}
