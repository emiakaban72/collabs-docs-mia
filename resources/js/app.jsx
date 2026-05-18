import '../css/app.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';

// Mengubah fallback nama aplikasi jika di file .env belum disetting
const appName = import.meta.env.VITE_APP_NAME || 'Creative Writing Collab';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(<App {...props} />);
    },
    progress: {
        // Mengubah warna loading bar di atas layar menjadi Hijau Matcha
        color: '#8CA875',
        // Sedikit mempertebal loading bar agar lebih terlihat (opsional)
        showSpinner: true,
    },
});