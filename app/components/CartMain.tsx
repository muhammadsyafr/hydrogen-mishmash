import {useOptimisticCart} from '@shopify/hydrogen';
import {Link} from 'react-router';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {CartLineItem, type CartLine} from '~/components/CartLineItem';
import {CartSummary} from './CartSummary';

export type CartLayout = 'page' | 'aside';

export type CartMainProps = {
  cart: CartApiQueryFragment | null;
  layout: CartLayout;
};

export type LineItemChildrenMap = {[parentId: string]: CartLine[]};
/** Returns a map of all line items and their children. */
function getLineItemChildrenMap(lines: CartLine[]): LineItemChildrenMap {
  const children: LineItemChildrenMap = {};
  for (const line of lines) {
    if ('parentRelationship' in line && line.parentRelationship?.parent) {
      const parentId = line.parentRelationship.parent.id;
      if (!children[parentId]) children[parentId] = [];
      children[parentId].push(line);
    }
    if ('lineComponents' in line) {
      const lineChildren = getLineItemChildrenMap(line.lineComponents);
      for (const [parentId, childIds] of Object.entries(lineChildren)) {
        if (!children[parentId]) children[parentId] = [];
        children[parentId].push(...childIds);
      }
    }
  }
  return children;
}
/**
 * The main cart component that displays the cart items and summary.
 * It is used by both the /cart route and the cart aside dialog.
 */
export function CartMain({layout, cart: originalCart}: CartMainProps) {
  // The useOptimisticCart hook applies pending actions to the cart
  // so the user immediately sees feedback when they modify the cart.
  const cart = useOptimisticCart(originalCart);

  const cartHasItems = cart?.totalQuantity ? cart.totalQuantity > 0 : false;
  const childrenMap = getLineItemChildrenMap(cart?.lines?.nodes ?? []);

  const lines = (
    <ul aria-labelledby="cart-lines">
      {(cart?.lines?.nodes ?? []).map((line) => {
        // we do not render non-parent lines at the root of the cart
        if ('parentRelationship' in line && line.parentRelationship?.parent) {
          return null;
        }
        return (
          <CartLineItem
            key={line.id}
            line={line}
            layout={layout}
            childrenMap={childrenMap}
          />
        );
      })}
    </ul>
  );

  if (layout === 'aside') {
    return (
      <section className="flex h-full flex-col" aria-label="Cart drawer">
        <p id="cart-lines" className="sr-only">
          Line items
        </p>
        {cartHasItems ? (
          <>
            <div className="flex-1 overflow-y-auto px-5">{lines}</div>
            <CartSummary cart={cart} layout={layout} />
          </>
        ) : (
          <CartEmpty layout={layout} />
        )}
      </section>
    );
  }

  return (
    <section className="cart-details" aria-label="Cart page">
      <p id="cart-lines" className="sr-only">
        Line items
      </p>
      {cartHasItems ? (
        <>
          {lines}
          <CartSummary cart={cart} layout={layout} />
        </>
      ) : (
        <CartEmpty layout={layout} />
      )}
    </section>
  );
}

function CartEmpty({layout}: {layout?: CartMainProps['layout']}) {
  const {close} = useAside();
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
      <p className="max-w-xs text-sm text-ink/60">
        Looks like you haven&rsquo;t added anything yet — let&rsquo;s get you
        started.
      </p>
      <Link
        to="/collections"
        onClick={close}
        prefetch="viewport"
        className="rounded-full bg-ink px-7 py-3 text-xs font-medium uppercase tracking-[0.18em] text-cream transition hover:bg-clay"
      >
        Continue shopping →
      </Link>
    </div>
  );
}
