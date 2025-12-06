import { loadComponent } from "./component.js";
import { ImportComponent } from "./import.js";
import { TileComponent } from "./tile.js";

const root = document.getElementById("root");

async function start() {
    root.appendChild(await loadComponent("import.html"));
    root.appendChild(await loadComponent("tile.html"));

    ImportComponent.init();
    TileComponent.init();
}

start();
