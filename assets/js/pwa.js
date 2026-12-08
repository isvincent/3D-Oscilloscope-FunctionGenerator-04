if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('./sw.js', { scope: './' }).catch((error) => {
    console.warn('離線功能啟用失敗。', error);
  });
}
