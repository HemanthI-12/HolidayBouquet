import { sealEnvelope } from "./envelope.js";

export function download(blob, name){
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

async function fetchFile(path){
    const response = await fetch(path);
    if (!response.ok) throw new Error(`Could not load ${path}`);
    return response;
}

async function pictureAsText(path){
    const blob = await (await fetchFile(path)).blob();
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}

async function copyStage(stage){
    const copy = stage.cloneNode(true);
    const images = [...copy.querySelectorAll("image")];
    const paths = [...new Set(images.map((image) => image.getAttribute("href")))];
    const texts = await Promise.all(paths.map(pictureAsText));
    images.forEach((image) => image.setAttribute("href", texts[paths.indexOf(image.getAttribute("href"))]));
    copy.style.cursor = "";
    return copy;
}

export async function makeCardFile(stage, envelope, received, title, background){
    const [stageCopy, css] = await Promise.all([copyStage(stage), fetchFile("style.css").then((file) => file.text())]);

    const page = document.implementation.createHTMLDocument(title);
    page.documentElement.lang = "en";
    const addToHead = (tag, attributes, text = "") => {
        const element = page.createElement(tag);
        for (const key in attributes) element.setAttribute(key, attributes[key]);
        element.textContent = text;
        page.head.append(element);
    };
    addToHead("meta", {name: "viewport", content: "width=device-width, initial-scale=1.0"});
    addToHead("style", {}, css);

    page.body.className = "viewing opened";
    page.body.style.backgroundColor = background;
    const letter = received.cloneNode(true);
    letter.hidden = false;
    letter.querySelector("a").remove(); 
    const script = page.createElement("script");
    script.textContent = `(${sealEnvelope})();`;
    page.body.append(stageCopy, envelope.cloneNode(true), letter, script);

    const html = page.documentElement.outerHTML.replace("<head>", '<head><meta charset="UTF-8">');
    return new Blob([`<!DOCTYPE html>\n${html}`], {type: "text/html"});
}



function wrapText(pen, text, width){
    const lines = [];
    for (const paragraph of text.split("\n")) {
        let line = "";
        for (const word of paragraph.split(" ")) {
            const longer = line ? `${line} ${word}` : word;
            if (pen.measureText(longer).width <= width) {
                line = longer;
                continue;
            }
            if (line) lines.push(line);
            line = "";
            for (const letter of word) {
                if (line && pen.measureText(line + letter).width > width) {
                    lines.push(line);
                    line = "";
                }
                line += letter;
            }
        }
        lines.push(line);
    }
    return lines;
}

async function loadStagePicture(stage){
    const copy = await copyStage(stage);
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy.setAttribute("width", 1600);
    copy.setAttribute("height", 2000);
    copy.removeAttribute("style");
    const picture = new Image();
    picture.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(copy));
    await picture.decode();
    await new Promise((resolve) => setTimeout(resolve, 300));
    return picture;
}

export async function makePicture(stage, greeting, letter, background){
    const bouquet = await loadStagePicture(stage);
    const canvas = document.createElement("canvas");
    const pen = canvas.getContext("2d");
    const letterFont = "26px Georgia, serif";
    const lineHeight = 38;

    pen.font = letterFont;
    const part = (text) => text ? wrapText(pen, text, 560) : [];
    const [to, message, from] = [part(letter.to), part(letter.message), part(letter.from)];
    const parts = [to, message, from].filter((lines) => lines.length > 0);
    const lineCount = to.length + message.length + from.length;
    const paperHeight = parts.length && 80 + lineCount * lineHeight + (parts.length - 1) * 18;

    const width = 800;
    const height = 1100 + (paperHeight ? paperHeight + 60 : 0);
    canvas.width = width * 2;
    canvas.height = height * 2;
    pen.scale(2, 2);

    pen.fillStyle = background;
    pen.fillRect(0, 0, width, height);
    pen.drawImage(bouquet, 0, 0, 800, 1000);

    pen.fillStyle = "#3d3036";
    pen.textAlign = "center";
    pen.font = "44px Georgia, serif";
    pen.fillText(greeting, width / 2, 1050);

    if (paperHeight) {
        pen.fillStyle = "#fbf5e9";
        pen.strokeStyle = "#e6d9bf";
        pen.lineWidth = 2;
        pen.fillRect(80, 1090, 640, paperHeight);
        pen.strokeRect(80, 1090, 640, paperHeight);
        pen.fillStyle = "#3d3036";
        pen.font = letterFont;
        let y = 1090 + 40 + 26;
        parts.forEach((lines) => {
            pen.textAlign = lines === from ? "right" : "left";
            lines.forEach((line) => {
                pen.fillText(line, lines === from ? 680 : 120, y);
                y += lineHeight;
            });
            y += 18;
        });
    }

    return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Could not make the picture")), "image/png");
    });
}
