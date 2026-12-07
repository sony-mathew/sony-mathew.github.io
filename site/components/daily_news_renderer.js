import { Fragment } from "react";

const DAILY_NEWS_TIME_ZONE = "Asia/Kolkata";
const EXTERNAL_LINK_PROPS = {
  target: "_blank",
  rel: "nofollow noopener noreferrer",
};
const HEADLINE_SOURCE_ORDER = ["Washington Post", "Al Jazeera", "NPR", "China Daily", "The Hindu", "Reuters"];
const LIST_PANEL_CLASS_NAME =
  "overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm ring-1 ring-slate-100 dark:border-white/10 dark:bg-slate-900/80 dark:shadow-[0_18px_60px_-30px_rgba(0,0,0,0.65)] dark:ring-white/5";
const NOTE_PANEL_CLASS_NAME =
  "rounded-lg border border-slate-200 bg-slate-50 p-5 shadow-sm ring-1 ring-slate-100 dark:border-white/10 dark:bg-slate-900/70 dark:ring-white/5";

export function isDateOnlyValue(value = "") {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(value).trim());
}

function getDateKeyInTimeZone(date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: DAILY_NEWS_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function getCalendarDayNumber(date) {
  const [year, month, day] = getDateKeyInTimeZone(date).split("-").map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / (24 * 60 * 60 * 1000));
}

