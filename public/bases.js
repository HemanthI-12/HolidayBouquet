import { add, addGradient, curvePoints, middle } from "./svg.js";
import { measure, wrapEdge, drawBackPaper, drawFrontPaper } from "./wrap.js";

const stemColors = ["#4c6d3a", "#5f8248", "#6f9155", "#56763f"];

function stemShape(spot, size, end, {gatherY, width, endY}, n){
    const turn = (spot.angle + (end.turn ?? 0)) * Math.PI / 180;
    const across = (end.x - 0.5) * size;
    const down = (end.y - 0.5) * size;
    const startX = spot.x + across * Math.cos(turn) - down * Math.sin(turn);
    const startY = spot.y + across * Math.sin(turn) + down * Math.cos(turn);

    const side = Math.max(-1, Math.min(1, (startX - middle) / 300));
    const wobble = (n * 37 % 23) - 11; 
    const gatherX = middle + (side * 0.5 + wobble / 22) * width;

    const length = Math.hypot(gatherX - startX, gatherY - startY);
    const lean = spot.angle * Math.PI / 180;
    const bendX = startX - Math.sin(lean) * length * 0.35;
    const bendY = startY + Math.cos(lean) * length * 0.35;

    let d = `M ${startX} ${startY} C ${bendX} ${bendY} ${gatherX + side * 25} ${gatherY - length * 0.35} ${gatherX} ${gatherY}`;
    const cut = {x: middle - side * 55 + wobble * 3.2, y: endY + (n * 17 % 34)};
    if (endY) d += ` L ${cut.x} ${cut.y}`;
    return {d, cut};
}

export function drawStem(layer, spot, size, end, gather, n){
    const stem = add(layer, "path", {
        fill: "none",
        stroke: end.color ?? stemColors[n % stemColors.length],
        "stroke-width": end.color ? 5 : 7,
        "stroke-linecap": "round"
    });
    const tip = gather.endY && add(layer, "ellipse", {rx: end.color ? 2.8 : 3.8, ry: 2, fill: "#c5d3a0"});

    const follow = (place) => {
        const {d, cut} = stemShape(place, size, end, gather, n);
        stem.setAttribute("d", d);
        if (tip) {
            tip.setAttribute("cx", cut.x);
            tip.setAttribute("cy", cut.y);
        }
    };
    follow(spot);
    return follow;
}

function shadow(layer, y, width){
    add(layer, "ellipse", {cx: middle, cy: y, rx: width, ry: 14, fill: "#3d3036", opacity: 0.13});
}



const rim = (reach) => 600 + reach * 0.25;

function vaseBack(layer, reach){
    const y = rim(reach);
    shadow(layer, 948, 165);
    add(layer, "ellipse", {cx: middle, cy: y, rx: 82, ry: 15, fill: "#2f5a5c"});
}

function vaseFront(layer, reach){
    const y = rim(reach);
    const defs = add(layer, "defs");
    addGradient(defs, "vaseColor", ["#4f8384", "#8dbab6", "#6fa3a1", "#3f6f72"]);

    add(layer, "path", {
        d: `M ${middle - 82} ${y}
            C ${middle - 78} ${y + 60} ${middle - 132} ${y + 80} ${middle - 128} ${y + 150}
            C ${middle - 124} ${y + 230} ${middle - 74} 890 ${middle - 70} 945
            Q ${middle} 960 ${middle + 70} 945
            C ${middle + 74} 890 ${middle + 124} ${y + 230} ${middle + 128} ${y + 150}
            C ${middle + 132} ${y + 80} ${middle + 78} ${y + 60} ${middle + 82} ${y}
            Q ${middle} ${y + 30} ${middle - 82} ${y} Z`,
        fill: "url(#vaseColor)"
    });
    add(layer, "path", {d: `M ${middle - 82} ${y} Q ${middle} ${y + 30} ${middle + 82} ${y}`, fill: "none", stroke: "#a9cfca", "stroke-width": 5, "stroke-linecap": "round"});
    [136, 158].forEach((down) => {
        add(layer, "path", {d: `M ${middle - 127} ${y + down} Q ${middle} ${y + down + 34} ${middle + 127} ${y + down}`, fill: "none", stroke: "#e9f1ea", "stroke-width": 5, opacity: 0.75});
    });
    add(layer, "path", {d: `M ${middle - 78} ${y + 105} Q ${middle - 98} ${y + 150} ${middle - 74} ${y + 215}`, fill: "none", stroke: "white", "stroke-width": 11, "stroke-linecap": "round", opacity: 0.28});
}


function boxSize(reach){
    return {
        half: Math.min(300, Math.max(150, reach * 0.85 + 60)),
        top: 505 + reach * 0.45,
        bottom: 935
    };
}

function giftBoxBack(layer, reach){
    const {half, top, bottom} = boxSize(reach);
    shadow(layer, bottom, half + 35);
    add(layer, "path", {d: `M ${middle - half} ${top} L ${middle - half + 22} ${top - 34} H ${middle + half - 22} L ${middle + half} ${top} Z`, fill: "#8f3348"});
}

