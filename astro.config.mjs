import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
    site: 'https://www.bynatejones.com/',
    integrations: [sitemap({ filter: (page) => !page.endsWith('/404/') && !page.endsWith('/404.html') })],
    // Fonts are downloaded at build time and served from the site itself (no Google requests
    // from visitors). They are added to the page with <Font> in MainHead.astro.
    fonts: [
        {
            provider: fontProviders.google(),
            name: 'Rubik',
            cssVariable: '--font-rubik',
            weights: [500, 600],
            styles: ['normal'],
            subsets: ['latin'],
            display: 'swap',
        },
        {
            provider: fontProviders.google(),
            name: 'Public Sans',
            cssVariable: '--font-public-sans',
            weights: [400, 700],
            styles: ['normal', 'italic'],
            subsets: ['latin'],
            display: 'swap',
        },
    ],
});
