export function ArrowIcon() {
  return (
    <svg className="arrow" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path
        d="M2.5 8h10.5M9 3.5 13.5 8 9 12.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg className="heart" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        d="M12 20.25s-7.6-4.55-9.35-9.2C1.4 7.7 3.5 4.25 7.05 4.25c2 0 3.55 1.05 4.95 2.95 1.4-1.9 2.95-2.95 4.95-2.95 3.55 0 5.65 3.45 4.4 6.8-1.75 4.65-9.35 9.2-9.35 9.2Z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function VoteIcon({ direction }: { direction: "up" | "down" }) {
  return (
    <svg className="vote-icon" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
      <path
        d={direction === "up" ? "M10 16V4.5M5 9.5l5-5 5 5" : "M10 4v11.5M5 10.5l5 5 5-5"}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CameraIcon() {
  return (
    <svg className="camera" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
      <path
        d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.25l1.5-2.25h5.5L16.25 7h2.25A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-9Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12.75" r="3.25" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

// Babble's mark: a speech bubble with its tail tucked bottom-left, like the cards on the wall.
export function BubbleIcon() {
  return (
    <svg className="bubble" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        d="M12 3.5c5 0 9 3.2 9 7.4s-4 7.4-9 7.4c-.9 0-1.8-.1-2.6-.3L4.5 20.5l1.3-4.1C4.1 15 3 13.1 3 10.9 3 6.7 7 3.5 12 3.5Z"
        fill="currentColor"
      />
      <circle cx="8.5" cy="11" r="1.2" fill="var(--white)" />
      <circle cx="12" cy="11" r="1.2" fill="var(--white)" />
      <circle cx="15.5" cy="11" r="1.2" fill="var(--white)" />
    </svg>
  );
}
