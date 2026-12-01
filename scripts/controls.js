import { game, GAME_STATES, setGameState, resetGame, towers, updateAdvancedSetting } from "./gamestate.js";
import { startGameLoop, stopGameLoop } from "./gameloop.js";
import { updateUI } from "./renderer.js";
import { startGameMusic, pauseGameMusic, resumeGameMusic } from "./audiomanager.js";
import { getTotalWaveCount, resetWaveCountdown, startWave } from "./wave.js";
import { t } from "./i18n/i18n.js";
import { showMainMenu } from "./overlays/mainmenu.js";
import { 
    cancelPlacement, 
    clearPlacedTowerSelection, 
    sellSelectedTower, 
    selectTower, 
    upgradeSelectedTower 
} from "./tower.js";
import { 
    menuButton, 
    menuOverlay, 
    menuRestartButton, 
    menuResumeButton, 
    menuMainButton, 
    gameConfirmation, 
    gameConfirmationMessage, 
    gameConfirmationYes, 
    gameConfirmationNo, 
    menuTowersPlaced, 
    menuWavesLeft, 
    menuGameDuration, 
    menuCurrentDifficulty, 
    startWaveButton, 
    autoStartButton, 
    speedButtons, 
    subornEnemyButton, 
    cancelPlacementButton 
} from "./elements.js";

let pendingGameConfirmation = null;
let pendingConfirmationMessageKey = null;

function formatGameDuration(seconds) {
    const totalSeconds = Math.floor(seconds);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const remainingSeconds = totalSeconds % 60;
    return [hours, minutes, remainingSeconds]
        .map((value) => String(value).padStart(2, "0"))
        .join(":");
}

function updatePauseMenuStats() {
    menuTowersPlaced.textContent = towers.length;
    menuWavesLeft.textContent = Math.max(0, getTotalWaveCount() - game.wave);
    menuGameDuration.textContent = formatGameDuration(game.elapsedTime);
    menuCurrentDifficulty.textContent = t(`gametweaks.${game.difficulty}`);
}

document.addEventListener("languagechange", updatePauseMenuStats);
document.addEventListener("languagechange", () => {
    if (pendingConfirmationMessageKey) {
        gameConfirmationMessage.textContent = t(pendingConfirmationMessageKey);
    }
});

function showGameConfirmation(messageKey, action) {
    pendingGameConfirmation = action;
    pendingConfirmationMessageKey = messageKey;
    gameConfirmationMessage.textContent = t(messageKey);
    gameConfirmation.setAttribute("aria-hidden", "false");
    gameConfirmationYes.focus();
}

function dismissGameConfirmation() {
    pendingGameConfirmation = null;
    pendingConfirmationMessageKey = null;
    gameConfirmation.setAttribute("aria-hidden", "true");
}

function openPauseMenu() {
    if (game.state !== GAME_STATES.PLAYING) {
        return;
    }

    setGameState(GAME_STATES.PAUSED);
    stopGameLoop();
    pauseGameMusic();
    updatePauseMenuStats();
    menuOverlay.classList.add("open");
    menuOverlay.setAttribute("aria-hidden", "false");
}

menuButton.addEventListener("click", () => {
    openPauseMenu();
});

menuMainButton.addEventListener("click", () => {
    if (game.wave > 0) {
        showGameConfirmation("menu.confirmMainMenu", showMainMenu);
        return;
    }

    showMainMenu();
});

function pauseWhenUnfocused() {
    if (game.pauseWhenUnfocused) {
        openPauseMenu();
    }
}

window.addEventListener("blur", pauseWhenUnfocused);
document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        pauseWhenUnfocused();
    }
});

menuResumeButton.addEventListener("click", () => {
    if (game.state !== GAME_STATES.PAUSED) {
        return;
    }

    setGameState(GAME_STATES.PLAYING);

    menuOverlay.classList.remove("open");
    menuOverlay.setAttribute("aria-hidden", "true");

    resumeGameMusic();
    startGameLoop();
});

menuRestartButton.addEventListener("click", () => {
    if (game.state !== GAME_STATES.PAUSED) {
        return;
    }

    if (game.wave > 0) {
        showGameConfirmation("menu.confirmRestart", restartGame);
        return;
    }

    restartGame();
});

function restartGame() {
    stopGameLoop();
    cancelPlacement();
    clearPlacedTowerSelection();
    resetGame();
    resetWaveCountdown();
    setGameState(GAME_STATES.PLAYING);

    menuOverlay.classList.remove("open");
    menuOverlay.setAttribute("aria-hidden", "true");

    updateUI();
    startGameMusic();
    startGameLoop();
}

gameConfirmationYes.addEventListener("click", () => {
    const action = pendingGameConfirmation;
    dismissGameConfirmation();
    if (action) {
        action();
    }
});

