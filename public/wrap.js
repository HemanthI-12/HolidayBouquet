import { add, addGradient, curvePoints, middle } from "./svg.js";

export function measure(reach){
    const tie = 710 + reach * 0.35;
    return {
        half: Math.min(350, Math.max(180, reach + 80)),
        neck: 480 + reach * 0.45,                       
        tie: tie,                                       
        bottom: tie + 90
    };
}

export function drawBackPaper(stage, reach){
    const {half, tie} = measure(reach);
    const top = 390 - reach * 0.45;

    const defs = add(stage, "defs", {});
    addGradient(defs, "paperBack", ["#c39a69", "#d8b485"]);
    addGradient(defs, "paperLeft", ["#e6c79c", "#cfa776"]);
    addGradient(defs, "paperRight", ["#d9b586", "#ecd0a8"]);

    add(stage, "path", {
        d: `M ${middle} ${tie}
            L ${middle - half} ${top + 95}
            L ${middle - half * 0.72} ${top}
            L ${middle - half * 0.3} ${top + 45}
            L ${middle + half * 0.12} ${top - 20}
            L ${middle + half * 0.5} ${top + 40}
            L ${middle + half * 0.8} ${top + 5}
            L ${middle + half} ${top + 105} Z`,
        fill: "url(#paperBack)",
        stroke: "#b78d5c",
        "stroke-width": 2,
        "stroke-linejoin": "round"
    });
}

function sheetEdge(reach, side){
    const {half, neck} = measure(reach);
    return {
        outer: {x: middle + side * half, y: 430 - reach * 0.1},
        bend: {x: middle + side * half * 0.45, y: neck - 15},
        inner: {x: middle - side * half * 0.3, y: neck + 45}
    };
}

export function wrapEdge(reach){
    return [-1, 1].flatMap((side) => {
        const {outer, bend, inner} = sheetEdge(reach, side);
        return curvePoints(outer, bend, inner);
    });
}

function drawFrontSheet(stage, reach, side){
    const {half, neck, tie} = measure(reach);
    const {outer, bend, inner} = sheetEdge(reach, side);
    const {x: outerX, y: outerY} = outer;
    const innerX = inner.x;
    const bulge = 0.55 + reach * 0.0013; 

    add(stage, "path", {
        d: `M ${outerX} ${outerY}
            Q ${bend.x} ${bend.y} ${innerX} ${inner.y}
            Q ${middle - side * 45} ${(neck + tie) / 2 + 40} ${middle - side * 24} ${tie}
            L ${middle + side * 24} ${tie}
            Q ${middle + side * half * bulge} ${(outerY + tie) / 2 + 45 + reach * 0.2} ${outerX} ${outerY} Z`,
        fill: side < 0 ? "url(#paperLeft)" : "url(#paperRight)",
        stroke: "#bd9563",
        "stroke-width": 1.5,
        "stroke-linejoin": "round"
    });

    add(stage, "path", {
        d: `M ${outerX} ${outerY}
            Q ${bend.x} ${bend.y} ${innerX} ${inner.y}
            Q ${middle + side * half * 0.4} ${neck + 30} ${outerX} ${outerY} Z`,
        fill: "#f6e4c8"
    });

    [0.28, 0.5].forEach((amount) => {
        add(stage, "path", {
            d: `M ${middle + side * half * amount} ${neck + 40 - amount * 45}
                Q ${middle + side * half * amount * 0.6} ${(neck + tie) / 2 + 20} ${middle + side * 14 * amount} ${tie}`,
            fill: "none",
            stroke: "#a87f4f",
            "stroke-opacity": 0.35,
            "stroke-width": 2.5
        });
    });
}

function drawRibbon(stage, tie){
    const ribbon = {fill: "#a3182b", stroke: "#7d0f1f", "stroke-width": 1.5, "stroke-linejoin": "round"};

    [-1, 1].forEach((side) => {
        add(stage, "path", {...ribbon,
            d: `M ${middle} ${tie} Q ${middle + side * 30} ${tie + 50} ${middle + side * 48} ${tie + 105}
                L ${middle + side * 62} ${tie + 88} L ${middle + side * 78} ${tie + 96}
                Q ${middle + side * 58} ${tie + 35} ${middle} ${tie} Z`
        });
        add(stage, "path", {...ribbon,
            d: `M ${middle} ${tie} C ${middle + side * 35} ${tie - 60} ${middle + side * 115} ${tie - 55} ${middle + side * 100} ${tie - 5}
                C ${middle + side * 92} ${tie + 35} ${middle + side * 35} ${tie + 22} ${middle} ${tie} Z`
        });
        add(stage, "path", {
            d: `M ${middle + side * 14} ${tie - 4} C ${middle + side * 42} ${tie - 32} ${middle + side * 82} ${tie - 32} ${middle + side * 82} ${tie - 6}
                C ${middle + side * 74} ${tie + 14} ${middle + side * 36} ${tie + 10} ${middle + side * 14} ${tie - 4} Z`,
            fill: "#7d0f1f"
        });
    });

    add(stage, "rect", {...ribbon, x: middle - 19, y: tie - 19, width: 38, height: 38, rx: 10, fill: "#bb2238"});
}

export function drawFrontPaper(stage, reach){
    const {tie, bottom} = measure(reach);

    add(stage, "path", {
        d: `M ${middle - 24} ${tie} L ${middle - 88} ${bottom - 8} L ${middle - 45} ${bottom + 6}
            L ${middle} ${bottom - 6} L ${middle + 48} ${bottom + 8} L ${middle + 90} ${bottom - 10} L ${middle + 24} ${tie} Z`,
        fill: "url(#paperLeft)",
        stroke: "#bd9563",
        "stroke-width": 1.5,
        "stroke-linejoin": "round"
    });

    drawFrontSheet(stage, reach, -1);
    drawFrontSheet(stage, reach, 1);
    drawRibbon(stage, tie);
}
