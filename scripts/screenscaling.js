const gameStage = document.getElementById(
    "game-stage"
);

const STAGE_WIDTH = 1304;
const STAGE_HEIGHT = 1024;

function resizeGame() {

    const screenWidth =
        window.innerWidth;

    const screenHeight =
        window.innerHeight;

    const scaleX =
        screenWidth / STAGE_WIDTH;

    const scaleY =
        screenHeight / STAGE_HEIGHT;

    const scale =
        Math.min(
            scaleX,
            scaleY
        );

    gameStage.style.setProperty(
        "--game-scale",
        scale
    );
}

window.addEventListener(
    "resize",
    resizeGame
);

resizeGame();
