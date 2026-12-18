import type { Metadata } from 'next';
import { categories } from '@/content/categories';
import { siteConfig } from '@/site.config';
import { Faq } from '@/site/Faq';
import { breadcrumbSchema, JsonLd } from '@/site/JsonLd';
import { CategoryJobs, OpenSource, Promise3 } from '@/site/HomeAbout';
import { ArrowRight, MonitorSmartphone, ShieldCheck, WifiOff } from '@/site/icons';
import { Link } from '@/site/Link';
import { pageMetadata } from '@/site/metadata';
import { PageHeader } from '@/site/PageHeader';
import { toolCount } from '@/site/registry';
import { homeFaq, s } from '@/strings/site/pages';

/* CLOCK Lab fork: the sections that used to sit under the tools on the home page. */

export const metadata: Metadata = pageMetadata({
  title: `How ${siteConfig.name} works`,
  description: `Privacy, open source, every category at a glance and answers to common questions about ${siteConfig.name}.`,
  path: '/how-it-works/',
});

export default function HowItWorksPage() {
  const total = toolCount();
  const faq = homeFaq({
    name: siteConfig.name,
    teamName: siteConfig.teamName,
    domainName: siteConfig.domainName,
    namesake: siteConfig.namesake,
    analytics: siteConfig.analytics,
    errorReports: process.env.NEXT_PUBLIC_ERROR_REPORTS === 'true',
    tools: total,
    categories: categories.length,
  });

  return (
    <div className="mx-auto max-w-[84rem] px-4 pt-8 pb-4 sm:px-6">
      <PageHeader eyebrow="How it works" title={`How ${siteConfig.name} works`}>
        Every tool runs in your browser. Here is why that keeps your files private, where the code
        lives, what each category can do, and answers to common questions.
      </PageHeader>

      <section
        aria-label={s.privateByConstruction(siteConfig.name)}
        className="mt-10 rounded-xl border border-line bg-surface p-6 shadow-lift sm:p-8"
      >
        <h2 id="promise-heading" className="text-xl font-semibold tracking-tight text-ink">
          {s.privateByConstruction(siteConfig.name)}
        </h2>
        <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
          {s.thereIsNoServer(siteConfig.name)}
        </p>
        <div className="mt-6 grid gap-6 border-t border-line pt-6 md:grid-cols-3 md:gap-8">
          <Promise3 icon={<ShieldCheck aria-hidden="true" />} title={s.yourFilesStayPut}>
            {s.documentsPhotosAndRecordings}
          </Promise3>
          <Promise3 icon={<WifiOff aria-hidden="true" />} title={s.worksOffline}>
            {s.everyToolYouOpen}
          </Promise3>
          <Promise3 icon={<MonitorSmartphone aria-hidden="true" />} title={s.nothingToSetUp}>
            {s.noAccountNoInstall}
          </Promise3>
        </div>
        <Link
          href="/privacy/"
          className="mt-6 inline-flex items-center gap-1 text-[13px] font-medium text-accent-text hover:underline"
        >
          <span>{s.readHowPrivacyWorksHere}</span>
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      </section>

      {siteConfig.repoUrl ? <OpenSource repoUrl={siteConfig.repoUrl} /> : null}

      <CategoryJobs />

      <section aria-label={s.faqHeading(siteConfig.name)} className="mt-14">
        <h2 id="faq-heading" className="text-xl font-semibold tracking-tight text-ink">
          {s.faqHeading(siteConfig.name)}
        </h2>
        <div className="mt-4">
          <Faq items={faq} />
        </div>
      </section>

      <JsonLd
        data={breadcrumbSchema(
          [
            { name: 'Home', path: '/' },
            { name: 'How it works', path: '/how-it-works/' },
          ],
          true,
        )}
      />
    </div>
  );
}
