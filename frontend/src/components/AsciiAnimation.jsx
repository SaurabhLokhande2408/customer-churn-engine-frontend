import { useEffect, useRef, useState } from 'react';

const ASCII_RAMP = ' .,:;+*?%S#@';

function imageDataToAscii(data, columns, rows) {
  const lines = [];
  for (let y = 0; y < rows; y += 1) {
    let line = '';
    for (let x = 0; x < columns; x += 1) {
      const idx = (y * columns + x) * 4;
      const lum = (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255;
      const charIdx = Math.min(ASCII_RAMP.length - 1, Math.floor(lum * (ASCII_RAMP.length - 1)));
      line += ASCII_RAMP[charIdx];
    }
    lines.push(line);
  }
  return lines.join('\n');
}

/**
 * Renders an animated WebP/GIF as live ASCII art.
 * Uses the WebCodecs ImageDecoder API when available for exact frame-by-frame
 * animation playback, and falls back to a painted <img> sampler.
 */
export default function AsciiAnimation({
  src,
  alt = 'ASCII animation',
  columns = 82,
}) {
  const imgRef = useRef(null);
  const canvasRef = useRef(null);
  const [asciiText, setAsciiText] = useState('');
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timerId = null;
    let rafId = null;
    let decoder = null;

    const sampleDrawable = (drawable, width, height) => {
      const canvas = canvasRef.current;
      if (!canvas || !width || !height) return;
      const rows = Math.max(12, Math.round(columns * (height / width) * 0.48));
      if (canvas.width !== columns || canvas.height !== rows) {
        canvas.width = columns;
        canvas.height = rows;
      }
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(drawable, 0, 0, columns, rows);
      const { data } = ctx.getImageData(0, 0, columns, rows);
      setAsciiText(imageDataToAscii(data, columns, rows));
    };

    async function startImageDecoder() {
      try {
        const response = await fetch(src);
        if (!response.ok) throw new Error('Failed to load animation');
        const buffer = await response.arrayBuffer();
        if (cancelled) return;

        const contentType = response.headers.get('content-type') || 'image/webp';
        decoder = new window.ImageDecoder({ data: buffer, type: contentType });
        await decoder.tracks.ready;

        const track = decoder.tracks.selectedTrack;
        const frameCount = track?.frameCount || 1;
        let frameIndex = 0;

        const step = async () => {
          if (cancelled || !decoder) return;
          try {
            const result = await decoder.decode({ frameIndex });
            if (cancelled) {
              result.image.close();
              return;
            }
            const frame = result.image;
            sampleDrawable(frame, frame.displayWidth, frame.displayHeight);
            const durationMs = Math.max(30, Math.round((frame.duration || 60000) / 1000));
            frame.close();

            frameIndex = (frameIndex + 1) % frameCount;
            timerId = setTimeout(step, durationMs);
          } catch {
            if (!cancelled) {
              frameIndex = 0;
              timerId = setTimeout(step, 80);
            }
          }
        };

        step();
      } catch {
        if (!cancelled) {
          startImgFallback();
        }
      }
    }

    function startImgFallback() {
      let lastTime = 0;
      const tick = (ts) => {
        if (cancelled) return;
        rafId = requestAnimationFrame(tick);
        if (ts - lastTime < 55) return;
        lastTime = ts;
        const img = imgRef.current;
        if (img && img.complete && img.naturalWidth > 0) {
          sampleDrawable(img, img.naturalWidth, img.naturalHeight);
        }
      };
      rafId = requestAnimationFrame(tick);
    }

    if (typeof window !== 'undefined' && 'ImageDecoder' in window) {
      startImageDecoder();
    } else {
      startImgFallback();
    }

    return () => {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
      if (rafId) cancelAnimationFrame(rafId);
      if (decoder) {
        try {
          decoder.close();
        } catch {
          // Ignore close errors
        }
      }
    };
  }, [src, columns]);

  if (hasError) {
    return (
      <pre className="font-mono text-xs leading-relaxed text-neutral-300">
{`   +----------------------------------+
   |  [~/customer-churn-engine]       |
   |  $ python -m uvicorn backend...  |
   |  > training_of_models()   [OK]   |
   |  > ensemble_stacking()    [OK]   |
   +----------------------------------+`}
      </pre>
    );
  }

  return (
    <div className="relative flex w-full items-center justify-center overflow-hidden bg-[#141414]">
      {/* Fallback painted image kept behind opaque ASCII layer so browser decodes frames */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        onError={() => setHasError(true)}
        className="pointer-events-none absolute h-32 w-32 object-contain"
      />
      <canvas ref={canvasRef} className="hidden" />

      <div className="relative z-10 flex w-full items-center justify-center bg-[#141414]">
        {!asciiText ? (
          <span className="py-12 font-mono text-xs text-neutral-500">
            Loading ASCII animation...
          </span>
        ) : (
          <pre
            aria-label={alt}
            className="select-none overflow-x-auto font-mono text-[8px] leading-[1.08] tracking-[0.06em] text-neutral-200 sm:text-[9px] md:text-[10px]"
          >
            {asciiText}
          </pre>
        )}
      </div>
    </div>
  );
}
