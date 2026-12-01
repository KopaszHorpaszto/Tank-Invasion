import { t } from "./i18n/i18n.js";

export const AUDIO_BALANCE = {
    music: {
        "theme-1": { volume: 1, pitch: 1, speed: 1 },
        "theme-2": { volume: 0.1, pitch: 1, speed: 1 },
        "theme-3": { volume: 0.1, pitch: 1, speed: 1 },
        "theme-4": { volume: 0.1, pitch: 1, speed: 1 }
    },
    towerShots: {
        light: { volume: 0.1, pitch: 1, speed: 1 },
        medium: { volume: 0.1, pitch: 1, speed: 1 },
        slowing: { volume: 0.1, pitch: 1, speed: 1 },
        heavy: { volume: 0.1, pitch: 1, speed: 1 },
        rocket: { volume: 0.1, pitch: 1, speed: 1 },
        tesla: { volume: 0.1, pitch: 1, speed: 1 },
        laser: { volume: 0.1, pitch: 1, speed: 1 },
        shrink: { volume: 0.1, pitch: 1, speed: 1 }
    },
    tankShots: {
        light: { volume: 0.06, pitch: 0.8, speed: 1 },
        medium: { volume: 0.06, pitch: 0.8, speed: 1 },
        slowing: { volume: 0.06, pitch: 0.8, speed: 1 },
        heavy: { volume: 0.06, pitch: 0.8, speed: 1 },
        rocket: { volume: 0.06, pitch: 0.8, speed: 1 },
        laser: { volume: 0.06, pitch: 0.8, speed: 1 },
        shrink: { volume: 0.06, pitch: 0.8, speed: 1 }
    },
    tankDestroyed: {
        volume: 0.5,
        pitch: 1,
        speed: 1
    },
    suborn: { volume: 0.5, pitch: 1, speed: 1 },
    pickup: { volume: 0.5, pitch: 1, speed: 1 },
    updateSFX: {
        towerUpgrade: { volume: 0.25, pitch: 1, speed: 1 },
        towerSold: { volume: 0.15, pitch: 0.9, speed: 1.1 },
        waveStarted: { volume: 0.5, pitch: 1, speed: 1 },
        gameWon: { volume: 0.6, pitch: 1, speed: 1 },
        gameOver: { volume: 0.6, pitch: 1, speed: 1 },
        selecting: { volume: 0.05, pitch: 1, speed: 1.1 },
        unaffordable: { volume: 0.5, pitch: 1, speed: 1 },
        lifeLost: { volume: 0.5, pitch: 1, speed: 1 },
        towerPlace: { volume: 0.25, pitch: 1, speed: 1 }
    }
};

export const MUSIC_TRACKS = [
    {
        id: "theme-1",
        label: "Elérkeztem, egy olyan ponthoz...",
        src: "assets/sounds/music/1.mp3"
    },
    {
        id: "theme-2",
        label: "Megborulós Zetor",
        src: "assets/sounds/music/2.mp3"
    },
    {
        id: "theme-3",
        label: "Mongol tömeg monda",
        src: "assets/sounds/music/3.mp3"
    },
    {
        id: "theme-4",
        label: "Nemzetisebb nóta",
        src: "assets/sounds/music/4.mp3"
    }
];

const audioElements = new Map();
const volumeLevels = {
    master: 1,
    music: 0.5,
    sfx: 0.5
};
const MUSIC_FADE_DURATION_MS = 600;
let muted = false;
let resultSoundPlayed = false;
let musicShouldPlay = false;
const gameMusic = new Audio();
gameMusic.loop = true;

registerAudio(gameMusic, "music");
let selectedMusicTrackId = MUSIC_TRACKS[0].id;
let musicFadeFrame = null;
setMusicTrack(selectedMusicTrackId);

