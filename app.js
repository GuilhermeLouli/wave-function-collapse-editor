import { loadComponent } from "./component.js";
import { ImportComponent } from "./import.js";

const root = document.getElementById("root");

async function start() {
    root.appendChild(await loadComponent("import.html"));
    // root.appendChild(await loadComponent("tile.html"));
    // root.appendChild(await loadComponent("wfc.html"));
    // root.appendChild(await loadComponent("export.html"));

    ImportComponent.init();
}

start();
