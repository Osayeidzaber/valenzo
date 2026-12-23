<script setup>
import { ref, watch } from 'vue';
import { formatMoney } from './logic.js';

const { strings, moneyFormat, routes } = window.theme;
const dialog = ref();
const terms = ref('');
const products = ref(null);
const failed = ref(false);
let pending;

defineExpose({ open: () => dialog.value.showModal() });

const image = (url) => `${url}${url.includes('?') ? '&' : '?'}width=300`;
const resultsUrl = () => `${routes.search}?q=${encodeURIComponent(terms.value)}`;

watch(terms, (next) => {
  pending?.abort();
  const query = next.trim();
  failed.value = false;
  if (!query) return (products.value = null);
  pending = new AbortController();
  const { signal } = pending;
  setTimeout(async () => {
    if (signal.aborted) return;
    try {
      const response = await fetch(`${routes.suggest}.json?q=${encodeURIComponent(query)}&resources[type]=product&resources[limit]=6`, { signal });
      if (!response.ok) throw new Error(response.status);
      products.value = (await response.json()).resources.results.products;
    } catch (error) {
      if (error.name === 'AbortError') return;
      products.value = null;
      failed.value = true;
    }
  }, 180);
});
</script>

<template>
  <dialog ref="dialog" class="search" :aria-label="strings.search" data-lenis-prevent @click.self="dialog.close()">
    <div class="search__panel">
      <form class="search__form" :action="routes.search" role="search">
        <input v-model="terms" type="search" name="q" :aria-label="strings.search" :placeholder="strings.searchPlaceholder" autocomplete="off" enterkeyhint="search" maxlength="200" autofocus />
        <button type="button" class="link" @click="dialog.close()">{{ strings.close }}</button>
      </form>
      <p v-if="failed" role="alert">{{ strings.error }}</p>
      <p v-else-if="products && !products.length" role="status">{{ strings.noResults.replace('%terms%', terms) }}</p>
      <template v-else-if="products">
        <ul class="search__results">
          <li v-for="product in products" :key="product.id" class="card">
            <a :href="product.url">
              <div class="card__media"><img v-if="product.image" :src="image(product.image)" alt="" width="300" height="300" /></div>
              <div class="card__text"><h3>{{ product.title }}</h3><span>{{ formatMoney(product.price * 100, moneyFormat) }}</span></div>
            </a>
          </li>
        </ul>
        <a class="link" :href="resultsUrl()">{{ strings.allResults }}</a>
      </template>
    </div>
  </dialog>
</template>
