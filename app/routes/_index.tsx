import {Await, useLoaderData, Link, Form} from 'react-router';
import type {Route} from './+types/_index';
import {Suspense} from 'react';
import {Image, Money} from '@shopify/hydrogen';
import type {
  HomepageCollectionsQuery,
  RecommendedProductsQuery,
} from 'storefrontapi.generated';
export const meta: Route.MetaFunction = () => {
  return [
    {title: 'mishmash — stationery obsessed'},
    {
      name: 'description',
      content:
        'Notebooks and accessories for perfectionists at heart. Designed in Portugal.',
    },
  ];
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
async function loadCriticalData({context}: Route.LoaderArgs) {
  const [{collections}] = await Promise.all([
    context.storefront.query(HOMEPAGE_COLLECTIONS_QUERY),
    // Add other queries here, so that they are loaded in parallel
  ]);

  return {
    isShopLinked: Boolean(context.env.PUBLIC_STORE_DOMAIN),
    collections: collections.nodes,
  };
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: Route.LoaderArgs) {
  const recommendedProducts = context.storefront
    .query(RECOMMENDED_PRODUCTS_QUERY)
    .catch((error: Error) => {
      // Log query errors, but don't throw them so the page can still render
      console.error(error);
      return null;
    });

  return {
    recommendedProducts,
  };
}

export default function Homepage() {
  const data = useLoaderData<typeof loader>();
  const [hero, ...rest] = data.collections;

  return (
    <div className="bg-cream text-ink">
      <Hero collection={hero} />
      <NewArrivals products={data.recommendedProducts} />
      <CollectionGrid collections={rest} />
      <BrandStory />
      <Newsletter />
    </div>
  );
}

function CornerDots() {
  const dot =
    'absolute h-2.5 w-2.5 rounded-full bg-sand/30 ring-1 ring-inset ring-cream/10';
  return (
    <>
      <span className={`${dot} left-5 top-5`} />
      <span className={`${dot} right-5 top-5`} />
      <span className={`${dot} bottom-5 left-5`} />
      <span className={`${dot} bottom-5 right-5`} />
    </>
  );
}

function Hero({
  collection,
}: {
  collection?: HomepageCollectionsQuery['collections']['nodes'][number];
}) {
  if (!collection) return null;
  const image = collection.image;

  return (
    <section className="px-4 pt-4">
      <div className="relative isolate flex min-h-[84vh] items-end overflow-hidden rounded-[2rem] bg-ink">
        {image ? (
          <Image
            data={image}
            sizes="100vw"
            loading="eager"
            className="absolute inset-0 -z-20 h-full w-full object-cover [filter:sepia(0.22)_saturate(1.15)_contrast(1.02)]"
            alt={image.altText || collection.title}
          />
        ) : (
          <div className="absolute inset-0 -z-20 bg-sand" />
        )}
        {/* warm color wash — unifies the cold photo with the cream/clay palette */}
        <div className="absolute inset-0 -z-10 bg-clay/25 mix-blend-multiply" />
        {/* warm dark gradients for text legibility */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/90 via-ink/45 to-ink/10" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/70 via-ink/10 to-transparent" />
        <CornerDots />

        <div className="relative w-full max-w-xl px-8 pb-14 sm:px-14 sm:pb-16">
          <p className="mb-5 inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-clay-bright">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-clay-bright" />
            New in · {collection.title}
          </p>
          <h1 className="text-4xl font-light leading-[1.02] text-cream sm:text-6xl">
            Made to be used,
            <br />
            not just admired.
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-cream/85">
            Notebooks and tools from our studio in Portugal — for people
            who&apos;re obsessed with the details, just like us.
          </p>

          <div className="mt-6 flex items-center gap-2.5 text-sm text-cream/80">
            <span className="tracking-[0.15em] text-clay-bright">★★★★★</span>
            <span>Loved by 10,000+ writers &amp; makers</span>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to={`/collections/${collection.handle}`}
              className="rounded-full bg-clay px-8 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-cream transition hover:bg-clay-bright"
            >
              Shop the collection
            </Link>
            <Link
              to="/collections/all"
              className="rounded-full border border-cream/40 px-8 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-cream transition hover:border-cream hover:bg-cream/10"
            >
              Explore all
            </Link>
          </div>

          {/* trust chips — self-contained, aligned with the content column */}
          <ul className="mt-8 flex flex-wrap gap-2">
            {[
              'Designed in Portugal',
              'Free EU shipping over €100',
              'Stocked in 100+ stores',
            ].map((item) => (
              <li
                key={item}
                className="rounded-full border border-cream/20 bg-cream/5 px-3.5 py-1.5 text-[0.68rem] uppercase tracking-[0.14em] text-cream/80 backdrop-blur-sm"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function NewArrivals({
  products,
}: {
  products: Promise<RecommendedProductsQuery | null>;
}) {
  return (
    <section className="px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-6xl rounded-[2rem] bg-[#faf7f0] px-6 py-16 ring-1 ring-sand/30 sm:px-12 sm:py-20">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="mb-2 text-xs uppercase tracking-[0.22em] text-moss">
              Just landed
            </p>
            <h2 className="text-2xl font-light sm:text-3xl">New arrivals</h2>
          </div>
          <Link
            to="/collections/all"
            className="text-xs uppercase tracking-[0.18em] text-ink/50 underline-offset-4 transition hover:text-clay hover:underline"
          >
            View all
          </Link>
        </div>
        <Suspense fallback={<ProductGridSkeleton />}>
          <Await resolve={products}>
            {(response) => (
              <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-4">
                {response
                  ? response.products.nodes.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))
                  : null}
              </div>
            )}
          </Await>
        </Suspense>
      </div>
    </section>
  );
}

function ProductCard({
  product,
}: {
  product: RecommendedProductsQuery['products']['nodes'][number];
}) {
  return (
    <Link to={`/products/${product.handle}`} className="group block">
      <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-[#faf7f0]">
        {product.featuredImage && (
          <Image
            data={product.featuredImage}
            sizes="(min-width: 45em) 25vw, 50vw"
            aspectRatio="4/5"
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            alt={product.featuredImage.altText || product.title}
          />
        )}
      </div>
      <h3 className="mt-4 text-sm text-ink">{product.title}</h3>
      <div className="mt-1 text-sm text-ink/55">
        <Money data={product.priceRange.minVariantPrice} />
      </div>
    </Link>
  );
}

function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-4">
      {Array.from({length: 4}).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[4/5] rounded-2xl bg-paper" />
          <div className="mt-4 h-3 w-3/4 bg-paper" />
          <div className="mt-2 h-3 w-1/3 bg-paper" />
        </div>
      ))}
    </div>
  );
}

function CollectionGrid({
  collections,
}: {
  collections: HomepageCollectionsQuery['collections']['nodes'];
}) {
  const withImages = collections.filter((c) => c.image).slice(0, 3);
  if (!withImages.length) return null;

  return (
    <section className="mx-auto max-w-6xl px-6 pb-20 sm:pb-28">
      <div className="grid gap-6 md:grid-cols-3">
        {withImages.map((collection) => (
          <Link
            key={collection.id}
            to={`/collections/${collection.handle}`}
            className="group relative isolate flex aspect-[3/4] items-end overflow-hidden rounded-[1.5rem] bg-paper"
          >
            {collection.image && (
              <Image
                data={collection.image}
                sizes="(min-width: 45em) 33vw, 100vw"
                aspectRatio="3/4"
                loading="lazy"
                className="absolute inset-0 -z-10 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                alt={collection.image.altText || collection.title}
              />
            )}
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/55 to-transparent" />
            <div className="p-6">
              <h3 className="text-xl font-light text-cream">
                {collection.title}
              </h3>
              <span className="mt-2 inline-block text-xs uppercase tracking-[0.2em] text-cream/80">
                Shop now →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function BrandStory() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-20 text-center sm:py-28">
      <p className="mb-4 text-xs uppercase tracking-[0.22em] text-moss">
        Our story
      </p>
      <p className="text-2xl font-light leading-relaxed text-ink sm:text-3xl">
        We&apos;re stationery obsessed and perfectionists at heart. Every
        notebook is <span className="text-clay">designed in Portugal</span> and
        made to be used, not just admired — now stocked in 100+ stores worldwide.
      </p>
    </section>
  );
}

function Newsletter() {
  return (
    <section className="px-4 pb-4">
      <div className="mx-auto max-w-6xl rounded-[2rem] bg-paper px-6 py-20 text-center sm:py-24">
        <h2 className="text-2xl font-light sm:text-3xl">
          Get 15% off your first order
        </h2>
        <p className="mt-3 text-ink/60">
          Join the list for new arrivals, restocks and studio notes.
        </p>
        <Form
          method="post"
          action="/"
          className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
          onSubmit={(e) => e.preventDefault()}
        >
          <input
            type="email"
            name="email"
            required
            placeholder="Email address"
            className="flex-1 rounded-full border border-sand bg-cream px-5 py-3 text-sm outline-none placeholder:text-ink/40 focus:border-clay"
          />
          <button
            type="submit"
            className="rounded-full bg-ink px-8 py-3 text-xs font-medium uppercase tracking-[0.2em] text-cream transition hover:bg-clay"
          >
            Subscribe
          </button>
        </Form>
      </div>
    </section>
  );
}

const HOMEPAGE_COLLECTIONS_QUERY = `#graphql
  fragment HomepageCollection on Collection {
    id
    title
    handle
    image {
      id
      url
      altText
      width
      height
    }
  }
  query HomepageCollections($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    collections(first: 6, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        ...HomepageCollection
      }
    }
  }
` as const;

const RECOMMENDED_PRODUCTS_QUERY = `#graphql
  fragment RecommendedProduct on Product {
    id
    title
    handle
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    featuredImage {
      id
      url
      altText
      width
      height
    }
  }
  query RecommendedProducts ($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    products(first: 8, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        ...RecommendedProduct
      }
    }
  }
` as const;
