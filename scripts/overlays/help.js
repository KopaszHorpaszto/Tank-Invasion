import { pauseGameMusic, resumeGameMusic } from "../audiomanager.js";
import { startGameLoop, stopGameLoop } from "../gameloop.js";
import { game, GAME_STATES, setGameState } from "../gamestate.js";
import { gameOverOverlay, backFromHelpButton, helpOverlay, helpButton, menuOverlay } from "../elements.js";
import { updateUI } from "../renderer.js";

export function showHelp() {
    if (game.state !== GAME_STATES.PLAYING) {
        return;
    }

    stopGameLoop();
    pauseGameMusic();
    setGameState(GAME_STATES.PAUSED);

    updateUI();
    
    helpOverlay.style.display = "flex";
    helpOverlay.setAttribute("aria-hidden", "false");
    backFromHelpButton.focus();
    gameOverOverlay.style.display = "none";
    gameOverOverlay.setAttribute("aria-hidden", "true");
    menuOverlay.classList.remove("open");
    menuOverlay.setAttribute("aria-hidden", "true");
}

function closeHelp() {
    if (game.state !== GAME_STATES.PAUSED) {
        return;
    }

    helpOverlay.style.display = "none";
    helpOverlay.setAttribute("aria-hidden", "true");
    setGameState(GAME_STATES.PLAYING);
    helpButton.focus();

    resumeGameMusic();
    startGameLoop();
}

helpButton.addEventListener("click", showHelp);
backFromHelpButton.addEventListener("click", closeHelp);
