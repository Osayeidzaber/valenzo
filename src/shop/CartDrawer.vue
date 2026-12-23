<script setup>
import { nextTick, ref, watch } from 'vue';
import { cart, change, refresh, saveNote } from './cart.js';
import { formatMoney } from './logic.js';

const { strings, moneyFormat, routes } = window.theme;
const dialog = ref();
const money = (cents) => formatMoney(cents, moneyFormat);
const shown = (properties) => Object.entries(properties ?? {}).filter(([name, value]) => value && !name.startsWith('_'));
const thumb = (url) => `${url}${url.includes('?') ? '&' : '?'}width=200`;

const load = () => {
  cart.error = '';
  refresh().catch(() => (cart.error = strings.error));
};

watch(
  () => cart.open,
  async (open) => {
    if (!open) return dialog.value.close();
    await nextTick();
    if (!dialog.value.open) dialog.value.showModal();
    if (!cart.data) load();
  },
);
</script>

<template>
  <dialog ref="dialog" class="drawer" aria-labelledby="drawer-title" data-lenis-prevent @close="cart.open = false" @click.self="cart.open = false">
    <div class="drawer__panel">
      <header class="drawer__head">
        <h2 id="drawer-title">{{ strings.cart }}</h2>
        <button type="button" class="link" @click="cart.open = false">{{ strings.close }}</button>
      </header>

      <p v-if="cart.error" class="notice" role="alert">
        {{ cart.error }}
        <button v-if="!cart.data" type="button" class="link" @click="load">{{ strings.retry }}</button>
      </p>

      <p v-if="cart.data && !cart.data.item_count" class="drawer__empty">
        {{ strings.empty }}
        <a class="button" :href="routes.all">{{ strings.browse }}</a>
      </p>

      <ul v-else-if="cart.data" class="drawer__items" :aria-busy="cart.busy">
        <li v-for="item in cart.data.items" :key="item.key" class="line">
          <img v-if="item.image" class="line__image" :src="thumb(item.image)" alt="" width="88" height="88" />
          <div class="line__body">
            <a :href="item.url">{{ item.product_title }}</a>
            <span v-if="item.variant_title" class="muted">{{ item.variant_title }}</span>
            <span v-for="[name, value] in shown(item.properties)" :key="name" class="muted">{{ name }}: {{ value }}</span>
            <span v-if="item.selling_plan_allocation" class="muted">{{ item.selling_plan_allocation.selling_plan.name }}</span>
            <span v-for="discount in item.line_level_discount_allocations" :key="discount.discount_application.title" class="muted">
              {{ discount.discount_application.title }} −{{ money(discount.amount) }}
            </span>
            <div class="stepper">
              <button type="button" :disabled="cart.busy" :aria-label="strings.decrease" @click="change(item.key, item.quantity - 1)">−</button>
              <span aria-live="polite">{{ item.quantity }}</span>
              <button type="button" :disabled="cart.busy" :aria-label="strings.increase" @click="change(item.key, item.quantity + 1)">+</button>
            </div>
          </div>
          <div class="line__end">
            <span>{{ money(item.final_line_price) }}</span>
            <button type="button" class="link muted" :disabled="cart.busy" @click="change(item.key, 0)">{{ strings.remove }}</button>
          </div>
        </li>
      </ul>

      <footer v-if="cart.data?.item_count" class="drawer__foot">
        <details class="drawer__note">
          <summary>{{ strings.note }}</summary>
          <textarea rows="2" :aria-label="strings.note" :value="cart.data.note" @change="saveNote($event.target.value)"></textarea>
        </details>
        <p v-for="discount in cart.data.cart_level_discount_applications" :key="discount.title" class="cart__row">
          <span>{{ discount.title }}</span><span>−{{ money(discount.total_allocated_amount) }}</span>
        </p>
        <p class="drawer__total"><span>{{ strings.subtotal }}</span><span>{{ money(cart.data.total_price) }}</span></p>
        <p class="muted">{{ strings.taxes }}</p>
        <form :action="routes.cart" method="post">
          <button class="button button--solid" name="checkout">{{ strings.checkout }}</button>
        </form>
        <a class="link" :href="routes.cart">{{ strings.viewCart }}</a>
      </footer>
    </div>
  </dialog>
</template>
