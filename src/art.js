// Project a twisted, tapered ribbon onto a plane. The mesh remains vector-sharp at any size.
export function ribbon() {
  function project(t, u) {
    const angle = t * 5.2 - 1.4;
    const width = 67 + 13 * Math.sin(Math.PI * t);
    const side = (u - 0.5) * 2 * width;
    return [
      51 + t * 383 + side * Math.cos(angle) * 0.72,
      178 -
        76 * Math.sin(t * 2 * Math.PI - 0.25) -
        42 * t +
        side * Math.sin(angle),
    ]
      .map((n) => n.toFixed(2))
      .join(",");
  }
  const lines = [];
  for (let j = 0; j <= 74; j++) {
    const u = j / 74;
    const points = Array.from({ length: 141 }, (_, i) => project(i / 140, u));
    lines.push(
      '<polyline points="' +
        points.join(" ") +
        '" stroke="url(#silk)" stroke-width="1.05"/>',
    );
  }
  for (let i = 0; i <= 115; i++) {
    lines.push(
      '<polyline points="' +
        project(i / 115, 0) +
        " " +
        project(i / 115, 1) +
        '" stroke="#9380ed" opacity=".16" stroke-width=".6"/>',
    );
  }
  return (
    '<svg viewBox="0 0 500 325" fill="none"><defs><linearGradient id="silk"><stop stop-color="#ab9cef"/><stop offset=".27" stop-color="#6450c7"/><stop offset=".55" stop-color="#c7baf9"/><stop offset=".78" stop-color="#7660d7"/><stop offset="1" stop-color="#b4a2f2"/></linearGradient></defs>' +
    lines.join("") +
    "</svg>"
  );
}
