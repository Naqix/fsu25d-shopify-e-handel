document.addEventListener('DOMContentLoaded', function() {
  const select = document.getElementById('currency-select');
  if (!select) return;

  const statusEl = document.getElementById('currency-status');
  const baseCurrency = (document.body.dataset.baseCurrency || 'SEK').toUpperCase();
  const storageKey = 'selected_currency';
  const cacheKey = 'currency_rates_' + baseCurrency;
  const cacheTtl = 3600000;

  const hasBaseOption = Array.from(select.options).some(function(option) {
    return option.value === baseCurrency;
  });
  if (!hasBaseOption) {
    const baseOption = document.createElement('option');
    baseOption.value = baseCurrency;
    baseOption.textContent = baseCurrency;
    select.prepend(baseOption);
  }

  function cacheElement(el) {
    if (el.dataset.originalPrice === undefined) {
      el.dataset.originalPrice = el.textContent;
      el.dataset.originalBasePrice = el.dataset.basePrice;
    }
  }

  function formatPrice(amount, currency) {
    return new Intl.NumberFormat('sv-SE', {
      style: 'currency',
      currency: currency
    }).format(amount);
  }

  function setElementText(el, formatted) {
    if (el.tagName === 'OPTION' && el.dataset.variantTitle !== undefined) {
      el.textContent = el.dataset.variantTitle + ' - ' + formatted;
    } else {
      el.textContent = formatted;
    }
  }

  function restoreOriginalPrices() {
    document.querySelectorAll('[data-base-price]').forEach(function(el) {
      cacheElement(el);
      if (el.dataset.basePrice !== el.dataset.originalBasePrice) {
        const amount = Number(el.dataset.basePrice) / 100;
        if (!Number.isNaN(amount)) {
          setElementText(el, formatPrice(amount, baseCurrency));
        }
      } else {
        el.textContent = el.dataset.originalPrice;
      }
    });
  }

  function readStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {}
  }

  function getCachedRates() {
    const raw = readStorage(cacheKey);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.rates && Date.now() - parsed.timestamp < cacheTtl) {
        return parsed.rates;
      }
    } catch (e) {}
    return null;
  }

  function saveCachedRates(rates) {
    writeStorage(cacheKey, JSON.stringify({
      timestamp: Date.now(),
      rates: rates
    }));
  }

  function getTargetSymbols() {
    return Array.from(select.options)
      .map(function(option) {
        return option.value.toUpperCase();
      })
      .filter(function(code) {
        return code && code !== baseCurrency;
      });
  }

  async function fetchRates() {
    const symbols = getTargetSymbols();
    const url = 'https://api.frankfurter.dev/v1/latest?base=' +
      encodeURIComponent(baseCurrency) +
      '&symbols=' +
      encodeURIComponent(symbols.join(','));
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Request failed');
    }
    const data = await response.json();
    if (!data || !data.rates) {
      throw new Error('Invalid response');
    }
    saveCachedRates(data.rates);
    return data.rates;
  }

  function setStatus(message) {
    if (statusEl) {
      statusEl.textContent = message;
    }
  }

  async function applyCurrency(target) {
    const code = (target || baseCurrency).toUpperCase();
    if (code === baseCurrency) {
      setStatus('');
      restoreOriginalPrices();
      writeStorage(storageKey, baseCurrency);
      return;
    }

    try {
      let rates = getCachedRates();
      if (!rates || typeof rates[code] !== 'number') {
        rates = await fetchRates();
      }
      if (select.value.toUpperCase() !== code) return;

      const rate = rates[code];
      if (typeof rate !== 'number') {
        throw new Error('Missing rate');
      }

      document.querySelectorAll('[data-base-price]').forEach(function(el) {
        cacheElement(el);
        const amount = (Number(el.dataset.basePrice) / 100) * rate;
        if (!Number.isNaN(amount)) {
          setElementText(el, formatPrice(amount, code));
        }
      });
      writeStorage(storageKey, code);
      setStatus('');
    } catch (e) {
      if (select.value.toUpperCase() !== code) return;
      restoreOriginalPrices();
      select.value = baseCurrency;
      writeStorage(storageKey, baseCurrency);
      setStatus('Kunde inte hämta växelkurs');
    }
  }

  document.querySelectorAll('[data-base-price]').forEach(cacheElement);

  const savedCurrency = readStorage(storageKey);
  const hasSavedOption = savedCurrency && Array.from(select.options).some(function(option) {
    return option.value === savedCurrency;
  });
  select.value = hasSavedOption ? savedCurrency : baseCurrency;

  window.refreshCurrencyPrices = function() {
    return applyCurrency(select.value);
  };

  select.addEventListener('change', function() {
    setStatus('');
    applyCurrency(select.value);
  });

  applyCurrency(select.value);
});
