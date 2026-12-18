import type { ReactNode } from 'react';
import { categories } from '@/content/categories';
import { categoryExampleIds } from '@/content/popular';
import { toolPath } from '@/lib/tool-path';
import { siteConfig } from '@/site.config';
import { CategoryDot } from '@/site/CategoryIcon';
import { ArrowRight, ArrowUpRight, GitHubMark } from '@/site/icons';
import { Link } from '@/site/Link';
import { exampleTools, toolsInCategory } from '@/site/registry';
import { s } from '@/strings/site/pages';
import { buttonClass } from '@/ui/Button';

/* CLOCK Lab fork: the home page's lower sections, moved to /how-it-works/ so the home page is only tools. */

export const INLINE_LINK =
  'inline-flex min-h-6 items-center gap-1 text-[13px] font-medium text-accent-text hover:underline';

export function Promise3({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="flex gap-3.5">
      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md border border-accent-line bg-accent-soft text-accent-text inset-shadow-lit [&>svg]:size-[1.125rem]">
        {icon}
      </span>
      <div>
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{children}</p>
      </div>
    </div>
  );
}

/** `owner/name`, as the repository is written wherever it is hosted. */
function repositoryName(repoUrl: string): string {
  return new URL(repoUrl).pathname.replace(/^\/+|\/+$/g, '');
}


/**
 * The open-source section: what is public and why that matters here on one side, and on the
 * other the repository as a nameplate, with the two things to do with it. Nothing in it is
 * fetched: no star count, no badge, only what the site knows about itself when it is built.
 */
export function OpenSource({ repoUrl }: { repoUrl: string }) {
  return (
    <section
      aria-label={s.openSourceHeading}
      className="mt-14 grid grid-cols-1 overflow-hidden rounded-xl border border-line bg-surface shadow-lift md:grid-cols-[minmax(0,1fr)_minmax(0,23rem)]"
    >
      <div className="min-w-0 p-6 sm:p-8">
        <p className="label-caps">{s.openSourceEyebrow}</p>
        <h2 id="open-source-heading" className="mt-2 text-xl font-semibold tracking-tight text-ink">
          {s.openSourceHeading}
        </h2>
        <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
          {s.openSourcePitch(siteConfig.name)}
        </p>
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-1">
          <li>
            <Link href="/verify/" className={INLINE_LINK}>
              <span>{s.openSourceVerify}</span>
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          </li>
          <li>
            <Link href="/licenses/" className={INLINE_LINK}>
              <span>{s.openSourceLicenses}</span>
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          </li>
        </ul>
      </div>
      <div className="flex min-w-0 flex-col justify-center border-t border-line bg-sunken/60 p-6 sm:p-8 md:border-t-0 md:border-l">
        <div className="rounded-lg border border-line-strong bg-surface p-4 shadow-lift inset-shadow-lit">
          <div className="flex items-center gap-3">
            {/* Ink on paper in either theme, so the mark is as crisp as type. */}
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-ink text-surface">
              <GitHubMark className="size-6" />
            </span>
            <div className="min-w-0">
              <p translate="no" className="truncate font-mono text-[13px] font-medium text-ink">
                {repositoryName(repoUrl)}
              </p>
              <p className="mt-0.5 text-xs text-ink-soft">{s.repositoryFacts}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass('primary', 'md', 'flex-1')}
            >
              <span>{s.browseTheCode}</span>
              <ArrowUpRight className="-mr-0.5 size-4 text-ink-soft" />
              <span className="sr-only">{s.opensInNewTab}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Every category with three typical jobs and its size, as a server-rendered table: a
 * visitor (or a search engine) can see the whole site's range in one scan.
 */
export function CategoryJobs() {
  return (
    <section aria-label={s.whatYouCanDoHere} className="mt-14">
      <h2 id="jobs-heading" className="text-xl font-semibold tracking-tight text-ink">
        {s.whatYouCanDoHere}
      </h2>
      <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
        {s.everyCategoryAtAGlance}
      </p>
      <div className="mt-4 overflow-hidden rounded-lg border border-line shadow-lift">
        <table className="w-full border-collapse text-left text-[13px] leading-snug">
          <caption className="sr-only">{s.jobsTableCaption}</caption>
          <thead className="bg-sunken text-ink-soft">
            <tr>
              <th scope="col" className="px-3 py-2.5 font-medium sm:px-4">
                {s.columnCategory}
              </th>
              <th scope="col" className="px-3 py-2.5 font-medium sm:px-4">
                {s.columnTypicalJobs}
              </th>
              <th scope="col" className="px-3 py-2.5 text-right font-medium sm:px-4">
                {s.columnTools}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line bg-surface">
            {categories.map((category) => (
              <tr key={category.id} className="align-top shade hover:bg-sunken/50">
                <th scope="row" className="px-3 py-2 font-semibold text-ink sm:px-4">
                  <Link
                    href={`/${category.id}/`}
                    className="inline-flex min-h-6 items-center gap-2 hover:underline"
                  >
                    <CategoryDot id={category.id} />
                    <span>{category.name}</span>
                  </Link>
                </th>
                <td className="px-3 py-2 text-ink-soft sm:px-4">
                  <ul className="flex flex-col gap-x-4 sm:flex-row sm:flex-wrap">
                    {exampleTools(category.id, categoryExampleIds[category.id]).map((tool) => (
                      <li key={tool.slug}>
                        <Link
                          href={toolPath(tool)}
                          className="inline-flex min-h-6 items-center hover:text-ink hover:underline"
                        >
                          {tool.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </td>
                <td className="px-3 py-2 text-right font-mono text-ink-soft tabular sm:px-4">
                  <span className="inline-flex min-h-6 items-center">
                    {toolsInCategory(category.id).length}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
