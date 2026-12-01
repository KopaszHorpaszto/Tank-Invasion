import { game } from "./gamestate.js";
import { canPlaceTower, getSelectedTowerType } from "./tower.js";
import { mouse } from "./input.js";
import { t } from "./i18n/i18n.js";
import { canvas } from "./canvas.js";

export const map1 = {
        name: "Map 1",
        descriptionKey: "map.description.1",

        columns: 18,
        rows: 17,

        waveType: 1,
        waveSet: "map1",

        paths: [
            [
                { x: 1, y: 0},
                { x: 1, y: 1 },
                { x: 1, y: 2 },
                { x: 2, y: 2 },
                { x: 3, y: 2 },
                { x: 4, y: 2 },
                { x: 5, y: 2 },
                { x: 6, y: 2 },
                { x: 7, y: 2 },
                { x: 8, y: 2 },
                { x: 9, y: 2 },
                { x: 10, y: 2 },
                { x: 11, y: 2 },
                { x: 12, y: 2 },
                { x: 13, y: 2 },
                { x: 14, y: 2 },
                { x: 15, y: 2 },
                { x: 16, y: 2 },
                { x: 17, y: 2 },
                { x: 17, y: 3 },
                { x: 17, y: 4 },
                { x: 17, y: 5 },
                { x: 17, y: 6 },
                { x: 17, y: 7 },
                { x: 17, y: 8 },
                { x: 16, y: 8 },
                { x: 15, y: 8 },
                { x: 14, y: 8 },
                { x: 13, y: 8 },
                { x: 12, y: 8 },
                { x: 11, y: 8 },
                { x: 10, y: 8 },
                { x: 9, y: 8 },
                { x: 8, y: 8 },
                { x: 7, y: 8 },
                { x: 6, y: 8 },
                { x: 5, y: 8 },
                { x: 4, y: 8 },
                { x: 3, y: 8 },
                { x: 2, y: 8 },
                { x: 1, y: 8 },
                { x: 0, y: 8 },
                { x: 0, y: 9 },
                { x: 0, y: 10},
                { x: 0, y: 11 },
                { x: 0, y: 12 },
                { x: 0, y: 13 },
                { x: 0, y: 14 },
                { x: 1, y: 14 },
                { x: 2, y: 14 },
                { x: 3, y: 14 },
                { x: 4, y: 14 },
                { x: 5, y: 14 },
                { x: 6, y: 14 },
                { x: 7, y: 14 },
                { x: 8, y: 14 },
                { x: 9, y: 14 },
                { x: 10, y: 14 },
                { x: 11, y: 14 },
                { x: 12, y: 14 },
                { x: 13, y: 14 },
                { x: 14, y: 14 },
                { x: 15, y: 14 },
                { x: 16, y: 14 },
                { x: 16, y: 15 },
                { x: 16, y: 16 }
            ]
        ],

        labels: [
            { text: "Entry", x: 1, y: 0 },
            { text: "Exit", x: 16, y: 16 }
        ],

        labelCells: [
            { x: 1, y: 0 },
            { x: 16, y: 16 }
        ],
    };

