import { TutorialComponent } from "./tutorial.js";

import { ImportComponent } from "./import.js";
import { TileComponent } from "./tile.js";
import { RuleComponent } from "./rule.js";
import { WFCComponent } from "./wfc.js";
import { ExportComponent } from "./export.js";

const root = document.getElementById("root");
const editorButton = document.getElementById("editorButton");
const tutorialButton = document.getElementById("tutorialButton");

let currentPage = "editor";

async function loadComponent(path) {
    const html = await fetch(path).then(r => r.text());
    const template = document.createElement("template");
    template.innerHTML = html.trim();
    return template.content.cloneNode(true);
}

async function renderTutorial() {
    root.innerHTML = "";

    root.appendChild(await loadComponent("tutorial.html"));
    TutorialComponent.init();
}

async function renderEditor() {
    root.innerHTML = "";

    root.appendChild(await loadComponent("import.html"));
    root.appendChild(await loadComponent("tile.html"));
    root.appendChild(await loadComponent("rule.html"));
    root.appendChild(await loadComponent("wfc.html"));
    root.appendChild(await loadComponent("export.html"));

    ImportComponent.init();
    TileComponent.init();
    RuleComponent.init();
    WFCComponent.init();
    ExportComponent.init();
}

function setActiveButton(activeButton) {
    editorButton.classList.remove("active");
    tutorialButton.classList.remove("active");

    activeButton.classList.add("active");
}

editorButton.addEventListener("click", () => {
    if (currentPage === "editor") return;
    currentPage = "editor";
    setActiveButton(editorButton);
    renderEditor();
});

tutorialButton.addEventListener("click", () => {
    if (currentPage === "tutorial") return;
    currentPage = "tutorial";
    setActiveButton(tutorialButton);
    renderTutorial();
});

renderEditor();
