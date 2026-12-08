// Internal navigation for the Robotics module (no router library needed).
//   { page: 'home' }
//   { page: 'level', levelId, itemId, view }   view: 'learn' | 'video' | 'quiz'

export const HOME = { page: 'home' };

export function routeToHash(route, prefix) {
  if (route.page !== 'level') return prefix;
  let h = `${prefix}/${route.levelId}`;
  if (route.itemId) h += `/${route.itemId}`;
  if (route.itemId && route.view && route.view !== 'learn') h += `/${route.view}`;
  return h;
}

export function hashToRoute(hash, prefix) {
  if (!hash || !hash.startsWith(prefix)) return null;
  const [levelId, itemId, view] = hash.slice(prefix.length).split('/').filter(Boolean);
  if (!levelId) return HOME;
  return { page: 'level', levelId, itemId, view: view || 'learn' };
}

export function sameRoute(a, b) {
  return a.page === b.page && a.levelId === b.levelId && a.itemId === b.itemId && (a.view || 'learn') === (b.view || 'learn');
}
