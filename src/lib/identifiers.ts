function checksumDigit(digits: string, weights: number[]): number {
  const sum = weights.reduce((total, weight, i) => total + weight * Number(digits[i]), 0);
  return sum % 11;
}

export function isValidNip(value: string): boolean {
  if (!/^\d{10}$/.test(value)) return false;
  const check = checksumDigit(value, [6, 5, 7, 2, 3, 4, 5, 6, 7]);
  return check !== 10 && check === Number(value[9]);
}

const regonWeights: Record<number, number[]> = {
  9: [8, 9, 2, 3, 4, 5, 6, 7],
  14: [2, 4, 8, 5, 0, 9, 7, 3, 6, 1, 2, 4, 8],
};

export function isValidRegon(value: string): boolean {
  if (!/^(\d{9}|\d{14})$/.test(value)) return false;
  const check = checksumDigit(value, regonWeights[value.length]) % 10;
  return check === Number(value[value.length - 1]);
}
