import {Await, Link} from 'react-router';
import {Suspense, useId, useEffect, Children} from 'react';
import {Image, Money} from '@shopify/hydrogen';
import type {
  CartApiQueryFragment,
  FooterQuery,
  HeaderQuery,
} from 'storefrontapi.generated';
import {Aside, useAside} from '~/components/Aside';
import {Footer} from '~/components/Footer';
import {Header, HeaderMenu} from '~/components/Header';
import {CartMain} from '~/components/CartMain';
import {
  SEARCH_ENDPOINT,
  SearchFormPredictive,
} from '~/components/SearchFormPredictive';
import {SearchResultsPredictive} from '~/components/SearchResultsPredictive';
import {urlWithTrackingParams} from '~/lib/search';

interface PageLayoutProps {
  cart: Promise<CartApiQueryFragment | null>;
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
  children?: React.ReactNode;
}

export function PageLayout({
  cart,
  children = null,
  footer,
  header,
  isLoggedIn,
  publicStoreDomain,
}: PageLayoutProps) {
  return (
    <Aside.Provider>
      <CartAside cart={cart} />
      <SearchModal />
      <MobileMenuAside header={header} publicStoreDomain={publicStoreDomain} />
      <AnnouncementBar />
      {header && (
        <Header
          header={header}
          cart={cart}
          isLoggedIn={isLoggedIn}
          publicStoreDomain={publicStoreDomain}
        />
      )}
      <main>{children}</main>
      <Footer
        footer={footer}
        header={header}
        publicStoreDomain={publicStoreDomain}
      />
    </Aside.Provider>
  );
}

function AnnouncementBar() {
  const message = (
    <span className="font-mono text-xs uppercase tracking-[0.18em]">
      Subscribe &amp; save 15% &nbsp;·&nbsp; Free shipping in the EU over
      €100 &nbsp;·&nbsp;&nbsp;&nbsp;
    </span>
  );

  return (
    <div className="overflow-hidden whitespace-nowrap border-b border-ink/10 bg-clay text-ink">
      <div className="inline-flex animate-marquee py-2.5 will-change-transform">
        {message}
        {message}
      </div>
    </div>
  );
}

function CartAside({cart}: {cart: PageLayoutProps['cart']}) {
  return (
    <Aside type="cart" heading="CART">
      <Suspense fallback={<p>Loading cart ...</p>}>
        <Await resolve={cart}>
          {(cart) => {
            return <CartMain cart={cart} layout="aside" />;
          }}
        </Await>
      </Suspense>
    </Aside>
  );
}

