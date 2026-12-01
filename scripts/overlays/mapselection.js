import { map1, map2, map3, map4, map5, map6 } from "../map.js";
import { game, GAME_STATES, setGameState, resetGame, DIFFICULTY_BALANCE, MAP_BALANCE } from "../gamestate.js";
import { startGameLoop, stopGameLoop } from "../gameloop.js";
import { updateUI } from "../renderer.js";
import { showMainMenu } from "./mainmenu.js";
import { showSettings } from "./settings.js";
import { startGameMusic, stopGameMusic } from "../audiomanager.js";
import { getWaveSetTotalCount, resetWaveCountdown } from "../wave.js";
import { t } from "../i18n/i18n.js";
import { 
    playButton, 
    mainMenuOverlay, 
    mapSelectionOverlay, 
    mapButtons, 
    backToMainMenuButton, 
    mapselectionSettingsIcon, 
    gameOverOverlay, 
    menuOverlay, 
    difficultyOptions, 
    gameTweaksBackButton, 
    gameTweaksMapDescription, 
    gameTweaksMapName, 
    gameTweaksOverlay, 
    gameTweaksSettingsIcon, 
    gameTweaksStartButton, 
    gameTweaksStartingLives, 
    gameTweaksStartingMoney, 
    gameTweaksWaveCount 
} from "../elements.js";

let selectedMapId = null;

const maps = {
    1: map1,
    2: map2,
    3: map3,
    4: map4,
    5: map5,
    6: map6
};

export function showMapSelection() {
    stopGameMusic();
    setGameState(GAME_STATES.MAP_SELECTION);
    stopGameLoop();
    mainMenuOverlay.style.display = "none";
    mapSelectionOverlay.style.display = "block";
    gameTweaksOverlay.style.display = "none";
    gameTweaksOverlay.setAttribute("aria-hidden", "true");
    gameOverOverlay.style.display = "none";
    gameOverOverlay.setAttribute("aria-hidden", "true");
    menuOverlay.classList.remove("open");
    menuOverlay.setAttribute("aria-hidden", "true");
}

function showGameTweaks(mapId) {
    const selectedMap = maps[mapId];
    const mapBalance = MAP_BALANCE[mapId];
    if (!selectedMap || !mapBalance) {
        console.error("Cannot show game setup for invalid map:", mapId);
        return;
    }

    selectedMapId = mapId;
    setGameState(GAME_STATES.GAME_TWEAKS);
    mapSelectionOverlay.style.display = "none";
    gameTweaksOverlay.style.display = "block";
    gameTweaksOverlay.setAttribute("aria-hidden", "false");
    gameTweaksMapName.textContent = t(`mapselection.map${mapId}`);
    gameTweaksMapDescription.textContent = t(selectedMap.descriptionKey);

    difficultyOptions.forEach((option) => {
        option.checked = option.value === game.difficulty;
    });
    updateDifficultyPreview(selectedMap, mapBalance);
}

function updateDifficultyPreview(selectedMap, mapBalance) {
    const difficultyBalance = DIFFICULTY_BALANCE[game.difficulty] ?? {};
    gameTweaksWaveCount.textContent = getWaveSetTotalCount(
        selectedMap.waveSet,
        difficultyBalance.totalWavesModifier ?? 0
    );
    gameTweaksStartingMoney.textContent = Math.max(
        0,
        mapBalance.money + (difficultyBalance.startingMoneyModifier ?? 0)
    ).toLocaleString();
    gameTweaksStartingLives.textContent = Math.max(
        1,
        mapBalance.lives + (difficultyBalance.startingLivesModifier ?? 0)
    );
}

function startGame(mapId) {
    const selectedMap = maps[mapId];
    if (!selectedMap) {
        console.error("Invalid map selected:", mapId);
        return;
    }

    game.currentMap = selectedMap;
    game.currentMapId = mapId;
    game.difficulty = document.querySelector(
        "[name='gameDifficulty']:checked"
    )?.value || "normal";
    resetGame();
    resetWaveCountdown();
    setGameState(GAME_STATES.PLAYING);
    mainMenuOverlay.style.display = "none";
    mapSelectionOverlay.style.display = "none";
    gameTweaksOverlay.style.display = "none";
    gameTweaksOverlay.setAttribute("aria-hidden", "true");
    gameOverOverlay.style.display = "none";
    gameOverOverlay.setAttribute("aria-hidden", "true");
    menuOverlay.classList.remove("open");
    menuOverlay.setAttribute("aria-hidden", "true");
    updateUI();
    startGameMusic();
    startGameLoop();
    console.log("Selected map:", game.currentMap.name);
}

function returnToMapSelection() {
    gameTweaksOverlay.style.display = "none";
    gameTweaksOverlay.setAttribute("aria-hidden", "true");
    mapSelectionOverlay.style.display = "block";
    setGameState(GAME_STATES.MAP_SELECTION);
}

playButton.addEventListener("click", showMapSelection);
backToMainMenuButton.addEventListener("click", showMainMenu);
mapselectionSettingsIcon.addEventListener("click", () => {
    showSettings("mapSelection");
});
gameTweaksSettingsIcon.addEventListener("click", () => {
    showSettings("gameTweaks");
});
mapButtons.forEach((button) => {
    button.addEventListener("click", () => {
        showGameTweaks(Number(button.dataset.map));
    });
});
difficultyOptions.forEach((option) => {
    option.addEventListener("change", () => {
        if (option.checked) {
            game.difficulty = option.value;
            if (selectedMapId !== null) {
                updateDifficultyPreview(
                    maps[selectedMapId],
                    MAP_BALANCE[selectedMapId]
                );
            }
        }
    });
});
gameTweaksBackButton.addEventListener("click", returnToMapSelection);
gameTweaksStartButton.addEventListener("click", () => {
    if (selectedMapId !== null) {
        startGame(selectedMapId);
    }
});
document.addEventListener("languagechange", () => {
    if (selectedMapId !== null && gameTweaksOverlay.style.display !== "none") {
        gameTweaksMapName.textContent = t(`mapselection.map${selectedMapId}`);
        gameTweaksMapDescription.textContent = t(
            maps[selectedMapId].descriptionKey
        );
    }
});
