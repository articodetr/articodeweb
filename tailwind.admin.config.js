import site from './tailwind.config.js';

/** Same theme as the site, scanned over the admin dashboard only. */
/** @type {import('tailwindcss').Config} */
export default {
  ...site,
  content: ['./admin/index.html', './src/admin/**/*.{js,ts,jsx,tsx}'],
};
