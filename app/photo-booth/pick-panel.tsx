"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { moodFor } from "@/lib/confessions";
import { PICK_WINDOW_MINUTES } from "@/lib/photo-booth";
import { pickFreshCaption, type FreshDrop } from "./actions";

// Shown right after Develop it: the booth's three captions, and one tap puts yours on the wall.
export function PickPanel({ drop }: { drop: FreshDrop }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [choosing, setChoosing] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function pick(captionId: number) {
    setChoosing(captionId);
    setError(null);
    startTransition(async () => {
      const result = await pickFreshCaption(drop.id, captionId);
      if (result.error) setError(result.error);
      else setPicked(captionId);
      setChoosing(null);
    });
  }

  return (
    <section className="pick-panel card" aria-labelledby="pick-title">
      <div className="pick-photo">
        <img src={drop.photoUrl} alt={drop.altText ?? "The photo you just dropped"} />
      </div>
      <div className="pick-body">
        <h2 id="pick-title" className="pick-title">
          {picked ? "It’s on the wall." : "Developed. Pick the caption that goes on the wall."}
        </h2>
        <p className="pick-hint">
          {picked ? (
            <>
              Changed your mind? Pick another one here, or any time in <Link href="/my-posts#photos">My posts</Link>.
            </>
          ) : (
            `Your photo stays off the wall until you pick. After ${PICK_WINDOW_MINUTES} minutes it goes up with the first caption.`
          )}
        </p>
        <ol className="captions">
          {drop.captions.map((c) => {
            const mood = moodFor(c.mood);
            const isPicked = c.id === picked;
            return (
              <li key={c.id} className={isPicked ? "caption is-picked" : "caption"}>
                <div className="caption-text">
                  <span className="mood">
                    <span className="face" aria-hidden="true">
                      {mood.face}
                    </span>
                    {mood.label}
                  </span>
                  <p className="caption-body">{c.body}</p>
                </div>
                {isPicked ? (
                  <span className="leading">On the wall</span>
                ) : (
                  <button type="button" className="btn small kohlrabi" disabled={pending} onClick={() => pick(c.id)}>
                    {choosing === c.id ? (
                      <>
                        Posting <span className="spin" aria-hidden="true" />
                      </>
                    ) : picked ? (
                      "Switch to this"
                    ) : (
                      "Pick this one"
                    )}
                  </button>
                )}
              </li>
            );
          })}
        </ol>
        {picked && !error && (
          <p className="form-msg is-ok" role="status">
            Posted. Your photo is on the wall with that caption.
          </p>
        )}
        {error && (
          <p className="form-msg is-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
