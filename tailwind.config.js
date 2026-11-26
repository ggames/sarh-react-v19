module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx,html}'],
  theme: {
    extend: {
      colors: {
        neutral: {
          50: '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb',
          300: '#d1d5db',
          400: '#9ca3af',
          500: '#6b7280',
          600: '#4b5563',
          700: '#374151',
          800: '#1f2937',
          900: '#111827',
        },
        primary: {
          50: '#f5faff',
          100: '#e0f2ff',
          200: '#b8e4ff',
          300: '#80cfff',
          400: '#4ab8ff',
          500: '#0099ff',
          600: '#006ecf',
          700: '#004e9e',
          800: '#00306b',
          900: '#001d3d',
        },
      },
      maxWidth: {
        '7xl': '80rem', // 1280px
      },
    },
  },
  plugins: [require('tailwindcss-font-inter')],
};