export const map2 = {
        name: "Map 2",
        descriptionKey: "map.description.2",

        columns: 18,
        rows: 17,

        waveType: 4,
        waveSet: "map2",

        paths: [
            [
                { x: 17, y: 1},
                { x: 16, y: 1},
                { x: 15, y: 1},
                { x: 14, y: 1},
                { x: 13, y: 1},
                { x: 12, y: 1},
                { x: 11, y: 1},
                { x: 10, y: 1},
                { x: 9, y: 1},
                { x: 8, y: 1},
                { x: 7, y: 1},
                { x: 6, y: 1},
                { x: 5, y: 1},
                { x: 4, y: 1},
                { x: 3, y: 1},
                { x: 2, y: 1},
                { x: 2, y: 2},
                { x: 2, y: 3},
                { x: 2, y: 4},
                { x: 2, y: 5},
                { x: 2, y: 6},
                { x: 3, y: 6},
                { x: 4, y: 6},
                { x: 5, y: 6},
                { x: 6, y: 6},
                { x: 7, y: 6},
                { x: 8, y: 6},
                { x: 9, y: 6},
                { x: 10, y: 6},
                { x: 11, y: 6},
                { x: 12, y: 6},
                { x: 13, y: 6},
                { x: 14, y: 6},
                { x: 15, y: 6},
                { x: 16, y: 6},
                { x: 16, y: 7},
                { x: 16, y: 8},
                { x: 16, y: 9},
                { x: 16, y: 10},
                { x: 15, y: 10},
                { x: 14, y: 10},
                { x: 13, y: 10},
                { x: 12, y: 10},
                { x: 11, y: 10},
                { x: 10, y: 10},
                { x: 9, y: 10},
                { x: 8, y: 10},
                { x: 7, y: 10},
                { x: 6, y: 10},
                { x: 5, y: 10},
                { x: 4, y: 10},
                { x: 3, y: 10},
                { x: 2, y: 10},
                { x: 2, y: 11},
                { x: 2, y: 12},
                { x: 1, y: 12},
                { x: 0, y: 12}
            ],
            [
                { x: 17, y: 4},
                { x: 16, y: 4},
                { x: 15, y: 4},
                { x: 14, y: 4},
                { x: 13, y: 4},
                { x: 12, y: 4},
                { x: 11, y: 4},
                { x: 10, y: 4},
                { x: 9, y: 4},
                { x: 8, y: 4},
                { x: 7, y: 4},
                { x: 6, y: 4},
                { x: 5, y: 4},
                { x: 4, y: 4},
                { x: 3, y: 4},
                { x: 2, y: 4},
                { x: 2, y: 5},
                { x: 2, y: 6},
                { x: 3, y: 6},
                { x: 4, y: 6},
                { x: 5, y: 6},
                { x: 6, y: 6},
                { x: 7, y: 6},
                { x: 8, y: 6},
                { x: 9, y: 6},
                { x: 10, y: 6},
                { x: 11, y: 6},
                { x: 12, y: 6},
                { x: 13, y: 6},
                { x: 14, y: 6},
                { x: 15, y: 6},
                { x: 16, y: 6},
                { x: 16, y: 7},
                { x: 16, y: 8},
                { x: 16, y: 9},
                { x: 16, y: 10},
                { x: 15, y: 10},
                { x: 14, y: 10},
                { x: 13, y: 10},
                { x: 12, y: 10},
                { x: 11, y: 10},
                { x: 10, y: 10},
                { x: 9, y: 10},
                { x: 8, y: 10},
                { x: 7, y: 10},
                { x: 6, y: 10},
                { x: 5, y: 10},
                { x: 4, y: 10},
                { x: 3, y: 10},
                { x: 2, y: 10},
                { x: 2, y: 11},
                { x: 2, y: 12},
                { x: 2, y: 13},
                { x: 2, y: 14},
                { x: 2, y: 15},
                { x: 1, y: 15},
                { x: 0, y: 15},
            ],
            [
                { x: 17, y: 12},
                { x: 16, y: 12},
                { x: 15, y: 12},
                { x: 14, y: 12},
                { x: 13, y: 12},
                { x: 12, y: 12},
                { x: 11, y: 12},
                { x: 10, y: 12},
                { x: 9, y: 12},
                { x: 8, y: 12},
                { x: 7, y: 12},
                { x: 6, y: 12},
                { x: 5, y: 12},
                { x: 4, y: 12},
                { x: 3, y: 12},
                { x: 2, y: 12},
                { x: 2, y: 11},
                { x: 2, y: 10},
                { x: 3, y: 10},
                { x: 4, y: 10},
                { x: 5, y: 10},
                { x: 6, y: 10},
                { x: 7, y: 10},
                { x: 8, y: 10},
                { x: 9, y: 10},
                { x: 10, y: 10},
                { x: 11, y: 10},
                { x: 12, y: 10},
                { x: 13, y: 10},
                { x: 14, y: 10},
                { x: 15, y: 10},
                { x: 16, y: 10},
                { x: 16, y: 9},
                { x: 16, y: 8},
                { x: 16, y: 7},
                { x: 16, y: 6},
                { x: 15, y: 6},
                { x: 14, y: 6},
                { x: 13, y: 6},
                { x: 12, y: 6},
                { x: 11, y: 6},
                { x: 10, y: 6},
                { x: 9, y: 6},
                { x: 8, y: 6},
                { x: 7, y: 6},
                { x: 6, y: 6},
                { x: 5, y: 6},
                { x: 4, y: 6},
                { x: 3, y: 6},
                { x: 2, y: 6},
                { x: 2, y: 5},
                { x: 2, y: 4},
                { x: 2, y: 3},
                { x: 2, y: 2},
                { x: 2, y: 1},
                { x: 1, y: 1},
                { x: 0, y: 1},
            ],
            [
                { x: 17, y: 15},
                { x: 16, y: 15},
                { x: 15, y: 15},
                { x: 14, y: 15},
                { x: 13, y: 15},
                { x: 12, y: 15},
                { x: 11, y: 15},
                { x: 10, y: 15},
                { x: 9, y: 15},
                { x: 8, y: 15},
                { x: 7, y: 15},
                { x: 6, y: 15},
                { x: 5, y: 15},
                { x: 4, y: 15},
                { x: 3, y: 15},
                { x: 2, y: 15},
                { x: 2, y: 14},
                { x: 2, y: 13},
                { x: 2, y: 12},
                { x: 2, y: 11},
                { x: 2, y: 10},
                { x: 3, y: 10},
                { x: 4, y: 10},
                { x: 5, y: 10},
                { x: 6, y: 10},
                { x: 7, y: 10},
                { x: 8, y: 10},
                { x: 9, y: 10},
                { x: 10, y: 10},
                { x: 11, y: 10},
                { x: 12, y: 10},
                { x: 13, y: 10},
                { x: 14, y: 10},
                { x: 15, y: 10},
                { x: 16, y: 10},
                { x: 16, y: 9},
                { x: 16, y: 8},
                { x: 16, y: 7},
                { x: 16, y: 6},
                { x: 15, y: 6},
                { x: 14, y: 6},
                { x: 13, y: 6},
                { x: 12, y: 6},
                { x: 11, y: 6},
                { x: 10, y: 6},
                { x: 9, y: 6},
                { x: 8, y: 6},
                { x: 7, y: 6},
                { x: 6, y: 6},
                { x: 5, y: 6},
                { x: 4, y: 6},
                { x: 3, y: 6},
                { x: 2, y: 6},
                { x: 2, y: 5},
                { x: 2, y: 4},
                { x: 1, y: 4},
                { x: 0, y: 4},
            ]
        ],

        labels: [
            { text: "Entry", x: 17, y: 1 },
            { text: "Exit", x: 0, y: 12 },
            { text: "Entry", x: 17, y: 4 },
            { text: "Exit", x: 0, y: 15 },
            { text: "Entry", x: 17, y: 12 },
            { text: "Exit", x: 0, y: 1 },
            { text: "Entry", x: 17, y: 15 },
            { text: "Exit", x: 0, y: 4 }
        ],

        labelCells: [
            { x: 17, y: 1 },
            { x: 0, y: 12 },
            { x: 17, y: 4 },
            { x: 0, y: 15 },
            { x: 17, y: 12 },
            { x: 0, y: 1 },
            { x: 17, y: 15 },
            { x: 0, y: 4 }
        ]
    };

