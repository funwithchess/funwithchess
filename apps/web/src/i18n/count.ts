/** English, Spanish and Portuguese all say "1 move" and "0, 2, 3 moves". */
export const count = (amount: number, one: string, many: string): string =>
  `${amount} ${amount === 1 ? one : many}`;
