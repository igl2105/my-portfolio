import { useState, useEffect } from "react";
export function Arrow({ angle = 0 }: { angle?: number }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      style={{ transform: `rotate(${angle}deg)` }}
      aria-hidden="true"
    >
      <path d="M4 12h16m-7-7 7 7-7 7" />
    </svg>
  );
}
export function MenuLinks({ links }: { links: string[][] }) {
  return (
    <div className="links">
      {links.map(([label, href]) => (
        <a key={href} href={href} target="_blank" rel="noreferrer">
          {label}
          <Arrow angle={-45} />
        </a>
      ))}
    </div>
  );
}
export function Brand() {
  return (
    <svg
      aria-hidden="true"
      width="54"
      height="32"
      viewBox="0 0 57 32"
      fill="currentColor"
    >
      <path d="M0 1h9l10.2 17.7L29.5 1h9L19.2 32zm24 25 4.5-7.4 1.8 3.1L42.4 1h9.2L33 32h-5.5z" />
    </svg>
  );
}
export function Clock() {
  const [now, setNow] = useState("");
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    const update = () => setNow(format.format(new Date()));
    update();
    const id = setInterval(update, 10000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="clock">
      <svg
        aria-hidden="true"
        width="17"
        height="17"
        viewBox="0 0 20 20"
        stroke="currentColor"
        fill="none"
      >
        <circle cx="10" cy="10" r="8" />
        <ellipse cx="10" cy="10" rx="3.5" ry="8" />
        <path d="M2 10h16M3.5 5.6q6.5 2 13 0m-13 8.8q6.5-2 13 0" />
      </svg>{" "}
      Gujarat, IN <span>{now}</span>
    </div>
  );
}
