import { ImportComponent } from "./import.js";
import { TileComponent } from "./tile.js";
import { RuleComponent } from "./rule.js";
import { WFCComponent } from "./wfc.js";
import { ExportComponent } from "./export.js";

const root = document.getElementById("root");

async function loadComponent(path) {
    const html = await fetch(path).then(r => r.text());
    const template = document.createElement("template");
    template.innerHTML = html.trim();
    return template.content.cloneNode(true);
}

async function start() {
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

start();
