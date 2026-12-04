import { TutorialComponent } from "./tutorial.js";

import { ImportComponent } from "./import.js";
import { TileComponent } from "./tile.js";
import { RuleComponent } from "./rule.js";
import { WFCComponent } from "./wfc.js";
import { ExportComponent } from "./export.js";

const pages = {
    $editor: null,
    $tutorial: null
};

let currentPage = "editor";

const $root = document.getElementById("root");
const $editorButton = document.getElementById("editorButton");
const $tutorialButton = document.getElementById("tutorialButton");

async function loadComponent(path) {
    const html = await fetch(path).then(r => r.text());
    const $template = document.createElement("template");
    $template.innerHTML = html.trim();
    return $template.content.cloneNode(true);
}

async function renderTutorial() {
    if (pages.$tutorial) {
        $root.appendChild(pages.$tutorial);
        return;
    }

    $root.appendChild(await loadComponent("tutorial.html"));
    TutorialComponent.init();
}

async function renderEditor() {
    if (pages.$editor) {
        $root.appendChild(pages.$editor);
        return;
    }

    $root.appendChild(await loadComponent("import.html"));
    $root.appendChild(await loadComponent("tile.html"));
    $root.appendChild(await loadComponent("rule.html"));
    $root.appendChild(await loadComponent("wfc.html"));
    $root.appendChild(await loadComponent("export.html"));

    ImportComponent.init();
    TileComponent.init();
    RuleComponent.init();
    WFCComponent.init();
    ExportComponent.init();
}

function setActiveButton($activeButton) {
    $editorButton.classList.remove("active");
    $tutorialButton.classList.remove("active");

    $activeButton.classList.add("active");
}

$editorButton.addEventListener("click", () => navigateTo("editor"));

$tutorialButton.addEventListener("click", () => navigateTo("tutorial"));

async function navigateTo(page) {
    if (currentPage === page) return;

    pages[`$${currentPage}`] = document.createDocumentFragment();
    while ($root.firstChild) { pages[`$${currentPage}`].appendChild($root.firstChild) }
    currentPage = page;

    if (page === "editor") {
        await renderEditor();
        setActiveButton($editorButton);
    }
    else {
        await renderTutorial();
        setActiveButton($tutorialButton);
    }
}

renderEditor();
