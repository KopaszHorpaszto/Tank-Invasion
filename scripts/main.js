import "./screenscaling.js";
import "./controls.js";
import "./overlays/help.js";
import "./overlays/mainmenu.js";
import "./overlays/mapselection.js";

import { initializeI18n } from "./i18n/i18n.js";
import { initializeAudioMuteControls } from "./audiomanager.js";
import { updateUI } from "./renderer.js";
import { updateTowerInfo, clearPlacedTowerSelection } from "./tower.js";

initializeI18n();
initializeAudioMuteControls();
updateUI();
updateTowerInfo();
clearPlacedTowerSelection();