function updateMuteButton(button) {
    if (!button) {
        return;
    }

    const icon = button.querySelector("img");

    if (!icon) {
        return;
    }

    icon.src = muted
        ? "assets/textures/icons/mutedIcon.png"
        : "assets/textures/icons/unmutedIcon.png";
    icon.alt = t(muted ? "audio.muted" : "audio.unmuted");
    button.setAttribute(
        "aria-label",
        t(muted ? "audio.unmute" : "audio.mute")
    );
}

export function registerAudio(audio, category = "sfx") {
    if (!audio) {
        return;
    }

    audio.muted = muted;
    audioElements.set(audio, {
        category,
        baseVolume: audio.volume,
        fade: 1
    });
    applyAudioVolume(audio);
}

function applyAudioVolume(audio) {
    const audioSettings = audioElements.get(audio);
    if (!audioSettings) {
        return;
    }

    audio.volume = audioSettings.baseVolume
        * volumeLevels.master
        * volumeLevels[audioSettings.category]
        * audioSettings.fade;
}

function cancelMusicFade() {
    if (musicFadeFrame !== null) {
        cancelAnimationFrame(musicFadeFrame);
        musicFadeFrame = null;
    }
}

function fadeGameMusic(targetFade, onComplete) {
    cancelMusicFade();
    const musicSettings = audioElements.get(gameMusic);
    const startFade = musicSettings.fade;
    const startTime = performance.now();

    function animateFade(currentTime) {
        const progress = Math.max(
            0,
            Math.min(
                (currentTime - startTime) / MUSIC_FADE_DURATION_MS,
                1
            )
        );
        musicSettings.fade = startFade + (targetFade - startFade) * progress;
        applyAudioVolume(gameMusic);

        if (progress < 1) {
            musicFadeFrame = requestAnimationFrame(animateFade);
            return;
        }

        musicFadeFrame = null;
        if (onComplete) {
            onComplete();
        }
    }

    musicFadeFrame = requestAnimationFrame(animateFade);
}

export function getMusicTracks() {
    return MUSIC_TRACKS;
}

export function getMusicTrackId() {
    return selectedMusicTrackId;
}

export function setMusicTrack(trackId) {
    const track = MUSIC_TRACKS.find((candidate) => candidate.id === trackId);
    if (!track) {
        console.error("Unknown music track:", trackId);
        return;
    }

    const settings = AUDIO_BALANCE.music[track.id];
    if (!settings) {
        console.error("No audio balance configured for music track:", track.id);
        return;
    }

    if (trackId === selectedMusicTrackId && gameMusic.src) {
        return;
    }

    const shouldResume = musicShouldPlay;
    cancelMusicFade();
    gameMusic.pause();
    configureAudio(gameMusic, settings);
    audioElements.get(gameMusic).baseVolume = settings.volume;
    selectedMusicTrackId = track.id;
    gameMusic.src = track.src;
    gameMusic.load();
    applyAudioVolume(gameMusic);

    if (shouldResume) {
        const musicSettings = audioElements.get(gameMusic);
        musicSettings.fade = 0;
        applyAudioVolume(gameMusic);
        resumeGameMusic();
    }
}

function configureAudio(audio, settings) {
    audio.volume = settings.volume;
    audio.playbackRate = settings.pitch * settings.speed;
    audio.preservesPitch = false;
}

export function playAudio(src, settings) {
    const audio = new Audio(src);
    configureAudio(audio, settings);
    registerAudio(audio, "sfx");
    audio.addEventListener("ended", () => {
        audioElements.delete(audio);
    }, { once: true });

    audio.play().catch((error) => {
        console.warn(`Unable to play audio "${src}":`, error);
        audioElements.delete(audio);
    });
}

export function getAudioVolume(channel) {
    return volumeLevels[channel];
}

export function setAudioVolume(channel, volume) {
    if (!(channel in volumeLevels)) {
        console.error("Unknown audio volume channel:", channel);
        return;
    }

    volumeLevels[channel] = Math.min(1, Math.max(0, volume));
    audioElements.forEach((_, audio) => applyAudioVolume(audio));
}

