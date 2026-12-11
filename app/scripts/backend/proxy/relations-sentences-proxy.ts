import { pageToRange } from "../common"
import ProxyBase from "./proxy-base"
import { RelationsSentencesResponse } from "../types/relations-sentences"
import { corpusListing, corpusSelection } from "@/corpora/corpus_listing"
import { boundedPageSize } from "@/kwic/result-limits"

export class RelationsSentencesProxy extends ProxyBase<"relations_sentences"> {
    protected readonly endpoint = "relations_sentences"

    makeRequest(source: string, page: number, hpp: number): Promise<RelationsSentencesResponse> {
        const ids = source.split(",").flatMap((item) => item.split(":")[0].split("|"))
        const { start, end } = pageToRange(page || 0, boundedPageSize(hpp, corpusListing.pick(ids).corpora))

        return this.send({
            source,
            start,
            end,
            ...corpusSelection.buildShowParams(),
        })
    }
}