gameConfirmationNo.addEventListener("click", () => {
    dismissGameConfirmation();
    menuMainButton.focus();
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && pendingGameConfirmation) {
        dismissGameConfirmation();
        menuMainButton.focus();
    }
});

startWaveButton.addEventListener("click", () => startWave());

autoStartButton.addEventListener("click", () => {
    if (game.state !== GAME_STATES.PLAYING) {
        return;
    }

    game.autoStart = !game.autoStart;

    autoStartButton.textContent = t(
        game.autoStart ? "game.autostart.on" : "game.autostart.off"
    );

    autoStartButton.classList.toggle("enabled", game.autoStart);
});

speedButtons.forEach((button) => {
    button.addEventListener("click", () => {
        if (game.state !== GAME_STATES.PLAYING) {
            return;
        }

        const speed = Number(button.dataset.speed);

        if (Number.isNaN(speed)) {
            console.error("Invalid game speed:", button.dataset.speed);
            return;
        }

        game.speedMultiplier = speed;

        speedButtons.forEach((speedButton) => {
            speedButton.classList.toggle("active", speedButton === button);
        });

        console.log("Game speed:", game.speedMultiplier);
    });
});

const STORAGE_KEY = "game-keybinds";

export const KEYBIND_ACTIONS = {
    toggleHealthBars: {
        labelKey: "controls.bind.toggleHealthBars",
        defaultCode: "AltLeft"
    },
    towerLight: { labelKey: "controls.bind.towerLight", defaultCode: "Digit1" },
    towerMedium: { labelKey: "controls.bind.towerMedium", defaultCode: "Digit2" },
    towerRocket: { labelKey: "controls.bind.towerRocket", defaultCode: "Digit3" },
    towerHeavy: { labelKey: "controls.bind.towerHeavy", defaultCode: "Digit4" },
    towerTesla: { labelKey: "controls.bind.towerTesla", defaultCode: "Digit5" },
    towerLaser: { labelKey: "controls.bind.towerLaser", defaultCode: "Digit6" },
    towerSlowing: { labelKey: "controls.bind.towerSlowing", defaultCode: "Digit7" },
    towerShrink: { labelKey: "controls.bind.towerShrink", defaultCode: "Digit8" },
    upgradeTower: { labelKey: "controls.bind.upgradeTower", defaultCode: "Digit0" },
    sellTower: { labelKey: "controls.bind.sellTower", defaultCode: "ControlLeft+Digit0" },
    startWave: { labelKey: "controls.bind.startWave", defaultCode: "Enter" },
    autoStartOn: { labelKey: "controls.bind.autoStartOn", defaultCode: "KeyM" },
    autoStartOff: { labelKey: "controls.bind.autoStartOff", defaultCode: "KeyN" },
    speedHalf: { labelKey: "controls.bind.speedHalf", defaultCode: "Numpad1" },
    speedOne: { labelKey: "controls.bind.speedOne", defaultCode: "Numpad2" },
    speedTwo: { labelKey: "controls.bind.speedTwo", defaultCode: "Numpad3" },
    openMenu: { labelKey: "controls.bind.openMenu", defaultCode: "Escape" },
    showTowerRange: { labelKey: "controls.bind.showTowerRange", defaultCode: "KeyQ" },
    subornTank: { labelKey: "controls.bind.subornTank", defaultCode: "KeyE" }
};

const towerByAction = {
    towerLight: "light",
    towerMedium: "medium",
    towerRocket: "rocket",
    towerHeavy: "heavy",
    towerTesla: "tesla",
    towerLaser: "laser",
    towerSlowing: "slowing",
    towerShrink: "shrink"
};

function getDefaultKeybinds() {
    return Object.fromEntries(
        Object.entries(KEYBIND_ACTIONS).map(([action, definition]) => [
            action,
            definition.defaultCode
        ])
    );
}

function loadKeybinds() {
    const defaults = getDefaultKeybinds();
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
        return defaults;
    }

    try {
        const saved = JSON.parse(stored);
        const savedActions = { ...saved };
        if (!Object.hasOwn(savedActions, "speedHalf")) {
            savedActions.speedHalf = savedActions.speedOne;
            savedActions.speedOne = savedActions.speedTwo;
            savedActions.speedTwo = savedActions.speedThree;
        }
        const loaded = {};
        const assignedCodes = new Set();

        for (const action of Object.keys(KEYBIND_ACTIONS)) {
            const code = savedActions[action];
            if (
                typeof code === "string" &&
                code.length > 0 &&
                !assignedCodes.has(code)
            ) {
                loaded[action] = code;
                assignedCodes.add(code);
            }
        }

        for (const action of Object.keys(KEYBIND_ACTIONS)) {
            if (loaded[action]) {
                continue;
            }

            const availableDefault = defaults[action];
            loaded[action] = assignedCodes.has(availableDefault)
                ? Object.values(defaults).find(
                    (code) => !assignedCodes.has(code)
                )
                : availableDefault;
            assignedCodes.add(loaded[action]);
        }

        return loaded;
    } catch (error) {
        console.error("Could not load saved keybinds:", error);
        return defaults;
    }
}

