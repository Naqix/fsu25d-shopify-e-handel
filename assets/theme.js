window.dataLayer = window.dataLayer || [];

document.addEventListener('DOMContentLoaded', function() {
  const productPage = document.querySelector('.product-page');
  if (!productPage) return;

  const id = productPage.dataset.productId;
  const title = productPage.dataset.productTitle;
  const price = Number(productPage.dataset.productPrice);
  const currency = productPage.dataset.currency;

  window.dataLayer.push({
    event: 'view_item',
    ecommerce: {
      currency: currency,
      value: price,
      items: [{ item_id: id, item_name: title, price: price, quantity: 1 }]
    }
  });

  const form = productPage.querySelector('.product-form');
  if (!form) return;

  form.addEventListener('submit', function() {
    const variantSelect = form.querySelector('.variant-select');
    const selectedOption = variantSelect && variantSelect.options[variantSelect.selectedIndex];
    const itemName = selectedOption ? title + ' - ' + selectedOption.text.trim() : title;

    window.dataLayer.push({
      event: 'add_to_cart',
      ecommerce: {
        currency: currency,
        value: price,
        items: [{ item_id: id, item_name: itemName, price: price, quantity: 1 }]
      }
    });
  });
});
