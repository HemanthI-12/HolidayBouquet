import { flowers, greenery, backgrounds, arrangements, bases, friends, occasions, templates,
    maxFlowers, spreadLimits, textLimits } from "./options.js";
import { emptyCard, saveCard, shareCard, loadCard } from "./card.js";
import { drawBouquet, setBackground } from "./bouquet.js";
import { drawFriends } from "./friends.js";
import { makeDraggable, loadMask } from "./drag.js";
import { sealEnvelope } from "./envelope.js";
import { download, makeCardFile, makePicture } from "./export.js";

const find = (selector) => document.querySelector(selector);
const stage = find("#stage");
let card = emptyCard();
let drawn = []; 

function renderflowers(){
    setBackground(stage, card);
    drawn = drawBouquet(find("#bouquet"), card);
}

function renderFriends(){
    drawFriends(find("#friends"), card.friends);
}

function letterWords(){
    return {
        to: card.to && `Dear ${card.to},`,
        message: card.message,
        from: card.from && `From ${card.from}`
    };
}

function renderLetter(letter){
    const words = letterWords();
    for (const part in words) letter.querySelector(`.letter-${part}`).textContent = words[part];
    letter.hidden = !(card.to || card.message || card.from);
}

function fillReceived(){
    find("#envelope-name").textContent = card.to ? `For ${card.to}` : "For you";
    find("#greeting").textContent = occasions[card.occasion].greeting;
    renderLetter(find("#received-letter"));
}


function niceName(name){
    if (name === "babys-breath") return "Baby's breath";
    const words = name.replaceAll("-", " ");
    return words[0].toUpperCase() + words.slice(1);
}

function makeButton(parentId, text, onClick){
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text;
    button.addEventListener("click", onClick);
    find(parentId).append(button);
    return button;
}

const choiceButtons = [];
function makeChoices(parentId, options, isChosen, onPick){
    return Object.keys(options).map((name) => {
        const button = makeButton(parentId, options[name].label ?? niceName(name), () => {
            onPick(name);
            refreshControls();
        });
        choiceButtons.push({button, chosen: () => isChosen(name)});
        return button;
    });
}

function refreshControls(){
    choiceButtons.forEach(({button, chosen}) => button.setAttribute("aria-pressed", chosen()));
    find("#spread").value = card.spread;
    find("#greenSpread").value = card.greenSpread;
    find("#count").textContent = `${card.flowers.length} of ${maxFlowers}`;
}

function say(text){
    find("#status").textContent = text;
}


function flowersChanged(){
    renderflowers();
    refreshControls();
    say("");
}

function shuffle(list){
    for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
    }
}

let edited = false; 

function forgetMoves(){
    card.flowers.forEach((flower) => delete flower.moved);
}

function useTemplate(name){
    if (edited && card.flowers.length > 0 && !confirm("Replace your bouquet with this template? Your letter stays.")) return;
    const {label, flowers: names, ...choices} = templates[name];
    card = {
        ...card, ...choices,
        flowers: names.map((flower) => ({name: flower, tucked: false})),
        friends: [...choices.friends],
        spread: 1,
        greenSpread: 1
    };
    names.forEach(loadMask);
    edited = false;
    flowersChanged();
    renderFriends();
}

