// Turns an Instagram post/reel link into its official embed address.
// Accepts links like https://www.instagram.com/reel/ABC123/ or /p/ABC123/.
export function getInstagramEmbed(url) {
  if (!url || typeof url !== 'string') return '';
  const m = url.trim().match(/instagram\.com\/(?:[\w.]+\/)?(reel|reels|p|tv)\/([\w-]+)/i);
  if (!m) return '';
  const kind = m[1].toLowerCase() === 'p' ? 'p' : m[1].toLowerCase() === 'tv' ? 'tv' : 'reel';
  return `https://www.instagram.com/${kind}/${m[2]}/embed/`;
}
