"use client";

import { useState } from "react";
import { ArrowRight, MessageCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProductCard from "@/components/products/ProductCard";
import { ProductCardSkeleton } from "@/components/products/ProductGridSkeleton";
import { openAssistant } from "@/components/assistant/open";
import ScanLoader from "@/components/shared/ScanLoader";
import SnapCarousel from "@/components/shared/SnapCarousel";
import { apiFetch } from "@/lib/api";

const EXAMPLES = ["A dark admin dashboard kit for Figma", "Pitch deck for a startup under $25", "React landing page template"];

// AI recommendations: the Express server narrows the catalogue and an AI model ranks it.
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
    <div className="mx-auto max-w-4xl">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          ask();
        }}
        className="ticks ticks-lime bg-paper p-4 sm:p-5"
      >
        <label htmlFor="ai-query" className="flex items-center gap-2 text-sm text-ink-2">
          <Sparkles className="size-4 text-lime" aria-hidden="true" /> What are you working on?
        </label>
        <textarea
          id="ai-query"
          rows={2}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.shiftKey) return;
            event.preventDefault();
            if (!loading) ask();
          }}
          maxLength={300}
          placeholder="A dark dashboard UI kit for Figma, under $20"
          className="mt-3 block w-full resize-none bg-transparent text-lg leading-snug text-ink outline-none placeholder:text-steel sm:text-xl"
        />
        <div className="mt-3 flex flex-col gap-3 border-t border-rule pt-4 sm:flex-row sm:items-center sm:justify-between">
          <button type="button" onClick={openAssistant} className="order-2 inline-flex items-center justify-center gap-2 py-1 text-sm text-ink-2 transition-colors hover:text-lime sm:order-1">
            <MessageCircle className="size-4" aria-hidden="true" /> Or chat with the assistant
          </button>
          <Button type="submit" size="lg" disabled={loading} className="order-1 w-full sm:order-2 sm:w-auto">
            {loading ? "Searching…" : "Find matches"}
          </Button>
        </div>
      </form>

      {!result && !loading && !error && (
        <div className="mt-5">
          <p className="text-center text-sm text-steel">Or try one of these</p>
          <div className="mt-3 grid gap-2 sm:flex sm:flex-wrap sm:justify-center">
            {EXAMPLES.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => ask(example)}
                className="group flex items-center justify-between gap-3 rounded-[4px] border border-rule-2 bg-paper/60 px-4 py-3 text-left text-[0.95rem] text-ink-2 transition-colors hover:border-lime hover:text-ink sm:rounded-full sm:py-2 sm:text-sm"
              >
                {example}
                <ArrowRight className="size-4 shrink-0 text-steel transition-colors group-hover:text-lime sm:hidden" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      )}

      {error && <p className="mt-4 text-center text-danger" role="alert">{error}</p>}

      {loading && (
        <div className="mt-6">
          <ScanLoader label="Looking through the catalogue" className="justify-center" />
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: compact ? 2 : 3 }, (_, index) => <ProductCardSkeleton key={index} />)}
          </div>
        </div>
      )}

      {result && !loading && (
        <div className="mt-6" aria-live="polite">
          <p className="text-center text-lg text-ink">{result.summary}</p>
          {result.notice && <p className="mt-1 text-center text-sm text-steel">{result.notice}</p>}
          {result.recommendations.length > 0 && (
            <div className="mt-6">
              <SnapCarousel key={query} label="Recommended products">
                {result.recommendations.slice(0, compact ? 4 : 6).map(({ product, reason }) => (
                  <div key={product._id} className="flex h-full flex-col gap-3">
                    <ProductCard product={product} className="h-auto flex-1" />
                    <p className="min-h-16 border-l-2 border-lime pl-3 text-sm text-ink-2">{reason}</p>
                  </div>
                ))}
              </SnapCarousel>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AiRecommender;
