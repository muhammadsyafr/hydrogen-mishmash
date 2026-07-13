import {Suspense} from 'react';
import {Await, NavLink, Form} from 'react-router';
import type {FooterQuery, HeaderQuery} from 'storefrontapi.generated';

interface FooterProps {
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  publicStoreDomain: string;
}

const CONTACT_EMAIL = 'hello@mishmash.com';

const SOCIAL_LINKS = [
  {title: 'Instagram', url: 'https://instagram.com'},
  {title: 'Pinterest', url: 'https://pinterest.com'},
  {title: 'TikTok', url: 'https://tiktok.com'},
];

const SHOP_LINKS = [
  {title: 'Shop all', url: '/collections/all'},
  {title: 'About', url: '/pages/about'},
  {title: 'Journal', url: '/blogs/journal'},
];

export function Footer({
  footer: footerPromise,
  header,
  publicStoreDomain,
}: FooterProps) {
  const shopName = 'mishmash';
  const primaryDomainUrl = header?.shop?.primaryDomain?.url;

  return (
    <Suspense>
      <Await resolve={footerPromise}>
        {(footer) => (
          <div className="bg-cream px-4 pb-4 pt-8">
            <footer className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-b from-ink-soft to-ink text-cream">
              {/* warm top hairline + glow for depth */}
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-clay/60 to-transparent" />
              <div className="pointer-events-none absolute -top-40 right-[-10%] -z-0 h-96 w-96 rounded-full bg-clay/10 blur-3xl" />
              <CornerDots />

              <div className="relative z-10 px-8 pt-14 sm:px-14 sm:pt-16">
                {/* Newsletter */}
                <div className="grid gap-8 border-b border-cream/15 pb-12 sm:grid-cols-[1.2fr_1fr] sm:items-start sm:pb-14">
                  <div>
                    <h2 className="font-display text-[clamp(1.75rem,3.4vw,2.75rem)] font-bold leading-[1.05] tracking-tight text-cream">
                      Join the mishmash.
                    </h2>
                    <p className="mt-3 max-w-sm text-sm leading-relaxed text-sand/70">
                      Early access to drops, restock alerts, and 10% off your
                      first order.
                    </p>
                  </div>
                  <Form
                    method="post"
                    action="/"
                    onSubmit={(e) => e.preventDefault()}
                    className="flex w-full max-w-none flex-wrap gap-2.5 sm:mt-1.5"
                  >
                    <input
                      type="email"
                      name="email"
                      required
                      placeholder="you@email.com"
                      className="min-w-[200px] flex-1 rounded-full border border-cream/30 bg-transparent px-5 py-3 text-sm text-cream outline-none placeholder:text-cream/40 focus:border-clay"
                    />
                    <button
                      type="submit"
                      className="rounded-full bg-clay px-7 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-ink transition hover:brightness-105 active:scale-95"
                    >
                      Subscribe
                    </button>
                  </Form>
                </div>

                <div className="flex flex-col gap-12 pt-12 sm:pt-14 lg:flex-row lg:justify-between">
                  {/* Left: contacts */}
                  <div>
                    <h2 className="font-display text-3xl font-light tracking-tight text-cream sm:text-4xl">
                      Contacts
                    </h2>
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="mt-4 inline-flex items-center gap-1 text-clay underline underline-offset-4 transition hover:text-clay-bright"
                    >
                      {CONTACT_EMAIL}
                      <Arrow />
                    </a>
                    <p className="mt-6 max-w-xs text-sm leading-relaxed text-sand/70">
                      Everyday streetwear, made to be worn any way. No rules,
                      no matching sets.
                    </p>
                  </div>

                  {/* Right: copyright + link groups */}
                  <div className="flex flex-col items-start gap-8 lg:items-end">
                    <span className="text-sm text-sand/60">
                      © {new Date().getFullYear()} {shopName}
                    </span>

                    <div className="grid grid-cols-2 gap-x-12 gap-y-8 sm:flex sm:gap-14">
                      <LinkColumn heading="Shop" links={SHOP_LINKS} />
                      <SocialColumn />
                      <LegalColumn
                        menu={footer?.menu}
                        primaryDomainUrl={primaryDomainUrl}
                        publicStoreDomain={publicStoreDomain}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Oversized warm ghost wordmark, clipped by the card */}
              <div
                aria-hidden="true"
                className="pointer-events-none relative z-0 -mb-[0.14em] mt-4 select-none text-center font-display font-semibold lowercase leading-[0.8] tracking-tight text-clay/[0.08]"
                style={{fontSize: 'clamp(6rem, 26vw, 26rem)'}}
              >
                {shopName.toLowerCase()}
              </div>
            </footer>
          </div>
        )}
      </Await>
    </Suspense>
  );
}

