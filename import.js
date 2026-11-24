import { TileComponent } from "./tile.js";

export class ImportComponent {

    static init() {
        this.fileInput = document.getElementById("fileInput");
        this.fileInput.addEventListener("change", () => this.handleFiles(this.fileInput.files));
    }

    static handleFiles(files) {
        [...files].forEach(file => {
            if (!file.type.startsWith("image/")) return;

            const img = new Image();
            img.src = URL.createObjectURL(file);

            img.onload = () => TileComponent.addTile(img.src);
        });
    }
}