export const map3 = {
        name: "Map 3",
        descriptionKey: "map.description.3",

        columns: 18,
        rows: 17,

        waveType: 1,
        waveSet: "map3",

        paths: [
            [
                { x:0,  y: 0},
                { x:0,  y: 1},
                { x:0,  y: 2},
                { x:0,  y: 3},
                { x:0,  y: 4},
                { x:0,  y: 5},
                { x:0,  y: 6},
                { x:0,  y: 7},
                { x:0,  y: 8},
                { x:0,  y: 9},
                { x:0,  y: 10},
                { x:0,  y: 11},
                { x:0,  y: 12},
                { x:0,  y: 13},
                { x:0,  y: 14},
                { x:0,  y: 15},
                { x:0,  y: 16},
                { x:1,  y: 16},
                { x:2,  y: 16},
                { x:3,  y: 16},
                { x:4,  y: 16},
                { x:5,  y: 16},
                { x:6,  y: 16},
                { x:7,  y: 16},
                { x:8,  y: 16},
                { x:9,  y: 16},
                { x:10,  y: 16},
                { x:11,  y: 16},
                { x:12,  y: 16},
                { x:13,  y: 16},
                { x:14,  y: 16},
                { x:15,  y: 16},
                { x:16,  y: 16},
                { x:17,  y: 16},
                { x:17,  y: 15},
                { x:17,  y: 14},
                { x:17,  y: 13},
                { x:17,  y: 12},
                { x:17,  y: 11},
                { x:17,  y: 10},
                { x:17,  y: 9},
                { x:17,  y: 8},
                { x:17,  y: 7},
                { x:17,  y: 6},
                { x:17,  y: 5},
                { x:17,  y: 4},
                { x:17,  y: 3},
                { x:17,  y: 2},
                { x:17,  y: 1},
                { x:17,  y: 0},
                { x:16,  y: 0},
                { x:15,  y: 0},
                { x:14,  y: 0},
                { x:13,  y: 0},
                { x:12,  y: 0},
                { x:11,  y: 0},
                { x:10,  y: 0},
                { x:9,  y: 0},
                { x:8,  y: 0},
                { x:7,  y: 0},
                { x:6,  y: 0},
                { x:5,  y: 0},
                { x:4,  y: 0},
                { x:3,  y: 0},
                { x:2,  y: 0},
                { x:2,  y: 1},
                { x:2,  y: 2},
                { x:2,  y: 3},
                { x:2,  y: 4},
                { x:2,  y: 5},
                { x:2,  y: 6},
                { x:2,  y: 7},
                { x:2,  y: 8},
                { x:2,  y: 9},
                { x:2,  y: 10},
                { x:2,  y: 11},
                { x:2,  y: 12},
                { x:2,  y: 13},
                { x:3,  y: 13},
                { x:4,  y: 13},
                { x:5,  y: 13},
                { x:6,  y: 13},
                { x:7,  y: 13},
                { x:8,  y: 13},
                { x:9,  y: 13},
                { x:10,  y: 13},
                { x:11,  y: 13},
                { x:12,  y: 13},
                { x:13,  y: 13},
                { x:14,  y: 13},
                { x:15,  y: 13},
                { x:15,  y: 12},
                { x:15,  y: 11},
                { x:15,  y: 10},
                { x:15,  y: 9},
                { x:15,  y: 8},
                { x:15,  y: 7},
                { x:15,  y: 6},
                { x:15,  y: 5},
                { x:15,  y: 4},
                { x:15,  y: 3},
                { x:14,  y: 3},
                { x:13,  y: 3},
                { x:12,  y: 3},
                { x:11,  y: 3},
                { x:10,  y: 3},
                { x:9,  y: 3},
                { x:8,  y: 3},
                { x:7,  y: 3},
                { x:6,  y: 3},
                { x:5,  y: 3},
                { x:4,  y: 3},
                { x:4,  y: 4},
                { x:4,  y: 5},
                { x:4,  y: 6},
                { x:4,  y: 7},
                { x:4,  y: 8},
                { x:4,  y: 9},
                { x:4,  y: 10},
                { x:5,  y: 10},
                { x:6,  y: 10},
                { x:7,  y: 10},
                { x:8,  y: 10},
                { x:9,  y: 10},
                { x:10,  y: 10},
                { x:11,  y: 10},
                { x:12,  y: 10},
                { x:13,  y: 10},
                { x:13,  y: 9},
                { x:13,  y: 8},
                { x:13,  y: 7},
                { x:13,  y: 6},
                { x:13,  y: 5},
                { x:12,  y: 5},
                { x:11,  y: 5},
                { x:10,  y: 5},
                { x:9,  y: 5},
                { x:8,  y: 5},
                { x:8,  y: 6},
                { x:8,  y: 7},
                { x:8,  y: 8},
                { x:9,  y: 8},
                { x:10,  y: 8},
                { x:10,  y: 7},
            ]
        ],

        labels: [
            { text: "Entry", x: 0, y: 0 },
            { text: "Exit", x: 10, y: 7 }
        ],

        labelCells: [
            { x: 0, y: 0 },
            { x: 10, y: 7 }
        ]
    };

