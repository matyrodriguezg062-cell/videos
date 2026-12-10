export const C = {
  paper: "#EFE6D2",
  ink: "#1B1B1B",
  yellow: "#F5D547",
  teal: "#3E7C7B",
  red: "#D7392B",
  white: "#FFFDF7",
};

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const fontCss = `
@font-face { font-family: 'Display'; src: url('/fonts/InterDisplay-Black.otf'); font-weight: 900; }
@font-face { font-family: 'Display'; src: url('/fonts/InterDisplay-ExtraBold.otf'); font-weight: 800; }
@font-face { font-family: 'Body'; src: url('/fonts/Inter-SemiBold.otf'); font-weight: 600; }
@font-face { font-family: 'Mono'; src: url('/fonts/JetBrainsMono-Bold.ttf'); font-weight: 700; }
@font-face { font-family: 'Serif'; src: url('/fonts/DejaVuSerif-Bold.ttf'); font-weight: 700; }
`;

export const fmt = (n: number) =>
  "$" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
