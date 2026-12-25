import { add } from "./svg.js";

const oval = (parent, cx, cy, rx, ry, fill, more = {}) => add(parent, "ellipse", {cx, cy, rx, ry, fill, ...more});
const line = (parent, d, stroke, width, more = {}) => add(parent, "path", {d, stroke, "stroke-width": width, fill: "none", "stroke-linecap": "round", ...more});

function plushBody(toy, fur, light, dark){
    oval(toy, 0, 0, 72, 9, "#3d3036", {opacity: 0.13});
    oval(toy, 0, -52, 43, 48, fur);
    oval(toy, 0, -46, 27, 32, light);
    line(toy, "M 0 -76 V -18", dark, 2, {"stroke-dasharray": "5 5", opacity: 0.6});
    [-1, 1].forEach((side) => {
        oval(toy, side * 43, -62, 14, 29, fur, {transform: `rotate(${side * -28} ${side * 43} -62)`});
        oval(toy, side * 38, -17, 23, 18, fur);
        oval(toy, side * 41, -16, 12, 10, light);
    });
}

function plushFace(toy, y, dark){
    [-1, 1].forEach((side) => {
        oval(toy, side * 15, y, 4.5, 5, "#2f2422");
        oval(toy, side * 15 + 1.5, y - 2, 1.5, 1.5, "white");
        oval(toy, side * 25, y + 13, 7, 4.5, "#e88c93", {opacity: 0.45});
    });
    line(toy, `M 0 ${y + 14} V ${y + 19} M -7 ${y + 18} Q -3 ${y + 24} 0 ${y + 19} Q 3 ${y + 24} 7 ${y + 18}`, dark, 2);
}

function bear(layer){
    const toy = add(layer, "g", {transform: "translate(150 950)"});
    const fur = "#b98251", light = "#e6c59c", dark = "#6d4526";
    plushBody(toy, fur, light, dark);
    [-1, 1].forEach((side) => {
        oval(toy, side * 32, -150, 15, 15, fur);
        oval(toy, side * 32, -149, 8, 8, light);
    });
    oval(toy, 0, -122, 43, 38, fur);
    oval(toy, 0, -110, 20, 15, light);
    plushFace(toy, -126, dark);
    oval(toy, 0, -115, 7, 5, "#2f2422");
    add(toy, "path", {d: "M -32 -92 Q 0 -74 32 -92 L 30 -80 Q 0 -62 -30 -80 Z", fill: "#a3182b"});
    add(toy, "path", {d: "M 12 -76 L 28 -79 L 33 -44 L 16 -41 Z", fill: "#bb2238"});
}

function bunny(layer){
    const toy = add(layer, "g", {transform: "translate(650 950)"});
    const fur = "#efe6dd", light = "#fffaf4", dark = "#9b8578";
    [-1, 1].forEach((side) => {
        const turn = {transform: `rotate(${side * 11} ${side * 17} -150)`};
        oval(toy, side * 17, -182, 13, 42, fur, {...turn, stroke: "#ddcfc2", "stroke-width": 1.5});
        oval(toy, side * 17, -180, 6.5, 32, "#f3bfc4", turn);
    });
    plushBody(toy, fur, light, dark);
    oval(toy, 0, -120, 40, 36, fur, {stroke: "#ddcfc2", "stroke-width": 1.5});
    plushFace(toy, -122, dark);
    add(toy, "path", {d: "M -6 -113 H 6 L 0 -106 Z", fill: "#e0838d", "stroke-linejoin": "round"});
    [-1, 1].forEach((side) => {
        add(toy, "path", {d: `M 0 -82 L ${side * 27} -96 Q ${side * 33} -82 ${side * 27} -68 Z`, fill: "#7d9cc4"});
    });
    oval(toy, 0, -82, 7, 7, "#5f7fa8");
}

function bee(layer){
    const spot = add(layer, "g", {transform: "translate(640 190)"});
    const body = add(spot, "g", {class: "bee"});
    oval(body, -7, -25, 13, 21, "#ffffff", {class: "wing", opacity: 0.8, stroke: "#b9c7d6"});
    oval(body, 12, -24, 11, 18, "#ffffff", {class: "wing", opacity: 0.8, stroke: "#b9c7d6"});
    add(body, "path", {d: "M 30 -2 L 41 2 L 30 6 Z", fill: "#3a2c1f"});
    oval(body, 0, 0, 33, 21, "#f5bd2f");
    line(body, "M 3 -19 Q 9 0 3 19 M 18 -15 Q 23 0 18 15", "#3a2c1f", 8, {"stroke-linecap": "butt"});
    oval(body, -23, 0, 15, 15, "#3a2c1f");
    oval(body, -28, -3, 3.5, 4, "white");
    line(body, "M -29 -12 Q -36 -22 -42 -21 M -23 -14 Q -26 -26 -32 -28", "#3a2c1f", 2.5);
}

function butterfly(layer){
    const spot = add(layer, "g", {transform: "translate(165 175)"});
    const body = add(spot, "g", {class: "butterfly"});
    [-1, 1].forEach((side) => {
        const wings = add(body, "g", {class: side < 0 ? "flap flap-left" : "flap flap-right"});
        add(wings, "path", {d: `M 0 -4 C ${side * 18} -50 ${side * 62} -52 ${side * 56} -20 C ${side * 53} -2 ${side * 24} 6 0 2 Z`, fill: "#e07a5f"});
        add(wings, "path", {d: `M 0 2 C ${side * 24} 2 ${side * 48} 14 ${side * 38} 34 C ${side * 28} 48 ${side * 8} 30 0 8 Z`, fill: "#f2a65a"});
        oval(wings, side * 38, -25, 8, 7, "#fbe3c8");
        oval(wings, side * 26, 22, 5, 5, "#fbe3c8");
    });
    oval(body, 0, 2, 4, 21, "#4a3728");
    line(body, "M -1 -18 Q -8 -34 -15 -35 M 1 -18 Q 8 -34 15 -35", "#4a3728", 2);
}

const drawings = {bear, bunny, bee, butterfly};

export function drawFriends(layer, names){
    layer.replaceChildren();
    names.forEach((name) => drawings[name](layer));
}