// Fourth map

export const map4 = {
        name: "Map 4",
        descriptionKey: "map.description.4",

        columns: 18,
        rows: 17,

        waveType: 3,
        waveSet: "map4",

        paths: [
            [
                { x: 10, y: 0 },
                { x: 10, y: 1 },
                { x: 10, y: 2 },
                { x: 10, y: 3 },
                { x: 11, y: 3 },
                { x: 12, y: 3 },
                { x: 13, y: 3 },
                { x: 14, y: 3 },
                { x: 14, y: 4 },
                { x: 14, y: 5 },
                { x: 14, y: 6 },
                { x: 14, y: 7 },
                { x: 14, y: 8 },
                { x: 14, y: 9 },
                { x: 14, y: 10 },
                { x: 14, y: 11 },
                { x: 14, y: 12 },
                { x: 14, y: 13 },
                { x: 14, y: 14 },
                { x: 14, y: 15 },
                { x: 13, y: 15 },
                { x: 12, y: 15 },
                { x: 11, y: 15 },
                { x: 10, y: 15 },
                { x: 9, y: 15 },
                { x: 8, y: 15 },
                { x: 7, y: 15 },
                { x: 6, y: 15 },
                { x: 5, y: 15 },
                { x: 4, y: 15 },
                { x: 3, y: 15 },
                { x: 3, y: 14 },
                { x: 3, y: 13 },
                { x: 3, y: 12 },
                { x: 3, y: 11 },
                { x: 3, y: 10 },
                { x: 3, y: 9 },
                { x: 3, y: 8 },
                { x: 3, y: 7 },
                { x: 3, y: 6 },
                { x: 3, y: 5 },
                { x: 3, y: 4 },
                { x: 3, y: 3 },
                { x: 4, y: 3 },
                { x: 5, y: 3 },
                { x: 6, y: 3 },
                { x: 7, y: 3 },
                { x: 7, y: 2 },
                { x: 7, y: 1 },
                { x: 7, y: 0 }
            ],
            [
                { x: 17, y: 10},
                { x: 16, y: 10},
                { x: 15, y: 10},
                { x: 14, y: 10},
                { x: 14, y: 11 },
                { x: 14, y: 12 },
                { x: 14, y: 13 },
                { x: 14, y: 14 },
                { x: 14, y: 15 },
                { x: 13, y: 15 },
                { x: 12, y: 15 },
                { x: 11, y: 15 },
                { x: 10, y: 15 },
                { x: 9, y: 15 },
                { x: 8, y: 15 },
                { x: 7, y: 15 },
                { x: 6, y: 15 },
                { x: 5, y: 15 },
                { x: 4, y: 15 },
                { x: 3, y: 15 },
                { x: 3, y: 14 },
                { x: 3, y: 13 },
                { x: 3, y: 12 },
                { x: 3, y: 11 },
                { x: 3, y: 10 },
                { x: 3, y: 9 },
                { x: 3, y: 8 },
                { x: 3, y: 7 },
                { x: 3, y: 6 },
                { x: 3, y: 5 },
                { x: 3, y: 4 },
                { x: 3, y: 3 },
                { x: 4, y: 3 },
                { x: 5, y: 3 },
                { x: 6, y: 3 },
                { x: 7, y: 3 },
                { x: 8, y: 3 },
                { x: 9, y: 3 },
                { x: 10, y: 3 },
                { x: 11, y: 3 },
                { x: 12, y: 3 },
                { x: 13, y: 3 },
                { x: 14, y: 3 },
                { x: 14, y: 4 },
                { x: 14, y: 5 },
                { x: 14, y: 6 },
                { x: 14, y: 7},
                { x: 15, y: 7},
                { x: 16, y: 7},
                { x: 17, y: 7},

            ],
            [
                { x: 0, y: 7},
                { x: 1, y: 7},
                { x: 2, y: 7},
                { x: 3, y: 7},
                { x: 3, y: 6 },
                { x: 3, y: 5 },
                { x: 3, y: 4 },
                { x: 3, y: 3 },
                { x: 4, y: 3 },
                { x: 5, y: 3 },
                { x: 6, y: 3 },
                { x: 7, y: 3 },
                { x: 8, y: 3 },
                { x: 9, y: 3 },
                { x: 10, y: 3 },
                { x: 11, y: 3 },
                { x: 12, y: 3 },
                { x: 13, y: 3 },
                { x: 14, y: 3 },
                { x: 14, y: 4 },
                { x: 14, y: 5 },
                { x: 14, y: 6 },
                { x: 14, y: 7 },
                { x: 14, y: 8 },
                { x: 14, y: 9 },
                { x: 14, y: 10 },
                { x: 14, y: 11 },
                { x: 14, y: 12 },
                { x: 14, y: 13 },
                { x: 14, y: 14 },
                { x: 14, y: 15 },
                { x: 13, y: 15 },
                { x: 12, y: 15 },
                { x: 11, y: 15 },
                { x: 10, y: 15 },
                { x: 9, y: 15 },
                { x: 8, y: 15 },
                { x: 7, y: 15 },
                { x: 6, y: 15 },
                { x: 5, y: 15 },
                { x: 4, y: 15 },
                { x: 3, y: 15 },
                { x: 3, y: 14 },
                { x: 3, y: 13 },
                { x: 3, y: 12 },
                { x: 3, y: 11 },
                { x: 3, y: 10},
                { x: 2, y: 10},
                { x: 1, y: 10},
                { x: 0, y: 10},
            ]
        ],

        labels: [
            { text: "Entry", x: 10, y: 0 },
            { text: "Exit", x: 7, y: 0 },
            { text: "Entry", x: 17, y: 10 },
            { text: "Exit", x: 17, y: 7 },
            { text: "Entry", x: 0, y: 7 },
            { text: "Exit", x: 0, y: 10 }
        ],

        labelCells: [
            { x: 10, y: 0 },
            { x: 7, y: 0 },
            { x: 17, y: 7 },
            { x: 17, y: 10 },
            { x: 0, y: 7},
            { x: 0, y: 10 }
        ]
};

