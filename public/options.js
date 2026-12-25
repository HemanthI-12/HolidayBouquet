export const flowers = {
    "red-rose": 160,
    "pink-garden-rose": 165,
    "garden-rose": 160,
    "yellow-rose": 155,
    peony: 195,
    "ivory-peony": 190,
    poinsettia: 170,
    ranunculus: 125,
    camellia: 145,
    "ivory-carnation": 135,
    gardenia: 140,
    tulip: 125,
    "red-tulip": 125,
    lily: 185,
    orchid: 150,
    magnolia: 175,
    lotus: 170,
    hydrangea: 195,
    "pink-hydrangea": 195,
    lilac: 160,
    dahlia: 165,
    "purple-dahlia": 165,
    chrysanthemum: 145,
    marigold: 125,
    sunflower: 185,
    "wine-sunflower": 175,
    gerbera: 145,
    daisy: 105,
    cosmos: 110,
    "pink-cosmos": 110,
    anemone: 125,
    poppy: 140,
    cornflower: 100,
    daffodil: 130,
    iris: 155,
    hibiscus: 165,
    frangipani: 125,
    hellebore: 125,
    clematis: 135,
    pansy: 105,
    "cherry-blossom": 95,
    "forget-me-not": 100,
    "lily-of-the-valley": 140
};

export const greenery = {
    eucalyptus: 250,
    "winter-berries": 215,
    "babys-breath": 200,
    "olive-branch": 235,
    "leatherleaf-fern": 230,
    "maidenhair-fern": 215,
    salal: 215,
    "english-ivy": 205,
    "dusty-miller": 195,
    "hosta-leaf": 200,
    "monstera-leaf": 225,
    "japanese-maple": 215,
    lavender: 200,
    mimosa: 200,
    "plum-blossom": 205
};

export const sizes = {...flowers, ...greenery};

export const stemEnds = {
    eucalyptus: {x: 0.514, y: 0.975, color: "#756430"},
    "winter-berries": {x: 0.501, y: 0.9, color: "#7e5a43"},
    "babys-breath": {x: 0.439, y: 0.975, color: "#74772f"},
    "olive-branch": {x: 0.5, y: 0.92, color: "#856f4d"},
    "leatherleaf-fern": {x: 0.5, y: 0.92, color: "#7c7c2a"},
    "maidenhair-fern": {x: 0.502, y: 0.93, color: "#404018"},
    salal: {x: 0.495, y: 0.92, color: "#6a4e14"},
    "english-ivy": {x: 0.5, y: 0.92, color: "#6a5718"},
    "dusty-miller": {x: 0.499, y: 0.92, color: "#a3a891"},
    "hosta-leaf": {x: 0.498, y: 0.92, color: "#708122"},
    "monstera-leaf": {x: 0.499, y: 0.92, color: "#5e7807"},
    "japanese-maple": {x: 0.496, y: 0.92, color: "#5f3716"},
    lavender: {x: 0.508, y: 0.93, color: "#6f7a48"},
    mimosa: {x: 0.486, y: 0.9, color: "#7e6a16"},
    "plum-blossom": {x: 0.1, y: 0.87, color: "#6b4a36", turn: -45},
    "lily-of-the-valley": {x: 0.5, y: 0.72, color: "#6f9155"},
    tulip: {x: 0.519, y: 0.84, color: "#6f9155"},
    "red-tulip": {x: 0.474, y: 0.85, color: "#5f8248"},
    iris: {x: 0.5, y: 0.66, color: "#56763f"}
};

export const backgrounds = {
    lavender: "#e6e6fa",
    "baby-blue": "#d6eaf8",
    pink: "#fbdde6",
    cream: "#fbf5e9",
    sage: "#dde8d9",
    peach: "#fde3d3"
};

export const arrangements = {
    "french-garden": {label: "French garden", background: "lavender"},
    "wild-meadow": {label: "Wild meadow", background: "sage"},
    "classic-round": {label: "Classic round", background: "baby-blue"}
};

export const bases = {
    wrap: {label: "Paper wrap"},
    vase: {label: "Vase"},
    "gift-box": {label: "Gift box"},
    tote: {label: "Tote bag"}
};

export const friends = {
    bear: {label: "Teddy bear"},
    bunny: {label: "Bunny"},
    bee: {label: "Bee"},
    butterfly: {label: "Butterfly"}
};

export const occasions = {
    "just-because": {label: "Just because", greeting: "A bouquet for you"},
    christmas: {label: "Christmas", greeting: "Merry Christmas"},
    birthday: {label: "Birthday", greeting: "Happy birthday"},
    anniversary: {label: "Anniversary", greeting: "Happy anniversary"},
    valentines: {label: "Valentine's Day", greeting: "Happy Valentine's Day"}
};

export const maxFlowers = 40;
export const spreadLimits = {min: 0.6, max: 4.1};
export const textLimits = {to: 40, message: 500, from: 40};

export const templates = {
    "christmas-morning": {
        label: "Christmas morning", occasion: "christmas",
        flowers: ["poinsettia", "red-rose", "ivory-peony", "red-rose", "poinsettia", "ivory-carnation", "red-rose",
            "winter-berries", "eucalyptus", "winter-berries", "eucalyptus", "winter-berries"],
        arrangement: "french-garden", base: "wrap", background: "cream", friends: ["bear"]
    },
    "winter-white": {
        label: "Winter white", occasion: "christmas",
        flowers: ["ivory-peony", "gardenia", "ivory-carnation", "cosmos", "ivory-peony", "cosmos", "gardenia",
            "babys-breath", "eucalyptus", "dusty-miller", "eucalyptus", "babys-breath"],
        arrangement: "classic-round", base: "vase", background: "baby-blue", friends: ["bunny"]
    },
    "birthday-brights": {
        label: "Birthday brights", occasion: "birthday",
        flowers: ["gerbera", "sunflower", "pink-garden-rose", "cornflower", "yellow-rose", "pink-cosmos", "dahlia", "cornflower",
            "mimosa", "salal", "mimosa", "salal"],
        arrangement: "classic-round", base: "gift-box", background: "peach", friends: ["butterfly"]
    },
    "love-letter": {
        label: "Love letter", occasion: "valentines",
        flowers: ["red-rose", "pink-garden-rose", "red-rose", "ranunculus", "red-rose", "ranunculus", "peony", "red-rose",
            "babys-breath", "eucalyptus", "babys-breath", "eucalyptus", "babys-breath"],
        arrangement: "french-garden", base: "wrap", background: "pink", friends: ["bear"]
    },
    "years-together": {
        label: "Years together", occasion: "anniversary",
        flowers: ["peony", "garden-rose", "ivory-peony", "ranunculus", "garden-rose", "peony", "ranunculus",
            "olive-branch", "eucalyptus", "olive-branch", "eucalyptus"],
        arrangement: "french-garden", base: "vase", background: "lavender", friends: []
    },
    "wildflower-walk": {
        label: "Wildflower walk", occasion: "just-because",
        flowers: ["daisy", "poppy", "cornflower", "pink-cosmos", "daisy", "cornflower", "cosmos", "anemone", "daisy",
            "lavender", "maidenhair-fern", "mimosa", "leatherleaf-fern", "lavender"],
        arrangement: "wild-meadow", base: "tote", background: "sage", friends: ["bee", "butterfly"]
    }
};
