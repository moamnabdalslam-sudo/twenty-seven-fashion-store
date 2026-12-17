# Twenty Seven — Demo Fashion Store

A responsive static fashion storefront for the supplied product reference.

## Pages
- `index.html` — homepage / first drop
- `product.html` — product page with color and size selection
- `checkout.html` — delivery details and order review
- `thank-you.html` — confirmation page showing the completed demo order

## Run locally
Open `index.html` in a modern browser. For a local web server, run `python -m http.server 8000` from this folder and open `http://localhost:8000`.

## Product
- Product: Twenty Seven Classic Sweatpants
- Product ID: 62234
- Price: 1,075 EGP
- Colors: Black, Grey, Brown
- Product photos: Black and Grey supplied as screenshots. Brown has a placeholder because its product photo was not supplied.
- Size choices (S, M, L, XL, XXL) are provisional until actual sizes are confirmed.

## Demo purchase flow
1. Select a color and size on `product.html`.
2. Click **ADD TO BAG**.
3. In the cart drawer, click **INITIATE CHECKOUT**.
4. Complete the required contact and delivery fields on `checkout.html`.
5. Click **PURCHASE** to create a simulated order and open `thank-you.html`.

## Important limitations
- The cart and last demo order are stored in the current browser using `localStorage`.
- The purchase is simulated only. No payment is processed, no seller receives an order, and no inventory is updated.
- Customer details entered on checkout are saved only in this browser's local storage as part of the demo order.
- No Google Tag Manager, Google Analytics, pixels, or tracking code has been added.
