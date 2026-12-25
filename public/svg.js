
export const middle = 400;

export function add(parent, tag, attributes = {}){
    const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const key in attributes) {
        element.setAttribute(key, attributes[key]);
    }
    parent.append(element);
    return element;
}

export function curvePoints(start, bend, end){
    const points = [];
    for (let t = 0; t <= 1.0001; t += 0.025) {
        const at = (key) => (1 - t) ** 2 * start[key] + 2 * t * (1 - t) * bend[key] + t ** 2 * end[key];
        points.push({x: at("x"), y: at("y")});
    }
    return points;
}

export function addGradient(parent, id, colors){
    const gradient = add(parent, "linearGradient", {id: id, x1: 0, y1: 0, x2: 1, y2: 0});
    colors.forEach((color, i) => {
        add(gradient, "stop", {offset: i / (colors.length - 1), "stop-color": color});
    });
}