// Fifth map

export const map5 = {
        name: "Map 5",
        descriptionKey: "map.description.5",

        columns: 18,
        rows: 17,

        waveType: 2,
        waveSet: "map5",

        paths: [
            [
                { x: 0, y: 7 },
                { x: 1, y: 7 },
                { x: 2, y: 7 },
                { x: 3, y: 7 },
                { x: 4, y: 7 },
                { x: 5, y: 7 },
                { x: 6, y: 7 },
                { x: 7, y: 7 },
                { x: 8, y: 7 },
                { x: 9, y: 7 },
                { x: 10, y: 7 },
                { x: 11, y: 7 },
                { x: 12, y: 7 },
                { x: 12, y: 8 },
                { x: 12, y: 9 },
                { x: 12, y: 10 },
                { x: 12, y: 11 },
                { x: 12, y: 12 },
                { x: 12, y: 13 },
                { x: 12, y: 14 },
                { x: 11, y: 14 },
                { x: 10, y: 14 },
                { x: 9, y: 14 },
                { x: 8, y: 14 },
                { x: 7, y: 14 },
                { x: 6, y: 14 },
                { x: 5, y: 14 },
                { x: 5, y: 13 },
                { x: 5, y: 12 },
                { x: 5, y: 11 },
                { x: 5, y: 10 },
                { x: 5, y: 9 },
                { x: 6, y: 9 },
                { x: 7, y: 9 },
                { x: 8, y: 9 },
                { x: 9, y: 9 },
                { x: 10, y: 9 },
                { x: 11, y: 9 },
                { x: 12, y: 9 },
                { x: 13, y: 9 },
                { x: 14, y: 9 },
                { x: 15, y: 9 },
                { x: 16, y: 9 },
                { x: 17, y: 9 }
            ], 
            [
                { x: 0, y: 9, },
                { x: 1, y: 9 },
                { x: 2, y: 9 },
                { x: 3, y: 9 },
                { x: 4, y: 9 },
                { x: 5, y: 9 },
                { x: 6, y: 9 },
                { x: 7, y: 9 },
                { x: 8, y: 9 },
                { x: 9, y: 9 },
                { x: 10, y: 9 },
                { x: 11, y: 9 },
                { x: 12, y: 9 },
                { x: 12, y: 8 },
                { x: 12, y: 7 },
                { x: 12, y: 6 },
                { x: 12, y: 5 },
                { x: 12, y: 4 },
                { x: 12, y: 3 },
                { x: 12, y: 2 },
                { x: 11, y: 2 },
                { x: 10, y: 2 },
                { x: 9, y: 2 },
                { x: 8, y: 2 },
                { x: 7, y: 2 },
                { x: 6, y: 2 },
                { x: 5, y: 2 },
                { x: 5, y: 3 },
                { x: 5, y: 4 },
                { x: 5, y: 5 },
                { x: 5, y: 6 },
                { x: 5, y: 7 },
                { x: 6, y: 7 },
                { x: 7, y: 7 },
                { x: 8, y: 7 },
                { x: 9, y: 7 },
                { x: 10, y: 7 },
                { x: 11, y: 7 },
                { x: 12, y: 7 },
                { x: 13, y: 7 },
                { x: 14, y: 7 },
                { x: 15, y: 7 },
                { x: 16, y: 7 },
                { x: 17, y: 7 }
            ]
        ],

        cpath: [
            { x: 5, y: 8 }
            
        ],

        labels: [
            { text: "Entry", x: 0, y: 7 },
            { text: "Exit", x: 17, y: 9 },
            { text: "Entry", x: 0, y: 9 },
            { text: "Exit", x: 17, y: 7 }
        ],

        labelCells: [
            { x: 0, y: 7 },
            { x: 17, y: 9 },
            { x: 0, y: 9 },
            { x: 17, y: 7 }
        ]
};

