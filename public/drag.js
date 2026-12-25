import { cleanMove } from "./card.js";
import { greenery } from "./options.js";
import { middle } from "./svg.js";


const maskSize = 64;
const masks = new Map();

export function loadMask(name){
    if (masks.has(name)) return;
    masks.set(name, null);
    const picture = new Image();
    picture.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = maskSize;
        const pen = canvas.getContext("2d");
        pen.drawImage(picture, 0, 0, maskSize, maskSize);
        masks.set(name, pen.getImageData(0, 0, maskSize, maskSize).data);
    };
    picture.src = `flowers/${name}.webp`;
}

function touches({flower, spot, size, turn}, point){
    // Turn the point the opposite way, instead of turning the picture.
    const angle = -(spot.angle + turn) * Math.PI / 180;
    const dx = point.x - spot.x;
    const dy = point.y - spot.y;
    const x = ((dx * Math.cos(angle) - dy * Math.sin(angle)) / size + 0.5) * maskSize;
    const y = ((dx * Math.sin(angle) + dy * Math.cos(angle)) / size + 0.5) * maskSize;

    const mask = masks.get(flower.name);
    if (!mask) return Math.hypot(dx, dy) < size * 0.4; // the copy hasn't loaded yet

    for (let row = Math.round(y) - 2; row <= y + 2; row++) {
        for (let column = Math.round(x) - 2; column <= x + 2; column++) {
            if (row < 0 || column < 0 || row >= maskSize || column >= maskSize) continue;
            if (mask[(row * maskSize + column) * 4 + 3] > 60) return true;
        }
    }
    return false;
}

const lean = (x, y, baseY) => Math.atan2(x - middle, Math.max(60, baseY - y)) * 180 / Math.PI;

function dragAngle({flower, gatherY}, start, x, y){
    if (Object.hasOwn(greenery, flower.name)) {
        const ease = Math.min(1, Math.hypot(x - start.x, y - start.y) / 80);
        return start.angle + (lean(x, y, gatherY) - start.angle) * ease;
    }
    return start.angle + (lean(x, y, 920) - lean(start.x, start.y, 920)) * 0.8;
}

export function makeDraggable(stage, layer, getItems, redraw, onDrop){
    let held = null;

    const toLayer = (event) => new DOMPoint(event.clientX, event.clientY).matrixTransform(layer.getScreenCTM().inverse());

    function itemAt(event){
        const point = toLayer(event);
        for (const element of document.elementsFromPoint(event.clientX, event.clientY)) {
            const item = getItems().find(({image}) => image === element);
            if (item && touches(item, point)) return item;
            if (!item) return null; 
        }
        return null;
    }

    stage.addEventListener("pointerdown", (event) => {
        if (held || event.button !== 0) return;
        const item = itemAt(event);
        if (!item) return;
        event.preventDefault();
        stage.setPointerCapture(event.pointerId);
        held = {item, from: toLayer(event), start: {...item.spot}, pointerId: event.pointerId, dragging: false};
    });

    stage.addEventListener("pointermove", (event) => {
        if (!held) {
            if (event.pointerType === "mouse") stage.style.cursor = itemAt(event) ? "grab" : "";
            return;
        }
        if (event.pointerId !== held.pointerId) return;

        const {from, start, item: {flower}} = held;
        const point = toLayer(event);
        const {left, right, top, bottom} = held.item.limits;
        const x = Math.min(right, Math.max(left, start.x + point.x - from.x));
        const y = Math.min(bottom, Math.max(top, start.y + point.y - from.y));
        if (!held.dragging && Math.hypot(point.x - from.x, point.y - from.y) < 4) return; 

        const starting = !held.dragging;
        if (starting) {
            held.dragging = true;
            held.z = 1 + Math.max(0, ...getItems().map((item) => item.flower.moved?.z ?? 0));
            stage.style.cursor = "grabbing";
        }
        const angle = dragAngle(held.item, start, x, y);
        flower.moved = cleanMove({x, y, angle, z: held.z});

        if (starting) {
            redraw(); 
            held.item = getItems().find((item) => item.flower === flower);
        } else {
            held.item.moveTo(flower.moved);
        }
    });

    const letGo = (event) => {
        if (!held || event.pointerId !== held.pointerId) return;
        const dragged = held.dragging;
        held = null;
        stage.style.cursor = "";
        if (dragged) onDrop();
    };
    stage.addEventListener("pointerup", letGo);
    stage.addEventListener("pointercancel", letGo);
}
