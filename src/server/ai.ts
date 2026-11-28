import { EMBEDDING_DIMENSIONS, wordEmbeddings, type EmbeddingProvider } from "@/core/embeddings";
import { embedProblem } from "@/core/similarity";
import type { Db } from "@/core/db";

/**
 * Which AI services the app uses. Everything works with no keys at all (built-in providers);
 * setting a key switches to the real service. See docs/setup.md.
 *
 *   VOYAGE_API_KEY   embeddings by Voyage AI (meaning-matching for related Problems, duplicates, search)
 *   VOYAGE_MODEL     optional, default voyage-3.5
 */
export function getEmbeddingProvider(): EmbeddingProvider {
  const key = process.env.VOYAGE_API_KEY;
  return key ? voyageEmbeddings(key, process.env.VOYAGE_MODEL || "voyage-3.5") : wordEmbeddings;
}

/** Voyage AI embeddings over its REST API. Vectors are requested at the size the database stores. */
function voyageEmbeddings(apiKey: string, model: string): EmbeddingProvider {
  return {
    model: `voyage:${model}:${EMBEDDING_DIMENSIONS}`,
    async embed(texts, purpose) {
      const res = await fetch("https://api.voyageai.com/v1/embeddings", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({ input: texts, model, input_type: purpose, output_dimension: EMBEDDING_DIMENSIONS }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) throw new Error(`Voyage embeddings failed: ${res.status}`);
      const body = (await res.json()) as { data: { embedding: number[]; index: number }[] };
      return body.data.sort((a, b) => a.index - b.index).map((d) => d.embedding);
    },
  };
}

/**
 * Embeds a Problem after it is posted or edited. Best effort: if the provider is down the Problem
 * is still saved, it just has no related Problems until `embedMissing` catches up (the sample-data
 * script runs it, and so does the next edit).
 */
export async function embedProblemSafely(db: Db, problemId: string): Promise<void> {
  try {
    await embedProblem(db, getEmbeddingProvider(), problemId);
  } catch (err) {
    console.error("Embedding failed; related Problems will catch up later.", err);
  }
}