function giftBoxFront(layer, reach){
    const {half, top, bottom} = boxSize(reach);
    const defs = add(layer, "defs");
    addGradient(defs, "boxColor", ["#d5788a", "#e2909f", "#c96a7d"]);

    add(layer, "rect", {x: middle - half + 10, y: top, width: half * 2 - 20, height: bottom - top, rx: 4, fill: "url(#boxColor)"});
    add(layer, "rect", {x: middle - half + 10, y: top + 40, width: half * 2 - 20, height: 12, fill: "#8f3348", opacity: 0.25});
    add(layer, "rect", {x: middle - 21, y: top, width: 42, height: bottom - top, fill: "#fbf0e2"});
    add(layer, "rect", {x: middle - half, y: top, width: half * 2, height: 42, rx: 5, fill: "#e59bab"});
    add(layer, "rect", {x: middle - 21, y: top, width: 42, height: 42, fill: "#fff8ee"});

    const bowY = top + 58;
    [-1, 1].forEach((side) => {
        const satin = {fill: "#fff8ee", stroke: "#d9c4a8", "stroke-width": 2, "stroke-linejoin": "round"};
        add(layer, "path", {...satin, d: `M ${middle} ${bowY} L ${middle + side * 62} ${bowY + 92} L ${middle + side * 44} ${bowY + 86} L ${middle + side * 32} ${bowY + 100} Z`});
        add(layer, "path", {...satin, d: `M ${middle} ${bowY} C ${middle + side * 30} ${bowY - 58} ${middle + side * 112} ${bowY - 50} ${middle + side * 98} ${bowY} C ${middle + side * 90} ${bowY + 38} ${middle + side * 34} ${bowY + 24} ${middle} ${bowY} Z`});
        add(layer, "path", {d: `M ${middle + side * 14} ${bowY - 3} C ${middle + side * 42} ${bowY - 30} ${middle + side * 80} ${bowY - 28} ${middle + side * 80} ${bowY - 1} C ${middle + side * 70} ${bowY + 16} ${middle + side * 36} ${bowY + 10} ${middle + side * 14} ${bowY - 3} Z`, fill: "#e6d3b8"});
    });
    add(layer, "rect", {x: middle - 18, y: bowY - 18, width: 36, height: 36, rx: 9, fill: "#fff8ee", stroke: "#d9c4a8", "stroke-width": 2});
}

function handle(layer, half, top, lift, color){
    const x = half * 0.5;
    add(layer, "path", {
        d: `M ${middle - x} ${top + 55} V ${top} C ${middle - x} ${top - lift} ${middle + x} ${top - lift} ${middle + x} ${top} V ${top + 55}`,
        fill: "none", stroke: color, "stroke-width": 17, "stroke-linecap": "round"
    });
}

function toteBack(layer, reach){
    const {half, top, bottom} = boxSize(reach);
    shadow(layer, bottom, half + 25);
    handle(layer, half, top, 190, "#c9b48f");
    add(layer, "ellipse", {cx: middle, cy: top, rx: half - 2, ry: 20, fill: "#b39d78"});
}

function toteFront(layer, reach){
    const {half, top, bottom} = boxSize(reach);
    const defs = add(layer, "defs");
    addGradient(defs, "toteColor", ["#e3d3b3", "#f2e7d0", "#ddcba8"]);

    add(layer, "path", {
        d: `M ${middle - half} ${top} Q ${middle} ${top + 38} ${middle + half} ${top}
            L ${middle + half - 20} ${bottom - 14} Q ${middle + half - 22} ${bottom} ${middle + half - 38} ${bottom}
            H ${middle - half + 38} Q ${middle - half + 22} ${bottom} ${middle - half + 20} ${bottom - 14} Z`,
        fill: "url(#toteColor)", stroke: "#c9b48f", "stroke-width": 2
    });
    add(layer, "path", {d: `M ${middle - half + 3} ${top + 20} Q ${middle} ${top + 58} ${middle + half - 3} ${top + 20}`, fill: "none", stroke: "#b39d78", "stroke-width": 2.5, "stroke-dasharray": "9 7"});
    const x = half * 0.42;
    add(layer, "path", {d: `M ${middle - x} ${top + 28} C ${middle - x} ${top + 165} ${middle + x} ${top + 165} ${middle + x} ${top + 28}`, fill: "none", stroke: "#c9b48f", "stroke-width": 15, "stroke-linecap": "round"});
    const y = bottom - 72;
    add(layer, "path", {d: `M ${middle} ${y + 28} C ${middle - 52} ${y - 8} ${middle - 26} ${y - 40} ${middle} ${y - 16} C ${middle + 26} ${y - 40} ${middle + 52} ${y - 8} ${middle} ${y + 28} Z`, fill: "#b9505f"});
}

const saggingEdge = (half, y, sag) => curvePoints({x: middle - half, y}, {x: middle, y: y + sag}, {x: middle + half, y});

export const baseDrawings = {
    wrap: {
        back: drawBackPaper,
        front: drawFrontPaper,
        stems: (reach) => ({gatherY: measure(reach).tie, width: 20, endY: measure(reach).bottom + 42}),
        edge: wrapEdge,
        floor: (reach) => measure(reach).bottom + 80
    },
    vase: {
        back: vaseBack,
        front: vaseFront,
        stems: (reach) => ({gatherY: rim(reach) + 12, width: 68}),
        edge: (reach) => saggingEdge(128, rim(reach) - 15, 0),
        floor: () => 962,
        flowersOverFront: true
    },
    "gift-box": {
        back: giftBoxBack,
        front: giftBoxFront,
        stems: (reach) => ({gatherY: boxSize(reach).top + 60, width: 120}),
        edge: (reach) => saggingEdge(boxSize(reach).half, boxSize(reach).top, 0),
        floor: () => 949
    },
    tote: {
        back: toteBack,
        front: toteFront,
        stems: (reach) => ({gatherY: boxSize(reach).top + 60, width: 120}),
        edge: (reach) => saggingEdge(boxSize(reach).half, boxSize(reach).top, 38),
        floor: () => 949
    }
};
