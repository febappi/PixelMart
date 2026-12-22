"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";

// Create or edit a review: 1 to 5 stars and a comment of 10 to 600 characters
const ReviewForm = ({ productId, review, onSaved, onCancel }) => {
  const [rating, setRating] = useState(review?.rating || 0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState(review?.comment || "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (!rating) return setError("Choose a rating from 1 to 5 stars.");
    if (comment.trim().length < 10) return setError("Write at least 10 characters about the product.");
    setError("");
    setSaving(true);
    try {
      const data = review
        ? await apiFetch(`/reviews/${review._id}`, { method: "PATCH", auth: true, body: { rating, comment } })
        : await apiFetch("/reviews", { method: "POST", auth: true, body: { productId, rating, comment } });
      toast.success(data.message);
      onSaved?.();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <fieldset>
        <legend className="text-[0.92rem] text-ink">Your rating</legend>
        <div className="mt-2 flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              onMouseEnter={() => setHover(value)}
              aria-label={`${value} star${value > 1 ? "s" : ""}`}
              aria-pressed={rating === value}
              className="rounded p-1"
            >
              <Star className={cn("size-6 transition-colors", value <= (hover || rating) ? "fill-lime text-lime" : "text-rule-2")} />
            </button>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor={`comment-${productId}`} className="text-[0.92rem] text-ink">Your review</label>
        <Textarea
          id={`comment-${productId}`}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          maxLength={600}
          rows={4}
          className="mt-2"
          placeholder="What did you use it for? How was the quality and the documentation?"
        />
        <p className="num mt-1 text-right text-xs text-steel">{comment.length}/600</p>
      </div>
      {error && <p className="text-sm text-danger" role="alert">{error}</p>}
      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>{saving ? "Saving…" : review ? "Update review" : "Post review"}</Button>
        {onCancel && <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );
};

export default ReviewForm;
