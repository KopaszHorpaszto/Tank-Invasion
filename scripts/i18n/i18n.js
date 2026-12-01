import de from "./de.js";
import en from "./en.js";
import hu from "./hu.js";
import pl from "./pl.js";

const translations = { de, en, hu, pl };
const LANGUAGE_STORAGE_KEY = "game-language";
const DEFAULT_LANGUAGE = "en";

function isSupportedLanguage(language) {
    return Object.hasOwn(translations, language);
}

function getSavedLanguage() {
    const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isSupportedLanguage(savedLanguage)
        ? savedLanguage
        : DEFAULT_LANGUAGE;
}

let currentLanguage = getSavedLanguage();

export function t(key, replacements = {}) {
    const template =
        translations[currentLanguage][key]
        ?? translations[DEFAULT_LANGUAGE][key]
        ?? key;

    return template.replace(/\{(\w+)\}/g, (placeholder, name) =>
        Object.hasOwn(replacements, name)
            ? replacements[name]
            : placeholder
    );
}

export function applyTranslations(root = document) {
    root.querySelectorAll("[data-i18n]").forEach((element) => {
        element.textContent = t(element.dataset.i18n);
    });

    root.querySelectorAll("[data-i18n-attr]").forEach((element) => {
        const attributes = element.dataset.i18nAttr.split(",");
        attributes.forEach((attribute) => {
            const [name, key] = attribute.split(":").map((part) => part.trim());
            if (name && key) {
                element.setAttribute(name, t(key));
            }
        });
    });
}

export function setLanguage(language) {
    if (!isSupportedLanguage(language)) {
        console.error("Unsupported language:", language);
        return;
    }

    currentLanguage = language;
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    document.documentElement.lang = language;
    applyTranslations();
    document.dispatchEvent(new Event("languagechange"));
}

export function getLanguage() {
    return currentLanguage;
}

export function getSupportedLanguages() {
    return Object.keys(translations);
}

export function initializeI18n() {
    document.documentElement.lang = currentLanguage;
    applyTranslations();
}