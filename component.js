export async function loadComponent(path) {
    const html = await fetch(path).then(r => r.text());
    const template = document.createElement("template");
    template.innerHTML = html.trim();
    return template.content.cloneNode(true);
}