function SearchModal() {
  const {type, close} = useAside();
  const isOpen = type === 'search';
  const queriesDatalistId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();
    document.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Escape') close();
      },
      {signal: controller.signal},
    );
    return () => controller.abort();
  }, [isOpen, close]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto p-4 pt-[12vh] sm:pt-[16vh]">
      <button
        type="button"
        aria-label="Close search"
        onClick={close}
        className="fixed inset-0 cursor-default bg-ink/45 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal
        className="relative z-10 w-full max-w-2xl rounded-[1.75rem] bg-cream p-6 shadow-2xl sm:p-8"
      >
        <SearchFormPredictive className="w-full max-w-none">
          {({fetchResults, inputRef}) => (
            <div className="flex items-center gap-4 border-b-2 border-ink pb-4">
              <SearchIcon />
              <input
                ref={inputRef}
                name="q"
                // eslint-disable-next-line jsx-a11y/no-autofocus -- WAI-ARIA dialog pattern: move focus into the modal on open
                autoFocus
                onChange={fetchResults}
                onFocus={fetchResults}
                placeholder="Search for products…"
                list={queriesDatalistId}
                className="min-w-0 flex-1 border-0 bg-transparent p-0 font-display text-2xl font-semibold text-ink outline-none placeholder:text-ink/40 sm:text-3xl"
              />
              <button
                type="button"
                onClick={close}
                className="shrink-0 rounded-full border border-ink/25 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink transition hover:border-ink hover:bg-ink/5"
              >
                Esc ✕
              </button>
            </div>
          )}
        </SearchFormPredictive>

        <SearchResultsPredictive>
          {({items, total, term, state, closeSearch}) => {
            const {articles, collections, pages, products, queries} = items;

            if (state === 'loading' && term.current) {
              return (
                <p className="pt-6 font-mono text-xs uppercase tracking-[0.14em] text-ink/50">
                  Searching…
                </p>
              );
            }

            if (!total) {
              return term.current ? (
                <p className="pt-6 text-sm text-ink/60">
                  No results found for <q>{term.current}</q>
                </p>
              ) : (
                queries.length > 0 && (
                  <datalist id={queriesDatalistId}>
                    {queries.map(
                      (suggestion) =>
                        suggestion && (
                          <option key={suggestion.text} value={suggestion.text} />
                        ),
                    )}
                  </datalist>
                )
              );
            }

            return (
              <div className="max-h-[55vh] overflow-y-auto pt-6">
                <datalist id={queriesDatalistId}>
                  {queries.map(
                    (suggestion) =>
                      suggestion && (
                        <option key={suggestion.text} value={suggestion.text} />
                      ),
                  )}
                </datalist>
                <ResultGroup heading="Products">
                  {products.map((product) => {
                    const price = product?.selectedOrFirstAvailableVariant?.price;
                    const image = product?.selectedOrFirstAvailableVariant?.image;
                    return (
                      <ResultRow
                        key={product.id}
                        onClick={closeSearch}
                        to={urlWithTrackingParams({
                          baseUrl: `/products/${product.handle}`,
                          trackingParams: product.trackingParameters,
                          term: term.current,
                        })}
                        image={image?.url}
                        title={product.title}
                        subtitle={price ? <Money data={price} /> : undefined}
                      />
                    );
                  })}
                </ResultGroup>
                <ResultGroup heading="Collections">
                  {collections.map((collection) => (
                    <ResultRow
                      key={collection.id}
                      onClick={closeSearch}
                      to={urlWithTrackingParams({
                        baseUrl: `/collections/${collection.handle}`,
                        trackingParams: collection.trackingParameters,
                        term: term.current,
                      })}
                      image={collection.image?.url}
                      title={collection.title}
                    />
                  ))}
                </ResultGroup>
                <ResultGroup heading="Pages">
                  {pages.map((page) => (
                    <ResultRow
                      key={page.id}
                      onClick={closeSearch}
                      to={urlWithTrackingParams({
                        baseUrl: `/pages/${page.handle}`,
                        trackingParams: page.trackingParameters,
                        term: term.current,
                      })}
                      title={page.title}
                    />
                  ))}
                </ResultGroup>
                <ResultGroup heading="Articles">
                  {articles.map((article) => (
                    <ResultRow
                      key={article.id}
                      onClick={closeSearch}
                      to={urlWithTrackingParams({
                        baseUrl: `/blogs/${article.blog.handle}/${article.handle}`,
                        trackingParams: article.trackingParameters,
                        term: term.current,
                      })}
                      image={article.image?.url}
                      title={article.title}
                    />
                  ))}
                </ResultGroup>
                {term.current && (
                  <Link
                    onClick={closeSearch}
                    to={`${SEARCH_ENDPOINT}?q=${term.current}`}
                    className="mt-2 inline-flex items-center gap-1 font-mono text-xs uppercase tracking-[0.14em] text-clay"
                  >
                    View all results for <q>{term.current}</q> →
                  </Link>
                )}
              </div>
            );
          }}
        </SearchResultsPredictive>
      </div>
    </div>
  );
}

function ResultGroup({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) {
  const items = Children.toArray(children).filter(Boolean);
  if (!items.length) return null;

  return (
    <div className="mb-5">
      <p className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink/45">
        {heading}
      </p>
      <div className="flex flex-col gap-0.5">{items}</div>
    </div>
  );
}

function ResultRow({
  to,
  onClick,
  image,
  title,
  subtitle,
}: {
  to: string;
  onClick: () => void;
  image?: string;
  title: string;
  subtitle?: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="group flex items-center gap-4 rounded-xl px-2 py-2 transition hover:bg-paper"
    >
      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-paper">
        {image && (
          <Image
            alt={title}
            src={image}
            width={96}
            height={96}
            className="h-full w-full object-cover"
          />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink">{title}</p>
      </div>
      {subtitle && (
        <span className="shrink-0 font-mono text-xs text-ink/50">
          {subtitle}
        </span>
      )}
    </Link>
  );
}

function SearchIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className="shrink-0 text-ink"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function MobileMenuAside({
  header,
  publicStoreDomain,
}: {
  header: PageLayoutProps['header'];
  publicStoreDomain: PageLayoutProps['publicStoreDomain'];
}) {
  return (
    header.menu &&
    header.shop.primaryDomain?.url && (
      <Aside type="mobile" heading="MENU">
        <HeaderMenu
          menu={header.menu}
          viewport="mobile"
          primaryDomainUrl={header.shop.primaryDomain.url}
          publicStoreDomain={publicStoreDomain}
        />
      </Aside>
    )
  );
}