export function playUpdateSFX(name) {
    const settings = AUDIO_BALANCE.updateSFX[name];

    if (!settings) {
        console.error("Unknown update sound effect:", name);
        return;
    }

    const fileNames = {
        towerUpgrade: "upgrading.mp3",
        towerSold: "selling.mp3",
        waveStarted: "wavestart.mp3",
        gameWon: "won.mp3",
        gameOver: "lost.mp3",
        selecting: "selecting.mp3",
        unaffordable: "unaffordable.mp3",
        lifeLost: "lifelost.mp3",
        towerPlace: "placing.mp3"
    };
    const fileName = fileNames[name];
    if (!fileName) {
        console.error("No audio file configured for update sound effect:", name);
        return;
    }

    playAudio(
        `assets/sounds/${fileName}`,
        settings
    );
}

export function playGameResultSFX(result) {
    if (resultSoundPlayed) {
        return;
    }

    const sound = result === "victory"
        ? "gameWon"
        : result === "defeat"
            ? "gameOver"
            : null;

    if (!sound) {
        console.error("Invalid game result sound:", result);
        return;
    }

    resultSoundPlayed = true;
    playUpdateSFX(sound);
}

export function startGameMusic() {
    resultSoundPlayed = false;
    musicShouldPlay = true;
    cancelMusicFade();
    audioElements.get(gameMusic).fade = 1;
    applyAudioVolume(gameMusic);
    gameMusic.pause();
    gameMusic.currentTime = 0;
    gameMusic.play().catch((error) => {
        console.warn("Unable to play in-game music:", error);
    });
}

export function stopGameMusic() {
    musicShouldPlay = false;
    cancelMusicFade();
    audioElements.get(gameMusic).fade = 1;
    applyAudioVolume(gameMusic);
    gameMusic.pause();
    gameMusic.currentTime = 0;
}

export function setMuted(nextMuted) {
    muted = nextMuted;

    audioElements.forEach((_, audio) => {
        audio.muted = muted;
    });

    const buttons = document.querySelectorAll(
        "#mainMenuMuteButton, #mapSelectionMuteButton, #gameTweaksMuteButton, #inGameMuteButton"
    );

    buttons.forEach(updateMuteButton);
}

export function isMuted() {
    return muted;
}

export function initializeAudioMuteControls() {
    const buttons = document.querySelectorAll(
        "#mainMenuMuteButton, #mapSelectionMuteButton, #gameTweaksMuteButton, #inGameMuteButton"
    );

    buttons.forEach((button) => {
        updateMuteButton(button);

        button.addEventListener("click", () => {
            setMuted(!muted);
        });
    });

    document.addEventListener("languagechange", () => {
        document.querySelectorAll(
            "#mainMenuMuteButton, #mapSelectionMuteButton, #gameTweaksMuteButton, #inGameMuteButton"
        ).forEach(updateMuteButton);
    });

    const playButtonSelectionSfx = (event) => {
        const hoveredButton = event.target.closest("button");

        if (
            !hoveredButton ||
            (
                event.type === "pointerover" &&
                event.relatedTarget &&
                hoveredButton.contains(event.relatedTarget)
            )
        ) {
            return;
        }

        playUpdateSFX("selecting");
    };

    document.addEventListener("pointerover", playButtonSelectionSfx);
    document.addEventListener("click", playButtonSelectionSfx);
}

export function pauseGameMusic() {
    musicShouldPlay = false;
    if (gameMusic.paused) {
        return;
    }

    fadeGameMusic(0, () => gameMusic.pause());
}

export function resumeGameMusic() {
    musicShouldPlay = true;
    gameMusic.play()
        .then(() => fadeGameMusic(1))
        .catch((error) => {
            console.warn("Unable to resume in-game music:", error);
        });
}
