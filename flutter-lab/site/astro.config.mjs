import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
export default defineConfig({
  site: 'https://www.flutter-lab.com',
  output: 'server',
  adapter: cloudflare({ imageService: 'passthrough', persistState: { path: '../.data' } }),
  session: false,
  trailingSlash: 'ignore',
  build: { inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
  // A new build gets its own page cache, so an old page never asks for a style file that is gone.
  vite: { define: { __BUILD__: JSON.stringify(Date.now().toString(36)) } },
});