let keybinds = loadKeybinds();
let listeningButton = null;
let pendingModifierCapture = null;
const heldModifierCodes = new Set();
let statusTranslation = {
    key: "controls.keybind.instruction",
    replacements: {},
    dynamic: {}
};
const keybindButtons = document.querySelectorAll("[data-keybind]");
const keybindStatus = document.getElementById("keybindStatus");
const resetKeybindsButton = document.getElementById("resetKeybindsButton");

function displayKey(code) {
    const specialKeys = {
        AltLeft: "controls.key.leftAlt",
        AltRight: "controls.key.rightAlt",
        ControlLeft: "controls.key.leftCtrl",
        ControlRight: "controls.key.rightCtrl",
        ShiftLeft: "controls.key.leftShift",
        ShiftRight: "controls.key.rightShift",
        MetaLeft: "controls.key.leftMeta",
        MetaRight: "controls.key.rightMeta",
        Escape: "controls.key.escape",
        Space: "controls.key.space",
        PageUp: "controls.key.pageUp",
        PageDown: "controls.key.pageDown",
        CapsLock: "controls.key.capsLock",
        Backspace: "controls.key.backspace",
        Delete: "controls.key.delete"
    };

    if (code.includes("+")) {
        return code.split("+").map(displayKey).join(" + ");
    }
    if (specialKeys[code]) {
        return t(specialKeys[code]);
    }
    if (code.startsWith("Digit")) {
        return code.slice(5);
    }
    if (code.startsWith("Key")) {
        return code.slice(3);
    }
    if (code.startsWith("Numpad")) {
        return `Num ${code.slice(6)}`;
    }
    if (code.startsWith("Arrow")) {
        return `Arrow ${code.slice(5)}`;
    }

    return code.replace(/([a-z])([A-Z])/g, "$1 $2");
}

function renderKeybindButtons() {
    keybindButtons.forEach((button) => {
        const action = button.dataset.keybind;
        button.textContent = displayKey(keybinds[action]);
        button.setAttribute(
            "aria-label",
            `${t(KEYBIND_ACTIONS[action].labelKey)}: ${displayKey(keybinds[action])}`
        );
        button.classList.toggle("listening", button === listeningButton);
        button.setAttribute(
            "aria-pressed",
            String(button === listeningButton)
        );
    });
}

function setStatus(key, replacements = {}) {
    statusTranslation = { key, replacements, dynamic: {} };
    renderStatus();
}

function setDynamicStatus(key, dynamic) {
    statusTranslation = { key, replacements: {}, dynamic };
    renderStatus();
}

function renderStatus() {
    const replacements = { ...statusTranslation.replacements };
    if (statusTranslation.dynamic.actionKey) {
        replacements.action = t(
            KEYBIND_ACTIONS[statusTranslation.dynamic.actionKey].labelKey
        );
    }
    if (statusTranslation.dynamic.keyCode) {
        replacements.key = displayKey(statusTranslation.dynamic.keyCode);
    }
    keybindStatus.textContent = t(statusTranslation.key, replacements);
}

function finishListening(
    statusKey = "controls.keybind.instruction",
    replacements = {},
    dynamic = {}
) {
    pendingModifierCapture = null;
    if (listeningButton) {
        listeningButton.classList.remove("listening");
        listeningButton.setAttribute("aria-pressed", "false");
        listeningButton = null;
    }
    if (Object.keys(dynamic).length > 0) {
        setDynamicStatus(statusKey, dynamic);
    } else {
        setStatus(statusKey, replacements);
    }
    renderKeybindButtons();
}

function saveKeybinds() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(keybinds));
}

function isModifierCode(code) {
    return /^(Control|Shift|Alt|Meta)(Left|Right)$/.test(code);
}

function assignKeybind(action, binding) {
    const duplicateAction = Object.keys(keybinds).find(
        (key) => key !== action && keybinds[key] === binding
    );
    if (duplicateAction) {
        setDynamicStatus("controls.keybind.duplicate", {
            keyCode: binding,
            actionKey: duplicateAction
        });
        return;
    }

    keybinds[action] = binding;
    saveKeybinds();
    finishListening("controls.keybind.assigned", {}, {
        actionKey: action,
        keyCode: binding
    });
}

