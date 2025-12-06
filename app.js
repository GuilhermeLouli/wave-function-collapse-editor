const fileInput = document.getElementById("fileInput");
const previewContainer = document.getElementById("previewContainer");
const optionsGroup = document.getElementById("optionsGroup");

fileInput.addEventListener("change", () => {
    handleFiles(fileInput.files);
});

optionsGroup.addEventListener("change", updateAllPreviews);
function updateAllPreviews() {
    const optionsPerSide = getOptionsPerSide();

    document.querySelectorAll(".preview-wrapper").forEach(wrapper => {
        wrapper.querySelectorAll(".side-buttons").forEach(el => el.remove());

        ["side-top", "side-bottom", "side-left", "side-right"].forEach(side => {
            const group = createSideButtons(optionsPerSide, side);
            wrapper.appendChild(group);
        });
    });
}

const COLORS = [
    "#fafdff",
    "#16171a",
    "#7f0622",
    "#d62411",
    "#ff8426",
    "#ffd100",
    "#ff80a4",
    "#ff2674",
    "#94216a",
    "#430067",
    "#234975",
    "#68aed4",
    "#bfff3c",
    "#10d275",
    "#007899",
    "#002859"
];

function getTextColorForBackground(hex) {
    const r = parseInt(hex.substr(1, 2), 16);
    const g = parseInt(hex.substr(3, 2), 16);
    const b = parseInt(hex.substr(5, 2), 16);

    // Perceived brightness (human–vision weighted)
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;

    return brightness > 150 ? "black" : "white";
}

function createSideButtons(count, position) {
    const container = document.createElement("div");
    container.classList.add("side-buttons", position);

    for (let i = 0; i < count; i++) {
        const sideButton = document.createElement("button");
        sideButton.classList.add("side-button");

        sideButton.style.backgroundColor = COLORS[0];
        sideButton.style.color = getTextColorForBackground(COLORS[0]);
        sideButton.dataset.colorIndex = "0";
        sideButton.textContent = "0";

        sideButton.addEventListener("mousedown", (e) => {
            e.preventDefault();

            let index = parseInt(sideButton.dataset.colorIndex, 10);

            if (e.button === 0) index = (index - 1 + COLORS.length) % COLORS.length;
            else if (e.button === 2) index = (index + 1) % COLORS.length;

            sideButton.style.backgroundColor = COLORS[index];
            sideButton.style.color = getTextColorForBackground(COLORS[index]);
            sideButton.dataset.colorIndex = index.toString();
            sideButton.textContent = index;
        });

        sideButton.oncontextmenu = (e) => e.preventDefault();

        container.appendChild(sideButton);
    }

    if (count === 1) container.classList.add("single");

    return container;
}

function getOptionsPerSide() { return parseInt(document.querySelector('input[name="ops"]:checked').value, 10) }

function handleFiles(files) {

    const optionsPerSide = getOptionsPerSide();

    [...files].forEach(file => {
        if (!file.type.startsWith("image/")) return;

        const img = document.createElement("img");
        img.src = URL.createObjectURL(file);
        img.classList.add("preview-image");
        img.setAttribute("draggable", "false");

        const wrapper = document.createElement("div");
        wrapper.classList.add("preview-wrapper");

        wrapper.appendChild(createSideButtons(optionsPerSide, "side-top"));
        wrapper.appendChild(createSideButtons(optionsPerSide, "side-bottom"));
        wrapper.appendChild(createSideButtons(optionsPerSide, "side-left"));
        wrapper.appendChild(createSideButtons(optionsPerSide, "side-right"));

        wrapper.appendChild(img);
        previewContainer.appendChild(wrapper);
    });
}
