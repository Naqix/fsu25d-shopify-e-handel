window.dataLayer = window.dataLayer || [];

document.addEventListener('DOMContentLoaded', function() {
  const productPage = document.querySelector('.product-page');
  if (productPage) {
    const id = productPage.dataset.productId;
    const title = productPage.dataset.productTitle;
    let price = Number(productPage.dataset.productPrice);
    const currency = productPage.dataset.currency;
    const priceEl = productPage.querySelector('.product-price');
    const form = productPage.querySelector('.product-form');
    const variantSelect = form && form.querySelector('.variant-select');

    window.dataLayer.push({
      event: 'view_item',
      ecommerce: {
        currency: currency,
        value: price,
        items: [{ item_id: id, item_name: title, price: price, quantity: 1 }]
      }
    });

    if (variantSelect) {
      variantSelect.addEventListener('change', function() {
        const selectedOption = variantSelect.options[variantSelect.selectedIndex];
        if (!selectedOption) return;

        if (selectedOption.dataset.price) {
          price = Number(selectedOption.dataset.price);
        }

        if (priceEl && selectedOption.dataset.basePrice) {
          priceEl.dataset.basePrice = selectedOption.dataset.basePrice;
          if (window.refreshCurrencyPrices) {
            window.refreshCurrencyPrices();
          }
        }
      });
    }

    if (form) {
      form.addEventListener('submit', function() {
        const selectedOption = variantSelect && variantSelect.options[variantSelect.selectedIndex];
        const variantLabel = selectedOption
          ? selectedOption.dataset.variantTitle || selectedOption.text.trim()
          : '';
        const itemName = variantLabel ? title + ' - ' + variantLabel : title;
        const itemPrice = selectedOption && selectedOption.dataset.price
          ? Number(selectedOption.dataset.price)
          : price;

        window.dataLayer.push({
          event: 'add_to_cart',
          ecommerce: {
            currency: currency,
            value: itemPrice,
            items: [{ item_id: id, item_name: itemName, price: itemPrice, quantity: 1 }]
          }
        });
      });
    }
  }

  const cartPage = document.querySelector('.cart-page');
  if (cartPage) {
    const cartForm = cartPage.querySelector('.cart-form');
    if (cartForm) {
      const currency = cartPage.dataset.currency;
      const value = Number(cartPage.dataset.cartTotal || 0);
      const items = Array.from(cartForm.querySelectorAll('.cart-item')).map(function(itemEl) {
        return {
          item_id: itemEl.dataset.itemId,
          item_name: itemEl.dataset.itemName,
          price: Number(itemEl.dataset.itemPrice || 0),
          quantity: Number(itemEl.dataset.itemQuantity || 1)
        };
      });

      window.dataLayer.push({
        event: 'view_cart',
        ecommerce: {
          currency: currency,
          value: value,
          items: items
        }
      });

      cartForm.addEventListener('submit', function(event) {
        if (event.submitter && event.submitter.name === 'checkout') {
          window.dataLayer.push({
            event: 'begin_checkout',
            ecommerce: {
              currency: currency,
              value: value,
              items: items
            }
          });
        }
      });
    }
  }
});