export function formatAbsoluteTimestamp(value) {
  if (!value) {
    return "";
  }

  const date = new Date(isDateOnlyValue(value) ? `${value}T00:00:00+05:30` : value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  if (isDateOnlyValue(value)) {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: DAILY_NEWS_TIME_ZONE,
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  }

  return new Intl.DateTimeFormat("en-US", {
    timeZone: DAILY_NEWS_TIME_ZONE,
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(date);
}

export function formatRelativeTimeLabel(value, referenceDate = new Date(), granularity = "datetime") {
  const date = new Date(isDateOnlyValue(value) ? `${value}T00:00:00+05:30` : value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  if (granularity === "date" || isDateOnlyValue(value)) {
    const days = Math.max(0, getCalendarDayNumber(referenceDate) - getCalendarDayNumber(date));

    if (days === 0) {
      return "today";
    }

    return `${days} day${days === 1 ? "" : "s"} ago`;
  }

  const diffMs = Math.max(0, referenceDate.getTime() - date.getTime());
  const minutes = Math.floor(diffMs / (60 * 1000));

  if (minutes < 1) {
    return "just now";
  }

  if (minutes < 60) {
    return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }

  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

function getHostnameLabel(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch (error) {
    return null;
  }
}

function SectionHeader({ id, title, subtitle }) {
  return (
    <div className="space-y-2">
      <h2 id={id} className="mb-0 text-2xl font-semibold text-slate-950 dark:text-slate-50 md:text-3xl">
        {title}
      </h2>
      {subtitle ? (
        <p className="my-0 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-400 md:text-base">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}

function RelativeTime({ value }) {
  if (!value) {
    return null;
  }

  const granularity = isDateOnlyValue(value) ? "date" : "datetime";
  const label = formatRelativeTimeLabel(value, new Date(), granularity);
  const title = formatAbsoluteTimestamp(value);

  if (!label || !title) {
    return null;
  }

  return (
    <time
      data-relative-time
      dateTime={value}
      title={title}
      data-relative-time-granularity={granularity}
      className="whitespace-nowrap"
    >
      {label}
    </time>
  );
}

function MetaLine({ segments = [], timeValue = null }) {
  const entries = [
    ...segments.filter(Boolean).map((value) => ({ type: "text", value })),
    ...(timeValue ? [{ type: "time", value: timeValue }] : []),
  ];

  if (entries.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
      {entries.map((entry, index) => (
        <Fragment key={`${entry.type}-${entry.value}-${index}`}>
          {index > 0 ? (
            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
              &bull;
            </span>
          ) : null}
          <span>{entry.type === "time" ? <RelativeTime value={entry.value} /> : entry.value}</span>
        </Fragment>
      ))}
    </div>
  );
}

function resolveThumbnailSrc(item) {
  if (!item) {
    return null;
  }

  return item.thumbnailUrl || null;
}

function resolveSourceIconSrc(item) {
  if (!item || item.thumbnailUrl) {
    return null;
  }

  return item.sourceIconUrl || null;
}

function ListRowCard({
  href,
  title,
  thumbnailSrc = null,
  sourceIconSrc = null,
  thumbnailAlt = "",
  sourceIconAlt = "",
  metaSegments = [],
  timeValue = null,
  secondaryText = null,
}) {
  return (
    <article className="group border-t border-slate-200 first:border-t-0 transition duration-150 hover:bg-slate-50/80 dark:border-white/10 dark:hover:bg-white/[0.04]">
      <div className="flex flex-col gap-3 px-4 py-4 md:flex-row md:items-start md:gap-4 md:px-5">
        {thumbnailSrc ? (
          <a
            href={href}
            {...EXTERNAL_LINK_PROPS}
            className="block overflow-hidden rounded-md border border-slate-200 bg-slate-100 opacity-100 md:w-40 md:shrink-0 dark:border-white/10 dark:bg-slate-800"
          >
            <img
              src={thumbnailSrc}
              alt={thumbnailAlt || title}
              className="h-28 w-full object-cover transition duration-300 group-hover:scale-[1.02] md:h-24"
            />
          </a>
        ) : sourceIconSrc ? (
          <a
            href={href}
            {...EXTERNAL_LINK_PROPS}
            className="flex h-24 w-full items-center justify-center rounded-md border border-slate-200 bg-slate-50 opacity-100 md:w-40 md:shrink-0 dark:border-white/10 dark:bg-slate-800"
          >
            <img
              src={sourceIconSrc}
              alt={sourceIconAlt || thumbnailAlt || title}
              className="h-10 w-10 object-contain"
            />
          </a>
        ) : null}
        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="mb-0 mt-0 text-base font-semibold leading-snug text-slate-950 md:text-lg">
            <a
              href={href}
              {...EXTERNAL_LINK_PROPS}
              className="text-sky-700 opacity-100 transition hover:text-slate-950 dark:text-sky-300 dark:hover:text-white"
            >
              {title}
            </a>
          </h3>
          <MetaLine segments={metaSegments} timeValue={timeValue} />
          {secondaryText ? (
            <p className="my-0 text-sm leading-6 text-slate-600 dark:text-slate-300">{secondaryText}</p>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function HeadlineCard({ item }) {
  return (
    <ListRowCard
      href={item.url}
      title={item.title}
      thumbnailSrc={resolveThumbnailSrc(item)}
      sourceIconSrc={resolveSourceIconSrc(item)}
      thumbnailAlt={item.title}
      sourceIconAlt={`${item.source} icon`}
      metaSegments={[item.source, item.region]}
      timeValue={item.publishedAt}
      secondaryText={item.summary}
    />
  );
}

function sortHeadlineItems(items = []) {
  return [...items].sort((left, right) => {
    const leftPriority = HEADLINE_SOURCE_ORDER.indexOf(left.source);
    const rightPriority = HEADLINE_SOURCE_ORDER.indexOf(right.source);
    const normalizedLeftPriority = leftPriority === -1 ? HEADLINE_SOURCE_ORDER.length : leftPriority;
    const normalizedRightPriority = rightPriority === -1 ? HEADLINE_SOURCE_ORDER.length : rightPriority;

    if (normalizedLeftPriority !== normalizedRightPriority) {
      return normalizedLeftPriority - normalizedRightPriority;
    }

    return 0;
  });
}

const MARKET_DIRECTIONS = {
  up: {
    label: "Up",
    change: "text-emerald-600 dark:text-emerald-300",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-400/10 dark:text-emerald-200 dark:ring-emerald-300/25",
  },
  down: {
    label: "Down",
    change: "text-rose-600 dark:text-rose-300",
    badge: "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-400/10 dark:text-rose-200 dark:ring-rose-300/25",
  },
  flat: {
    label: "Unchanged",
    change: "text-slate-600 dark:text-slate-300",
    badge: "bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-400/10 dark:text-slate-200 dark:ring-slate-300/25",
  },
};

function MarketSection({ items = [] }) {
  return (
    <section data-daily-news-section="markets" className="daily-news-section space-y-6">
      <SectionHeader
        id="market-snapshot"
        title="Market Snapshot"
        subtitle="Latest completed sessions across the selected benchmark indexes."
      />
      <div className={LIST_PANEL_CLASS_NAME}>
        {items.length === 0 ? (
          <p className="px-4 py-4 text-sm text-slate-600 dark:text-slate-300">
            Market data was unavailable for this edition.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="daily-news-market-table min-w-[760px] border-separate border-spacing-0">
              <thead className="bg-slate-100 text-left text-xs font-semibold uppercase text-slate-600 dark:bg-slate-950/70 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3">Index</th>
                  <th className="w-24 whitespace-nowrap px-4 py-3">Region</th>
                  <th className="w-36 whitespace-nowrap px-4 py-3">Session Date</th>
                  <th className="w-28 whitespace-nowrap px-4 py-3 text-right">Value</th>
                  <th className="w-40 whitespace-nowrap px-4 py-3 text-right">Change</th>
                  <th className="w-24 whitespace-nowrap px-4 py-3 text-right">Direction</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-transparent">
                {items.map((item) => {
                  const direction = MARKET_DIRECTIONS[item.direction];
                  return (
                    <tr
                      key={item.id}
                      className="border-t border-slate-100 transition-colors first:border-t-0 hover:bg-slate-50/80 dark:border-white/10 dark:hover:bg-white/[0.04]"
                    >
                      <td className="px-4 py-4 align-top">
                        <div className="font-semibold text-slate-950 dark:text-slate-100">{item.label}</div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-500 dark:text-slate-400">{item.region}</td>
                      <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-500 dark:text-slate-400">{item.sessionDate}</td>
                      <td className="whitespace-nowrap px-4 py-4 text-right text-sm font-medium tabular-nums text-slate-950 dark:text-slate-100">
                        {Number(item.value).toFixed(2)}
                      </td>
                      <td
                        className={`whitespace-nowrap px-4 py-4 text-right text-sm font-semibold tabular-nums ${direction.change}`}
                      >
                        {`${Number(item.change).toFixed(2)} (${Number(item.percentChange).toFixed(2)}%)`}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-right">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${direction.badge}`}
                        >
                          {direction.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

function HackerNewsSection({ items = [] }) {
  return (
    <section data-daily-news-section="hacker-news" className="daily-news-section space-y-6">
      <SectionHeader
        id="hacker-news"
        title="Hacker News"
        subtitle="Ten notable links from the last day in the Hacker News ecosystem."
      />
      <div className={LIST_PANEL_CLASS_NAME}>
        {items.map((item, index) => (
          <ListRowCard
            key={`${item.url}-${index}`}
            href={item.url}
            title={item.title}
            metaSegments={[getHostnameLabel(item.url) || "External link"]}
            timeValue={item.publishedAt}
            secondaryText={item.summary}
          />
        ))}
      </div>
    </section>
  );
}

function ProductHuntSection({ items = [] }) {
  return (
    <section data-daily-news-section="product-hunt" className="daily-news-section space-y-6">
      <SectionHeader
        id="product-hunt"
        title="Product Hunt"
        subtitle="Featured products from the latest public Product Hunt listings."
      />
      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500 dark:border-white/15 dark:bg-slate-900/60 dark:text-slate-400">
          Product Hunt data was unavailable for this edition.
        </div>
      ) : (
        <div className={LIST_PANEL_CLASS_NAME}>
          {items.map((item, index) => (
            <ListRowCard
              key={`${item.url || item.name}-${index}`}
              href={item.url}
              title={item.name}
              thumbnailSrc={resolveThumbnailSrc(item)}
              thumbnailAlt={item.name}
              metaSegments={["Product Hunt"]}
              timeValue={item.publishedAt}
              secondaryText={item.tagline}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function SourceNotesSection({ sourceNotes = {} }) {
  return (
    <section data-daily-news-section="source-notes" className="daily-news-section space-y-6">
      <SectionHeader
        id="source-notes"
        title="Source Notes"
        subtitle="Generation details, data coverage, and any partial-source warnings for this edition."
      />
      <div className={NOTE_PANEL_CLASS_NAME}>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Generated At</div>
            <div className="text-sm text-slate-700 dark:text-slate-200">
              {formatAbsoluteTimestamp(sourceNotes.generatedAt) || sourceNotes.generatedAt}
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Time Zone</div>
            <div className="text-sm text-slate-700 dark:text-slate-200">{sourceNotes.timeZone || DAILY_NEWS_TIME_ZONE}</div>
          </div>
          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
              News Sources With Data
            </div>
            <div className="text-sm text-slate-700 dark:text-slate-200">
              {sourceNotes.successfulSources?.join(", ") || "None"}
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Market Session Label</div>
            <div className="text-sm text-slate-700 dark:text-slate-200">{sourceNotes.marketSessionLabel || "No market data available"}</div>
          </div>
        </div>
        {sourceNotes.warnings?.length ? (
          <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-300/20 dark:bg-amber-300/10">
            <div className="text-xs font-semibold uppercase text-amber-700 dark:text-amber-200">Warnings</div>
            <ul className="mt-3 space-y-2 text-sm text-amber-900 dark:text-amber-100">
              {sourceNotes.warnings.map((warning, index) => (
                <li key={`${warning}-${index}`}>{warning}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function DailyNewsPayloadRenderer({ payload }) {
  if (!payload) {
    return null;
  }

  return (
    <div className="daily-news-body space-y-10">
      <section data-daily-news-section="headlines" className="daily-news-section space-y-6">
        <SectionHeader
          id="global-headlines"
          title="Global Headlines"
          subtitle="Top stories across selected outlets, presented in a fast daily brief format."
        />
        <div className={LIST_PANEL_CLASS_NAME}>
          {sortHeadlineItems(payload.headlines).map((item, index) => (
            <HeadlineCard key={`${item.url || item.title}-${index}`} item={item} />
          ))}
        </div>
      </section>

      <MarketSection items={payload.markets} />
      <HackerNewsSection items={payload.hackerNews} />
      <ProductHuntSection items={payload.productHunt} />
      <SourceNotesSection sourceNotes={payload.sourceNotes} />
    </div>
  );
}
