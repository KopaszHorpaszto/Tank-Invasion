import { startGameLoop, stopGameLoop } from "../gameloop.js";
import { updateUI } from "../renderer.js";
import { getLanguage, setLanguage } from "../i18n/i18n.js";
import { 
    game, 
    GAME_STATES, 
    setGameState, 
    advancedSettings as savedAdvancedSettings, 
    updateAdvancedSetting 
} from "../gamestate.js";
import { 
    pauseGameMusic, 
    resumeGameMusic, 
    getAudioVolume, 
    setAudioVolume, 
    getMusicTracks, 
    getMusicTrackId, 
    setMusicTrack 
} from "../audiomanager.js";
import { 
    settingsOverlay, 
    settingsBackButton, 
    audioSettings, 
    languageSettings, 
    controlSettings, 
    advancedSettings, 
    audioSettingsOverlay, 
    languageSettingsOverlay, 
    languageSelect, 
    controlSettingsOverlay, 
    advancedSettingsOverlay, 
    settingsSubpageBackButtons, 
    musicThemeSelect, 
    masterVolumeSlider, 
    masterVolumeValue, 
    musicVolumeSlider, 
    musicVolumeValue, 
    sfxVolumeSlider, 
    sfxVolumeValue, 
    realTimeStatUpdateToggle, 
    waveStackingToggle, 
    autoStartDefaultSelect, 
    showTipsToggle, 
    pauseWhenUnfocusedToggle, 
    mainMenuOverlay, 
    mapSelectionOverlay, 
    gameOverOverlay, 
    menuOverlay, 
    gameTweaksOverlay, 
    menuSettingsButton 
} from "../elements.js";

let returnTo = "mainMenu";
let returnGameState = null;
let restorePauseMenu = false;
const settingsSubpages = [
    audioSettingsOverlay,
    languageSettingsOverlay,
    controlSettingsOverlay,
    advancedSettingsOverlay
];

function hideSettingsSubpages() {
    settingsSubpages.forEach((overlay) => {
        overlay.style.display = "none";
        overlay.setAttribute("aria-hidden", "true");
    });
}

export function showSettings(source) {
    returnTo = source;
    returnGameState = source === "game" ? game.state : null;
    restorePauseMenu =
        source === "game" && menuOverlay.classList.contains("open");

    if (source === "game" && game.state === GAME_STATES.PLAYING) {
        stopGameLoop();
        pauseGameMusic();
        setGameState(GAME_STATES.PAUSED);
    }

    updateUI();
    hideSettingsSubpages();
    settingsOverlay.classList.remove("showing-subpage");
    settingsOverlay.style.display = "block";
    mainMenuOverlay.style.display = "none";
    mapSelectionOverlay.style.display = "none";
    gameOverOverlay.style.display = "none";
    gameOverOverlay.setAttribute("aria-hidden", "true");
    menuOverlay.classList.remove("open");
    menuOverlay.setAttribute("aria-hidden", "true");
}

function returnFromSettings() {
    settingsOverlay.style.display = "none";

    if (returnTo === "mainMenu") {
        mainMenuOverlay.style.display = "block";
        return;
    }

    if (returnTo === "mapSelection") {
        mapSelectionOverlay.style.display = "block";
        return;
    }

    if (returnTo === "gameTweaks") {
        gameTweaksOverlay.style.display = "block";
        gameTweaksOverlay.setAttribute("aria-hidden", "false");
        return;
    }

    if (returnTo === "game") {
        if (restorePauseMenu) {
            menuOverlay.classList.add("open");
            menuOverlay.setAttribute("aria-hidden", "false");
        }

        if (returnGameState === GAME_STATES.PLAYING) {
            setGameState(GAME_STATES.PLAYING);
            resumeGameMusic();
            startGameLoop();
        }
    }
}

settingsBackButton.addEventListener("click", returnFromSettings);
menuSettingsButton.addEventListener("click", () => showSettings("game"));

