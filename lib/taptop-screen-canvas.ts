// Paints crisp HiDPI TapTop session UI onto offscreen 2D canvases that feed Three.js CanvasTextures.

const FONT_SANS =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", sans-serif';
const FONT_MONO = '"SF Mono", "SFMono-Regular", Menlo, monospace';

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawMacDesktop(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  options: {
    label: string;
    compact?: boolean;
    topInset?: number;
  },
) {
  const compact = options.compact ?? false;
  const topInset = options.topInset ?? 0;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // Deep macOS-inspired gradient wallpaper
  const bg = ctx.createRadialGradient(
    x + w * 0.22,
    y + h * 0.18,
    w * 0.05,
    x + w * 0.55,
    y + h * 0.65,
    Math.max(w, h) * 0.95,
  );
  bg.addColorStop(0, "#1C355E");
  bg.addColorStop(0.45, "#111B2E");
  bg.addColorStop(0.85, "#0B111E");
  bg.addColorStop(1, "#080C15");
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  // Warm subtle amber glow
  const glow = ctx.createRadialGradient(
    x + w * 0.82,
    y + h * 0.24,
    0,
    x + w * 0.82,
    y + h * 0.24,
    w * 0.55,
  );
  glow.addColorStop(0, "rgba(245, 184, 61, 0.18)");
  glow.addColorStop(1, "rgba(245, 184, 61, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x, y, w, h);

  // macOS menu bar
  const barH = compact ? 52 : 58;
  const barY = y + topInset;
  ctx.fillStyle = "rgba(8, 12, 22, 0.84)";
  ctx.fillRect(x, y, w, barH + topInset);
  ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
  ctx.fillRect(x, barY + barH - 1, w, 1);

  ctx.font = `600 ${compact ? 22 : 24}px ${FONT_SANS}`;
  ctx.fillStyle = "#F2F5FA";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText("Notes", x + (compact ? 26 : 34), barY + barH / 2);

  if (!compact) {
    ctx.font = `400 21px ${FONT_SANS}`;
    ctx.fillStyle = "#8C98A9";
    ctx.fillText("File", x + 122, barY + barH / 2);
    ctx.fillText("Edit", x + 184, barY + barH / 2);
    ctx.fillText("View", x + 248, barY + barH / 2);
  }

  // Right side of menu bar: E2E badge + TapTop icon
  const rightX = x + w - (compact ? 26 : 34);
  const badgeW = compact ? 108 : 132;
  const badgeH = 30;
  roundRect(ctx, rightX - badgeW - 44, barY + (barH - badgeH) / 2, badgeW, badgeH, 15);
  ctx.fillStyle = "rgba(62, 220, 129, 0.16)";
  ctx.fill();
  ctx.fillStyle = "#3EDC81";
  ctx.beginPath();
  ctx.arc(rightX - badgeW - 24, barY + barH / 2, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = `600 ${compact ? 16 : 17}px ${FONT_MONO}`;
  ctx.textAlign = "left";
  ctx.fillText(compact ? "E2E" : "E2E LOCK", rightX - badgeW - 11, barY + barH / 2 + 1);

  // TapTop menu-bar icon
  roundRect(ctx, rightX - 32, barY + (barH - 30) / 2, 30, 30, 8);
  ctx.fillStyle = "rgba(245, 184, 61, 0.2)";
  ctx.fill();
  ctx.font = `700 18px ${FONT_SANS}`;
  ctx.fillStyle = "#F5B83D";
  ctx.textAlign = "center";
  ctx.fillText("T", rightX - 17, barY + barH / 2 + 1);

  // Adapted macOS window
  const pad = compact ? 24 : 36;
  const winX = x + pad;
  const winY = barY + barH + pad * 0.85;
  const winW = w - pad * 2;
  const winH = h - (winY - y) - pad;

  // Window shadow + frame
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 14;
  roundRect(ctx, winX, winY, winW, winH, 24);
  ctx.fillStyle = "#121826";
  ctx.fill();
  ctx.restore();

  roundRect(ctx, winX, winY, winW, winH, 24);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.11)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Window title bar
  const titleH = compact ? 52 : 58;
  ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
  ctx.fillRect(winX, winY + titleH, winW, 1.5);

  const dots = ["#E5484D", "#F5B83D", "#3EDC81"];
  dots.forEach((color, index) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(winX + 28 + index * 24, winY + titleH / 2, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.font = `500 ${compact ? 17 : 19}px ${FONT_MONO}`;
  ctx.fillStyle = "#6B7686";
  ctx.textAlign = "right";
  ctx.fillText(options.label, winX + winW - 24, winY + titleH / 2 + 1);

  // Window content: clean, legible typography proving display adaptation
  const contentX = winX + (compact ? 28 : 42);
  const contentY = winY + titleH + (compact ? 40 : 54);
  ctx.textAlign = "left";

  ctx.font = `600 ${compact ? 18 : 20}px ${FONT_MONO}`;
  ctx.fillStyle = "#F5B83D";
  ctx.fillText("MAC DISPLAY · RESIZED FOR LEGIBILITY", contentX, contentY);

  ctx.font = `700 ${compact ? 38 : 48}px ${FONT_SANS}`;
  ctx.fillStyle = "#F2F5FA";
  ctx.fillText("Your own Mac,", contentX, contentY + (compact ? 54 : 68));
  ctx.fillText("in your hands.", contentX, contentY + (compact ? 102 : 126));

  // Crisp readable note lines
  const lineStart = contentY + (compact ? 156 : 194);
  const lineGap = compact ? 42 : 48;
  const lines = [
    "• Resized to fit your screen cleanly",
    "• End-to-end encrypted between devices",
    "• Restores everything when you're done",
  ];
  ctx.font = `400 ${compact ? 24 : 28}px ${FONT_SANS}`;
  ctx.fillStyle = "#9AA4B2";
  lines.forEach((line, index) => {
    const ly = lineStart + index * lineGap;
    if (ly < winY + winH - 36) {
      ctx.fillText(line, contentX, ly);
    }
  });

  // Subtle amber blinking-style caret at end of headline
  ctx.fillStyle = "#F5B83D";
  roundRect(
    ctx,
    contentX + (compact ? 264 : 332),
    contentY + (compact ? 80 : 100),
    4,
    compact ? 40 : 48,
    2,
  );
  ctx.fill();

  // Crisp macOS cursor arrow
  const cx = winX + winW * 0.78;
  const cy = winY + winH * 0.62;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 34);
  ctx.lineTo(9, 26);
  ctx.lineTo(15, 39);
  ctx.lineTo(21, 36);
  ctx.lineTo(15, 23);
  ctx.lineTo(26, 22);
  ctx.closePath();
  ctx.fillStyle = "#F2F5FA";
  ctx.fill();
  ctx.strokeStyle = "#0A0F18";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function drawMacKeyboard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  options?: { showHingeBar?: boolean; bottomInset?: number },
) {
  const showHingeBar = options?.showHingeBar ?? false;
  const bottomInset = options?.bottomInset ?? 24;

  ctx.save();
  ctx.fillStyle = "#141C2B";
  ctx.fillRect(x, y, w, h);

  let top = y + 18;
  const padX = Math.max(20, w * 0.028);

  if (showHingeBar) {
    // Subtle top divider right under the fold
    ctx.fillStyle = "rgba(255, 255, 255, 0.09)";
    ctx.fillRect(x, y, w, 2);

    const stripH = Math.min(72, h * 0.13);
    const pills = ["Notes", "Safari", "Terminal", "Finder"];
    const gap = 12;
    const pillW = (w - padX * 2 - gap * (pills.length - 1)) / pills.length;

    pills.forEach((label, i) => {
      const px = x + padX + i * (pillW + gap);
      const py = top;
      roundRect(ctx, px, py, pillW, stripH, 16);
      ctx.fillStyle = i === 0 ? "rgba(245, 184, 61, 0.16)" : "#1D273A";
      ctx.fill();
      ctx.strokeStyle = i === 0 ? "rgba(245, 184, 61, 0.5)" : "rgba(255, 255, 255, 0.07)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.font = `600 ${Math.round(stripH * 0.34)}px ${FONT_SANS}`;
      ctx.fillStyle = i === 0 ? "#F5B83D" : "#9AA4B2";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, px + pillW / 2, py + stripH / 2 + 1);
    });

    top += stripH + 20;
  }

  const rows: { keys: { label: string; span?: number; accent?: boolean; muted?: boolean }[] }[] = [
    {
      keys: ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"].map((label) => ({ label })),
    },
    {
      keys: ["A", "S", "D", "F", "G", "H", "J", "K", "L"].map((label) => ({ label })),
    },
    {
      keys: [
        { label: "⇧", span: 1.4, muted: true },
        ...["Z", "X", "C", "V", "B", "N", "M"].map((label) => ({ label })),
        { label: "⌫", span: 1.6, muted: true },
      ],
    },
    {
      keys: [
        { label: "⌃", span: 1.3, muted: true },
        { label: "⌥", span: 1.3, muted: true },
        { label: "⌘", span: 1.6, accent: true },
        { label: "space", span: 4.2, muted: true },
        { label: "↵", span: 1.6, muted: true },
      ],
    },
  ];

  const availH = h - (top - y) - bottomInset;
  const rowGap = Math.max(10, availH * 0.036);
  const keyH = (availH - rowGap * (rows.length - 1)) / rows.length;
  const keyGap = Math.max(8, w * 0.011);

  rows.forEach((row, rIndex) => {
    const totalSpan = row.keys.reduce((sum, key) => sum + (key.span ?? 1), 0);
    const rowWidth = rIndex === 1 ? (w - padX * 2) * 0.92 : w - padX * 2;
    let cursorX = x + (w - rowWidth) / 2;
    const ry = top + rIndex * (keyH + rowGap);
    const unitW = (rowWidth - keyGap * (row.keys.length - 1)) / totalSpan;

    row.keys.forEach((key) => {
      const kw = unitW * (key.span ?? 1);
      // Keycap bevel shadow
      roundRect(ctx, cursorX, ry + 3, kw, keyH, 14);
      ctx.fillStyle = "rgba(4, 7, 12, 0.85)";
      ctx.fill();

      // Keycap body
      roundRect(ctx, cursorX, ry, kw, keyH, 14);
      ctx.fillStyle = key.accent ? "#F5B83D" : "#232D3F";
      ctx.fill();

      // Crisp top highlight
      roundRect(ctx, cursorX + 1, ry + 1, kw - 2, keyH - 2, 13);
      ctx.strokeStyle = key.accent ? "rgba(255, 255, 255, 0.35)" : "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.font = `${key.accent ? "700" : "500"} ${Math.round(Math.min(keyH * 0.42, 34))}px ${FONT_SANS}`;
      ctx.fillStyle = key.accent ? "#0A0F18" : key.muted ? "#9AA4B2" : "#F2F5FA";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(key.label, cursorX + kw / 2, ry + keyH / 2 + 1);

      cursorX += kw + keyGap;
    });
  });

  // Home indicator pill
  const indW = Math.min(220, w * 0.32);
  roundRect(ctx, x + (w - indW) / 2, y + h - 14, indW, 6, 3);
  ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
  ctx.fill();

  ctx.restore();
}

/**
 * Inner display of iPhone Duo (portrait coordinates: 1110 × 1580).
 * Top half (y = 0..790) maps to inner-display-right (above the fold in laptop mode).
 * Bottom half (y = 790..1580) maps to inner-display-left (below the fold in laptop mode).
 */
export function paintDuoInnerCanvas(canvas: HTMLCanvasElement, mode: "laptop" | "flat") {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = "#0A0F18";
  ctx.fillRect(0, 0, w, h);

  if (mode === "laptop") {
    const foldY = Math.round(h / 2);
    drawMacDesktop(ctx, 0, 0, w, foldY, { label: "Mac · Laptop Mode" });
    drawMacKeyboard(ctx, 0, foldY, w, h - foldY, { showHingeBar: true, bottomInset: 28 });
  } else {
    const screenH = Math.round(h * 0.66);
    drawMacDesktop(ctx, 0, 0, w, screenH, { label: "Mac · Unfolded" });
    drawMacKeyboard(ctx, 0, screenH, w, h - screenH, { showHingeBar: false, bottomInset: 28 });
  }
}

/** Outer cover display of iPhone Duo (784 × 1140 portrait). */
export function paintDuoCoverCanvas(canvas: HTMLCanvasElement) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const screenH = Math.round(h * 0.57);
  drawMacDesktop(ctx, 0, 0, w, screenH, {
    label: "Mac · Outer Display",
    compact: true,
    topInset: 42,
  });
  drawMacKeyboard(ctx, 0, screenH, w, h - screenH, { showHingeBar: false, bottomInset: 26 });
}

/** iPhone 18 Pro portrait display (720 × 1566). */
export function paintPhoneCanvas(canvas: HTMLCanvasElement) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const screenH = Math.round(h * 0.56);
  drawMacDesktop(ctx, 0, 0, w, screenH, {
    label: "Mac · iPhone",
    compact: true,
    topInset: 62,
  });
  drawMacKeyboard(ctx, 0, screenH, w, h - screenH, { showHingeBar: false, bottomInset: 36 });
}

/** iPad mini display (1080 × 1540 portrait, rotated to landscape or upright). */
export function paintIpadCanvas(canvas: HTMLCanvasElement) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const screenH = Math.round(h * 0.64);
  drawMacDesktop(ctx, 0, 0, w, screenH, {
    label: "Mac · iPad mini",
    compact: false,
    topInset: 24,
  });
  drawMacKeyboard(ctx, 0, screenH, w, h - screenH, { showHingeBar: false, bottomInset: 30 });
}
