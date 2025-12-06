const dropzone = document.getElementById("dropzone");
const fileInput = document.getElementById("fileInput");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

// ---- handle loading the file ----
function loadImage(file) {
    const img = new Image();
    img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
    };
    img.src = URL.createObjectURL(file);
}

// ---- drag & drop ----
dropzone.addEventListener("dragover", e => {
    e.preventDefault();
    dropzone.style.borderColor = "blue";
});
dropzone.addEventListener("dragleave", () => {
    dropzone.style.borderColor = "#888";
});
dropzone.addEventListener("drop", e => {
    e.preventDefault();
    dropzone.style.borderColor = "#888";
    const file = e.dataTransfer.files[0];
    if (file) loadImage(file);
});

// ---- file selector ----
fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (file) loadImage(file);
});
