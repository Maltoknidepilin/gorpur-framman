/** Mode-specific About content; site-wide text stays in the locale files. */
export type AboutText = string | Record<string, string>

export type AboutSection = {
    heading?: AboutText
    html?: AboutText
}

export type AboutPage = {
    title: AboutText
    sections: (string | AboutSection)[]
}

export type AboutContent = {
    fallback_language?: string
    shared?: Record<string, AboutSection>
    modes: Record<string, AboutPage | string>
    fallback: AboutPage
}

export type RenderedAboutPage = {
    title: string
    sections: { heading: string; html: string }[]
}

function localize(text: AboutText | undefined, language: string, fallbackLanguage: string): string {
    if (typeof text === "string") return text
    return text?.[language] ?? text?.[fallbackLanguage] ?? text?.eng ?? Object.values(text || {})[0] ?? ""
}

/** Explicit aliases support legacy URLs; unconfigured modes use the fallback. */
function selectPage(content: AboutContent, mode: string): AboutPage {
    const visited = new Set<string>()
    let entry = content.modes[mode]
    while (typeof entry === "string") {
        if (visited.has(entry)) throw new Error(`Circular About-page alias: ${entry}`)
        visited.add(entry)
        const target = content.modes[entry]
        if (!target) throw new Error(`Missing About-page alias target: ${entry}`)
        entry = target
    }
    return entry ?? content.fallback
}

export function resolveAboutPage(content: AboutContent, mode: string, language: string): RenderedAboutPage {
    const page = selectPage(content, mode)
    const fallbackLanguage = content.fallback_language ?? "eng"
    return {
        title: localize(page.title, language, fallbackLanguage),
        sections: page.sections.map((entry) => {
            const section = typeof entry === "string" ? content.shared?.[entry] : entry
            if (!section) throw new Error(`Missing shared About section: ${entry}`)
            return {
                heading: localize(section.heading, language, fallbackLanguage),
                html: localize(section.html, language, fallbackLanguage),
            }
        }),
    }
}

/** Stable object identities keep Angular's repeated digest checks from rerendering. */
export function createAboutPageResolver(content: AboutContent) {
    const cache = new Map<string, RenderedAboutPage>()
    return (mode: string, language: string): RenderedAboutPage => {
        const key = JSON.stringify([mode, language])
        if (!cache.has(key)) cache.set(key, resolveAboutPage(content, mode, language))
        return cache.get(key)!
    }
}
