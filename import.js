export class ImportComponent {

    static COLORS = [
        "#fafdff", "#16171a", "#7f0622", "#d62411",
        "#ff8426", "#ffd100", "#ff80a4", "#ff2674",
        "#94216a", "#430067", "#234975", "#68aed4",
        "#bfff3c", "#10d275", "#007899", "#002859"
    ];

    static init() {

        this.fileInput = document.getElementById("fileInput");
        this.previewContainer = document.getElementById("previewContainer");
        this.optionsGroup = document.getElementById("optionsGroup");

        if (!this.fileInput) {
            console.error("ImportComponent: HTML not loaded before init()");
            return;
        }

        // Event listeners
        this.fileInput.addEventListener("change", () => {
            this.handleFiles(this.fileInput.files);
        });

        this.optionsGroup.addEventListener("change", () => {
            this.updateAllPreviews();
        });
    }

    // ---------------- Core logic ----------------

    static handleFiles(files) {
        const optionsPerSide = this.getOptionsPerSide();

        [...files].forEach(file => {
            if (!file.type.startsWith("image/")) return;

            const img = document.createElement("img");
            img.src = URL.createObjectURL(file);
            img.classList.add("preview-image");

            const content = document.createElement("div");
            content.classList.add("preview-content");

            this.previewContainer.appendChild(content);

            // Rotation buttons
            const rightButtons = document.createElement("div");
            rightButtons.classList.add("preview-right-buttons");

            [90, 180, 270].forEach(angle => {
                const btn = document.createElement("button");
                btn.classList.add("right-btn");
                btn.textContent = `Rotate ${angle}°`;

                btn.addEventListener("click", () =>
                    this.toggleRotatedImage(content, img.src, angle, btn)
                );

                rightButtons.appendChild(btn);
            });

            content.appendChild(rightButtons);

            // Wrapper
            const wrapper = document.createElement("div");
            wrapper.classList.add("preview-wrapper");

            content.appendChild(wrapper);

            // Side buttons
            wrapper.appendChild(this.createSideButtons(optionsPerSide, "side-top"));
            wrapper.appendChild(this.createSideButtons(optionsPerSide, "side-bottom"));
            wrapper.appendChild(this.createSideButtons(optionsPerSide, "side-left"));
            wrapper.appendChild(this.createSideButtons(optionsPerSide, "side-right"));

            wrapper.appendChild(img);
        });
    }

    static updateAllPreviews() {
        const ops = this.getOptionsPerSide();

        document.querySelectorAll(".preview-wrapper").forEach(wrapper => {
            wrapper.querySelectorAll(".side-buttons").forEach(el => el.remove());

            ["side-top", "side-bottom", "side-left", "side-right"].forEach(side => {
                wrapper.appendChild(this.createSideButtons(ops, side));
            });
        });
    }

    static getOptionsPerSide() {
        return parseInt(document.querySelector('input[name="ops"]:checked').value, 10);
    }

    // ---------------- Helpers ----------------

    static createSideButtons(count, position) {
        const container = document.createElement("div");
        container.classList.add("side-buttons", position);

        for (let i = 0; i < count; i++) {
            const btn = document.createElement("button");
            btn.classList.add("side-button");

            btn.dataset.colorIndex = "0";
            btn.style.backgroundColor = this.COLORS[0];
            btn.style.color = this.getTextColor(this.COLORS[0]);
            btn.textContent = "0";

            btn.addEventListener("mousedown", (e) => {
                e.preventDefault();
                let index = parseInt(btn.dataset.colorIndex, 10);

                if (e.button === 2) index = (index - 1 + this.COLORS.length) % this.COLORS.length;
                else index = (index + 1) % this.COLORS.length;

                btn.dataset.colorIndex = index.toString();
                btn.style.backgroundColor = this.COLORS[index];
                btn.style.color = this.getTextColor(this.COLORS[index]);
                btn.textContent = index;
            });

            btn.oncontextmenu = e => e.preventDefault();
            container.appendChild(btn);
        }

        if (count === 1) container.classList.add("single");
        return container;
    }

    static getTextColor(hex) {
        const r = parseInt(hex.substr(1, 2), 16);
        const g = parseInt(hex.substr(3, 2), 16);
        const b = parseInt(hex.substr(5, 2), 16);
        return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? "black" : "white";
    }

    static toggleRotatedImage(content, src, angle, btn) {
        const id = "rotated-" + angle;

        const existingImg = content.querySelector(`[data-rotate-id="${id}"]`);
        if (existingImg) {
            existingImg.parentElement.remove();
            btn.classList.remove("active-rotation");
            return;
        }

        const rotated = document.createElement("img");
        rotated.src = src;
        rotated.classList.add("rotated-image");
        rotated.dataset.rotateId = id;
        rotated.style.transform = `rotate(${angle}deg)`;

        const wrapper = document.createElement("div");
        wrapper.classList.add("preview-wrapper");
        wrapper.appendChild(rotated);

        content.appendChild(wrapper);
        btn.classList.add("active-rotation");
    }
}