function showAudioSettings() {
    musicThemeSelect.value = getMusicTrackId();
    syncAudioVolumeControl(masterVolumeSlider, masterVolumeValue, "master");
    syncAudioVolumeControl(musicVolumeSlider, musicVolumeValue, "music");
    syncAudioVolumeControl(sfxVolumeSlider, sfxVolumeValue, "sfx");
    showSettingsSubpage(audioSettingsOverlay);
}

getMusicTracks().forEach((track) => {
    const option = document.createElement("option");
    option.value = track.id;
    option.textContent = track.label;
    musicThemeSelect.append(option);
});
musicThemeSelect.value = getMusicTrackId();
musicThemeSelect.addEventListener("change", () => {
    setMusicTrack(musicThemeSelect.value);
});

function syncAudioVolumeControl(slider, value, channel) {
    const percentage = Math.round(getAudioVolume(channel) * 100);
    slider.value = percentage;
    value.value = `${percentage}%`;
}

function bindAudioVolumeControl(slider, value, channel) {
    slider.addEventListener("input", () => {
        const percentage = Number(slider.value);
        value.value = `${percentage}%`;
        setAudioVolume(channel, percentage / 100);
    });
}

function showLanguageSettings() {
    languageSelect.value = getLanguage();
    showSettingsSubpage(languageSettingsOverlay);
}

function showControlSettings() {
    showSettingsSubpage(controlSettingsOverlay);
}

function showAdvancedSettings() {
    realTimeStatUpdateToggle.checked = savedAdvancedSettings.realTimeStatUpdate;
    waveStackingToggle.checked = savedAdvancedSettings.waveStacking;
    autoStartDefaultSelect.value = savedAdvancedSettings.autoStartDefault;
    showTipsToggle.checked = savedAdvancedSettings.showTips;
    pauseWhenUnfocusedToggle.checked = savedAdvancedSettings.pauseWhenUnfocused;
    showSettingsSubpage(advancedSettingsOverlay);
}

function showSettingsSubpage(overlay) {
    hideSettingsSubpages();
    settingsOverlay.style.display = "block";
    settingsOverlay.classList.add("showing-subpage");
    overlay.style.display = "block";
    overlay.setAttribute("aria-hidden", "false");
}

function returnToSettingsMenu() {
    hideSettingsSubpages();
    settingsOverlay.classList.remove("showing-subpage");
    settingsOverlay.style.display = "block";
}

audioSettings.addEventListener("click", showAudioSettings);
languageSettings.addEventListener("click", showLanguageSettings);
languageSelect.addEventListener("change", () => {
    setLanguage(languageSelect.value);
});
controlSettings.addEventListener("click", showControlSettings);
advancedSettings.addEventListener("click", showAdvancedSettings);
settingsSubpageBackButtons.forEach((button) => {
    button.addEventListener("click", returnToSettingsMenu);
});
bindAudioVolumeControl(masterVolumeSlider, masterVolumeValue, "master");
bindAudioVolumeControl(musicVolumeSlider, musicVolumeValue, "music");
bindAudioVolumeControl(sfxVolumeSlider, sfxVolumeValue, "sfx");
realTimeStatUpdateToggle.addEventListener("change", () => {
    game.realTimeStatUpdate = realTimeStatUpdateToggle.checked;
    updateAdvancedSetting("realTimeStatUpdate", game.realTimeStatUpdate);
});
waveStackingToggle.addEventListener("change", () => {
    game.waveStacking = waveStackingToggle.checked;
    updateAdvancedSetting("waveStacking", game.waveStacking);
});
autoStartDefaultSelect.addEventListener("change", () => {
    game.autoStartDefault = autoStartDefaultSelect.value;
    updateAdvancedSetting("autoStartDefault", game.autoStartDefault);
});
showTipsToggle.addEventListener("change", () => {
    game.showTips = showTipsToggle.checked;
    updateAdvancedSetting("showTips", game.showTips);
});
pauseWhenUnfocusedToggle.addEventListener("change", () => {
    game.pauseWhenUnfocused = pauseWhenUnfocusedToggle.checked;
    updateAdvancedSetting("pauseWhenUnfocused", game.pauseWhenUnfocused);
});
