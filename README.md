# Shopify e-handel

Inlämningsuppgift i Utveckling mot e-handelsplattformar.

Sidan ligger på https://fsu25d.myshopify.com

Butiken kör ett eget tema i liquid, html, css och js och produkterna ligger i shopify admin.

Google analytics 4 är kopplat via google tag manager (`GTM-K6P6RSCD`) och skickar `view_item`, `add_to_cart`, `view_cart` och `begin_checkout` via `dataLayer`.

I headern finns en valutaväxlare för SEK, EUR och USD som hämtar kurser från frankfurter och cachar dem i en timme i `localStorage`. Funkar inte api:et visas priserna i SEK.