keybindButtons.forEach((button) => {
    button.addEventListener("click", () => {
        if (listeningButton === button) {
            finishListening();
            return;
        }
        listeningButton = button;
        pendingModifierCapture = null;
        setDynamicStatus("controls.keybind.pressKey", {
            actionKey: button.dataset.keybind
        });
        renderKeybindButtons();
    });
});

resetKeybindsButton.addEventListener("click", () => {
    keybinds = getDefaultKeybinds();
    saveKeybinds();
    finishListening("controls.keybind.resetDone");
});

renderKeybindButtons();
document.addEventListener("languagechange", () => {
    renderKeybindButtons();
    renderStatus();
});

function setAutoStart(enabled) {
    if (game.autoStart !== enabled) {
        autoStartButton.click();
    }
}

function setGameSpeed(speed) {
    for (const button of speedButtons) {
        if (Number(button.dataset.speed) === speed) {
            button.click();
            return;
        }
    }
}

function getKeybindForEvent(event) {
    const modifiers = [...heldModifierCodes].filter(
        (code) => code !== event.code
    );
    return [...modifiers, event.code].join("+");
}

function matchesKeybind(binding, event) {
    if (!binding) {
        return false;
    }
    const [keyCode, ...modifiers] = binding.split("+").reverse();
    if (keyCode !== event.code) {
        return false;
    }

    const activeModifiers = [...heldModifierCodes].filter(
        (code) => code !== event.code
    );
    return modifiers.length === activeModifiers.length &&
        modifiers.every((modifier) => activeModifiers.includes(modifier));
}

document.addEventListener("keydown", (event) => {
    if (isModifierCode(event.code)) {
        heldModifierCodes.add(event.code);
    }

    if (listeningButton) {
        event.preventDefault();
        if (!event.code) {
            setStatus("controls.keybind.unavailable");
            return;
        }
        if (isModifierCode(event.code)) {
            if (!event.repeat) {
                pendingModifierCapture = event.code;
            }
            return;
        }

        pendingModifierCapture = null;
        const binding = getKeybindForEvent(event);
        assignKeybind(listeningButton.dataset.keybind, binding);
        return;
    }

    const action = Object.keys(keybinds).find(
        (key) => matchesKeybind(keybinds[key], event)
    );
    if (!action) {
        return;
    }

    if (action === "toggleHealthBars") {
        event.preventDefault();
        if (!event.repeat) {
            game.showTankHealthBars = !game.showTankHealthBars;
            updateAdvancedSetting("showTankHealthBars", game.showTankHealthBars);
        }
        return;
    }

    if (event.repeat) {
        return;
    }

    if (action === "openMenu") {
        if (game.state === GAME_STATES.PLAYING) {
            event.preventDefault();
            menuButton.click();
        } else if (
            game.state === GAME_STATES.PAUSED &&
            menuOverlay.classList.contains("open")
        ) {
            event.preventDefault();
            menuResumeButton.click();
        }
        return;
    }

    if (
        game.state !== GAME_STATES.PLAYING ||
        game.gameOver ||
        game.won
    ) {
        return;
    }

    if (Object.hasOwn(towerByAction, action)) {
        event.preventDefault();
        selectTower(towerByAction[action]);
        return;
    }

    switch (action) {
        case "upgradeTower":
            event.preventDefault();
            upgradeSelectedTower();
            break;
        case "sellTower":
            event.preventDefault();
            sellSelectedTower();
            break;
        case "showTowerRange":
            event.preventDefault();
            game.showTowerRange = !game.showTowerRange;
            break;
        case "subornTank":
            event.preventDefault();
            subornEnemyButton.click();
            break;
        case "startWave":
            event.preventDefault();
            startWave();
            break;
        case "autoStartOn":
            event.preventDefault();
            setAutoStart(true);
            break;
        case "autoStartOff":
            event.preventDefault();
            setAutoStart(false);
            break;
        case "speedOne":
            event.preventDefault();
            setGameSpeed(1);
            break;
        case "speedTwo":
            event.preventDefault();
            setGameSpeed(2);
            break;
        case "speedHalf":
            event.preventDefault();
            setGameSpeed(0.5);
            break;
    }
});

document.addEventListener("keyup", (event) => {
    if (!isModifierCode(event.code)) {
        return;
    }

    heldModifierCodes.delete(event.code);
    if (
        listeningButton &&
        pendingModifierCapture &&
        heldModifierCodes.size === 0
    ) {
        const action = listeningButton.dataset.keybind;
        assignKeybind(action, pendingModifierCapture);
        pendingModifierCapture = null;
    }
});

window.addEventListener("blur", () => {
    heldModifierCodes.clear();
});

cancelPlacementButton.addEventListener("click", (event) => {
    event.stopPropagation();
    cancelPlacement();
});
