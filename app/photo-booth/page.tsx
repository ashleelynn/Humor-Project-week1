import { cookies } from "next/headers";
import Link from "next/link";
import { moodFor } from "@/lib/confessions";
import { DAILY_DROPS, isOnWall, PHOTO_BUCKET, shownCaption, themeFor, type Drop } from "@/lib/photo-booth";
import { createClient } from "@/utils/supabase/server";
import { ArrowIcon } from "../icons";
import { PostedAt } from "../posted-at";
import { AccountActions, BoothTabs, SiteNav } from "../site-nav";
import { DropForm } from "./drop-form";
import { VoteButtons } from "./vote-buttons";

// Claude usually answers in well under a minute; this leaves room for a slow one.
export const maxDuration = 60;

export default async function PhotoBoothPage() {
  const supabase = createClient(await cookies());

  const [
    {
      data: { user },
    },
    { data, error },
  ] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from("generations")
      .select("id, created_at, image_path, theme, alt_text, picked_caption_id, captions!captions_generation_id_fkey!inner(id, position, mood, body, score)")
      .order("created_at", { ascending: false })
      .order("position", { referencedTable: "captions" })
      .limit(30),
  ]);

  // Each drop shows one caption: the one its poster picked (or the booth's first caption until they do).
  // A brand-new drop stays off the wall while its poster picks.
  const drops = ((data ?? []) as Drop[]).flatMap((drop) => {
    if (!isOnWall(drop)) return [];
    const caption = shownCaption(drop);
    return caption ? [{ ...drop, caption }] : [];
  });
  const captionIds = drops.map((d) => d.caption.id);

  // Spotlight: the best shown caption from the last 24 hours.
  const since = Date.now() - 24 * 60 * 60 * 1000;
  const top = drops
    .filter((d) => new Date(d.created_at).getTime() >= since && d.caption.score > 0)
    .reduce<(typeof drops)[number] | null>((best, d) => (!best || d.caption.score > best.caption.score ? d : best), null);

  let myVotes = new Map<number, -1 | 1>();
  let dropsLeft = DAILY_DROPS;
  if (user) {
    const [{ data: votes }, { data: used }] = await Promise.all([
      captionIds.length
        ? supabase.from("caption_votes").select("caption_id, vote").in("caption_id", captionIds)
        : Promise.resolve({ data: [] }),
      supabase.rpc("generations_today"),
    ]);
    myVotes = new Map((votes ?? []).map((v) => [v.caption_id as number, v.vote as -1 | 1]));
    dropsLeft = Math.max(0, DAILY_DROPS - ((used as number | null) ?? 0));
  }

  const photoUrl = (path: string) => supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
  const theme = themeFor();

  return (
    <main className="page">
      <SiteNav>
        <AccountActions signedIn={!!user} />
      </SiteNav>
      <BoothTabs current="photos" />

      <header className="hero">
        <p className="eyebrow">Today’s theme: {theme}</p>
        <h1 className="title">
          The photo <span className="accent">booth.</span>
        </h1>
        <p className="tagline">Drop a photo, the booth writes three confessions in its voice, and you pick the one that goes on the wall. Everyone votes.</p>
        {!user && (
          <div className="hero-cta">
            <Link href="/login" className="btn large aubergine">
              Log in to drop a photo <ArrowIcon />
            </Link>
          </div>
        )}
      </header>

      {user && <DropForm dropsLeft={dropsLeft} />}

      {top && (
        <section className="spotlight" aria-labelledby="spotlight-title">
          <img src={photoUrl(top.image_path)} alt="" className="spotlight-photo" />
          <div>
            <h2 id="spotlight-title" className="eyebrow">
              Top caption, last 24 hours
            </h2>
            <p className="spotlight-body">{top.caption.body}</p>
            <p className="spotlight-meta">
              {moodFor(top.caption.mood).label} · {top.caption.score} {top.caption.score === 1 ? "point" : "points"}
            </p>
          </div>
        </section>
      )}

      {error ? (
        <div className="empty">
          <h2 className="empty-title">The photo booth is still being built.</h2>
          <p>Supabase says: {error.message}</p>
        </div>
      ) : drops.length === 0 ? (
        <div className="empty">
          <h2 className="empty-title">No photos yet.</h2>
          <p>Be the first to feed the booth.</p>
        </div>
      ) : (
        <>
          <div className="wall-head">
            <h2 className="count">
              {drops.length} {drops.length === 1 ? "drop" : "drops"} and counting.
            </h2>
          </div>
          <section className="wall" aria-label="Photo drops">
            {drops.map((drop, index) => {
              const c = drop.caption;
              const mood = moodFor(c.mood);
              return (
                <article key={drop.id} className="drop" style={{ "--i": Math.min(index, 8) } as React.CSSProperties}>
                  <figure className="drop-photo">
                    <img
                      src={photoUrl(drop.image_path)}
                      alt={drop.alt_text ?? "A photo dropped in the booth"}
                      loading={index < 2 ? "eager" : "lazy"}
                    />
                  </figure>
                  <header className="entry-meta drop-meta">
                    <span className="drop-theme">{drop.theme}</span>
                    <span className="entry-when">
                      <span>#{String(drop.id).padStart(4, "0")}</span>
                      <span aria-hidden="true">·</span>
                      <PostedAt iso={drop.created_at} />
                    </span>
                  </header>
                  <div className="captions">
                    <div className="caption">
                      <div className="caption-text">
                        <span className="mood">
                          <span className="face" aria-hidden="true">
                            {mood.face}
                          </span>
                          {mood.label}
                        </span>
                        <p className="caption-body">{c.body}</p>
                      </div>
                      <VoteButtons captionId={c.id} score={c.score} vote={myVotes.get(c.id) ?? 0} signedIn={!!user} />
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
          <p className="wall-end">That’s every drop. New theme at midnight.</p>
        </>
      )}
    </main>
  );
}
