<script setup>
import { computed, nextTick, ref, watch } from 'vue';
import { cart } from './cart.js';
import { findVariant, isAvailable } from './logic.js';
import { notify } from './ui.js';

const props = defineProps({ product: { type: Object, required: true } });
const { strings } = window.theme;
const { variants, options, quick } = props.product;

const start = variants.find(({ id }) => id === props.product.selected) ?? variants[0];
const selected = ref([...start.options]);
const idInput = ref();
const variant = computed(() => findVariant(variants, selected.value));
const rule = computed(() => variant.value ?? start);
const quantity = ref(start.min);
const single = variants.length === 1 && start.title === 'Default Title';

// Pictures replace plain choices when every value of an option has its own, such as colour.
const pictures = options.map((option, i) => {
  const found = option.values.map(({ name }) => variants.find((item) => item.options[i] === name)?.image);
  return found.length > 1 && found.every(Boolean) && new Set(found).size === found.length ? found : null;
});
// The strip under the main picture is only worth showing when it has more than the option pictures.
if (!quick && pictures.some(Boolean)) {
  const shown = new Set(variants.map(({ media }) => String(media)));
  const thumbs = [...document.querySelectorAll('[data-thumb]')];
  if (thumbs.every(({ dataset }) => shown.has(dataset.thumb))) thumbs[0]?.parentElement.remove();
}
const small = (url) => url.replace(/([?&]width=)\d+/, '$1160');

const guideFor = quick ? null : document.querySelector('[data-size-guide]')?.dataset.sizeGuide.trim().toLowerCase();

async function share() {
  try {
    if (navigator.share) return await navigator.share({ title: document.title, url: location.href });
    await navigator.clipboard.writeText(location.href);
    notify(strings.copied);
  } catch (error) {
    // Closing the share sheet is not a failure.
    if (error.name !== 'AbortError') notify(strings.copyFailed, 'error');
  }
}

watch(variant, async (next) => {
  if (!next) return;
  quantity.value = Math.max(quantity.value, next.min);
  // Shopify's buy it now button listens for this.
  await nextTick();
  idInput.value.dispatchEvent(new Event('change', { bubbles: true }));
  if (quick) return;
  const url = new URL(location.href);
  url.searchParams.set('variant', next.id);
  history.replaceState(history.state, '', url);
  if (next.media) document.dispatchEvent(new CustomEvent('media:show', { detail: next.media }));
});
</script>

<template>
  <div class="product-form__fields">
    <input ref="idInput" type="hidden" name="id" :value="variant?.id" />

    <img v-if="quick && rule.image" class="quick__image" :src="rule.image" alt="" width="640" height="800" />

    <p class="product-form__price" aria-live="polite">
      <template v-if="variant">
        <span>{{ variant.price }}</span>
        <s v-if="variant.compare" class="muted">{{ variant.compare }}</s>
        <small v-if="variant.unit" class="muted">{{ variant.unit }}</small>
      </template>
    </p>

    <template v-if="!single">
      <fieldset v-for="(option, i) in options" :key="option.name" class="option">
        <legend>{{ option.name }} <span class="muted">{{ selected[i] }}</span></legend>
        <button v-if="option.name.trim().toLowerCase() === guideFor" type="button" class="link option__guide" data-ui="guide" aria-expanded="false">{{ strings.sizeGuide }}</button>
        <label v-for="(value, n) in option.values" :key="value.name" :class="['choice', { 'choice--picture': pictures[i], 'choice--swatch': value.swatch && !pictures[i], 'choice--out': !isAvailable(variants, selected, i, value.name) }]" :title="value.name">
          <input v-model="selected[i]" class="visually-hidden" type="radio" :name="`option-${i}`" :value="value.name" />
          <img v-if="pictures[i]" :src="small(pictures[i][n])" alt="" width="64" height="80" />
          <span v-else-if="value.swatch" class="choice__swatch" :style="{ background: value.swatch }"></span>
          <span :class="{ 'visually-hidden': value.swatch || pictures[i] }">{{ value.name }}</span>
        </label>
      </fieldset>
    </template>

    <p v-if="variant?.low" class="product-form__low">{{ variant.low }}</p>
    <p v-if="cart.error && !cart.open" class="notice" role="alert">{{ cart.error }}</p>
    <div class="option">
      <p class="option__label">{{ strings.quantity }}</p>
      <div class="stepper">
        <button type="button" :aria-label="strings.decrease" :disabled="quantity <= rule.min" @click="quantity -= rule.step">−</button>
        <input v-model.number="quantity" :aria-label="strings.quantity" name="quantity" type="number" :min="rule.min" :max="rule.max" :step="rule.step" inputmode="numeric" required />
        <button type="button" :aria-label="strings.increase" :disabled="rule.max && quantity >= rule.max" @click="quantity += rule.step">+</button>
      </div>
    </div>
    <div class="product-form__add">
      <button v-if="!quick" type="button" class="button button--square" :aria-label="strings.share" :title="strings.share" @click="share">
        <svg class="icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 12V3m0 0L6.500 6.500M10 3l3.500 3.500M4 11v5h12v-5" /></svg>
      </button>
      <button class="button button--solid" :disabled="!variant?.available || cart.busy">
        {{ cart.busy ? strings.adding : !variant ? strings.unavailable : !variant.available ? strings.soldOut : strings.add }}
      </button>
    </div>
  </div>
</template>
