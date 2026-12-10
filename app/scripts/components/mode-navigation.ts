/** Keep secondary modes in the menu, but always show the selected mode. */
export function splitModeNavigation<T extends { mode: string }>(
    modes: T[],
    visibleCount: number,
    currentMode: string,
    dropdownOnly: string[] = [],
): { visible: T[]; menu: T[] } {
    const dropdownIds = new Set(dropdownOnly)
    const primaryModes = modes.filter((mode) => !dropdownIds.has(mode.mode))
    const visible = primaryModes.filter((mode, index) => index < visibleCount)
    const selected = modes.find((mode) => mode.mode === currentMode)
    if (selected && !visible.includes(selected)) visible.push(selected)
    const visibleIds = new Set(visible.map((mode) => mode.mode))
    const menu = modes.filter((mode) => !visibleIds.has(mode.mode))
    return { visible, menu }
}
