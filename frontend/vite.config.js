import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react({ include: /\.(jsx|js)$/ })],
    esbuild: {
        loader: 'jsx',
        include: /src\/.*\.[jt]sx?$/,
    },
    optimizeDeps: {
        esbuildOptions: {
            loader: { '.js': 'jsx' }
        }
    },
    server: {
        port: 5174,
        host: '127.0.0.1', // Force IPv4 to prevent Burp Suite resolution errors
        proxy: {
            '/api': {
                target: 'http://127.0.0.1:3001',
                changeOrigin: true,
            },
            '/robots.txt': {
                target: 'http://localhost:3001',
                changeOrigin: true,
            },
            '/.well-known': {
                target: 'http://localhost:3001',
                changeOrigin: true,
            }
        }
    }
});