export const map6 = {
        name: "Map 6",
        descriptionKey: "map.description.6",

        columns: 18,
        rows: 17,

        waveType: 2,
        waveSet: "map6",

    paths: [
        [
            { x: 5, y: 0 },
            { x: 5, y: 1 },
            { x: 5, y: 2 },
            { x: 5, y: 3 },
            { x: 5, y: 4 },
            { x: 5, y: 5 },
            { x: 6, y: 5 },
            { x: 7, y: 5 },
            { x: 7, y: 6 },
            { x: 7, y: 7 },
            { x: 7, y: 8 },
            { x: 7, y: 9 },
            { x: 7, y: 10 },
            { x: 7, y: 11 },
            { x: 7, y: 12 },
            { x: 7, y: 13 },
            { x: 7, y: 14 },
            { x: 7, y: 15 },
            { x: 7, y: 16 },
            { x: 6, y: 16 },
            { x: 5, y: 16 },
            { x: 4, y: 16 },
            { x: 3, y: 16 },
            { x: 2, y: 16 },
            { x: 1, y: 16 },
            { x: 1, y: 15 },
            { x: 1, y: 14 },
            { x: 1, y: 13 },
            { x: 2, y: 13 },
            { x: 3, y: 13 },
            { x: 4, y: 13 },
            { x: 4, y: 12 },
            { x: 4, y: 11 },
            { x: 4, y: 10 },
            { x: 4, y: 9 },
            { x: 4, y: 8 },
            { x: 3, y: 8 },
            { x: 2, y: 8 },
            { x: 2, y: 7 },
            { x: 2, y: 6 },
            { x: 2, y: 5 },
            { x: 2, y: 4 },
            { x: 2, y: 3 },
            { x: 2, y: 2 },
            { x: 2, y: 1 },
            { x: 2, y: 0 }
        ],
        [
            { x: 12, y: 0 },
            { x: 12, y: 1 },
            { x: 12, y: 2 },
            { x: 12, y: 3 },
            { x: 12, y: 4 },
            { x: 12, y: 5 },
            { x: 11, y: 5 },
            { x: 10, y: 5 },
            { x: 10, y: 6 },
            { x: 10, y: 7 },
            { x: 10, y: 8 },
            { x: 10, y: 9 },
            { x: 10, y: 10 },
            { x: 10, y: 11 },
            { x: 10, y: 12 },
            { x: 10, y: 13 },
            { x: 10, y: 14 },
            { x: 10, y: 15 },
            { x: 10, y: 16 },
            { x: 11, y: 16 },
            { x: 12, y: 16 },
            { x: 13, y: 16 },
            { x: 14, y: 16 },
            { x: 15, y: 16 },
            { x: 16, y: 16 },
            { x: 16, y: 15 },
            { x: 16, y: 14 },
            { x: 16, y: 13 },
            { x: 15, y: 13 },
            { x: 14, y: 13 },
            { x: 13, y: 13 },
            { x: 13, y: 12 },
            { x: 13, y: 11 },
            { x: 13, y: 10 },
            { x: 13, y: 9 },
            { x: 13, y: 8 },
            { x: 14, y: 8 },
            { x: 15, y: 8 },
            { x: 15, y: 7 },
            { x: 15, y: 6 },
            { x: 15, y: 5 },
            { x: 15, y: 4 },
            { x: 15, y: 3 },
            { x: 15, y: 2 },
            { x: 15, y: 1 },
            { x: 15, y: 0 }
        ],
    ],

    cpath: [
        { x: 9, y: 5 },
        { x: 8, y: 5 }
    ],

    labels: [
        { text: "Entry", x: 5, y: 0 },
        { text: "Exit", x: 2, y: 0 },
        { text: "Entry", x: 12, y: 0 },
        { text: "Exit", x: 15, y: 0 }
    ],

    labelCells: [
        { x: 5, y: 0 },
        { x: 2, y: 0 },
        { x: 12, y: 0 },
        { x: 15, y: 0 }
    ]
};

