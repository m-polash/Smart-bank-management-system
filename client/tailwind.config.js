/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: { 50:'#eff6ff', 100:'#dbeafe', 500:'#3b82f6', 600:'#2563eb', 700:'#1d4ed8', 900:'#1e3a8a' },
        bank: { dark: '#0f172a', navy: '#1e3a5f', blue: '#1a56db', gold: '#f59e0b' }
      }
    }
  },
  plugins: [require('daisyui')],
  daisyui: {
    themes: [{ smartbank: {
      "primary": "#1a56db", "secondary": "#f59e0b", "accent": "#0ea5e9",
      "neutral": "#1f2937", "base-100": "#ffffff", "info": "#3b82f6",
      "success": "#22c55e", "warning": "#f59e0b", "error": "#ef4444"
    }}]
  }
}
