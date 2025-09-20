// build-sw.js
const workboxBuild = require('workbox-build');

workboxBuild.generateSW({
  globDirectory: '.',
  globPatterns: [
    'index.html',
    'styles.css',
    'app.js',
    'manifest.json',
    'icons/*.{png,svg}'
  ],
  swDest: 'sw.js',
  runtimeCaching: [
    {
      urlPattern: /\.(?:png|jpg|jpeg|svg|gif)$/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'images-cache',
        expiration: { maxEntries: 50, maxAgeSeconds: 30 * 24 * 60 * 60 }
      }
    },
    {
      urlPattern: /\/$/,
      handler: 'NetworkFirst',
      options: { cacheName: 'html-cache' }
    },
    {
      urlPattern: /.*\.(?:js|css)$/,
      handler: 'StaleWhileRevalidate',
      options: { cacheName: 'static-resources' }
    }
  ],
}).then(({count, size}) => {
  console.log(`Se generó sw.js, precacheó ${count} archivos, tamaño total ${size} bytes.`);
});