export function drawMap(ctx) {

    const unitWidth =
        getUnitWidth();

    const unitHeight =
        getUnitHeight();


    const selectedTowerType =
        getSelectedTowerType();

    if (
        mouse.insideCanvas &&
        selectedTowerType
    ) {
        const grid =
            canvasToGrid(
                mouse.x,
                mouse.y
            );

        if (
            grid.x >= 0 &&
            grid.x < game.currentMap.columns &&
            grid.y >= 0 &&
            grid.y < game.currentMap.rows
        ) {
            const center =
                gridToCanvas(
                    grid.x,
                    grid.y
                );

            const valid =
                canPlaceTower(
                    mouse.x,
                    mouse.y,
                    selectedTowerType
                );

            ctx.fillStyle = valid
                ? "rgba(46, 204, 113, 0.32)"
                : "rgba(231, 76, 60, 0.32)";

            ctx.fillRect(
                center.x - unitWidth / 2,
                center.y - unitHeight / 2,
                unitWidth,
                unitHeight
            );
        }
    }

    const horizontalSize = 0.40;
    const verticalSize = 0.35;
    const rotationValue = 20;
    const pathGroups = [
        {
            paths: game.currentMap.paths,
            color: "#ffffffcc"
        },
        {
            paths: game.currentMap.cpath?.length
                ? [game.currentMap.cpath]
                : [],
            color: "#ffffffcc"
        }
    ];

    for (const pathGroup of pathGroups) {
        const drawnGroupCells = new Set();

        for (const path of pathGroup.paths) {
            for (
                let cellIndex = 0;
                cellIndex < path.length;
                cellIndex++
            ) {
                const cell = path[cellIndex];
                const cellKey = `${cell.x},${cell.y}`;

                if (drawnGroupCells.has(cellKey)) {
                    continue;
                }

                drawnGroupCells.add(cellKey);

                const isLabelCell =
                    (game.currentMap.labelCells || []).some(
                        (labelCell) =>
                            labelCell.x === cell.x &&
                            labelCell.y === cell.y
                    );

                if (isLabelCell) {
                    continue;
                }

                const center = gridToCanvas(cell.x, cell.y);
                const position = cellIndex % 3;
                let rotation;

                if (position === 0) {
                    rotation = cellIndex % 2 === 0
                        ? Math.PI / rotationValue
                        : -Math.PI / rotationValue;
                } else if (position === 1) {
                    rotation = Math.PI / rotationValue;
                } else {
                    rotation = -Math.PI / rotationValue;
                }

                ctx.beginPath();
                ctx.ellipse(
                    center.x,
                    center.y,
                    unitWidth * horizontalSize,
                    unitHeight * verticalSize,
                    rotation,
                    0,
                    Math.PI * 2
                );

                ctx.strokeStyle = pathGroup.color;
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.lineWidth = 1;
            }
        }
    }

    ctx.fillStyle =
        "white";

    ctx.font =
        `${unitHeight * 0.32}px "Segoe Print", cursive`;

    ctx.textAlign =
        "center";

    ctx.textBaseline =
        "middle";

    for (
        const label of game.currentMap.labels || []
    ) {

        const center =
            gridToCanvas(
                label.x,
                label.y
            );

        const text = t(label.text === "Entry" ? "map.entry" : "map.exit");
        const textWidth = ctx.measureText(text).width;
        const halfTextWidth = textWidth / 2;
        const unclampedX =
            center.x + (label.offsetX || 0) * unitWidth;
        const x = Math.max(
            halfTextWidth,
            Math.min(unclampedX, ctx.canvas.width - halfTextWidth)
        );

        ctx.fillText(
            text,
            x,
            center.y + (label.offsetY || 0) * unitHeight
        );
    }
}

