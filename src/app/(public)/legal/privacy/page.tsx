export default function PrivacyPage() {
  return (
    <article className="container max-w-3xl py-16 sm:py-24">
      <h1 className="font-[family-name:var(--font-display)] text-5xl font-bold">Privacy notice</h1>
      <div className="mt-10 flex flex-col gap-7 leading-8 text-muted-foreground">
        <p>GoodRound stores the minimum information needed to operate accounts, score history, charity preferences, draw entries, verification, and payouts.</p>
        <section>
          <h2 className="text-xl font-bold text-foreground">Private evidence</h2>
          <p className="mt-2">Winner proof files are kept in a private Supabase Storage bucket and are available only to the submitting member and authorized administrators.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-foreground">Security</h2>
          <p className="mt-2">Database access is protected by Supabase Row-Level Security. Administrative actions are attributable through immutable audit records.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-foreground">Retention</h2>
          <p className="mt-2">Operational and financial records should be retained according to the production operator’s approved legal and accounting policy.</p>
        </section>
      </div>
    </article>
  );
}
