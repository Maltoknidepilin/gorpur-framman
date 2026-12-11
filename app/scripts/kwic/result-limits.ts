type CorpusLimit = { max_kwic_rows?: number }

export function resultRowLimit(corpora: CorpusLimit[]): number {
    const limits = corpora.map((corpus) => corpus.max_kwic_rows).filter((limit) => limit != null && limit > 0)
    return limits.length ? Math.min(...(limits as number[])) : 1000
}

export function boundedPageSize(size: number, corpora: CorpusLimit[]): number {
    return Math.min(Number.isSafeInteger(size) && size > 0 ? size : 25, resultRowLimit(corpora))
}

export function allowedPageSizes(sizes: number[], corpora: CorpusLimit[]): number[] {
    const limit = resultRowLimit(corpora)
    const allowed = sizes.filter((size) => Number.isSafeInteger(size) && size > 0 && size <= limit)
    return allowed.length ? allowed : [Math.min(25, limit)]
}