export const MAP_PADDING = 0;

export function getUnitWidth() {

    return getUnitSize();
}

export function getUnitHeight() {

    return getUnitSize();
}

function getUnitSize() {

    const availableWidth =
        canvas.width - MAP_PADDING * 2;

    const availableHeight =
        canvas.height - MAP_PADDING * 2;

    return Math.min(
        availableWidth / game.currentMap.columns,
        availableHeight / game.currentMap.rows
    );
}

export function getHorizontalSpacing() {

    return (getUnitWidth() * 
    1
);
}

export function getVerticalSpacing() {

    return (getUnitHeight() * 
    1
);
}

export function getMapOffsetX() {

    const mapWidth = game.currentMap.columns * getHorizontalSpacing();

    return MAP_PADDING + (canvas.width - MAP_PADDING * 2 - mapWidth) / 2;
}

export function getMapOffsetY() {

    return MAP_PADDING + getVerticalSpacing();
}

export function gridToCanvas(
    gridX,
    gridY
) {

    const horizontalSpacing = getHorizontalSpacing();
    const verticalSpacing = getVerticalSpacing();
    const offsetX = getMapOffsetX();
    const offsetY = getMapOffsetY();

    return {
        x: offsetX + gridX * horizontalSpacing + horizontalSpacing / 2,
        y: offsetY + gridY * verticalSpacing + verticalSpacing / 2
    };
}

export function canvasToGrid(
    x,
    y
) {

    const horizontalSpacing = getHorizontalSpacing();
    const verticalSpacing = getVerticalSpacing();
    const offsetX = getMapOffsetX();
    const offsetY = getMapOffsetY();

    const gridX = Math.floor((x - offsetX) / horizontalSpacing);
    const gridY = Math.floor((y - offsetY) / verticalSpacing);

    return {
        x: gridX,
        y: gridY
    };
}
