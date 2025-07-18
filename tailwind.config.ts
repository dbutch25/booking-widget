import type { Config } from 'tailwindcss'

const config: Config = {
    darkMode: ['class'],
    content: [
        './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
        './src/components/**/*.{js,ts,jsx,tsx,mdx}',
        './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        screens: {
            xs: '480px',
        },
        extend: {
            fontFamily: {
                inter: ['Inter'],
            },
            boxShadow: {
                'card-shadow': '0px 2px 4px 0px rgba(0, 0, 0, 0.08)',
            },
            colors: {
                primary: {
                    DEFAULT: 'var(--primary)',
                    foreground: 'var(--white)',
                },
                secondary: {
                    DEFAULT: 'var(--secondary)',
                    foreground: 'var(--primary)',
                },
                muted: {
                    DEFAULT: 'var(--neutral-50)',
                    foreground: 'var(--white)',
                },
                accent: {
                    DEFAULT: 'transparent',
                    foreground: 'var(primary)',
                },
                destructive: {
                    DEFAULT: 'var(--error)',
                    foreground: 'var(--error-10)',
                },
                success: {
                    DEFAULT: 'var(--success)',
                    foreground: 'var(--success-10)',
                },
                warning: {
                    DEFAULT: 'var(--warning)',
                    foreground: 'var(--warning-10)',
                },
                info: {
                    DEFAULT: 'var(--info)',
                    foreground: 'var(--info-10)',
                },
                'neutral-100': 'var(--neutral-100)',
                'neutral-80': 'var(--neutral-80)',
                'neutral-50': 'var(--neutral-50)',
                'neutral-40': 'var(--neutral-40)',
                'neutral-30': 'var(--neutral-30)',
                'neutral-20': 'var(--neutral-20)',
                'neutral-10': 'var(--neutral-10)',
                text: {
                    primary: 'var(--neutral-100)',
                    secondary: 'var(--neutral-80)',
                    'text-inverse': 'var(--white)',
                    'brand-primary': 'var(--primary)',
                },
                surface: {
                    primary: 'var(--white)',
                    secondary: 'var(--neutral-20)',
                    tertiary: 'var(--neutral-30)',
                    'brand-primary': 'var(--primary)',
                    'brand-secondary': 'var(--secondary)',
                    inverse: 'var(--neutral-100)',
                    disabled: 'var(--neutral-50)',
                },
                background: {
                    primary: 'var(--white)',
                    secondary: 'var(--neutral-10)',
                },
                border: {
                    primary: 'var(--neutral-100)',
                    secondary: 'var(--neutral-40)',
                    tertiary: 'var(--neutral-20)',
                    'brand-primary': 'var(--primary)',
                    destructive: 'var(--error)',
                },
                icon: {
                    primary: 'var(--neutral-100)',
                    inverse: 'var(--white)',
                },
            },
            borderRadius: {
                lg: 'var(--radius)',
                md: 'calc(var(--radius) - 2px)',
                sm: 'calc(var(--radius) - 4px)',
            },
            keyframes: {
                'accordion-down': {
                    from: {
                        height: '0',
                    },
                    to: {
                        height: 'var(--radix-accordion-content-height)',
                    },
                },
                'accordion-up': {
                    from: {
                        height: 'var(--radix-accordion-content-height)',
                    },
                    to: {
                        height: '0',
                    },
                },
                expandFade: {
                    '0%': { width: '0%', opacity: '1' },
                    '100%': { width: '100%', opacity: '0' },
                },
            },
            animation: {
                'accordion-down': 'accordion-down 0.2s ease-out',
                'accordion-up': 'accordion-up 0.2s ease-out',
                'spin-slow': 'spin 3s linear infinite',
                'expand-fade': 'expandFade 1s ease-in-out infinite',
            },
        },
    },
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    plugins: [require('tailwindcss-animate')],
}
export default config
