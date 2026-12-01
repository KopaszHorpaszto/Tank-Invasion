import { showMainMenu } from "./mainmenu.js";
import { updateUI } from "../renderer.js";
import { creditsOverlay, creditsBackButton, mainMenuOverlay } from "../elements.js";

export function showCredits() {
    updateUI();
    creditsOverlay.style.display = "block";
    mainMenuOverlay.style.display = "none";
}

creditsBackButton.addEventListener("click", showMainMenu);
