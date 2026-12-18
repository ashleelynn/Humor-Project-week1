import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { moodFor, pseudonymFor, type Confession } from "@/lib/confessions";
import { isOnWall, PHOTO_BUCKET, PICK_WINDOW_MINUTES, shownCaption, type Drop } from "@/lib/photo-booth";
import { createClient } from "@/utils/supabase/server";
import { signOut } from "../actions";
import { PostedAt } from "../posted-at";
import { SiteNav } from "../site-nav";
import { pickCaption } from "./actions";

export default async function MyPostsPage() {
  const supabase = createClient(await cookies());
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: confessionData, error: confessionError }, { data: dropIds, error: dropIdsError }] = await Promise.all([
    supabase.rpc("my_confessions"),
    supabase.rpc("my_drop_ids"),
  ]);

  const ids = (dropIds ?? []) as number[];
  const { data: dropData, error: dropError } = ids.length
    ? await supabase
        .from("generations")
        .select("id, created_at, image_path, theme, alt_text, picked_caption_id, captions!captions_generation_id_fkey(id, position, mood, body, score)")
        .in("id", ids)
        .order("created_at", { ascending: false })
        .order("position", { referencedTable: "captions" })
    : { data: [], error: null };

  const confessions = (confessionData ?? []) as Confession[];
  const drops = (dropData ?? []) as Drop[];
  const error = confessionError ?? dropIdsError ?? dropError;
  const photoUrl = (path: string) => supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;

  return (
    <main className="page">
      <SiteNav>
        <Link href="/" className="btn ghost small">
          The wall
        </Link>
        <Link href="/profile" className="btn ghost small">
          Profile
        </Link>
        <form action={signOut}>
          <button type="submit" className="btn small">
            Slip out
          </button>
        </form>
      </SiteNav>

      <header className="hero hero--sm">
        <p className="eyebrow">
          <span className="rest">Only you can see this</span>
        </p>
        <h1 className="title title--sm">
          My <span className="accent">posts.</span>
        </h1>
        <p className="tagline">Everything you’ve confessed and dropped. On the wall, it’s still under a random alias.</p>
      </header>

      {error && (
        <p className="form-msg is-error" role="alert">
          Couldn&apos;t load your posts: {error.message}
        </p>
      )}

      <section className="my-section" id="confessions" aria-labelledby="my-confessions">
        <div className="wall-head">
          <h2 className="count" id="my-confessions">
            {confessions.length} {confessions.length === 1 ? "confession" : "confessions"}
          </h2>
        </div>
        {confessions.length === 0 ? (
          <div className="empty">
            <h3 className="empty-title">Nothing confessed yet.</h3>
            <p>
              <Link href="/">Head to the wall</Link> when you’re ready.
            </p>
          </div>
        ) : (
          <div className="wall">
            {confessions.map((c, index) => {
              const mood = moodFor(c.mood);
              return (
                <article key={c.id} className="entry" style={{ "--i": Math.min(index, 8) } as React.CSSProperties}>
                  <header className="entry-meta">
                    <span className="mood">
                      <span className="face" aria-hidden="true">
                        {mood.face}
                      </span>
                      {mood.label}
                    </span>
                    <span className="entry-when">
                      <span>#{String(c.id).padStart(4, "0")}</span>
                      <span aria-hidden="true">·</span>
                      <PostedAt iso={c.created_at} />
                    </span>
                  </header>
                  <p className="entry-body">{c.body}</p>
                  <footer className="entry-foot">
                    <span className="alias">— {pseudonymFor(c.id)}</span>
                    <span className="counter">
                      {c.same_count} {c.same_count === 1 ? "same" : "sames"}
                    </span>
                  </footer>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="my-section" id="photos" aria-labelledby="my-drops">
        <div className="wall-head">
          <h2 className="count" id="my-drops">
            {drops.length} photo {drops.length === 1 ? "drop" : "drops"}
          </h2>
        </div>
        {drops.length === 0 ? (
          <div className="empty">
            <h3 className="empty-title">No photos dropped yet.</h3>
            <p>
              <Link href="/photo-booth">Feed the photo booth</Link>.
            </p>
          </div>
        ) : (
          <div className="wall">
            {drops.map((drop, index) => {
              const shown = shownCaption(drop);
              const picked = drop.picked_caption_id != null;
              const live = isOnWall(drop);
              return (
                <article key={drop.id} className="drop" style={{ "--i": Math.min(index, 8) } as React.CSSProperties}>
                  <figure className="drop-photo">
                    <img
                      src={photoUrl(drop.image_path)}
                      alt={drop.alt_text ?? "A photo you dropped in the booth"}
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
                  <p className="pick-hint">
                    {picked
                      ? "You picked the caption on the wall. Switch it any time."
                      : live
                        ? "On the wall with the first caption. Pick a different one any time."
                        : `Off the wall until you pick. After ${PICK_WINDOW_MINUTES} minutes it goes up with the first caption.`}
                  </p>
                  <ol className="captions">
                    {drop.captions.map((c) => {
                      const mood = moodFor(c.mood);
                      const onWall = live && c.id === shown?.id;
                      return (
                        <li key={c.id} className={onWall ? "caption is-picked" : "caption"}>
                          <div className="caption-text">
                            <span className="mood">
                              <span className="face" aria-hidden="true">
                                {mood.face}
                              </span>
                              {mood.label}
                              <span className="score">
                                {c.score} {Math.abs(c.score) === 1 ? "point" : "points"}
                              </span>
                            </span>
                            <p className="caption-body">{c.body}</p>
                          </div>
                          {onWall && picked ? (
                            <span className="leading">On the wall</span>
                          ) : (
                            <form action={pickCaption}>
                              <input type="hidden" name="drop_id" value={drop.id} />
                              <input type="hidden" name="caption_id" value={c.id} />
                              <button type="submit" className="btn small kohlrabi">
                                {onWall ? "Keep this one" : "Pick this one"}
                              </button>
                            </form>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
