export default function TermsPage() {
  return (
    <article className="container max-w-3xl py-16 sm:py-24">
      <h1 className="font-[family-name:var(--font-display)] text-5xl font-bold">Terms of use</h1>
      <div className="mt-10 flex flex-col gap-7 leading-8 text-muted-foreground">
        <p>GoodRound is an MVP demonstration for the Digital Heroes trainee assignment. Production launch requires jurisdiction-specific legal review and approved operating rules.</p>
        <section>
          <h2 className="text-xl font-bold text-foreground">Accounts and scores</h2>
          <p className="mt-2">Members must provide accurate account information and submit only genuine Stableford scores. One score is permitted per date, and the current set is limited to the five most recent dates.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-foreground">Draw participation</h2>
          <p className="mt-2">Eligibility is assessed at the published cutoff. Frozen draw entries do not change when current scores are later edited. Suspended or otherwise ineligible accounts may not participate.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-foreground">Verification and payouts</h2>
          <p className="mt-2">Winners may be asked to provide score evidence. Fraudulent or unverifiable submissions may be rejected. Payouts are recorded only after approval.</p>
        </section>
      </div>
    </article>
  );
}
