import isObject from "lodash/isObject"
import settings from "@/settings"
import { getUrlHash } from "@/urlparams"
import { getService } from "@/angular-util"
import type { LangLocMap, LangString, LocLangMap, LocMap } from "@/i18n/types"
import { Attribute } from "@/settings/config.types"
import localeFao from "../../translations/locale-fao.json"
import localeEng from "../../translations/locale-eng.json"
import localeSwe from "../../translations/locale-swe.json"

// The startup error dialog can open before translation requests have finished.
// Read these fallback strings from the same translation files as the UI.
const startupLoc: LangLocMap = Object.fromEntries(
    Object.entries({ fao: localeFao, eng: localeEng, swe: localeSwe }).map(([lang, data]) => [
        lang,
        { fail_network: data.fail_network, fail_rate_limit: data.fail_rate_limit, modal_ok: data.modal_ok },
    ]),
)

let locData: LangLocMap | undefined

export function setLocData(value: LangLocMap) {
    locData = value
}

/** Get the current UI language. */
export function getLang(): string {
    // If called during bootstrap, the Root Scope service may not be ready
    try {
        return getService("store").lang || settings.default_language
    } catch (e) {
        return getUrlHash("lang") || settings.default_language
    }
}

/**
 * Get translated string from global localization data.
 * @param key A translation key.
 * @param [lang] The code of the language to translate to. Defaults to the global current language.
 * @returns The translated string, or the value of `key` if no translation is found.
 */
export function loc(key: string, lang?: string) {
    lang = lang || getLang()
    const out = locData?.[lang]?.[key]
    return out ?? startupLoc[lang]?.[key] ?? key
}

/**
 * Get translated string from a given object.
 * @param map An object of strings keyed by language codes. Alternatively, just a string.
 * @param lang The code of the language to translate to. Defaults to the global current language.
 * @returns The translated string, or undefined if no translation is found.
 */
export function locObj(map: undefined, lang?: string): undefined
export function locObj(map: LangString, lang?: string): string
export function locObj(map?: LangString, lang?: string) {
    if (!map) return undefined
    if (typeof map == "string") return map

    lang = lang || getLang()
    if (map[lang]) {
        return map[lang]
    } else if (map[settings.default_language]) {
        return map[settings.default_language]
    }

    // fall back to the first value if neither the selected or default language are available
    return Object.values(map)[0]
}

/**
 * Translate a given key in a translations list.
 * Very similar to `locObj(translations[key], lang)` but handles edge cases differently.
 * TODO Can we merge this with locObj?
 * @param {object} attribute An attribute config object. If omitted or it doesn't have a `translation` property, `key` is returned as is.
 * @param {string} key A translation key.
 * @param {string} [lang] The code of the language to translate to. Defaults to the global current language.
 * @returns {string} The translated string, undefined if no translation is found, or the value of `key` if `translations` is unusable.
 */
export function locAttribute(attribute: Attribute | undefined, key: string, lang?: string): string {
    lang = lang || getLang()
    const translations = attribute?.translation
    if (translations?.[key]) {
        const translation = translations[key]
        return isObject(translation) ? translation[lang] : translation
    }
    return key
}
