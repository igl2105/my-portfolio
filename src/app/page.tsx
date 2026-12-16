import Experience from "@/components/Experience";
import {
  chapters,
  projects,
  experiments,
  email,
  profiles,
  stack,
  services,
  finishes,
} from "@/data/content";
export default function Page() {
  return (
    <Experience>
      <article className="reader">
        <header>
          <h1>Vatsal Vachhani</h1>
          <p>AI Engineer & Systems Architect · Gujarat, India</p>
        </header>
        <div
          className="poster"
          role="img"
          aria-label="A silver eagle in flight above a crimson filament"
        />
        {chapters.map((chapter, i) => (
          <section id={`section-${i}`} key={chapter.title}>
            <small>
              0{i + 1} / 0{chapters.length}
            </small>
            <h2>{chapter.title}</h2>
            <p>{chapter.line}</p>
            {i === 0 && (
              <p>
                I build autonomous workflows, full-stack products, and
                local-first software. At ThreeDot I design and ship AI agents,
                hospitality SaaS, and business automation with clear interfaces
                and strict operational guardrails.
              </p>
            )}
            {i === 2 && <p>{stack.join(" · ")}</p>}
            {i === 3 &&
              projects.map((pr) => (
                <div className="entry" key={pr.short}>
                  <h3>{pr.name}</h3>
                  <p>
                    {pr.summary} {pr.detail}
                  </p>
                  <small>{pr.stack}</small>
                  {pr.href && <a href={pr.href}>Visit RevFlow ↗</a>}
                </div>
              ))}
            {i === 7 && <Links links={experiments} />}
            {i === 4 && <p>Available finishes · {finishes.join(" · ")}</p>}
            {i === 5 && (
              <>
                {services.map(([name, detail]) => (
                  <div key={name}>
                    <h3>{name}</h3>
                    <p>{detail}</p>
                  </div>
                ))}
                <a href={"mailto:" + email}>Start a project ↗</a>
              </>
            )}
            {i === 6 && (
              <>
                <a href={"mailto:" + email}>{email} ↗</a>
                <Links links={profiles} />
              </>
            )}
          </section>
        ))}
      </article>
    </Experience>
  );
}
function Links({ links }: { links: string[][] }) {
  return (
    <div className="links">
      {links.map(([label, url]) => (
        <a href={url} key={url}>
          {label} ↗
        </a>
      ))}
    </div>
  );
}
