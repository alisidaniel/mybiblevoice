import type { Verse } from "../types";

/** Render a 1080×1080 PNG of the verse with branding, as a Blob. */
export async function renderVerseImage(verse: Verse): Promise<Blob> {
  const W = 1080;
  const H = 1080;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // Background: black
  ctx.fillStyle = "#0A0A0A";
  ctx.fillRect(0, 0, W, H);

  // Subtle gold radial glow, top-left
  const grad = ctx.createRadialGradient(W * 0.1, H * 0.1, 0, W * 0.1, H * 0.1, W * 0.9);
  grad.addColorStop(0, "rgba(229,185,79,0.12)");
  grad.addColorStop(1, "rgba(229,185,79,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Gold "M" mark top-left
  ctx.fillStyle = "#E5B94F";
  roundRect(ctx, 80, 80, 64, 64, 16);
  ctx.fill();
  ctx.fillStyle = "#000";
  ctx.font = "bold 34px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("M", 112, 114);

  // Wordmark
  ctx.fillStyle = "#FAFAFA";
  ctx.font = "600 30px Inter, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("MyBibleVoice", 164, 114);

  // "VERSE OF THE DAY" label with gold diamond
  ctx.fillStyle = "#E5B94F";
  ctx.beginPath();
  ctx.moveTo(86, 180);
  ctx.lineTo(92, 174);
  ctx.lineTo(98, 180);
  ctx.lineTo(92, 186);
  ctx.closePath();
  ctx.fill();
  ctx.font = "600 22px Inter, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("VERSE OF THE DAY", 112, 180);

  // Verse text — wrapped, serif
  const verseText = `"${verse.text}"`;
  const verseFontSize = verseText.length > 180 ? 52 : verseText.length > 100 ? 60 : 68;
  ctx.font = `400 ${verseFontSize}px "Instrument Serif", Georgia, serif`;
  ctx.fillStyle = "#FFFFFF";
  const lines = wrapText(ctx, verseText, W - 160);
  const lineHeight = verseFontSize * 1.22;
  const startY = (H - lines.length * lineHeight) / 2 - 40;
  lines.forEach((line, i) => {
    ctx.fillText(line, 80, startY + i * lineHeight);
  });

  // Reference
  ctx.font = "500 30px Inter, sans-serif";
  ctx.fillStyle = "#E5B94F";
  ctx.fillText(`— ${verse.reference} (${verse.translation})`, 80, H - 180);

  // Footer: MyBibleVoice.com
  ctx.font = "400 22px Inter, sans-serif";
  ctx.fillStyle = "rgba(250,250,250,0.45)";
  ctx.textAlign = "right";
  ctx.fillText("mybiblevoice.com", W - 80, H - 80);

  // Round the corners? No — PNG is square; platforms round it.
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Image render failed"));
    }, "image/png");
  });
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}