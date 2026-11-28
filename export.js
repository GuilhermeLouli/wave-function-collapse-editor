import { WFCComponent } from "./wfc.js"

export class ExportComponent {

    static selectedUpscale = 1;

    static init() {
        this.exportContent = document.getElementById("exportContent");

        this.downloadButton = document.getElementById("downloadButton")
        this.downloadButton.addEventListener("click", () => this.download());

        this.upscaleTitle = document.getElementById("upscaleTitle");
        this.upscaleSubTitle = document.getElementById("upscaleSubTitle");
        this.upscaleText = document.getElementById("upscaleText");

        // Upscaling
        this.upscaleButtons = document.querySelectorAll(".upscale-option");
        this.customUpscaleInput = document.getElementById("customUpscaleInput");

        this.outputResolutionText = document.getElementById("outputResolutionText");

        this.upscaleButtons.forEach(button => {
            button.addEventListener("click", () => {
                if (button.classList.contains("active")) return;

                this.upscaleButtons.forEach(btn => btn.classList.remove("active"));
                button.classList.add("active");

                const value = button.dataset.value;

                if (value === "custom") {
                    this.customUpscaleInput.style.display = "block";
                    this.selectedUpscale = Number(this.customUpscaleInput.value) || 1;
                    this.upscaleText.textContent = this.selectedUpscale + "x upscaling"
                    this.outputResolutionText.textContent = this.getOutputResolutionText();
                } else {
                    this.customUpscaleInput.style.display = "none";
                    this.selectedUpscale = Number(value);
                    if (this.selectedUpscale == 1) {
                        this.upscaleText.textContent = "No upscaling"
                        this.outputResolutionText.textContent = this.getOutputResolutionText();
                    }
                    else {
                        this.upscaleText.textContent = Number(value) + "x upscaling"
                        this.outputResolutionText.textContent = this.getOutputResolutionText();
                    }
                }
            });
        });

        this.customUpscaleInput.addEventListener("change", () => {
            const value = Number(this.customUpscaleInput.value) || 1;
            this.selectedUpscale = value;
            this.upscaleText.textContent = Number(this.customUpscaleInput.value) + "x upscaling"
            this.outputResolutionText.textContent = this.getOutputResolutionText();
        });

        this.render();
    }

    static download() {
        const temporaryCanvas = document.createElement("canvas");
        temporaryCanvas.width = WFCComponent.canvas.width * this.selectedUpscale;
        temporaryCanvas.height = WFCComponent.canvas.height * this.selectedUpscale;

        const ctx = temporaryCanvas.getContext("2d");
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(WFCComponent.canvas, 0, 0, temporaryCanvas.width, temporaryCanvas.height);

        const link = document.createElement("a");
        link.download = "wfc_output.png";
        link.href = temporaryCanvas.toDataURL("image/png");
        link.click();
    }

    static render() {
        if (WFCComponent.imageWidthInput.value == "") {
            this.upscaleText.style.display = "none"
            this.exportContent.style.display = "none"
            return;
        }

        this.upscaleText.style.display = ""
        this.exportContent.style.display = "flex"
        this.outputResolutionText.textContent = this.getOutputResolutionText();
        this.upscaleSubTitle.textContent = "(Original resolution: " + WFCComponent.imageWidthInput.value + "x" + WFCComponent.imageHeightInput.value + ")";
    }

    static getOutputResolutionText() {
        const width = Math.round(WFCComponent.imageWidthInput.value * this.selectedUpscale);
        const height = Math.round(WFCComponent.imageHeightInput.value * this.selectedUpscale);

        const resolution = `${width}x${height}`;

        const knownResolutions = {
            "1280x720": "HD",
            "1920x1080": "Full HD",
            "2560x1440": "QHD",
            "3840x2160": "4K UHD",
            "7680x4320": "8K UHD"
        };

        const name = knownResolutions[resolution];

        return name ? `${resolution} (${name})` : resolution;
    }
}
