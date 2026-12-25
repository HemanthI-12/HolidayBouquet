// Works out where flowers go. Nothing here draws anything.
// Each arrangement returns one {x, y, angle, size} per flower. size is a multiplier.

import { maxFlowers } from "./options.js";
import { middle } from "./svg.js";

const centerY = 420;
const goldenAngle = 137.5 * Math.PI / 180;

// A number from 0 to 1 that looks random but is always the same for the same seed and n,
// so the sender and the recipient see the same bouquet.
function random(seed, n){
    let h = Math.imul(seed ^ (n * 374761393), 668265263);
    h = Math.imul(h ^ (h >>> 15), 2246822519);
    h ^= h >>> 13;
    return (h >>> 0) / 4294967296;
}

// 1 for up to 6 flowers, shrinking to 0.75 for a full bouquet.
export function bouquetScale(count){
    const fullness = Math.max(0, count - 6) / (maxFlowers - 6);
    return 1 - 0.25 * fullness;
}

// A dense dome, spiralling out from the middle like sunflower seeds.
function frenchGarden(count, spread, seed){
    const spots = [];
    for (let j = 0; j < count; j++) {
        const angle = j * goldenAngle;
        const distance = 62 * Math.sqrt(j) * spread;
        spots.push({
            x: middle + Math.cos(angle) * distance,
            y: centerY + Math.sin(angle) * distance * 0.85,
            angle: random(seed, j) * 40 - 20,
            size: 1
        });
    }
    return spots;
}

// The same spiral, but wider, with uneven heights, sizes and tilts.
function wildMeadow(count, spread, seed){
    const spots = [];
    for (let j = 0; j < count; j++) {
        const angle = j * goldenAngle + random(seed, j) * 0.6;
        const distance = 72 * Math.sqrt(j) * spread;
        spots.push({
            x: middle + Math.cos(angle) * distance * 1.05,
            y: centerY - 15 + Math.sin(angle) * distance * 0.85 + (random(seed, j + 100) * 80 - 50) * spread,
            angle: random(seed, j + 200) * 60 - 30,
            size: 0.85 + random(seed, j + 300) * 0.3
        });
    }
    return spots;
}

// One flower in the middle, then rings of 6, 12 and 18 around it.
function classicRound(count, spread){
    const spots = [];
    let ring = 0;
    while (spots.length < count) {
        const room = ring === 0 ? 1 : ring * 6;
        const inRing = Math.min(room, count - spots.length);
        for (let j = 0; j < inRing; j++) {
            const angle = -Math.PI / 2 + ring * 0.26 + 2 * Math.PI * j / inRing;
            const distance = 104 * ring * spread;
            spots.push({
                x: middle + Math.cos(angle) * distance,
                y: centerY + Math.sin(angle) * distance * 0.85,
                angle: 0,
                size: 1
            });
        }
        ring++;
    }
    return spots;
}

export const layouts = {
    "french-garden": frenchGarden,
    "wild-meadow": wildMeadow,
    "classic-round": classicRound
};

// Fans greenery around the top, behind the flowers. The meadow gets bigger, wilder sprigs.
export function greeneryFan(count, bloomCount, spread, wild, seed){
    const distance = (62 * Math.sqrt(bloomCount) + 30) * spread;
    const spots = [];
    for (let j = 0; j < count; j++) {
        const tilt = wild ? random(seed, j + 400) * 16 - 8 : 0;
        const angle = (count === 1 ? 0 : -80 + 160 * j / (count - 1)) + tilt;
        const radians = angle * Math.PI / 180;
        const reach = distance + (wild ? random(seed, j + 500) * 35 : 0);
        spots.push({
            x: middle + Math.sin(radians) * reach,
            y: centerY - Math.cos(radians) * reach,
            angle: angle,
            size: wild ? 1.12 : 1
        });
    }
    return spots;
}

const gap = 14; // the space between the lowest flowers and the container

// How far to move the container down so it doesn't cover any flower.
// circles are the flowers, as {x, y, radius}. edge is points along the container's top.
export function clearance(circles, edge){
    let drop = -40; // small bouquets can sit a little deeper than the drawing's usual height
    for (const {x, y, radius} of circles) {
        const room = radius + gap;
        for (const point of edge) {
            const across = Math.abs(point.x - x);
            if (across >= room) continue; // this part of the edge isn't under the flower
            drop = Math.max(drop, y + Math.sqrt(room ** 2 - across ** 2) - point.y);
        }
    }
    return drop;
}

// Shrinks and shifts everything just enough to fit the 800 by 1000 stage.
// circles are everything that has to be seen. floor is the lowest point of the container.
export function fitStage(circles, floor){
    const top = Math.min(...circles.map(({y, radius}) => y - radius));
    const reach = Math.max(...circles.map(({x, radius}) => Math.abs(x - middle) + radius));
    const scale = Math.min(1, 940 / (floor - top), 390 / reach);
    // Things shrink toward the middle, and the container never goes below 965.
    return {scale, x: middle * (1 - scale), y: Math.min(floor, 965) - floor * scale};
}

// How far out the outermost flower is, so the container can match.
// Stops at 300 to fit the stage.
export function measureReach(spots){
    const distances = spots.map((spot) => Math.hypot(spot.x - middle, (spot.y - centerY) / 0.85));
    return Math.min(300, Math.max(0, ...distances));
}
