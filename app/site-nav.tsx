import Link from "next/link";
import type { ReactNode } from "react";
import { signOut } from "./actions";
import { BubbleIcon } from "./icons";

export function SiteNav({ children }: { children?: ReactNode }) {
  return (
    <nav className="nav" aria-label="Main">
      <Link href="/" className="wordmark">
        <BubbleIcon />
        Babble
      </Link>
      {children && <div className="nav-actions">{children}</div>}
    </nav>
  );
}

export function AccountActions({ signedIn }: { signedIn: boolean }) {
  if (!signedIn) {
    return (
      <Link href="/login" className="btn small">
        Log in
      </Link>
    );
  }
  return (
    <>
      <Link href="/my-posts" className="btn ghost small">
        My posts
      </Link>
      <Link href="/profile" className="btn ghost small">
        Profile
      </Link>
      <form action={signOut}>
        <button type="submit" className="btn small">
          Slip out
        </button>
      </form>
    </>
  );
}

// The two rooms of Babble, as a Hinge-style segmented control.
export function BoothTabs({ current }: { current: "confessions" | "photos" }) {
  return (
    <nav className="tabs" aria-label="Rooms">
      <Link href="/" className="tab" aria-current={current === "confessions" ? "page" : undefined}>
        Confessions
      </Link>
      <Link href="/photo-booth" className="tab" aria-current={current === "photos" ? "page" : undefined}>
        Photo booth
      </Link>
    </nav>
  );
}
