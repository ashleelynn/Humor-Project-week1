import { postDate, postDateTime, timeAgo } from "@/lib/confessions";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

// "Dec 9, 2026 · 3 hr ago" for the past week, then just the date. Hover for the exact time.
export function PostedAt({ iso }: { iso: string }) {
  const recent = Date.now() - new Date(iso).getTime() < WEEK_MS;
  return (
    <time dateTime={iso} title={postDateTime(iso)}>
      {postDate(iso)}
      {recent && ` · ${timeAgo(iso)}`}
    </time>
  );
}
