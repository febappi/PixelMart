"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProductCard from "@/components/products/ProductCard";
import { ProductCardSkeleton } from "@/components/products/ProductGridSkeleton";
import ScanLoader from "@/components/shared/ScanLoader";
import { apiFetch } from "@/lib/api";

const EXAMPLES = ["A dark admin dashboard kit for Figma", "Pitch deck for a startup under $25", "React landing page template"];

// "Ask the scanner": the Express server narrows the catalogue and an AI model ranks it.
// If the AI is unavailable the server answers with keyword matches and says so.
const AiRecommender = ({ compact = false }) => {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const ask = async (text) => {
    const value = (text ?? query).trim();
    if (value.length < 3) {
      setError("Describe what you need in a few words.");
      return;
    }
    setQuery(value);
    setLoading(true);
    setError("");
    try {
      setResult(await apiFetch("/ai/recommend", { method: "POST", body: { query: value } }));
    } catch (requestError) {
      setResult(null);
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          ask();
        }}
        className="ticks flex flex-col gap-3 bg-paper-2/60 p-3 sm:flex-row sm:items-center"
      >
        <label htmlFor="ai-query" className="sr-only">Describe the product you need</label>
        <div className="flex flex-1 items-center gap-3 px-2">
          <Sparkles className="size-5 shrink-0 text-lime" aria-hidden="true" />
          <input
            id="ai-query"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={300}
            placeholder="Describe it: a dark dashboard UI kit for Figma under $20"
            className="h-11 min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-steel"
          />
        </div>
        <Button type="submit" size="lg" disabled={loading}>
          {loading ? "Scanning…" : "Find matches"}
        </Button>
      </form>

      {!result && !loading && !error && (
        <div className="mt-4 flex flex-wrap gap-2">
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => ask(example)}
              className="rounded-full border border-rule-2 px-3.5 py-1.5 text-sm text-ink-2 transition-colors hover:border-lime hover:text-ink"
            >
              {example}
            </button>
          ))}
        </div>
      )}

      {error && <p className="mt-4 text-danger" role="alert">{error}</p>}

      {loading && (
        <div className="mt-6">
          <ScanLoader label="Scanning the catalogue for matches" />
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: compact ? 2 : 3 }, (_, index) => <ProductCardSkeleton key={index} />)}
          </div>
        </div>
      )}

      {result && !loading && (
        <div className="mt-6" aria-live="polite">
          <p className="text-ink">{result.summary}</p>
          {result.notice && <p className="mt-1 text-sm text-steel">{result.notice}</p>}
          {result.recommendations.length > 0 && (
            <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {result.recommendations.slice(0, compact ? 4 : 6).map(({ product, reason }) => (
                <li key={product._id} className="flex flex-col gap-3">
                  <ProductCard product={product} />
                  <p className="border-l-2 border-lime pl-3 text-sm text-ink-2">{reason}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default AiRecommender;
