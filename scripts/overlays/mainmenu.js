import { showSettings } from "./settings.js";
import { showCredits } from "./credits.js";
import { GAME_STATES, setGameState, resetGame } from "../gamestate.js";
import { stopGameLoop } from "../gameloop.js";
import { updateUI } from "../renderer.js";
import { cancelPlacement } from "../tower.js";
import { stopGameMusic } from "../audiomanager.js";
import { creditsButton, quitButton, quitConfirmation, quitConfirmationYes, quitConfirmationNo, mainmenuSettingsIcon, mainMenuOverlay, creditsOverlay, settingsOverlay, mapSelectionOverlay, gameOverOverlay, menuOverlay } from "../elements.js";
import { resetWaveCountdown } from "../wave.js";

export function showMainMenu() {
    stopGameMusic();
    setGameState(GAME_STATES.MAIN_MENU);
    stopGameLoop();
    resetGame();
    resetWaveCountdown();
    cancelPlacement();
    updateUI();
    mainMenuOverlay.style.display = "block";
    settingsOverlay.style.display = "none";
    creditsOverlay.style.display = "none";
    mapSelectionOverlay.style.display = "none";
    gameOverOverlay.style.display = "none";
    gameOverOverlay.setAttribute("aria-hidden", "true");
    menuOverlay.classList.remove("open");
    menuOverlay.setAttribute("aria-hidden", "true");
}

mainmenuSettingsIcon.addEventListener("click", () => {
    showSettings("mainMenu");
});

creditsButton.addEventListener("click", () => {
    showCredits();
});

quitButton.addEventListener("click", () => {
    quitConfirmation.setAttribute("aria-hidden", "false");
    quitConfirmationYes.focus();
});

quitConfirmationYes.addEventListener("click", () => {
    window.close();
});

function dismissQuitConfirmation() {
    quitConfirmation.setAttribute("aria-hidden", "true");
    quitButton.focus();
}

quitConfirmationNo.addEventListener("click", dismissQuitConfirmation);

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && quitConfirmation.getAttribute("aria-hidden") === "false") {
        dismissQuitConfirmation();
    }
});

showMainMenu();
