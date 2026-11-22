export function approvePayment({ cardLastDigits }) {
  return String(cardLastDigits ?? '') !== '0000';
}