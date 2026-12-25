import { cleanCard } from "../public/card.js";

const maxSize = 10000;

function makeId(){
    const bytes = crypto.getRandomValues(new Uint8Array(12));
    return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_");
}

async function saveNewCard(request, env){
    if (Number(request.headers.get("Content-Length")) > maxSize) return Response.json({error: "Card is too big"}, {status: 413});
    const text = await request.text();
    if (text.length > maxSize) return Response.json({error: "Card is too big"}, {status: 413});

    let card = null;
    try {
        card = cleanCard(JSON.parse(text));
    } catch {
    }
    if (!card) return Response.json({error: "Not a card"}, {status: 400});

    const id = makeId();
    await env.CARDS.put(id, JSON.stringify(card));
    return Response.json({id}, {status: 201});
}

export default {
    async fetch(request, env){
        const {pathname} = new URL(request.url);

        if (pathname === "/api/cards" && request.method === "POST") return saveNewCard(request, env);

        const id = pathname.match(/^\/api\/cards\/([A-Za-z0-9_-]{16})$/)?.[1];
        if (id && request.method === "GET") {
            const card = await env.CARDS.get(id, "json");
            return card ? Response.json(card) : Response.json({error: "No such card"}, {status: 404});
        }
        return new Response("Not found", {status: 404});
    }
};
