// Accepts a full YouTube URL (watch, youtu.be, embed, shorts) or a bare
// 11-character video ID. Returns the ID, or '' when nothing valid is given.
export function getYouTubeId(value) {
  if (!value || typeof value !== 'string') return '';
  const v = value.trim();
  if (/^[\w-]{11}$/.test(v)) return v;
  const patterns = [
    /youtu\.be\/([\w-]{11})/,
    /[?&]v=([\w-]{11})/,
    /youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})/,
    /youtube\.com\/shorts\/([\w-]{11})/,
  ];
  for (const p of patterns) {
    const m = v.match(p);
    if (m) return m[1];
  }
  return '';
}
