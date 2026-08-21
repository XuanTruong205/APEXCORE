import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, Check, ChevronDown } from 'lucide-react';

type PageAction = {
  label: string;
  href: string;
  variant?: 'primary' | 'secondary';
};

type Feature = {
  title: string;
  description: string;
  icon?: LucideIcon;
};

type ProcessItem = {
  title: string;
  description: string;
};

type FaqItem = {
  question: string;
  answer: string;
};

type PolicySection = {
  id: string;
  title: string;
  paragraphs?: string[];
  items?: string[];
};

export function PublicPage({ children }: { children: React.ReactNode }) {
  return <div className="bg-background text-foreground">{children}</div>;
}

export function PageHero({
  title,
  description,
  actions,
  aside,
}: {
  title: string;
  description: string;
  actions?: PageAction[];
  aside?: React.ReactNode;
}) {
  return (
    <section className="border-b border-border bg-surface-subtle">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-10 px-6 py-16 sm:py-20 lg:grid-cols-12 lg:items-center lg:px-12">
        <div className={aside ? 'lg:col-span-7' : 'lg:col-span-9'}>
          <nav aria-label="Điều hướng vị trí" className="mb-7 text-xs font-semibold text-foreground-muted">
            <Link href="/" className="transition-colors hover:text-foreground">
              Trang chủ
            </Link>
            <span aria-hidden="true" className="mx-2 text-border-strong">
              /
            </span>
            <span className="text-foreground-secondary">{title}</span>
          </nav>
          <h1 className="max-w-4xl text-balance text-4xl font-black uppercase leading-[0.98] tracking-tighter sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-foreground-secondary sm:text-lg">
            {description}
          </p>
          {actions && actions.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-3">
              {actions.map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className={
                    action.variant === 'secondary'
                      ? 'inline-flex h-11 max-w-full items-center gap-2 whitespace-normal rounded-btn border border-border-strong bg-surface px-5 text-center text-sm font-bold transition-colors hover:border-brand hover:bg-brand-soft active:scale-[0.98] sm:whitespace-nowrap'
                      : 'fera-shimmer-button inline-flex h-11 max-w-full items-center gap-2 whitespace-normal rounded-btn bg-brand px-5 text-center text-sm font-bold text-white active:scale-[0.98] sm:whitespace-nowrap'
                  }
                >
                  {action.label}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ))}
            </div>
          )}
        </div>
        {aside && <div className="lg:col-span-5">{aside}</div>}
      </div>
    </section>
  );
}

export function ContentSection({
  id,
  title,
  description,
  children,
  className = '',
}: {
  id?: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`mx-auto max-w-[1400px] px-6 py-14 sm:py-16 lg:px-12 ${className}`}>
      <div className="mb-8 max-w-2xl">
        <h2 className="text-balance text-2xl font-black uppercase tracking-tight sm:text-3xl">
          {title}
        </h2>
        {description && (
          <p className="mt-3 text-sm leading-relaxed text-foreground-secondary sm:text-base">
            {description}
          </p>
        )}
      </div>
      {children}
    </section>
  );
}

export function FeatureGrid({ items }: { items: Feature[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <article key={item.title} className="rounded-card border border-border bg-surface p-6 sm:p-7">
            {Icon && (
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-input bg-bg-soft text-foreground">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
            )}
            <h3 className="text-base font-black uppercase tracking-tight">{item.title}</h3>
            <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-foreground-secondary">
              {item.description}
            </p>
          </article>
        );
      })}
    </div>
  );
}

export function ProcessList({ items }: { items: ProcessItem[] }) {
  return (
    <ol className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {items.map((item, index) => (
        <li key={item.title} className="flex gap-4 rounded-card bg-bg-secondary p-5 sm:p-6">
          <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-primary text-xs font-black text-primary-foreground">
            {index + 1}
          </span>
          <div>
            <h3 className="text-sm font-black uppercase tracking-tight">{item.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-foreground-secondary">
              {item.description}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-foreground-secondary">
          <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-bg-soft text-foreground">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}

export function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
      {items.map((item) => (
        <details key={item.question} className="group rounded-card border border-border bg-surface p-5 open:border-border-strong">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-4">
            {item.question}
            <ChevronDown className="h-4 w-4 flex-none transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <p className="mt-3 pr-8 text-sm leading-relaxed text-foreground-secondary">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}

export function InfoPanel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <aside className="rounded-card border border-border-strong bg-surface p-6 shadow-subtle sm:p-7">
      <h2 className="text-sm font-black uppercase tracking-tight">{title}</h2>
      <div className="mt-4 text-sm leading-relaxed text-foreground-secondary">{children}</div>
    </aside>
  );
}

export function PageCta({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action: PageAction;
}) {
  return (
    <section className="mx-auto max-w-[1400px] px-6 pb-16 pt-4 lg:px-12 lg:pb-20">
      <div className="flex flex-col items-start justify-between gap-6 rounded-card bg-zinc-950 p-7 text-zinc-50 sm:p-10 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight">{title}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-300">{description}</p>
        </div>
        <Link
          href={action.href}
          className="fera-shimmer-button inline-flex h-11 max-w-full items-center gap-2 whitespace-normal rounded-btn bg-brand px-5 text-center text-sm font-bold text-white active:scale-[0.98] sm:flex-none sm:whitespace-nowrap"
        >
          {action.label}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export function PolicyPage({
  title,
  description,
  effectiveDate,
  sections,
}: {
  title: string;
  description: string;
  effectiveDate: string;
  sections: PolicySection[];
}) {
  return (
    <PublicPage>
      <PageHero
        title={title}
        description={description}
        aside={
          <InfoPanel title="Thông tin tài liệu">
            <p>Ngày hiệu lực: {effectiveDate}</p>
            <p className="mt-2">Liên hệ: support@apexcore.com</p>
          </InfoPanel>
        }
      />
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-10 px-6 py-14 lg:grid-cols-12 lg:px-12 lg:py-16">
        <nav aria-label={`Các mục trong ${title}`} className="lg:col-span-3">
          <div className="sticky top-24 rounded-card border border-border bg-surface p-5">
            <h2 className="text-xs font-black uppercase tracking-wider">Trong trang này</h2>
            <ol className="mt-4 space-y-2.5">
              {sections.map((section) => (
                <li key={section.id}>
                  <a className="text-sm text-foreground-secondary transition-colors hover:text-foreground" href={`#${section.id}`}>
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>
        <article className="space-y-12 lg:col-span-8 lg:col-start-5">
          {sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24">
              <h2 className="text-xl font-black uppercase tracking-tight sm:text-2xl">{section.title}</h2>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph} className="mt-4 max-w-[72ch] text-sm leading-7 text-foreground-secondary sm:text-base">
                  {paragraph}
                </p>
              ))}
              {section.items && <div className="mt-5"><CheckList items={section.items} /></div>}
            </section>
          ))}
        </article>
      </div>
    </PublicPage>
  );
}