function startBuilder(){
    find("#controls").hidden = false;

    makeChoices("#templates", templates, () => false, useTemplate);

    const makeFlowerButtons = (parentId, options) => {
        Object.keys(options).forEach((name) => {
            const button = makeButton(parentId, niceName(name), () => {
                if (card.flowers.length >= maxFlowers) {
                    say(`The bouquet is full at ${maxFlowers}. Remove one to add another.`);
                    return;
                }
                loadMask(name);
                card.flowers.push({name: name, tucked: options === greenery && find("#tuck").checked});
                edited = true;
                flowersChanged();
            });
            const picture = document.createElement("img");
            picture.src = `flowers/${name}.webp`;
            picture.alt = "";
            picture.loading = "lazy";
            button.prepend(picture);
        });
    };
    makeFlowerButtons("#flower-buttons", flowers);
    makeFlowerButtons("#greenery-buttons", greenery);

    makeButton("#edit-buttons", "Shuffle", () => {
        forgetMoves();
        shuffle(card.flowers);
        card.seed = Math.floor(Math.random() * 1000000);
        flowersChanged();
    });
    makeButton("#edit-buttons", "Reset positions", () => {
        forgetMoves();
        flowersChanged();
    });
    makeButton("#edit-buttons", "Remove last", () => {
        card.flowers.pop();
        edited = true;
        flowersChanged();
    });
    makeButton("#edit-buttons", "Clear all", () => {
        card.flowers = [];
        flowersChanged();
    });

    makeChoices("#arrangements", arrangements, (name) => card.arrangement === name, (name) => {
        forgetMoves();
        card.arrangement = name;
        card.background = arrangements[name].background;
        renderflowers();
    });
    makeChoices("#bases", bases, (name) => card.base === name, (name) => {
        card.base = name;
        renderflowers();
    });
    makeChoices("#swatches", backgrounds, (name) => card.background === name, (name) => {
        card.background = name;
        renderflowers();
    }).forEach((button, i) => {
        button.style.backgroundColor = Object.values(backgrounds)[i];
    });
    makeChoices("#friend-buttons", friends, (name) => card.friends.includes(name), (name) => {
        card.friends = card.friends.includes(name)
            ? card.friends.filter((friend) => friend !== name)
            : [...card.friends, name];
        renderFriends();
    });
    makeChoices("#occasions", occasions, (name) => card.occasion === name, (name) => {
        card.occasion = name;
    });

    ["spread", "greenSpread"].forEach((key) => {
        const slider = find(`#${key}`);
        slider.min = spreadLimits.min;
        slider.max = spreadLimits.max;
        slider.addEventListener("input", () => {
            card[key] = Number(slider.value);
            renderflowers();
        });
    });

    Object.keys(textLimits).forEach((key) => {
        const field = find(`#${key}`);
        field.maxLength = textLimits[key];
        field.value = card[key]; 
        field.addEventListener("input", () => {
            card[key] = field.value;
            renderLetter(find("#preview"));
        });
    });

    const withLink = (action) => () => {
        if (card.flowers.length === 0) {
            say("Add at least one flower first.");
            return;
        }
        action(saveCard(card));
    };
    makeButton("#send-buttons", "Preview card", withLink((link) => window.open(link, "_blank")));
    const getLink = async (longLink) => {
        try {
            return {link: await shareCard(card), short: true};
        } catch {
            return {link: longLink, short: false};
        }
    };
    makeButton("#send-buttons", "Copy link", withLink(async (longLink) => {
        say("Making your link...");
        const made = getLink(longLink);
        try {
            const text = made.then(({link}) => new Blob([link], {type: "text/plain"}));
            await navigator.clipboard.write([new ClipboardItem({"text/plain": text})]);
            say((await made).short
                ? "Link copied. Anyone with the link can read the card."
                : "Couldn't make a short link, so a long one was copied. Text messages may break it.");
        } catch {
            say(`Your browser blocked copying. Here's the link: ${(await made).link}`);
        }
    }));
    const savePicture = async () => {
        const greeting = occasions[card.occasion].greeting;
        download(await makePicture(stage, greeting, letterWords(), backgrounds[card.background]), "bouquet-card.png");
    };
    const saveFile = async () => {
        fillReceived();
        const title = occasions[card.occasion].greeting;
        download(await makeCardFile(stage, find("#envelope"), find("#received"), title, backgrounds[card.background]), "bouquet-card.html");
    };
    const email = (text) => {
        const subject = encodeURIComponent(`${occasions[card.occasion].greeting}!`);
        location.href = `mailto:?subject=${subject}&body=${encodeURIComponent(text)}`;
    };
    const makeFile = (action, done) => withLink(async () => {
        say("Making your card...");
        try {
            await action();
            say(done);
        } catch {
            say("That didn't work. Check that the local server is still running, then try again.");
        }
    });

    const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
    makeButton("#send-buttons", "Save picture", makeFile(savePicture, "Saved bouquet-card.png to your downloads."));
    makeButton("#send-buttons", "Save card file", makeFile(saveFile, "Saved bouquet-card.html to your downloads."));
    if (isLocal) {
        makeButton("#send-buttons", "Email", makeFile(async () => {
            await savePicture();
            email("I made you a bouquet. The picture is attached.");
        }, "Now attach bouquet-card.png from your downloads to the email."));
    } else {
        makeButton("#send-buttons", "Email", withLink(async (longLink) => {
            const {link} = await getLink(longLink);
            email(`I made you a bouquet. Open it here:\n\n${link}`);
        }));
    }

    makeDraggable(stage, find("#bouquet"), () => drawn, renderflowers, () => {
        edited = true;
        renderflowers();
    });

    refreshControls();
    renderLetter(find("#preview"));
    renderflowers();
    renderFriends();
}


function startCard(){
    document.body.classList.add("viewing");
    document.title = occasions[card.occasion].greeting;
    setBackground(document.body, card);
    renderflowers();
    renderFriends();

    fillReceived();
    sealEnvelope();
}

const received = await loadCard();
if (received) {
    card = received;
    startCard();
} else {
    startBuilder();
    if (location.hash.length > 1 || location.search.includes("c=")) say("That card couldn't be found, or its link is incomplete, so here's the bouquet builder instead.");
}
window.addEventListener("hashchange", () => location.reload());
