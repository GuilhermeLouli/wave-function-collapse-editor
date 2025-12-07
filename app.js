import { loadComponent } from "./component.js";
import { ImportComponent } from "./import.js";
import { TileComponent } from "./tile.js";
import { RuleComponent } from "./rule.js";
import { WFCComponent } from "./wfc.js";

const root = document.getElementById("root");

async function start() {
    root.appendChild(await loadComponent("import.html"));
    root.appendChild(await loadComponent("tile.html"));
    root.appendChild(await loadComponent("rule.html"));
    root.appendChild(await loadComponent("wfc.html"));

    ImportComponent.init();
    TileComponent.init();
    RuleComponent.init();
    WFCComponent.init();
}

start();
