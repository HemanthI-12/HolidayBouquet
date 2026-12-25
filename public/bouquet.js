import { sizes, greenery, backgrounds, stemEnds } from "./options.js";
import { add } from "./svg.js";
import { layouts, greeneryFan, bouquetScale, measureReach, clearance, fitStage } from "./layouts.js";
import { baseDrawings, drawStem } from "./bases.js";

const middleOfPicture = {x: 0.5, y: 0.5};

function placeFlower(image, spot, size, turn){
    image.setAttribute("x", spot.x - size / 2);
    image.setAttribute("y", spot.y - size / 2);
    image.setAttribute("transform", `rotate(${spot.angle + turn}, ${spot.x}, ${spot.y})`);
}

export function drawBouquet(layer, card){
    layer.replaceChildren();
    if (card.flowers.length === 0) return [];

    const isBack = (flower) => Object.hasOwn(greenery, flower.name) && !flower.tucked;
    const back = card.flowers.filter(isBack);
    const front = card.flowers.filter((flower) => !isBack(flower));

    const scale = bouquetScale(card.flowers.length);
    const wild = card.arrangement === "wild-meadow";
    const backSpots = greeneryFan(back.length, front.length, card.greenSpread * scale, wild, card.seed);
    const frontSpots = layouts[card.arrangement](front.length, card.spread * scale, card.seed);

    front.forEach((flower, j) => {
        if (!flower.tucked) return;
        frontSpots[j].angle = Math.max(-75, Math.min(75, (frontSpots[j].x - 400) * 0.35));
        frontSpots[j].size *= 0.8;
    });

    const base = baseDrawings[card.base];
    const circles = (flowers, spots) => flowers.map((flower, j) =>
        ({x: spots[j].x, y: spots[j].y, radius: sizes[flower.name] * spots[j].size * scale * 0.48}));
    const reach = measureReach(frontSpots);
    const frontCircles = circles(front, frontSpots);
    const drop = clearance(frontCircles, base.edge(reach));
    const fit = fitStage([...frontCircles, ...circles(back, backSpots)], base.floor(reach) + drop);
    layer.setAttribute("transform", `translate(${fit.x} ${fit.y}) scale(${fit.scale})`);

    const gather = base.stems(reach);
    gather.gatherY += drop;
    if (gather.endY) gather.endY += drop;
    const drawBase = (part) => part(add(layer, "g", {transform: `translate(0 ${drop})`}), reach);

    const limits = {
        left: (75 - fit.x) / fit.scale, right: (725 - fit.x) / fit.scale,
        top: (75 - fit.y) / fit.scale, bottom: (920 - fit.y) / fit.scale
    };

    const makeItem = (flower, spot) => ({
        flower: flower,
        spot: {...spot, ...flower.moved}, 
        size: sizes[flower.name] * spot.size * scale,
        turn: stemEnds[flower.name]?.turn ?? 0,
        gatherY: gather.gatherY, 
        limits: limits
    });
    const byHeight = (a, b) => (a.flower.moved?.z ?? 0) - (b.flower.moved?.z ?? 0);
    const backItems = back.map((flower, j) => makeItem(flower, backSpots[j])).sort(byHeight);
    const frontItems = front.map((flower, j) => makeItem(flower, frontSpots[j])).reverse().sort(byHeight);
    const items = [...backItems, ...frontItems];

    drawBase(base.back);
    const stems = items.map(({flower, spot, size}) =>
        drawStem(layer, spot, size, stemEnds[flower.name] ?? middleOfPicture, gather, card.flowers.indexOf(flower)));
    if (base.flowersOverFront) drawBase(base.front);
    items.forEach((item, j) => {
        item.image = add(layer, "image", {href: `flowers/${item.flower.name}.webp`, width: item.size, height: item.size});
        placeFlower(item.image, item.spot, item.size, item.turn);
        item.moveTo = (spot) => {
            item.spot = {...item.spot, ...spot};
            placeFlower(item.image, item.spot, item.size, item.turn);
            stems[j](item.spot);
        };
    });
    if (!base.flowersOverFront) drawBase(base.front);
    return items;
}

export function setBackground(stage, card){
    stage.style.backgroundColor = backgrounds[card.background];
}
