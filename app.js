import { TutorialComponent } from "./tutorial.js";

import { ImportComponent } from "./import.js";
import { TileComponent } from "./tile.js";
import { RuleComponent } from "./rule.js";
import { WFCComponent } from "./wfc.js";
import { ExportComponent } from "./export.js";

class App {
    static pages = {
        $editor: null,
        $tutorial: null
    }

    static currentPage = "editor";

    static init() {
        this.$root = document.getElementById("root");
        this.$editorButton = document.getElementById("editorButton");
        this.$tutorialButton = document.getElementById("tutorialButton");

        this.$editorButton.addEventListener("click", () => this.navigateTo("editor"));
        this.$tutorialButton.addEventListener("click", () => this.navigateTo("tutorial"));

        this.renderEditor();
    }

    static async navigateTo(page) {
        if (this.currentPage === page) return;

        this.pages[`$${this.currentPage}`] = document.createDocumentFragment();
        while (this.$root.firstChild) { this.pages[`$${this.currentPage}`].appendChild(this.$root.firstChild) }
        this.currentPage = page;

        if (page === "editor") {
            await this.renderEditor();
            this.setActiveButton(this.$editorButton);
        }
        else {
            await this.renderTutorial();
            this.setActiveButton(this.$tutorialButton);
        }
    }

    static setActiveButton($activeButton) {
        this.$editorButton.classList.remove("active");
        this.$tutorialButton.classList.remove("active");

        $activeButton.classList.add("active");
    }

    static async renderTutorial() {
        if (this.pages.$tutorial) {
            this.$root.appendChild(this.pages.$tutorial);
            return;
        }

        this.$root.appendChild(await this.loadComponent("tutorial.html"));
        TutorialComponent.init();
    }

    static async renderEditor() {
        if (this.pages.$editor) {
            this.$root.appendChild(this.pages.$editor);
            return;
        }

        this.$root.appendChild(await this.loadComponent("import.html"));
        this.$root.appendChild(await this.loadComponent("tile.html"));
        this.$root.appendChild(await this.loadComponent("rule.html"));
        this.$root.appendChild(await this.loadComponent("wfc.html"));
        this.$root.appendChild(await this.loadComponent("export.html"));

        ImportComponent.init();
        TileComponent.init();
        RuleComponent.init();
        WFCComponent.init();
        ExportComponent.init();
    }

    static async loadComponent(path) {
        const html = await fetch(path).then(r => r.text());
        const $template = document.createElement("template");
        $template.innerHTML = html.trim();
        return $template.content.cloneNode(true);
    }
}

App.init();