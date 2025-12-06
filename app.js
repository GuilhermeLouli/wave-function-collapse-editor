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

function createSideButtons(count, position) {
    const container = document.createElement("div");
    container.classList.add("side-buttons", position);

    for (let i = 0; i < count; i++) {
        const b = document.createElement("button");
        b.classList.add("side-button");
        container.appendChild(b);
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
