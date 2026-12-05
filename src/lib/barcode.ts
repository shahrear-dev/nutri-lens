/** Validates EAN-8, UPC-A (12), EAN-13 and GTIN-14 barcodes including the check digit. */
export function isValidGtin(code: string): boolean {
  if (!/^\d+$/.test(code)) return false;
  if (![8, 12, 13, 14].includes(code.length)) return false;
  const digits = code.split("").map(Number);
  const check = digits.pop() as number;
  let sum = 0;
  digits.reverse().forEach((d, i) => {
    sum += d * (i % 2 === 0 ? 3 : 1);
  });
  return (10 - (sum % 10)) % 10 === check;
}

/** Appends a GTIN check digit to a base number (used for the demo catalogue barcodes). */
export function withCheckDigit(base: string): string {
  const digits = base.split("").map(Number).reverse();
  let sum = 0;
  digits.forEach((d, i) => {
    sum += d * (i % 2 === 0 ? 3 : 1);
  });
  return `${base}${(10 - (sum % 10)) % 10}`;
}
