"use client";
import {
  useState,
  useRef,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import {
  chapterAt,
  projectAt,
  projects,
  profiles,
  chapters,
  experiments,
  email,
  stack,
  services,
  finishes,
  routeLength,
} from "@/data/content";
import { controller } from "@/scroll/controller";
import { Mixer } from "@/audio/mixer";
import type { createWorld } from "@/engine/world";
import { Arrow, MenuLinks, Brand, Clock } from "./Controls";

type Overlay = "menu" | "project" | "about" | null;
export default function Experience({ children }: { children: ReactNode }) {
  const optIn = useRef(false);
  const [steps, setSteps] = useState(-1);
  const selected = useRef(-1);
  const [view, setView] = useState({
    turn: 0,
    plan: false,
    finish: 0,
    service: -1,
  });
  const activeView = useRef(view);
  useEffect(() => {
    activeView.current = view;
  }, [view]);
  const copy = useRef<HTMLElement>(null);
  const trace = [
    "A read-only lookup retrieves the accounting records the agent needs.",
    "The agent prepares a double-entry invoice in Zoho Books and leaves it in draft.",
    "The workflow stops here. A person must review the draft before it can proceed.",
  ];
  const host = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    bar = useRef<HTMLDivElement>(null);
  const driver = useRef<ReturnType<typeof controller> | null>(null);
  const audio = useRef<Mixer | null>(null);
  const [loaded, setLoaded] = useState(0),
    [plain, setPlain] = useState(false),
    [unavailable, setUnavailable] = useState(false);
  const [preview, setPreview] = useState(0);
  const [scene, setScene] = useState(0),
    [work, setWork] = useState(0),
    [overlay, setOverlay] = useState<Overlay>(null);
  const [sound, setSound] = useState(false),
    [soundError, setSoundError] = useState(false),
    [volume, setVolume] = useState(0.72);
  const [hero, setHero] = useState(true);
  const showPlain = useCallback(() => {
    setPlain(true);
    setOverlay(null);
    setSound(false);
    window.scrollTo(0, 0);
  }, []);
  const fail = useCallback(() => {
    setUnavailable(true);
    showPlain();
  }, [showPlain]);
  useEffect(() => {
    if (plain) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => {
      if (reduced.matches) showPlain();
    };
    reduced.addEventListener("change", onChange);
    const abort = new AbortController();
    let world: Awaited<ReturnType<typeof createWorld>>,
      timer = 0;
    const mixer = new Mixer();
    audio.current = mixer;
    const visibility = () => mixer.visibility(document.hidden);
    document.addEventListener("visibilitychange", visibility);
    async function boot() {
      if (reduced.matches && !optIn.current) {
        showPlain();
        return;
      }
      try {
        setLoaded(6);
        const { createWorld } = await import("@/engine/world");
        if (abort.signal.aborted || !host.current) return;
        setLoaded(21);
        world = await createWorld(
          host.current,
          (n) => {
            if (!abort.signal.aborted) setLoaded(n);
          },
          fail,
          abort.signal,
          new URLSearchParams(location.search).has("webgl"),
        );
        if (!world || abort.signal.aborted) return;
        clearTimeout(timer);
        let last = -1,
          chapter = -1,
          project = -1,
          intro = false,
          rate = 0;
        driver.current = controller((p, dt) => {
          const active = chapterAt(p),
            index = projectAt(p);
          if (last !== p) {
            if (bar.current)
              bar.current.style.setProperty("--progress", String(p));
            if (active !== chapter) {
              setScene((chapter = active));
              selected.current = -1;
              setSteps(-1);
            }
            if (index !== project) setWork((project = index));
            if (intro !== p * routeLength < 0.049)
              setHero((intro = p * routeLength < 0.049));
          }
          rate +=
            (Math.abs(p - (last < 0 ? p : last)) / Math.max(0.01, dt) - rate) *
            0.18;
          last = p;
          try {
            if (copy.current)
              copy.current.style.opacity = String(
                1 - Math.min(0.85, Math.max(0, rate - 0.14) * 1.75),
              );
            world?.render(
              p * routeLength,
              dt,
              mixer.update(p, rate, false),
              selected.current,
              activeView.current,
            );
          } catch (e) {
            console.error(e);
            fail();
          }
        });
        setLoaded(100);
      } catch (e) {
        if (!abort.signal.aborted) {
          console.error(e);
          fail();
        }
      }
    }
    timer = window.setTimeout(fail, 45000);
    void boot();
    return () => {
      abort.abort();
      clearTimeout(timer);
      driver.current?.dispose();
      driver.current = null;
      mixer.dispose();
      audio.current = null;
      document.removeEventListener("visibilitychange", visibility);
      reduced.removeEventListener("change", onChange);
    };
  }, [plain, fail, showPlain]);
  useEffect(() => {
    const d = dialog.current;
    if (!overlay || !d) return;
    d.showModal();
    driver.current?.lock(true);
    audio.current?.update(chapters[scene].stop, 0, true);
    return () => {
      d.close();
      driver.current?.lock(false);
    };
  }, [overlay, scene]);
  const go = useCallback((p: number) => {
    setOverlay(null);
    requestAnimationFrame(() => driver.current?.go(p));
  }, []);
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (
        (e.target as HTMLElement)?.tagName === "INPUT" ||
        plain ||
        loaded < 100
      )
        return;
      if (overlay && overlay !== "project") return;
      if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
        e.preventDefault();
        const dir = e.key === "ArrowRight" ? 1 : -1;
        if (overlay === "project") setPreview((w) => (w + dir + 3) % 3);
        else
          go(chapters[(scene + dir + chapters.length) % chapters.length].stop);
      }
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [go, scene, plain, loaded, overlay]);
  async function toggle() {
    try {
      setSound(!!(await audio.current?.toggle()));
    } catch {
      setSoundError(true);
    }
  }
  const current = chapters[scene],
    pr = projects[overlay === "project" ? preview : work];
  const openProject = () => {
    setPreview(work);
    setOverlay("project");
  };
  const ready = loaded === 100;
  const last = scene === chapters.length - 1;
  return (
    <>
      <noscript>
        <style>
          {
            ".cinema{display:none!important}.textView[hidden]{display:block!important}body{overflow:auto!important}"
          }
        </style>
      </noscript>
      <div className="textView" hidden={!plain}>
        {plain && (
          <div className="mode">
            {unavailable ? (
              "3D unavailable · Reading view"
            ) : (
              <button
                onClick={() => {
                  optIn.current = true;
                  setLoaded(0);
                  setHero(true);
                  setPlain(false);
                  window.scrollTo(0, 0);
                }}
              >
                Enter 3D experience <Arrow angle={-45} />
              </button>
            )}
          </div>
        )}
        {children}
      </div>
      {!plain && (
        <div className="cinema" data-ready={ready}>
          <div className="stage" ref={host} />
          <div className="grade" />
          <div className="grain" />
          {!ready && (
            <div className="loading">
              <Brand />
              <span>Preparing flight</span>
              <div>
                <i style={{ transform: `scaleX(${loaded / 100})` }} />
              </div>
              <strong>{String(loaded).padStart(3, "0")}</strong>
              <div className="entries">
                <button
                  onClick={() => {
                    if (!sound) void toggle();
                  }}
                  aria-pressed={sound}
                >
                  Enter with sound
                </button>
                <button
                  onClick={() => {
                    if (sound) void toggle();
                  }}
                  aria-pressed={!sound}
                >
                  Enter muted
                </button>
              </div>
              <button className="skip" onClick={showPlain}>
                Reading view
              </button>
            </div>
          )}
          <div className="ui" inert={!ready}>
            <header className="top">
              <button
                className="brand"
                onClick={() => go(0)}
                aria-label="Vatsal Vachhani, back to start"
              >
                <Brand />
              </button>
              <div className="actions">
                <div className="music">
                  <button
                    className="sound"
                    aria-pressed={sound}
                    onClick={toggle}
                  >
                    <span className="wave">
                      {[6, 12, 19, 10, 16, 8, 5].map((n, i) => (
                        <i
                          key={i}
                          style={{ height: n, animationDelay: -0.18 * i + "s" }}
                        />
                      ))}
                    </span>
                    {soundError
                      ? "Audio unavailable"
                      : sound
                        ? "Sound on"
                        : "Sound off"}
                  </button>
                  {sound && (
                    <div className="volume">
                      <input
                        aria-label="Volume"
                        type="range"
                        min="0"
                        max="1"
                        step=".01"
                        value={volume}
                        onChange={(e) => {
                          setVolume(+e.target.value);
                          audio.current?.setVolume(+e.target.value);
                        }}
                      />
                    </div>
                  )}
                </div>
                <button className="index" onClick={() => setOverlay("menu")}>
                  Index{" "}
                  <span>
                    <i />
                    <i />
                  </span>
                </button>
              </div>
            </header>
            <nav className="rail" aria-label="Chapters" ref={bar}>
              <div className="track" />
              {chapters.map((c, i) => (
                <button
                  onClick={() => go(c.stop)}
                  key={c.title}
                  aria-label={`Chapter ${i + 1}: ${c.title}`}
                  aria-current={scene === i ? "step" : undefined}
                >
                  <span>{c.title}</span>0{i + 1}
                  <i />
                </button>
              ))}
            </nav>
            <main
              ref={copy}
              aria-live="polite"
              className={`copy ${hero ? "intro" : "chapter c" + scene}`}
              key={hero ? "hero" : scene}
            >
              {hero ? (
                <>
                  <div className="kicker">
                    <b />
                    AI Engineer & Systems Architect
                  </div>
                  <h1>
                    Vatsal
                    <br />
                    Vachhani
                  </h1>
                  <p>
                    AI systems, architecture, and code,
                    <br /> by one person.
                  </p>
                </>
              ) : (
                <>
                  <div className="kicker">
                    <b /> 0{scene + 1} <span>/</span>{" "}
                    {scene === 3
                      ? "The work"
                      : scene === 6
                        ? "Gujarat, India"
                        : scene === 4
                          ? "Interactive 3D"
                          : scene === 5
                            ? "Now at ThreeDot"
                            : last
                              ? "After hours"
                              : "Chapter"}
                  </div>
                  {scene === 3 ? (
                    <section key={work}>
                      <h2>{pr.short}</h2>
                      <p>{pr.category}</p>
                      <div className="switch">
                        <button className="pill" onClick={openProject}>
                          View project <Arrow angle={-45} />
                        </button>
                        <button
                          aria-label="Previous project"
                          className="round"
                          onClick={() => go(projects[(work + 2) % 3].p)}
                        >
                          <Arrow angle={180} />
                        </button>
                        <span>0{work + 1} / 03</span>
                        <button
                          aria-label="Next project"
                          className="round"
                          onClick={() => go(projects[(work + 1) % 3].p)}
                        >
                          <Arrow />
                        </button>
                      </div>
                    </section>
                  ) : (
                    <>
                      <h2>
                        {scene === 6
                          ? "Let’s build what’s next."
                          : scene === 5
                            ? "Services"
                            : current.title}
                      </h2>
                      <p>
                        {scene === 2 && steps >= 0
                          ? trace[steps]
                          : scene === 5 && view.service >= 0
                            ? services[view.service][1]
                            : current.line}
                      </p>
                      {scene === 2 && (
                        <button
                          className="pill"
                          onClick={() => {
                            const next = steps === 2 ? -1 : steps + 1;
                            selected.current = next;
                            setSteps(next);
                          }}
                        >
                          {
                            [
                              "Trace an invoice",
                              "01 / 03 · Read only",
                              "02 / 03 · Draft",
                              "03 / 03 · Approval",
                            ][steps + 1]
                          }
                          <Arrow angle={steps === 2 ? 180 : 0} />
                        </button>
                      )}
                      {scene === 0 && (
                        <button
                          className="pill"
                          onClick={() => setOverlay("about")}
                        >
                          About & stack <Arrow angle={-45} />
                        </button>
                      )}
                      {last && <MenuLinks links={experiments} />}
                      {scene === 4 && (
                        <div className="home-tools">
                          <div
                            role="group"
                            aria-label="Exterior finish"
                            className="swatches"
                          >
                            {finishes.map((name, i) => (
                              <button
                                key={name}
                                aria-label={name}
                                title={name}
                                aria-pressed={view.finish === i}
                                onClick={() =>
                                  setView((v) => ({ ...v, finish: i }))
                                }
                              >
                                <i />
                              </button>
                            ))}
                            <span>{finishes[view.finish]}</span>
                          </div>
                          <div className="home-actions">
                            <button
                              className="pill"
                              aria-pressed={view.plan}
                              onClick={() =>
                                setView((v) => ({ ...v, plan: !v.plan }))
                              }
                            >
                              {view.plan ? "Show exterior" : "Floor plan"}
                              <Arrow angle={view.plan ? 90 : -90} />
                            </button>
                            <button
                              className="rotate"
                              onClick={() =>
                                setView((v) => ({ ...v, turn: v.turn + 1 }))
                              }
                            >
                              <svg
                                width="21"
                                height="21"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                aria-hidden
                              >
                                <path d="M4 10a8 8 0 1 1 2 8M4 4v6h6" />
                              </svg>
                              Rotate
                            </button>
                          </div>
                        </div>
                      )}
                      {scene === 6 && (
                        <>
                          <a className="mail" href={"mailto:" + email}>
                            {email} <Arrow angle={-45} />
                          </a>
                          <MenuLinks links={profiles} />
                        </>
                      )}
                      {scene === 5 && (
                        <>
                          <div
                            className="service-list"
                            role="group"
                            aria-label="Explore services"
                          >
                            {services.map(([name], i) => (
                              <button
                                key={name}
                                aria-pressed={view.service === i}
                                onClick={() =>
                                  setView((v) => ({
                                    ...v,
                                    service: v.service === i ? -1 : i,
                                  }))
                                }
                              >
                                {name}
                                <Arrow angle={view.service === i ? 135 : -45} />
                              </button>
                            ))}
                          </div>
                          {view.service >= 0 ? (
                            <button
                              className="now"
                              onClick={() =>
                                setView((v) => ({ ...v, service: -1 }))
                              }
                            >
                              <Arrow angle={180} />
                              Current work
                            </button>
                          ) : (
                            <a className="now" href={"mailto:" + email}>
                              Start a project <Arrow angle={-45} />
                            </a>
                          )}
                        </>
                      )}
                    </>
                  )}
                </>
              )}
            </main>
            {scene === 3 && (
              <button
                className="hit"
                aria-label={"Open " + pr.name}
                onClick={openProject}
              />
            )}
            <footer>
              <button
                className="explore"
                aria-label={
                  last
                    ? "Begin again"
                    : hero
                      ? "Scroll to explore"
                      : "Next chapter"
                }
                onClick={() =>
                  go(
                    hero
                      ? 0.08 / routeLength
                      : chapters[(scene + 1) % chapters.length].stop,
                  )
                }
              >
                <span className="round">
                  <Arrow angle={last ? -90 : 90} />
                </span>
                {last
                  ? "Begin again"
                  : hero
                    ? "Scroll to explore"
                    : "Next chapter"}
              </button>
              <Clock />
              {scene === 6 ? (
                <span className="credit">© 2026 Vatsal Vachhani</span>
              ) : (
                <button
                  className="contact"
                  onClick={() => go(chapters[6].stop)}
                >
                  Get in touch <Arrow angle={-45} />
                </button>
              )}
            </footer>
          </div>
          <dialog
            ref={dialog}
            aria-label={
              overlay === "menu"
                ? "Chapter index"
                : overlay === "about"
                  ? "About Vatsal"
                  : "Project details"
            }
            onCancel={() => setOverlay(null)}
            onClick={(e) => {
              if (e.target === dialog.current) setOverlay(null);
            }}
            data-lenis-prevent
          >
            <div className="sheet">
              <button
                className="close round"
                aria-label="Close"
                onClick={() => setOverlay(null)}
              >
                ×
              </button>
              {overlay === "menu" ? (
                <>
                  <div className="kicker">
                    <b />
                    Index
                  </div>
                  <div className="toc">
                    {chapters.map((c, i) => (
                      <button
                        key={i}
                        onClick={() => go(c.stop)}
                        aria-current={scene === i ? "step" : undefined}
                      >
                        <small>0{i + 1}</small>
                        {c.title}
                        <Arrow angle={-45} />
                      </button>
                    ))}
                  </div>
                  <div className="links">
                    <button onClick={showPlain}>Reading view</button>
                    <button onClick={() => setOverlay("about")}>
                      About & stack
                    </button>
                    <a href={"mailto:" + email}>Email ↗</a>
                  </div>
                </>
              ) : overlay === "about" ? (
                <>
                  <div className="kicker">
                    <b />
                    Gujarat, India
                  </div>
                  <h2>Vatsal Vachhani</h2>
                  <p>
                    I’m an AI engineer, systems architect, and co-founder of
                    ThreeDot. I build autonomous workflows, full-stack products,
                    and local-first software with clean interfaces and strict
                    operational guardrails.
                  </p>
                  <p>
                    I study market structure and trade forex and crypto. The
                    same risk management principles guide how I write code.
                  </p>
                  <small>Tools & technologies</small>
                  <p>{stack.join(" · ")}</p>
                  <MenuLinks links={profiles} />
                </>
              ) : overlay === "project" ? (
                <>
                  <div className="kicker">
                    <b />
                    The work / 0{preview + 1}
                  </div>
                  <h2>{pr.name}</h2>
                  <figure>
                    <div
                      className="diagram"
                      role="img"
                      aria-label={pr.alt ?? pr.short + " concept illustration"}
                      style={{ backgroundImage: `url(${pr.art})` }}
                    />
                    <figcaption>
                      {pr.caption ?? "Concept illustration"}
                    </figcaption>
                  </figure>
                  <p>
                    {pr.summary} {pr.detail}
                  </p>
                  <small>{pr.stack}</small>
                  <div className="switch">
                    {pr.href && (
                      <a
                        className="pill"
                        href={pr.href}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Visit RevFlow <Arrow angle={-45} />
                      </a>
                    )}
                    <button onClick={() => setPreview((preview + 1) % 3)}>
                      Next project <Arrow />
                    </button>
                  </div>
                </>
              ) : null}
            </div>
          </dialog>
        </div>
      )}
    </>
  );
}
