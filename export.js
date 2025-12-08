import { WFCComponent } from "./wfc.js"

export class ExportComponent {

    static init() {
        this.exportButton = document.getElementById("exportButton")
        this.exportButton.addEventListener("click", () => this.download());
    }

    static download() {
        const link = document.createElement("a");
        link.download = "wfc_output.png";
        link.href = WFCComponent.canvas.toDataURL("image/png");
        link.click();
    }
}
