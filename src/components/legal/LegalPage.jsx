// Shared layout for the Privacy and Terms pages: a numbered table of contents beside the sections
const LegalPage = ({ title, updated, intro, sections }) => (
  <div className="shell py-16 md:py-20">
    <header className="max-w-3xl">
      <h1 className="text-[clamp(2.4rem,1.8rem+2.6vw,3.6rem)]">{title}</h1>
      <p className="num mt-3 text-sm text-steel">Last updated {updated}</p>
      <p className="mt-6 text-lg text-ink-2">{intro}</p>
    </header>
    <div className="mt-14 grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)]">
      <nav aria-label="Sections" className="hidden lg:block">
        <ol className="sticky top-24 space-y-2 text-sm">
          {sections.map((section, index) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="flex gap-3 text-ink-2 hover:text-lime">
                <span className="num text-steel">{String(index + 1).padStart(2, "0")}</span> {section.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <div className="max-w-3xl space-y-12">
        {sections.map((section, index) => (
          <section key={section.id} id={section.id} className="scroll-mt-24">
            <h2 className="flex items-baseline gap-3 text-2xl">
              <span className="num text-base text-steel">{String(index + 1).padStart(2, "0")}</span> {section.title}
            </h2>
            <div className="mt-4 space-y-3 text-ink-2">
              {section.body.map((paragraph) => <p key={paragraph.slice(0, 40)}>{paragraph}</p>)}
            </div>
          </section>
        ))}
      </div>
    </div>
  </div>
);

export default LegalPage;
