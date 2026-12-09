// Aurlynn theme. Generated from tokens.json. Framework-neutral typed object.
export const theme = {
  "colors": {
    "brand": {
      "accent": "#b77a48",
      "accent-light": "#e7c6a4",
      "dark": "#111111"
    },
    "warm": {
      "amber": "#e8852c",
      "amber-stroke": "#e8902f",
      "amber-hi": "#f7ac5c",
      "amber-lo": "#d96f14",
      "amber-border": "#ee9a46",
      "amber-wave": "#f0a04b",
      "packet": "#ffab4d",
      "strand": "#f7c99e",
      "peach-node": "#ffd2a6",
      "step-copper": "#b67a4c",
      "step-how": "#9a643c",
      "step-dot": "#e09a35",
      "highlight-text": "#b4611a",
      "chip-icon": "#c4691b"
    },
    "scene3d": {
      "wave-orange": "#ff8a2b",
      "wave-hot": "#ffb066",
      "wave-core": "#fff4e6",
      "hero-bar": "#fffaf0",
      "hero-3d-bg": "#f8eee8"
    },
    "neutral": {
      "background": "#f6f3ef",
      "background-secondary": "#efeae4",
      "surface": "#ffffff",
      "surface-glass": "rgba(255,255,255,0.55)",
      "ink": "#0A0A0B",
      "foreground": "#111111",
      "muted-ink": "#55555C",
      "ivory": "#F6F3EC"
    },
    "text": {
      "primary": "#111111",
      "secondary": "#77736f",
      "muted": "#a09b95",
      "lead": "#5b5652",
      "hero-copy": "#55555c",
      "demo-meta": "#7C7C84",
      "footer-link": "#4a4643",
      "on-dark-lead": "rgba(255,255,255,0.64)",
      "on-dark-eyebrow": "#e7c6a4"
    },
    "border": {
      "default": "#e7e0d8",
      "on-dark": "rgba(255,255,255,0.10)",
      "card-hover": "rgba(183,122,72,0.55)"
    },
    "semantic": {
      "success": "#7CF0C6",
      "success-ink": "#0B7A57",
      "success-deep": "#064E3B",
      "success-confirmed": "#2e9d78",
      "connected-bg": "#e2f8dc",
      "connected-text": "#17621f",
      "error": "#b3402a",
      "alert": "#C2542D",
      "live-bg": "#fdecec",
      "live-text": "#c23a3a",
      "live-dot": "#e04848"
    }
  },
  "gradients": {
    "hero-bg": "radial-gradient(ellipse 60% 50% at 50% 12%, #f8ede7 0%, rgba(248,237,231,0) 75%), radial-gradient(ellipse 90% 80% at 50% 55%, rgba(232,214,208,0) 50%, rgba(232,214,208,0.75) 100%), #f0e2dc",
    "ink-text": "linear-gradient(180deg, #0a0a0b 20%, #55555c 100%)",
    "glass-card": "linear-gradient(180deg, rgba(255,255,255,0.78), rgba(255,255,255,0.52))",
    "final-cta": "linear-gradient(100deg,#f0e4da 0%,#f6eee7 45%,#f8f2ec 100%)",
    "integrations": "radial-gradient(ellipse 42% 46% at 50% 62%, rgba(255,205,160,0.3), transparent 70%), linear-gradient(180deg, #f6f3ef, #fcf4ee 20%, #fcf4ee 80%, #f6f3ef)",
    "integration-card": "linear-gradient(165deg, rgba(255,255,255,0.92), rgba(255,249,245,0.72))",
    "orbit-tile": "linear-gradient(155deg, rgba(255,253,251,0.92), rgba(250,232,220,0.8))",
    "orbit-tile-active": "linear-gradient(165deg, #fffaf2, #ffe3bd 60%, #ffd29b)",
    "call-dock": "linear-gradient(180deg, rgba(255,255,255,0.94), rgba(255,247,239,0.86))",
    "dock-card-on": "linear-gradient(170deg, #fffaf4, #ffeddb)",
    "phone-badge": "linear-gradient(160deg, #f7ac5c, #d96f14)",
    "step-number": "linear-gradient(160deg,#b9814f,#8f5a33)"
  },
  "shadows": {
    "button-dark": "0 10px 30px -12px rgba(17,17,17,0.55)",
    "button-dark-hover": "0 14px 34px -12px rgba(183,122,72,0.55)",
    "button-light": "0 10px 30px -12px rgba(0,0,0,0.5)",
    "card-border": "0 10px 30px -22px rgba(60,40,20,0.35)",
    "card-border-hover": "0 18px 40px -22px rgba(120,80,50,0.35)",
    "panel": "0 24px 60px -30px rgba(10,10,11,0.2)",
    "section-card": "0 30px 80px -40px rgba(60,40,20,0.35)",
    "workflow-card": "0 1px 0 rgba(10,10,11,.03), 0 30px 70px -34px rgba(120,70,40,.3)",
    "nav-dropdown": "0 24px 60px -24px rgba(17,17,17,0.25)",
    "nav-hairline": "0 1px 0 #e7e0d8",
    "glass-inset": "0 1px 0 rgba(255,255,255,0.9) inset, 0 10px 30px -14px rgba(120,80,50,0.22)",
    "focus-step": "0 0 0 5px rgba(183,122,72,0.18)"
  },
  "fonts": {
    "display": "\"Sora Variable\", ui-sans-serif, system-ui, sans-serif",
    "sans": "\"Inter Variable\", ui-sans-serif, system-ui, sans-serif",
    "mono": "\"JetBrains Mono Variable\", ui-monospace, monospace"
  },
  "fontWeights": {
    "regular": 400,
    "hero": 430,
    "medium": 500,
    "semibold": 600,
    "bold": 700
  },
  "typography": {
    "hero-title": {
      "family": "display",
      "weight": 500,
      "lineHeight": 1.03,
      "letterSpacing": "-0.025em",
      "size": {
        "base": "42px",
        ">=640": "60px",
        ">=1024": "76px"
      }
    },
    "page-title": {
      "family": "display",
      "weight": 500,
      "lineHeight": 1.05,
      "letterSpacing": "-0.025em",
      "size": "clamp(2.15rem, 3.6vw + 0.6rem, 4.1rem)"
    },
    "h-section": {
      "family": "display",
      "weight": 500,
      "lineHeight": 1.1,
      "letterSpacing": "-0.025em",
      "size": "clamp(1.7rem, 2.3vw + 0.7rem, 3rem)"
    },
    "display-section": {
      "family": "display",
      "weight": 500,
      "lineHeight": 1.1,
      "letterSpacing": "-0.025em",
      "size": "max(1.9rem, calc(var(--u) * 3.4))"
    },
    "lead": {
      "family": "sans",
      "weight": 400,
      "lineHeight": 1.6,
      "size": "clamp(1rem, 0.35vw + 0.92rem, 1.2rem)",
      "color": "#5b5652"
    },
    "body-sm": {
      "family": "sans",
      "lineHeight": 1.55,
      "size": "max(0.875rem, calc(var(--u) * 1.27))",
      "color": "#5b5652"
    },
    "eyebrow-sm": {
      "family": "mono",
      "weight": 600,
      "letterSpacing": "0.18em",
      "transform": "uppercase",
      "size": "max(0.625rem, calc(var(--u) * 0.82))"
    },
    "hero-eyebrow": {
      "family": "mono",
      "weight": 400,
      "letterSpacing": "0.18em",
      "transform": "uppercase",
      "size": "11px",
      "color": "#0a0a0b"
    },
    "nav-link": {
      "family": "sans",
      "weight": 500,
      "size": "max(12px, calc(var(--u) * 1.12))"
    },
    "button": {
      "family": "sans",
      "weight": 500,
      "letterSpacing": "0.005em",
      "size": "max(12.5px, calc(var(--u) * 1.17))"
    },
    "mono-label": {
      "family": "mono",
      "transform": "uppercase",
      "size": [
        "9.5px",
        "10px",
        "10.5px",
        "11px"
      ],
      "letterSpacing": [
        "0.12em",
        "0.14em",
        "0.16em"
      ]
    }
  },
  "layout": {
    "unit": "var(--u)",
    "navHeight": "var(--nav-h)",
    "sectionX": "var(--section-x)",
    "sectionYInner": "clamp(3.5rem, 7vw, 7rem)",
    "sectionYHome": "clamp(2.5rem, 5vw, 5rem)"
  },
  "breakpoints": {
    "sm": 640,
    "md": 768,
    "lg": 1024,
    "xl": 1280,
    "wide": 1440
  },
  "containers": {
    "lg": "32rem",
    "xl": "36rem",
    "2xl": "42rem",
    "3xl": "48rem",
    "4xl": "56rem",
    "5xl": "64rem"
  },
  "radii": {
    "focus": "4px",
    "sm": "0.25rem",
    "lg": "0.5rem",
    "xl": "0.75rem",
    "2xl": "1rem",
    "card": "1.1rem",
    "dock-card": "18px",
    "demo-card": "22px",
    "panel": "24px",
    "dock": "26px",
    "section": "28px",
    "cta": "clamp(1.25rem,2.8vw,2.25rem)",
    "hub": "28%",
    "full": "9999px"
  },
  "blur": {
    "sm": "8px",
    "default": "8px",
    "glass-6": "6px",
    "md": "12px",
    "xl": "24px",
    "streak": "5px",
    "exit": "3px"
  },
  "zIndex": {
    "below": -10,
    "below-fade": -5,
    "raised": 10,
    "copy": 20,
    "mobile-menu": 40,
    "navbar": 50,
    "skip-link": 100
  },
  "motion": {
    "ease": {
      "outExpo": [
        0.16,
        1,
        0.3,
        1
      ],
      "outPower3": [
        0.215,
        0.61,
        0.355,
        1
      ],
      "inOut": [
        0.83,
        0,
        0.17,
        1
      ],
      "reveal": [
        0.22,
        1,
        0.36,
        1
      ]
    },
    "cssEase": {
      "standard": "cubic-bezier(0.2, 0.8, 0.2, 1)",
      "exit": "cubic-bezier(0.4, 0, 1, 1)",
      "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
      "out-power3": "cubic-bezier(0.215, 0.61, 0.355, 1)",
      "in-out": "cubic-bezier(0.83, 0, 0.17, 1)",
      "reveal": "cubic-bezier(0.22, 1, 0.36, 1)",
      "spring-soft": "cubic-bezier(0.22, 1.25, 0.36, 1)",
      "spring-pop": "cubic-bezier(0.22, 1.6, 0.36, 1)",
      "merge": "cubic-bezier(0.65, 0, 0.25, 1)",
      "ease-in-collapse": "cubic-bezier(0.5, 0, 0.75, 0)",
      "tw-default": "cubic-bezier(0.4, 0, 0.2, 1)"
    },
    "durationMs": {
      "feedback": 140,
      "interaction": 180,
      "overlay": 240,
      "instant": 150,
      "fast": 200,
      "base": 250,
      "medium": 300,
      "hover-lift": 350,
      "slow": 500,
      "reveal": 700,
      "line-reveal": 850,
      "gsap-reveal": 900,
      "hero-art": 1800,
      "page": 350
    },
    "spring": {
      "ui": {
        "stiffness": 240,
        "damping": 24
      },
      "snappy": {
        "stiffness": 260,
        "damping": 24
      },
      "pill": {
        "stiffness": 380,
        "damping": 34
      },
      "pop": {
        "stiffness": 420,
        "damping": 20
      },
      "icon": {
        "stiffness": 320,
        "damping": 16
      },
      "slide": {
        "stiffness": 240,
        "damping": 28
      },
      "progress": {
        "stiffness": 140,
        "damping": 24
      }
    },
    "stagger": {
      "nav": 0.06,
      "nav-cta": 0.08,
      "hero-lines": 0.14,
      "hero-cta": 0.1,
      "gsap-reveal": 0.09,
      "framer-group": 0.08,
      "text-lines": 0.1,
      "dock-cards": 0.07,
      "industry-chips": 0.09
    }
  }
};
