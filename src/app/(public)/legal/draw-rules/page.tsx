export default function DrawRulesPage() {
  return (
    <article className="container max-w-3xl py-16 sm:py-24">
      <h1 className="font-[family-name:var(--font-display)] text-5xl font-bold">Draw rules</h1>
      <div className="mt-10 flex flex-col gap-7 leading-8 text-muted-foreground">
        <p>These MVP rules demonstrate the intended system behaviour and must be replaced or approved by qualified counsel before production operation.</p>
        <section>
          <h2 className="text-xl font-bold text-foreground">Eligibility</h2>
          <p className="mt-2">A member needs an active account and exactly five valid Stableford scores dated on or before the cutoff. Each member receives one frozen entry per draw.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-foreground">Matching</h2>
          <p className="mt-2">Five generated values are compared to the entry as a multiset. Repeated values count only up to the number of times they occur in both sets.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-foreground">Prize tiers</h2>
          <p className="mt-2">The five-match tier receives 40%, four-match 35%, and three-match 25%. Winners in a tier share equally. The five-match tier rolls over when no winner exists.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-foreground">Official execution</h2>
          <p className="mt-2">Simulations are non-binding. An official draw may execute once, is transactionally locked, and is published separately after administrative review.</p>
        </section>
      </div>
    </article>
  );
}
