import { game, GAME_STATES, setGameState, resetGame } from "./gamestate.js";
import { startGameLoop, stopGameLoop } from "./gameloop.js";
import { updateUI } from "./renderer.js";
import { startGameMusic, stopGameMusic, playGameResultSFX } from "./audiomanager.js";
import { cancelPlacement } from "./tower.js";
import { resetWaveCountdown } from "./wave.js";
import { 
	gameOverOverlay, 
	victoryScreen, 
	defeatScreen, 
	tanksDestroyedElement, 
	moneyEarnedElement, 
	towersPlacedElement, 
	moneySpentElement, 
	playAgainButton, 
	victoryMainMenuButton, 
	defeatTanksDestroyedElement, 
	defeatMoneyEarnedElement, 
	defeatTowersPlacedElement, 
	defeatMoneySpentElement, 
	defeatPlayAgainButton, 
	defeatMainMenuButton, 
	mainMenuOverlay, 
	mapSelectionOverlay, 
	menuOverlay }
	 from "./elements.js";

function hideGameOver() {
	gameOverOverlay.style.display = "none";
	gameOverOverlay.setAttribute("aria-hidden", "true");
	victoryScreen.style.display = "none";
	victoryScreen.setAttribute("aria-hidden", "true");
	defeatScreen.style.display = "none";
	defeatScreen.setAttribute("aria-hidden", "true");
}

function updateSummary(elements) {
	elements.tanksDestroyed.textContent = game.tanksDestroyed;
	elements.moneyEarned.textContent = `$${game.moneyEarned}`;
	elements.towersPlaced.textContent = game.towersPlaced;
	elements.moneySpent.textContent = `$${game.moneySpent}`;

	gameOverOverlay.style.display = "block";
	gameOverOverlay.setAttribute("aria-hidden", "false");
}

export function showVictoryScreen() {
	if (game.state !== GAME_STATES.VICTORY) {
		return;
	}

	stopGameMusic();
	playGameResultSFX("victory");

	updateSummary({
		tanksDestroyed: tanksDestroyedElement,
		moneyEarned: moneyEarnedElement,
		towersPlaced: towersPlacedElement,
		moneySpent: moneySpentElement
	});

	defeatScreen.style.display = "none";
	defeatScreen.setAttribute("aria-hidden", "true");
	victoryScreen.style.display = "block";
	victoryScreen.setAttribute("aria-hidden", "false");
}

export function showDefeatScreen() {
	if (game.state !== GAME_STATES.DEFEAT) {
		return;
	}

	stopGameMusic();
	playGameResultSFX("defeat");

	updateSummary({
		tanksDestroyed: defeatTanksDestroyedElement,
		moneyEarned: defeatMoneyEarnedElement,
		towersPlaced: defeatTowersPlacedElement,
		moneySpent: defeatMoneySpentElement
	});

	victoryScreen.style.display = "none";
	victoryScreen.setAttribute("aria-hidden", "true");
	defeatScreen.style.display = "block";
	defeatScreen.setAttribute("aria-hidden", "false");
}

function playAgain() {
	stopGameLoop();
	resetGame();
	resetWaveCountdown();
	cancelPlacement();
	setGameState(GAME_STATES.PLAYING);

	hideGameOver();
	mainMenuOverlay.style.display = "none";
	mapSelectionOverlay.style.display = "none";
	menuOverlay.classList.remove("open");
	menuOverlay.setAttribute("aria-hidden", "true");

	updateUI();
	startGameMusic();
	startGameLoop();
}

function returnToMainMenu() {
	stopGameLoop();
	stopGameMusic();
	resetGame();
	resetWaveCountdown();
	cancelPlacement();
	setGameState(GAME_STATES.MAIN_MENU);

	hideGameOver();
	mainMenuOverlay.style.display = "block";
	mapSelectionOverlay.style.display = "none";
	menuOverlay.classList.remove("open");
	menuOverlay.setAttribute("aria-hidden", "true");

	updateUI();
}

playAgainButton.addEventListener("click", playAgain);
victoryMainMenuButton.addEventListener("click", returnToMainMenu);
defeatPlayAgainButton.addEventListener("click", playAgain);
defeatMainMenuButton.addEventListener("click", returnToMainMenu);
