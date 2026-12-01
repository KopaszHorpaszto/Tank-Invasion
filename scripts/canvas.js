export const canvas = document.getElementById(
    "gameCanvas"
);
export const ctx = canvas.getContext(
    "2d"
);

export const GAME_WIDTH = 1024;
export const GAME_HEIGHT = 1024;

canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;
