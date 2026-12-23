import type { Config } from 'tailwindcss';
const config: Config = { content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './components/**/*.{js,ts,jsx,tsx,mdx}'], theme: { extend: { colors: { midnight: '#171923', navy: '#252B3B', panel: '#202431', pink: '#E9B9C8', muted: '#A5A8B3' }, boxShadow: { soft: '0 18px 60px rgba(0,0,0,.18)' } } }, plugins: [] };
export default config;