function LinkColumn({
  heading,
  links,
}: {
  heading: string;
  links: {title: string; url: string}[];
}) {
  return (
    <div className="flex flex-col gap-3 lg:items-end">
      <ColumnHeading>{heading}</ColumnHeading>
      {links.map((item) => (
        <NavLink
          key={item.url}
          to={item.url}
          prefetch="intent"
          className="text-sm text-sand/90 transition hover:text-clay"
        >
          {item.title}
        </NavLink>
      ))}
    </div>
  );
}

function SocialColumn() {
  return (
    <div className="flex flex-col gap-3 lg:items-end">
      <ColumnHeading>Follow</ColumnHeading>
      {SOCIAL_LINKS.map((item) => (
        <a
          key={item.url}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm text-sand/90 transition hover:text-clay"
        >
          {item.title}
          <Arrow />
        </a>
      ))}
    </div>
  );
}

function LegalColumn({
  menu,
  primaryDomainUrl,
  publicStoreDomain,
}: {
  menu: FooterQuery['menu'];
  primaryDomainUrl: string | undefined;
  publicStoreDomain: string;
}) {
  const items = (menu || FALLBACK_FOOTER_MENU).items;

  return (
    <div className="flex flex-col gap-3 lg:items-end">
      <ColumnHeading>Legal</ColumnHeading>
      {items.map((item) => {
        if (!item.url) return null;
        // if the url is internal, we strip the domain
        const url =
          item.url.includes('myshopify.com') ||
          item.url.includes(publicStoreDomain) ||
          (primaryDomainUrl && item.url.includes(primaryDomainUrl))
            ? new URL(item.url).pathname
            : item.url;
        const isExternal = !url.startsWith('/');
        return isExternal ? (
          <a
            href={url}
            key={item.id}
            rel="noopener noreferrer"
            target="_blank"
            className="text-sm text-sand/60 transition hover:text-clay"
          >
            {item.title}
          </a>
        ) : (
          <NavLink
            end
            key={item.id}
            prefetch="intent"
            to={url}
            className="text-sm text-sand/60 transition hover:text-clay"
          >
            {item.title}
          </NavLink>
        );
      })}
    </div>
  );
}

function ColumnHeading({children}: {children: React.ReactNode}) {
  return (
    <span className="font-mono text-xs uppercase tracking-[0.2em] text-moss">
      {children}
    </span>
  );
}

function CornerDots() {
  const dot =
    'absolute h-2.5 w-2.5 rounded-full bg-sand/25 ring-1 ring-inset ring-cream/10';
  return (
    <>
      <span className={`${dot} left-5 top-5`} />
      <span className={`${dot} right-5 top-5`} />
      <span className={`${dot} bottom-5 left-5`} />
      <span className={`${dot} bottom-5 right-5`} />
    </>
  );
}

function Arrow() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

const FALLBACK_FOOTER_MENU = {
  id: 'gid://shopify/Menu/199655620664',
  items: [
    {
      id: 'gid://shopify/MenuItem/461633060920',
      resourceId: 'gid://shopify/ShopPolicy/23358046264',
      tags: [],
      title: 'Privacy Policy',
      type: 'SHOP_POLICY',
      url: '/policies/privacy-policy',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461633126456',
      resourceId: 'gid://shopify/ShopPolicy/23358111800',
      tags: [],
      title: 'Shipping Policy',
      type: 'SHOP_POLICY',
      url: '/policies/shipping-policy',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461633159224',
      resourceId: 'gid://shopify/ShopPolicy/23358079032',
      tags: [],
      title: 'Terms of Service',
      type: 'SHOP_POLICY',
      url: '/policies/terms-of-service',
      items: [],
    },
  ],
};
