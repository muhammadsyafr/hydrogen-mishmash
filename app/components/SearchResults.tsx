import {Link} from 'react-router';
import {Image, Money, Pagination} from '@shopify/hydrogen';
import {urlWithTrackingParams, type RegularSearchReturn} from '~/lib/search';

type SearchItems = RegularSearchReturn['result']['items'];
type PartialSearchResult<ItemType extends keyof SearchItems> = Pick<
  SearchItems,
  ItemType
> &
  Pick<RegularSearchReturn, 'term'>;

type SearchResultsProps = RegularSearchReturn & {
  children: (args: SearchItems & {term: string}) => React.ReactNode;
};

export function SearchResults({
  term,
  result,
  children,
}: Omit<SearchResultsProps, 'error' | 'type'>) {
  if (!result?.total) {
    return null;
  }

  return children({...result.items, term});
}

SearchResults.Articles = SearchResultsArticles;
SearchResults.Pages = SearchResultsPages;
SearchResults.Products = SearchResultsProducts;
SearchResults.Empty = SearchResultsEmpty;

function SectionHeading({children}: {children: React.ReactNode}) {
  return (
    <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-ink/50">
      {children}
    </p>
  );
}

function SimpleLinkList({
  items,
}: {
  items: {id: string; to: string; title: string}[];
}) {
  return (
    <div className="flex flex-wrap gap-3">
      {items.map((item) => (
        <Link
          key={item.id}
          prefetch="intent"
          to={item.to}
          className="rounded-full border border-sand px-5 py-2.5 text-sm text-ink transition hover:border-clay hover:text-clay"
        >
          {item.title}
        </Link>
      ))}
    </div>
  );
}

function SearchResultsArticles({
  term,
  articles,
}: PartialSearchResult<'articles'>) {
  if (!articles?.nodes.length) {
    return null;
  }

  return (
    <section className="mb-12">
      <SectionHeading>Articles</SectionHeading>
      <SimpleLinkList
        items={articles.nodes.map((article) => ({
          id: article.id,
          title: article.title,
          to: urlWithTrackingParams({
            baseUrl: `/blogs/${article.handle}`,
            trackingParams: article.trackingParameters,
            term,
          }),
        }))}
      />
    </section>
  );
}

function SearchResultsPages({term, pages}: PartialSearchResult<'pages'>) {
  if (!pages?.nodes.length) {
    return null;
  }

  return (
    <section className="mb-12">
      <SectionHeading>Pages</SectionHeading>
      <SimpleLinkList
        items={pages.nodes.map((page) => ({
          id: page.id,
          title: page.title,
          to: urlWithTrackingParams({
            baseUrl: `/pages/${page.handle}`,
            trackingParams: page.trackingParameters,
            term,
          }),
        }))}
      />
    </section>
  );
}

function SearchResultsProducts({
  term,
  products,
}: PartialSearchResult<'products'>) {
  if (!products?.nodes.length) {
    return null;
  }

  return (
    <section className="mb-12">
      <SectionHeading>Products</SectionHeading>
      <Pagination connection={products}>
        {({nodes, isLoading, NextLink, PreviousLink}) => (
          <div>
            <div className="mb-8 flex justify-center">
              <PreviousLink className="rounded-full border border-sand px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-ink transition hover:border-clay hover:text-clay">
                {isLoading ? 'Loading…' : '↑ Load previous'}
              </PreviousLink>
            </div>
            <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
              {nodes.map((product) => {
                const productUrl = urlWithTrackingParams({
                  baseUrl: `/products/${product.handle}`,
                  trackingParams: product.trackingParameters,
                  term,
                });
                const price = product?.selectedOrFirstAvailableVariant?.price;
                const image = product?.selectedOrFirstAvailableVariant?.image;

                return (
                  <Link
                    key={product.id}
                    prefetch="intent"
                    to={productUrl}
                    className="group block"
                  >
                    <div className="aspect-[3/4] overflow-hidden rounded-2xl bg-paper">
                      {image && (
                        <Image
                          data={image}
                          alt={product.title}
                          sizes="(min-width: 45em) 25vw, 50vw"
                          aspectRatio="3/4"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      )}
                    </div>
                    <div className="mt-3.5 flex items-baseline justify-between gap-3">
                      <h3 className="text-sm font-semibold">
                        {product.title}
                      </h3>
                      {price && (
                        <span className="whitespace-nowrap font-mono text-sm">
                          <Money data={price} />
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
            <div className="mt-8 flex justify-center">
              <NextLink className="rounded-full border border-sand px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-ink transition hover:border-clay hover:text-clay">
                {isLoading ? 'Loading…' : 'Load more ↓'}
              </NextLink>
            </div>
          </div>
        )}
      </Pagination>
    </section>
  );
}

function SearchResultsEmpty() {
  return (
    <div className="py-16 text-center">
      <p className="text-ink/60">No results, try a different search.</p>
      <Link
        to="/collections/all"
        className="mt-6 inline-block rounded-full bg-ink px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-cream transition hover:bg-clay"
      >
        Shop all products
      </Link>
    </div>
  );
}
