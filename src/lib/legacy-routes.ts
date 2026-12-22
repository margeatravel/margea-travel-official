const normalize = (value: string) =>
  value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/**
 * Old links (Google, shared messages) still point to pages that no longer
 * exist. Returns the closest live page, or null when nothing matches.
 */
export function getLegacyRedirect(pathname: string): string | null {
  let path = pathname;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    // malformed escape: match on the raw path
  }
  const p = normalize(path);

  if (/garrafon|delfin|dolphin/.test(p)) return "/tours/dolphin-swim-experience";
  if (/fondo-?(de-?)?cristal|glass-?bottom/.test(p)) return "/tours/isla-mujeres";
  if (/a-?la-?carta/.test(p)) return "/tours";
  if (/^\/(destinations?|destinos?)(\/|$)/.test(p)) return "/stays";
  if (/^\/tours?\/.*isla-?mujeres/.test(p)) return "/tours/isla-mujeres";
  if (/^\/tours?\/.*chichen/.test(p)) return "/tours/chichen-itza";
  if (/^\/tour(\/|$)/.test(p)) return "/tours";
  return null;
}
