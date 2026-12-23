const group = (digits, separator) => digits.replace(/\B(?=(\d{3})+$)/g, separator);

const formats = {
  amount: [2, ',', '.'],
  amount_no_decimals: [0, ',', '.'],
  amount_with_comma_separator: [2, '.', ','],
  amount_no_decimals_with_comma_separator: [0, '.', ','],
  amount_with_apostrophe_separator: [2, "'", '.'],
  amount_with_space_separator: [2, ' ', ','],
  amount_no_decimals_with_space_separator: [0, ' ', ','],
  amount_with_period_and_space_separator: [2, ' ', '.'],
};

export function formatMoney(cents, format) {
  return format.replace(/\{\{\s*(\w+)\s*\}\}/, (_, name) => {
    const [decimals, thousands, point] = formats[name] ?? formats.amount;
    const [whole, fraction] = (cents / 100).toFixed(decimals).split('.');
    return group(whole, thousands) + (fraction ? point + fraction : '');
  });
}

export const findVariant = (variants, selected) =>
  variants.find((variant) => variant.options.every((value, i) => value === selected[i]));

export const isAvailable = (variants, selected, index, value) =>
  Boolean(findVariant(variants, selected.with(index, value))?.available);
