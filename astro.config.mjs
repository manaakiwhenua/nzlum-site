import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import fs from 'node:fs';
import path from 'node:path';

// GitHub Pages serves "foo.html" for a request to "/foo". The Linked Data tree in
// public/landuse/ relies on this so that each URI resolves without an extension.
// The Astro dev and preview servers do not do it, so mirror it here for /landuse/.
function htmlExtensionFallback() {
  const rewrite = (root) => (req, _res, next) => {
    const [pathname, query] = req.url.split('?');
    if (pathname.startsWith('/landuse/')) {
      const file = path.join(root, decodeURIComponent(pathname));
      const suffix = pathname.endsWith('/') ? 'index.html' : '.html';
      if ((suffix === 'index.html' || !fs.existsSync(file)) && fs.existsSync(file + suffix)) {
        req.url = pathname + suffix + (query ? '?' + query : '');
      }
    }
    next();
  };
  return {
    name: 'html-extension-fallback',
    configureServer(server) {
      server.middlewares.use(rewrite(server.config.publicDir));
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewrite(path.resolve('dist')));
    },
  };
}

export default defineConfig({
  site: 'https://nzlum.landcareresearch.co.nz',
  base: '/',
  // Starlight 0.43 stopped forcing the 'where' strategy; keep it so custom.css specificity is unchanged.
  scopedStyleStrategy: 'where',
  vite: {
    plugins: [htmlExtensionFallback()],
  },
  redirects: {
    'classification/system/': '/classification/v0-4/system/' // Redirect URL without a version spec to the latest available version
  },
  integrations: [
    starlight({
      title: 'NZLUM',
      description: 'New Zealand Land Use & Management classification',
      logo: { src: './src/assets/BSI.png', alt: 'NZLUM' },
      favicon: '/favicon.png',
	  customCss: ['./src/custom.css'],
      social: [
        { label: 'GitHub', href: 'https://github.com/manaakiwhenua/nzlum-site', icon: 'github' },
      ],
      sidebar: [
        { label: 'NZLUM classification system', link: '/' },
        {
          label: 'Classification (v0.3)',
          collapsed: true,
          items: [
            'classification/v0-3/system',
            'classification/v0-3/structure',
            'classification/v0-3/scale',
            'classification/v0-3/format',
            'classification/v0-3/tenure',
            {
              label: 'Classes',
              collapsed: false,
              items: [
                { autogenerate: {directory: 'classification/v0-3/classes', collapsed: true} },
              ],
            }
          ],
        },
        {
          label: 'Classification (v0.4)',
          collapsed: false,
          items: [
            'classification/v0-4/system',
            'classification/v0-4/structure',
            'classification/v0-4/scale',
            'classification/v0-4/format',
            'classification/v0-4/tenure',
            {
              label: 'Classes',
              collapsed: false,
              items: [
                { autogenerate: {directory: 'classification/v0-4/classes', collapsed: true} },
              ],
            }
          ],
        },
        {
          label: 'Classification (v0.5 draft)',
          collapsed: true,
          items: [
            'classification/v0-5/system',
            'classification/v0-5/structure',
            'classification/v0-5/scale',
            'classification/v0-5/format',
            'classification/v0-5/tenure',
            'classification/v0-5/permissions',
            'classification/v0-5/zones',
            {
              label: 'Classes',
              collapsed: false,
              items: [
                { autogenerate: {directory: 'classification/v0-5/classes', collapsed: true} },
              ],
            }
          ],
        },
        {
          label: 'About us',
          items: [
            {
              label: 'Governance',
              items: [
                { autogenerate: {directory: 'governance/NZLUSG'} },
              ],
            },
            { label: 'Contact us', link: '/governance/contact' },
          ],
        },
        {
          label: 'References',
          items: [
            { label: 'Terms', link: '/reference/terms' },
            { label: 'Documents', link: '/reference/documents' },
            { label: 'Videos', link: '/reference/videos' },
          ],
        }
        ,
      ],
    }),
  ],
});