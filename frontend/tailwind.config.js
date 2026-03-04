/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ocean: {
          950: '#0B1D3A',
          900: '#102A54',
          850: '#0F172A',
        },
        accent: {
          blue: '#3B82F6',
          light: '#60A5FA',
          cyan: '#38BDF8',
        },
      },
      backgroundImage: {
        'gradient-ocean': 'linear-gradient(135deg, #0B1D3A 0%, #102A54 50%, #0F172A 100%)',
      },
      backdropBlur: {
        glass: '20px',
      },
    },
  },
  plugins: [],
};
