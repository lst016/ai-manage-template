export function toWooLoginPage() {
  window.location.href = `${import.meta.env.VITE_WOO_BASE_URL}/login?sp=${import.meta.env.VITE_CLIENT_ID}&continue=${encodeURIComponent(window.location.origin + '/#/loginCallback')}`
}