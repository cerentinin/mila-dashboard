// Icons exported from the Figma design (src/assets/figma). Each is single-color, so the color is
// swapped for currentColor and set per use.
import crit from '../assets/figma/crit.svg?raw';
import warn from '../assets/figma/warn.svg?raw';
import down from '../assets/figma/down.svg?raw';
import ok from '../assets/figma/ok.svg?raw';
import sparkle from '../assets/figma/sparkle.svg?raw';
import search from '../assets/figma/search.svg?raw';
import smile from '../assets/figma/smile.svg?raw';
import notebook from '../assets/figma/notebook.svg?raw';

const SOURCES = { critical: crit, warning: warn, trending: down, ok, sparkle, search, smile, notebook };

const prepared = Object.fromEntries(
  Object.entries(SOURCES).map(([name, svg]) => [
    name,
    svg
      .replace(/#[0-9A-Fa-f]{6}/g, 'currentColor')
      .replace(/<svg([^>]*?) width="[^"]*" height="[^"]*"/, '<svg$1 width="100%" height="100%"'),
  ]),
);

export default function Icon({ name, size = 13, color, style, label }) {
  return (
    <span
      className="icon"
      style={{ width: size, height: size, color, ...style }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: prepared[name] }}
    />
  );
}
