import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { emptyCard, cleanCard, encodeCard, decodeCard } from "../public/card.js";
import { baseDrawings } from "../public/bases.js";
import { layouts, greeneryFan, measureReach, bouquetScale, clearance } from "../public/layouts.js";
import { sizes, stemEnds, templates, arrangements, bases, backgrounds, friends, occasions, maxFlowers } from "../public/options.js";

const rose = {name: "red-rose", tucked: false};
const sample = (changes = {}) => ({...emptyCard(), flowers: [rose], ...changes});

test("a card survives the trip through a link, emoji and accents included", () => {
    const card = sample({to: "Zoë", message: "Joyeux Noël 🎄\nSecond line", from: "愛", friends: ["bee"], spread: 1.5});
    const text = encodeCard(card);
    assert.match(text, /^[A-Za-z0-9_-]+$/);
    assert.deepEqual(decodeCard(text), card);
});

test("damaged links give null instead of crashing", () => {
    for (const text of ["", "hello", "%%%", encodeCard(sample()).slice(0, 40), "a".repeat(20000)]) {
        assert.equal(decodeCard(text), null);
    }
});

test("things that aren't cards are refused", () => {
    for (const raw of [null, [], "text", 5, {}, {v: 2, flowers: [rose]}, {v: 1, flowers: "rose"}, {v: 1, flowers: []}]) {
        assert.equal(cleanCard(raw), null);
    }
});

test("unknown flowers and choices are dropped", () => {
    const card = cleanCard({
        ...sample(),
        flowers: [rose, null, {name: "../secret"}, {name: "constructor"}, {name: "red-rose", tucked: true}],
        base: "toString", background: "javascript:alert(1)", arrangement: 7, friends: ["dragon", "bear", "bear"], extra: "x"
    });
    assert.deepEqual(card.flowers, [rose, rose]);
    assert.equal(card.base, "wrap");
    assert.equal(card.background, "lavender");
    assert.equal(card.arrangement, "french-garden");
    assert.deepEqual(card.friends, ["bear"]);
    assert.equal("extra" in card, false);
});

test("dragged positions survive the link, and bad ones are fixed or dropped", () => {
    const moved = {x: 500, y: 300, angle: 20, z: 2};
    const card = sample({flowers: [{...rose, moved}, rose]});
    assert.deepEqual(decodeCard(encodeCard(card)), card);

    const read = (value) => cleanCard(sample({flowers: [{...rose, moved: value}]})).flowers[0].moved;
    assert.deepEqual(read({x: 99999, y: -5, angle: 900, z: 0}), {x: 1800, y: -5, angle: 180, z: 1});
    for (const bad of [null, "here", {x: 1}, {...moved, x: "1"}, {...moved, y: null}]) assert.equal(read(bad), undefined);
});

test("too many flowers, long text and big numbers are cut down", () => {
    const card = cleanCard(sample({flowers: Array(100).fill(rose), message: "a".repeat(9999), to: 5, spread: 99, greenSpread: -4}));
    assert.equal(card.flowers.length, maxFlowers);
    assert.equal(card.message.length, 500);
    assert.equal(card.to, "");
    assert.equal(card.spread, 4.1);
    assert.equal(card.greenSpread, 0.6);
});

test("every arrangement gives one usable, repeatable spot per flower", () => {
    for (const name in arrangements) {
        for (let count = 0; count <= maxFlowers; count++) {
            const spots = layouts[name](count, 1, 42);
            assert.equal(spots.length, count);
            assert.ok(spots.every((spot) => [spot.x, spot.y, spot.angle, spot.size].every(Number.isFinite)));
            assert.deepEqual(spots, layouts[name](count, 1, 42));
            assert.ok(Number.isFinite(measureReach(spots)));
        }
    }
    assert.equal(greeneryFan(1, 0, 1, false, 1)[0].angle, 0);
});

test("no container ever covers a flower, whatever the size, count or arrangement", () => {
    for (const base in bases) for (const name in arrangements) for (const spread of [0.6, 1, 2, 4.1]) {
        for (const size of [95, 195]) for (let count = 1; count <= maxFlowers; count++) {
            const scale = bouquetScale(count);
            const spots = layouts[name](count, spread * scale, 7);
            const circles = spots.map((spot) => ({x: spot.x, y: spot.y, radius: size * spot.size * scale * 0.48}));
            const edge = baseDrawings[base].edge(measureReach(spots));
            const drop = clearance(circles, edge);
            for (const {x, y, radius} of circles) for (const point of edge) {
                const isBelow = point.y + drop > y;
                if (Math.abs(point.x - x) < radius) assert.ok(isBelow && Math.hypot(point.x - x, point.y + drop - y) > radius + 13);
            }
        }
    }
});

test("templates only use things that exist", () => {
    for (const template of Object.values(templates)) {
        assert.ok(template.flowers.length <= maxFlowers);
        template.flowers.forEach((name) => assert.ok(name in sizes, name));
        template.friends.forEach((name) => assert.ok(name in friends, name));
        assert.ok(template.arrangement in arrangements && template.base in bases);
        assert.ok(template.background in backgrounds && template.occasion in occasions);
    }
});

test("every flower has a picture", () => {
    for (const name in stemEnds) assert.ok(name in sizes, name);
    for (const name in sizes) {
        assert.ok(existsSync(new URL(`../public/flowers/${name}.webp`, import.meta.url)), name);
    }
});
