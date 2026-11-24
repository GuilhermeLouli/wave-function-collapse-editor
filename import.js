import { TileComponent } from "./tile.js";

export class ImportComponent {

    static files = [];

    static init() {
        this.fileInput = document.getElementById("fileInput");
        this.fileInput.addEventListener("change", () => this.handleFiles(this.fileInput.files));

        this.fileList = document.getElementById("file-list");
        this.render();
    }

    static handleFiles(files) {
        [...files].forEach(file => {
            if (!file.type.startsWith("image/")) return;

            const exists = this.files.some(item =>
                item.file.name === file.name &&
                item.file.size === file.size &&
                item.file.lastModified === file.lastModified
            );

            if (exists) return;

            const url = URL.createObjectURL(file);
            this.files.push({ file, url });

            const img = new Image();
            img.src = url;

            img.onload = () => TileComponent.addTile(url, img.src, file.name);
        });

        this.render()
    }

    static render() {
        if (this.files.length == 0) {
            this.fileList.innerHTML = "<text>No images selected.</text>"
            return;
        }

        this.fileList.innerHTML = this.files.map((item, index) => `
            <div class="import-file-list-item">
                <button class="import-file-list-delete" data-index="${index}">×</button>
                ${item.file.name}
            </div>
        `).join("");

        this.fileList.querySelectorAll("button").forEach(button => {
            button.onclick = () => {
                const index = button.dataset.index;
                const url = this.files[index].url
                TileComponent.removeTile(url)

                URL.revokeObjectURL(url);
                this.files.splice(index, 1);


                this.render();
            };
        });
    }
}
