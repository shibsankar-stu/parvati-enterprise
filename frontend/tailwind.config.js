/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1B100E',
        cream: '#F7EFE3',
        paper: '#FFFCF7',
        burgundy: { 50:'#FFF4F2',100:'#F9DFD9',400:'#A94C3C',500:'#883326',600:'#6E271D',700:'#521B15',900:'#2A0D0A' },
        saffron: { 50:'#FFF9E9',100:'#F9EBC3',300:'#E2BC63',400:'#CD9838',500:'#B97820',600:'#965915',700:'#754010' },
        sage: { 50:'#F3F6F1',500:'#68775A',700:'#45503C' }
      },
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui'], display: ['Georgia', 'Cambria', 'Times New Roman', 'serif'] },
      boxShadow: {
        card: '0 16px 45px rgba(54,27,18,.09)',
        lift: '0 28px 75px rgba(45,18,13,.18)',
        gold: '0 18px 45px rgba(185,120,32,.22)',
        insetGlow: 'inset 0 1px 0 rgba(255,255,255,.65)'
      },
      borderRadius: { '4xl': '2rem', '5xl':'2.75rem' },
      backgroundImage: {
        'luxury-radial':'radial-gradient(circle at top left, rgba(226,188,99,.25), transparent 38%), radial-gradient(circle at 85% 20%, rgba(136,51,38,.14), transparent 34%)',
        'gold-sheen':'linear-gradient(115deg, #8E5718 0%, #D9AE55 48%, #9B601B 100%)'
      }
    }
  },
  plugins: []
};
