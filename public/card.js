import { sizes, greenery, backgrounds, arrangements, bases, friends, occasions,
    maxFlowers, spreadLimits, textLimits } from "./options.js";

export function emptyCard(){
    return {
        v: 1,
        flowers: [],
        arrangement: "french-garden",
        spread: 1,
        greenSpread: 1,
        base: "wrap",
        background: "lavender",
        friends: [],
        seed: 1,
        occasion: "just-because",
        to: "",
        message: "",
        from: ""
    };
}

const limit = (number, min, max) => Math.min(max, Math.max(min, number));

export function cleanMove(moved){
    if (!["x", "y", "angle", "z"].every((key) => Number.isFinite(moved?.[key]))) return null;
    return {
        x: Math.round(limit(moved.x, -1000, 1800)),
        y: Math.round(limit(moved.y, -1000, 2500)),
        angle: Math.round(limit(moved.angle, -180, 180)),
        z: Math.round(limit(moved.z, 1, 1000000))
    };
}

export function cleanCard(raw){
    const card = emptyCard();
    if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return null;
    if (raw.v !== 1 || !Array.isArray(raw.flowers)) return null;

    card.flowers = raw.flowers
        .filter((flower) => typeof flower?.name === "string" && Object.hasOwn(sizes, flower.name))
        .slice(0, maxFlowers)
        .map((flower) => {
            const clean = {name: flower.name, tucked: flower.tucked === true && Object.hasOwn(greenery, flower.name)};
            const moved = cleanMove(flower.moved);
            if (moved) clean.moved = moved;
            return clean;
        });
    if (card.flowers.length === 0) return null;

    const choices = {arrangement: arrangements, base: bases, background: backgrounds, occasion: occasions};
    for (const key in choices) {
        if (typeof raw[key] === "string" && Object.hasOwn(choices[key], raw[key])) card[key] = raw[key];
    }

    for (const key of ["spread", "greenSpread"]) {
        if (Number.isFinite(raw[key])) {
            card[key] = limit(raw[key], spreadLimits.min, spreadLimits.max);
        }
    }

    if (Number.isInteger(raw.seed)) card.seed = raw.seed;
    if (Array.isArray(raw.friends)) card.friends = Object.keys(friends).filter((name) => raw.friends.includes(name));

    for (const key in textLimits) {
        if (typeof raw[key] === "string") card[key] = raw[key].slice(0, textLimits[key]);
    }
    return card;
}

export function encodeCard(card){
    const bytes = new TextEncoder().encode(JSON.stringify(card));
    let text = "";
    for (const byte of bytes) text += String.fromCharCode(byte);
    return btoa(text).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

export function decodeCard(text){
    if (text.length > 10000) return null;
    try {
        const plain = atob(text.replaceAll("-", "+").replaceAll("_", "/"));
        const bytes = Uint8Array.from(plain, (letter) => letter.charCodeAt(0));
        return cleanCard(JSON.parse(new TextDecoder().decode(bytes)));
    } catch {
        return null;
    }
}

export function saveCard(card){
    return `${location.origin}${location.pathname}#${encodeCard(card)}`;
}

let lastShared = {};
export async function shareCard(card){
    const text = JSON.stringify(card);
    if (lastShared.text !== text) {
        const response = await fetch("/api/cards", {method: "POST", body: text});
        if (!response.ok) throw new Error("Could not save the card");
        const {id} = await response.json();
        lastShared = {text: text, link: `${location.origin}/?c=${id}`};
    }
    return lastShared.link;
}

export async function loadCard(){
    const id = new URLSearchParams(location.search).get("c");
    if (!id) return decodeCard(location.hash.slice(1));
    try {
        const response = await fetch(`/api/cards/${encodeURIComponent(id)}`);
        return response.ok ? cleanCard(await response.json()) : null;
    } catch {
        return null;
    }
}
