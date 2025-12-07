import { loadComponent } from "./component.js";
import { ImportComponent } from "./import.js";
import { TileComponent } from "./tile.js";
import { RuleComponent } from "./rule.js";

const root = document.getElementById("root");

async function start() {
    root.appendChild(await loadComponent("import.html"));
    root.appendChild(await loadComponent("tile.html"));
    root.appendChild(await loadComponent("rule.html"));

    ImportComponent.init();
    TileComponent.init();
    RuleComponent.init();
}

start();
