/** WayForPay completes Apple Pay on its full payment page only, not in the on-page window. */
export function usesFullPaymentPage(browser: Window) {
  return 'ApplePaySession' in browser || /iPhone|iPad|iPod/.test(browser.navigator.userAgent);
}
