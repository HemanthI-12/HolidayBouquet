import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/worker.js";
import { emptyCard } from "../public/card.js";

function fakeEnv(){
    const saved = new Map();
    return {saved, CARDS: {
        put: async (id, text) => { saved.set(id, text); },
        get: async (id) => saved.has(id) ? JSON.parse(saved.get(id)) : null
    }};
}
const ask = (env, path, body) => worker.fetch(new Request(`https://example.com${path}`, body === undefined ? {} : {method: "POST", body}), env);
const card = {...emptyCard(), flowers: [{name: "red-rose", tucked: false}], message: "Noël 🎄"};

test("a saved card comes back the same through its id", async () => {
    const env = fakeEnv();
    const response = await ask(env, "/api/cards", JSON.stringify(card));
    assert.equal(response.status, 201);
    const {id} = await response.json();
    assert.match(id, /^[A-Za-z0-9_-]{16}$/);
    assert.deepEqual(await (await ask(env, `/api/cards/${id}`)).json(), card);
});

test("bad or huge cards are refused and never saved", async () => {
    const env = fakeEnv();
    assert.equal((await ask(env, "/api/cards", "hello")).status, 400);
    assert.equal((await ask(env, "/api/cards", "{}")).status, 400);
    assert.equal((await ask(env, "/api/cards", "a".repeat(20000))).status, 413);
    assert.equal(env.saved.size, 0);
});

test("only checked data is saved", async () => {
    const env = fakeEnv();
    await ask(env, "/api/cards", JSON.stringify({...card, extra: "x", base: "nope"}));
    assert.deepEqual(JSON.parse([...env.saved.values()][0]), card);
});

test("unknown ids and addresses give 404", async () => {
    for (const path of ["/api/cards/AAAAAAAAAAAAAAAA", "/api/cards/short", "/nope"]) {
        assert.equal((await ask(fakeEnv(), path)).status, 404);
    }
});
