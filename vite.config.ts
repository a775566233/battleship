import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base path so the build works on GitHub Pages subpaths (/<repo>/), custom domains, and local static servers
  base: './',
});
