import {Form, useLoaderData} from 'react-router';
import type {Route} from './+types/pages.$handle';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {Reveal} from '~/components/Reveal';

export const meta: Route.MetaFunction = ({data}) => {
  return [{title: `${data?.page.title ?? 'Page'} — mishmash`}];
};

export async function loader(args: Route.LoaderArgs) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  return {...deferredData, ...criticalData};
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({context, request, params}: Route.LoaderArgs) {
  if (!params.handle) {
    throw new Error('Missing page handle');
  }

  const [{page}] = await Promise.all([
    context.storefront.query(PAGE_QUERY, {
      variables: {
        handle: params.handle,
      },
    }),
    // Add other queries here, so that they are loaded in parallel
  ]);

  if (!page) {
    throw new Response('Not Found', {status: 404});
  }

  redirectIfHandleIsLocalized(request, {handle: params.handle, data: page});

  return {
    page,
  };
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: Route.LoaderArgs) {
  return {};
}

export default function Page() {
  const {page} = useLoaderData<typeof loader>();

  if (page.handle === 'contact') {
    return <ContactPage title={page.title} />;
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-16 sm:py-20">
      <Reveal>
        <h1 className="font-display text-[clamp(2rem,4.5vw,3rem)] font-bold tracking-tight">
          {page.title}
        </h1>
      </Reveal>
      <Reveal delay={80} className="mt-8">
        <div
          className="text-[15px] leading-relaxed text-ink/75 [&_a]:text-clay [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mb-3 [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-ink [&_h3]:mb-2 [&_h3]:mt-6 [&_h3]:font-display [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-ink [&_li]:mb-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-5"
          dangerouslySetInnerHTML={{__html: page.body}}
        />
      </Reveal>
    </div>
  );
}

const CONTACT_EMAIL = 'hello@mishmash.com';
const SOCIAL_LINKS = [
  {title: 'Instagram', url: 'https://instagram.com'},
  {title: 'Pinterest', url: 'https://pinterest.com'},
  {title: 'TikTok', url: 'https://tiktok.com'},
];

function ContactPage({title}: {title: string}) {
  return (
    <div className="w-full px-6 py-16 sm:px-10 sm:py-20">
      <Reveal className="max-w-xl">
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-ink/50">
          {title}
        </p>
        <h1 className="font-display text-[clamp(2rem,4.5vw,3rem)] font-bold leading-tight tracking-tight">
          Let&apos;s talk mishmash.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink/70">
          Questions about an order, a piece, or a collab idea? Send us a
          note — we read every message.
        </p>
      </Reveal>

      <div className="mt-12 grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal delay={80} className="flex flex-col gap-8">
          <div>
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-ink/50">
              Email
            </p>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-lg font-semibold text-clay underline underline-offset-4 transition hover:text-clay-bright"
            >
              {CONTACT_EMAIL}
            </a>
          </div>
          <div>
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-ink/50">
              Response time
            </p>
            <p className="text-sm text-ink/70">
              Usually within 1–2 business days.
            </p>
          </div>
          <div>
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-ink/50">
              Follow
            </p>
            <div className="flex flex-col gap-2">
              {SOCIAL_LINKS.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-ink/70 transition hover:text-clay"
                >
                  {link.title}
                </a>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={140}>
          <Form
            method="post"
            action="/pages/contact"
            onSubmit={(e) => e.preventDefault()}
            className="w-full max-w-none rounded-[1.75rem] bg-paper p-8 sm:p-10"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-ink/50">
                  Name
                </span>
                <input
                  type="text"
                  name="name"
                  required
                  className="rounded-xl border border-sand bg-cream px-4 py-3 text-sm text-ink outline-none focus:border-clay"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-ink/50">
                  Email
                </span>
                <input
                  type="email"
                  name="email"
                  required
                  className="rounded-xl border border-sand bg-cream px-4 py-3 text-sm text-ink outline-none focus:border-clay"
                />
              </label>
            </div>
            <label className="mt-5 flex flex-col gap-1.5 text-sm">
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-ink/50">
                Subject
              </span>
              <input
                type="text"
                name="subject"
                className="rounded-xl border border-sand bg-cream px-4 py-3 text-sm text-ink outline-none focus:border-clay"
              />
            </label>
            <label className="mt-5 flex flex-col gap-1.5 text-sm">
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-ink/50">
                Message
              </span>
              <textarea
                name="message"
                required
                rows={5}
                className="resize-none rounded-xl border border-sand bg-cream px-4 py-3 text-sm text-ink outline-none focus:border-clay"
              />
            </label>
            <button
              type="submit"
              className="mt-6 rounded-full bg-ink px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-cream transition hover:bg-clay active:scale-95"
            >
              Send message
            </button>
          </Form>
        </Reveal>
      </div>
    </div>
  );
}

const PAGE_QUERY = `#graphql
  query Page(
    $language: LanguageCode,
    $country: CountryCode,
    $handle: String!
  )
  @inContext(language: $language, country: $country) {
    page(handle: $handle) {
      handle
      id
      title
      body
      seo {
        description
        title
      }
    }
  }
` as const;
