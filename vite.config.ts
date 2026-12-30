import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

/**
 * Gets the opening on screen sooner. The styles go into the page itself, so the loader paints without
 * a second request, and the particle scene starts downloading with everything else instead of after it.
 */
function fastStart(): Plugin {
  return {
    name: 'fast-start',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml: {
      order: 'post',
      handler(html, {bundle = {}}) {
        const files = Object.values(bundle);
        const scene = files.find((file) => file.type === 'chunk' && file.facadeModuleId?.endsWith('/src/three/scene.ts'));
        const font = files.find((file) => file.fileName.includes('instrument-sans-latin-wght'));
        if (!scene || !font) throw new Error('fast-start: the particle scene or the text font has moved');
        for (const file of files) {
          if (file.type !== 'asset' || !file.fileName.endsWith('.css')) continue;
          html = html.replace(new RegExp(`<link[^>]*href="/${file.fileName}"[^>]*>`), () => `<style>${file.source}</style>`);
        }
        // Low priority, so it never slows the page's own script. Skipped by the "static" tier (src/lib/tier.ts).
        const preload = `if (window.WebGL2RenderingContext && !matchMedia("(prefers-reduced-motion: reduce), (max-height: 559px)").matches)
  document.head.append(Object.assign(document.createElement("link"), { rel: "modulepreload", href: "/${scene.fileName}", fetchPriority: "low" }));`;
        return {
          html,
          tags: [
            // The loader's own font is found through the styles. This one would otherwise wait for React.
            {tag: 'link', attrs: {rel: 'preload', as: 'font', type: 'font/woff2', href: `/${font.fileName}`, crossorigin: true, fetchpriority: 'low'}, injectTo: 'head'},
            {tag: 'script', children: preload, injectTo: 'head'},
          ],
        };
      },
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), fastStart()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      target: 'es2020',
      cssCodeSplit: true,
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom'],
            'vendor-gsap': ['gsap', 'gsap/ScrollTrigger', 'gsap/SplitText', '@gsap/react'],
            'vendor-lucide': ['lucide-react'],
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâ€”file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
