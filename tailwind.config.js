/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        hematology: {
          25: '#fff8f8',
          50: '#fff5f5',
          100: '#ffe3e3',
          200: '#ffc1c7',
          300: '#ff99a8',
          400: '#ff6b84',
          500: '#e6455d',
          600: '#bf1f3c',
          700: '#9c1831',
          800: '#6c1022',
          900: '#410913',
        },
        plasma: '#eef4ff',
        slateink: '#0f172a',
        labslate: '#1f2937',
        alabaster: '#f2f6fb',
        aurora: '#7f5af0',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 28px 65px -25px rgba(190, 30, 60, 0.45)',
        panel: '0 32px 80px -40px rgba(15, 23, 42, 0.35)',
      },
      backgroundImage: {
        'lab-gradient': 'radial-gradient(circle at 20% 20%, rgba(238, 244, 255, 0.95), rgba(255, 236, 240, 0.62)), linear-gradient(135deg, rgba(238, 244, 255, 0.9), rgba(253, 242, 248, 0.9))',
        'blood-spectrum': 'linear-gradient(135deg, #bf1f3c 0%, #e6455d 45%, #ff6b84 100%)',
        'aurora-haze': 'linear-gradient(120deg, rgba(127, 90, 240, 0.25), rgba(230, 69, 93, 0.25))',
      },
    },
  },
  plugins: [],
}
