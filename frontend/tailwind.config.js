/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ayuva: {
          bg: '#EEF2F3',           // Main cool blue-gray canvas background
          canvas: '#EEF2F3',
          sidebar: '#F1F5F7',
          surface: '#FFFFFF',
          primary: '#0072D8',      // Primary Blue (#0072D8)
          blue: '#0072D8',
          blueDark: '#005CB0',
          blueLight: '#268FF0',
          blueSoft: '#EBF4FD',
          teal: '#0072D8',
          tealDark: '#005CB0',
          tealLight: '#268FF0',
          tealSoft: '#EBF4FD',
          dark: '#1E293B',         // Primary text: Dark charcoal / deep gray
          secondary: '#64748B',    // Secondary text: Muted gray
          border: '#E2E8F0',
          borderSubtle: '#EDF2F4',
          success: '#10B981',
          warning: '#F59E0B',
          danger: '#EF4444',
          // Soft Pastel Card Accents
          pastelGreen: {
            bg: '#E8F5E9',
            border: '#C8E6C9',
            text: '#2E7D32',
            icon: '#388E3C',
          },
          pastelAqua: {
            bg: '#E0F7FA',
            border: '#B2EBF2',
            text: '#00838F',
            icon: '#0097A7',
          },
          pastelPeach: {
            bg: '#FBE9E7',
            border: '#FFCCBC',
            text: '#D84315',
            icon: '#E64A19',
          },
          pastelLavender: {
            bg: '#EDE7F6',
            border: '#D1C4E9',
            text: '#512DA8',
            icon: '#5E35B1',
          },
          pastelBlueGray: {
            bg: '#ECEFF1',
            border: '#CFD8DC',
            text: '#37474F',
            icon: '#455A64',
          },
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        'soft-sm': '0 2px 8px -1px rgba(18, 63, 66, 0.04), 0 1px 3px 0 rgba(0, 0, 0, 0.02)',
        'soft': '0 10px 25px -4px rgba(18, 63, 66, 0.05), 0 4px 10px -2px rgba(0, 0, 0, 0.02)',
        'soft-hover': '0 18px 32px -6px rgba(18, 63, 66, 0.09), 0 6px 14px -3px rgba(0, 0, 0, 0.04)',
        'pill-teal': '0 4px 14px -2px rgba(18, 63, 66, 0.35)',
        '3d-sm': '0 3px 10px -2px rgba(18, 63, 66, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
        '3d': '0 8px 24px -4px rgba(18, 63, 66, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
        '3d-hover': '0 16px 32px -6px rgba(18, 63, 66, 0.10), inset 0 1px 0 #ffffff',
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.25rem', // 20px
        '3xl': '1.5rem',  // 24px
        '4xl': '2rem'     // 32px
      }
    },
  },
  plugins: [],
}
