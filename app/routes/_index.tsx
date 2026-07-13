import {Await, useLoaderData, Link} from 'react-router';
import type {Route} from './+types/_index';
import {Suspense} from 'react';
import {Image, Money} from '@shopify/hydrogen';
import type {
  HomepageCollectionsQuery,
  RecommendedProductsQuery,
} from 'storefrontapi.generated';
import heroFallback from '~/assets/fallbacks/hero.jpg';
import topsFallback from '~/assets/fallbacks/category-tops.jpg';
import bottomsFallback from '~/assets/fallbacks/category-bottoms.jpg';
import outerwearFallback from '~/assets/fallbacks/category-outerwear.jpg';
import accessoriesFallback from '~/assets/fallbacks/category-accessories.jpg';
import {Reveal} from '~/components/Reveal';

const FALLBACK_HERO_IMAGE = heroFallback;
const FALLBACK_CATEGORIES = [
  {label: 'Tops', src: topsFallback},
  {label: 'Bottoms', src: bottomsFallback},
  {label: 'Outerwear', src: outerwearFallback},
  {label: 'Accessories', src: accessoriesFallback},
];
export const meta: Route.MetaFunction = () => {
  return [
    {title: 'mishmash — mix. match. mishmash.'},
    {
      name: 'description',
      content:
        'Everyday streetwear, made to be worn any way. No rules, no matching sets — just pieces that work however you put them together.',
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
  const [hero, ...rest]: HomepageCollectionsQuery['collections']['nodes'] =
    data.collections;
  const withImages = rest.filter(
    (c: HomepageCollectionsQuery['collections']['nodes'][number]) =>
      c.image,
  );
  const categories = withImages.slice(0, 4);

  return (
    <div className="bg-cream text-ink">
      <Hero collection={hero} />
      <Categories collections={categories} />
      <Featured products={data.recommendedProducts} />
      <JustLanded products={data.recommendedProducts} />
      <Lookbook products={data.recommendedProducts} />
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
      <Reveal className="relative isolate flex min-h-[84vh] items-end overflow-hidden rounded-[2rem] bg-ink">
        {image ? (
          <Image
            data={image}
            sizes="100vw"
            loading="eager"
            className="absolute inset-0 -z-20 h-full w-full object-cover"
            alt={image.altText || collection.title}
          />
        ) : (
          <img
            src={FALLBACK_HERO_IMAGE}
            loading="eager"
            className="absolute inset-0 -z-20 h-full w-full object-cover"
            alt=""
          />
        )}
        {/* scrim for text legibility */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/90 via-ink/40 to-ink/10" />
        <CornerDots />

        {/* top row */}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between px-7 py-7">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-cream/85">
            Autumn 2026 — Volume 07
          </p>
          <span className="rounded-full bg-clay px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-ink">
            New in · {collection.title}
          </span>
        </div>

        <div className="relative w-full px-8 pb-10 sm:px-10">
          <div className="grid gap-8 sm:grid-cols-[1fr_auto] sm:items-end sm:gap-10">
            <div>
              <h1 className="font-display text-[clamp(3rem,9vw,8.625rem)] font-extrabold leading-[0.9] tracking-tight text-cream">
                Mix. Match.
                <br />
                <span className="relative inline-block">
                  <span className="absolute inset-x-0 bottom-[0.11em] z-0 h-[0.15em] bg-clay" />
                  <span className="relative z-10">Mishmash.</span>
                </span>
              </h1>
            </div>
            <div className="max-w-sm pb-1">
              <p className="text-base leading-relaxed text-cream/85">
                Everyday streetwear, made to be worn any way. No rules, no
                matching sets — just pieces that work however you put them
                together.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to={`/collections/${collection.handle}`}
                  className="rounded-full bg-cream px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-ink transition hover:bg-white active:scale-95"
                >
                  Shop the collection
                </Link>
                <Link
                  to="#lookbook"
                  className="rounded-full border border-cream/45 px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-cream transition hover:border-cream hover:bg-cream/10 active:scale-95"
                >
                  Lookbook
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Reveal>

      {/* meta strip */}
      <Reveal
        delay={120}
        className="flex flex-wrap justify-between gap-4 px-3 pt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ink/55"
      >
        <span>Free shipping over $75</span>
        <span>30-day easy returns</span>
        <span>Limited runs · restocked rarely</span>
        <span>Designed in-house</span>
      </Reveal>
    </section>
  );
}

function Categories({
  collections,
}: {
  collections: HomepageCollectionsQuery['collections']['nodes'];
}) {
  const tiles =
    collections.length > 0
      ? collections.map((collection) => ({
          key: collection.id,
          to: `/collections/${collection.handle}`,
          label: collection.title,
          image: (
            <Image
              data={collection.image!}
              sizes="(min-width: 45em) 25vw, 50vw"
              aspectRatio="3/4"
              loading="lazy"
              className="absolute inset-0 -z-10 h-full w-full object-cover transition duration-500 group-hover:scale-105"
              alt={collection.image!.altText || collection.title}
            />
          ),
        }))
      : FALLBACK_CATEGORIES.map((c) => ({
          key: c.label,
          to: '/collections/all',
          label: c.label,
          image: (
            <img
              src={c.src}
              loading="lazy"
              className="absolute inset-0 -z-10 h-full w-full object-cover transition duration-500 group-hover:scale-105"
              alt=""
            />
          ),
        }));

  return (
    <section className="mx-auto max-w-6xl px-6 py-14">
      <Reveal className="mb-6 flex items-baseline justify-between">
        <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Shop by category
        </h2>
        <Link
          to="/collections/all"
          className="font-mono text-xs uppercase tracking-[0.14em] text-ink/60 transition hover:text-clay"
        >
          View all →
        </Link>
      </Reveal>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {tiles.map((tile, i) => (
          <Reveal key={tile.key} delay={i * 80}>
            <Link
              to={tile.to}
              className="group relative isolate block aspect-[3/4] overflow-hidden rounded-2xl bg-paper"
            >
              {tile.image}
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/55 to-transparent" />
              <span className="absolute right-4 top-3.5 font-mono text-xs text-cream/85">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="absolute bottom-4 left-4 font-display text-xl font-bold text-cream">
                {tile.label}
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Featured({
  products,
}: {
  products: Promise<RecommendedProductsQuery | null>;
}) {
  return (
    <section id="featured" className="mx-auto max-w-6xl px-6 py-14">
      <Reveal className="mb-6 flex items-baseline justify-between">
        <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Featured
        </h2>
        <Link
          to="/collections/all"
          className="font-mono text-xs uppercase tracking-[0.14em] text-ink/60 transition hover:text-clay"
        >
          All products →
        </Link>
      </Reveal>
      <Suspense fallback={<ProductGridSkeleton />}>
        <Await resolve={products}>
          {(response) => {
            const items = response?.products.nodes.slice(0, 4) ?? [];
            if (!items.length) return null;
            return (
              <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
                {items.map((product, i) => (
                  <Reveal key={product.id} delay={i * 80}>
                    <ProductCard product={product} />
                  </Reveal>
                ))}
              </div>
            );
          }}
        </Await>
      </Suspense>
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
      <div className="aspect-[3/4] overflow-hidden rounded-2xl bg-paper">
        {product.featuredImage && (
          <Image
            data={product.featuredImage}
            sizes="(min-width: 45em) 25vw, 50vw"
            aspectRatio="3/4"
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            alt={product.featuredImage.altText || product.title}
          />
        )}
      </div>
      <div className="mt-3.5 flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-semibold">{product.title}</h3>
        <span className="whitespace-nowrap font-mono text-sm">
          <Money data={product.priceRange.minVariantPrice} />
        </span>
      </div>
    </Link>
  );
}

function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
      {Array.from({length: 4}).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[3/4] rounded-2xl bg-paper" />
          <div className="mt-3.5 h-3 w-3/4 bg-paper" />
          <div className="mt-2 h-3 w-1/3 bg-paper" />
        </div>
      ))}
    </div>
  );
}

function JustLanded({
  products,
}: {
  products: Promise<RecommendedProductsQuery | null>;
}) {
  return (
    <section className="mt-4 bg-ink text-cream">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <Reveal>
            <p className="mb-5 font-mono text-xs uppercase tracking-[0.2em] text-clay">
              Just landed
            </p>
            <h2 className="font-display text-[clamp(2.25rem,6vw,4.5rem)] font-extrabold leading-[0.94] tracking-tight">
              New &amp;
              <br />
              restocked
            </h2>
            <p className="mt-6 max-w-sm text-base leading-relaxed text-cream/68">
              Fresh pieces built to layer. Limited runs — once a size is
              gone, it&apos;s gone.
            </p>
            <Link
              to="/collections/all"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-clay px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-ink transition hover:brightness-105 active:scale-95"
            >
              Shop new arrivals →
            </Link>
          </Reveal>
          <Suspense fallback={null}>
            <Await resolve={products}>
              {(response) => {
                const items = response?.products.nodes.slice(4, 7) ?? [];
                if (!items.length) return null;
                return (
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {items.map((product, i) => (
                      <Reveal key={product.id} delay={i * 80}>
                        <Link
                          to={`/products/${product.handle}`}
                          className="group relative block aspect-[3/4] overflow-hidden rounded-2xl bg-ink-soft"
                        >
                          {product.featuredImage && (
                            <Image
                              data={product.featuredImage}
                              sizes="(min-width: 45em) 16vw, 50vw"
                              aspectRatio="3/4"
                              loading="lazy"
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                              alt={
                                product.featuredImage.altText || product.title
                              }
                            />
                          )}
                        </Link>
                        <div className="mt-3 flex items-baseline justify-between gap-2">
                          <span className="text-sm font-semibold">
                            {product.title}
                          </span>
                          <span className="whitespace-nowrap font-mono text-[13px] text-clay">
                            <Money data={product.priceRange.minVariantPrice} />
                          </span>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                );
              }}
            </Await>
          </Suspense>
        </div>
      </div>
    </section>
  );
}

function Lookbook({
  products,
}: {
  products: Promise<RecommendedProductsQuery | null>;
}) {
  return (
    <section id="lookbook" className="mx-auto max-w-6xl px-6 py-20">
      <Reveal className="mb-7 max-w-xl">
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-ink/60">
          Lookbook
        </p>
        <h2 className="font-display text-[clamp(1.75rem,4.5vw,3.25rem)] font-bold leading-[1.02] tracking-tight">
          Worn however you want it.
        </h2>
      </Reveal>
      <Suspense fallback={null}>
        <Await resolve={products}>
          {(response) => {
            const items = response?.products.nodes.slice(7, 9) ?? [];
            if (!items.length) return null;
            return (
              <div className="grid gap-5 sm:grid-cols-2">
                {items.map((product, i) => (
                  <Reveal key={product.id} delay={i * 100}>
                    <Link
                      to={`/products/${product.handle}`}
                      className="group relative isolate block aspect-[4/5] overflow-hidden rounded-2xl bg-paper"
                    >
                      {product.featuredImage && (
                        <Image
                          data={product.featuredImage}
                          sizes="(min-width: 45em) 50vw, 100vw"
                          aspectRatio="4/5"
                          loading="lazy"
                          className="absolute inset-0 -z-10 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          alt={product.featuredImage.altText || product.title}
                        />
                      )}
                      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/55 to-transparent" />
                      <div className="absolute bottom-6 left-6">
                        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-cream/80">
                          Shop the piece
                        </p>
                        <p className="mt-1 font-display text-2xl font-bold text-cream">
                          {product.title}
                        </p>
                      </div>
                    </Link>
                  </Reveal>
                ))}
              </div>
            );
          }}
        </Await>
      </Suspense>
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
    collections(first: 8, sortKey: UPDATED_AT, reverse: true) {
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
    products(first: 10, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        ...RecommendedProduct
      }
    }
  }
` as const;
