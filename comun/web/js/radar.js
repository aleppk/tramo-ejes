/* Radar de cinco ejes en SVG puro (sin librerías). */
'use strict';
function radarSVG(valores, opciones) {
  const o = Object.assign({ tam: 360, previo: null, etiquetas: true }, opciones || {});
  const n = valores.length, c = o.tam / 2, r = o.tam * (o.etiquetas ? 0.3 : 0.42);
  const pt = (i, f) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [c + Math.cos(a) * r * f, c + Math.sin(a) * r * f];
  };
  const poli = (fs) => fs.map((f, i) => pt(i, f).map((x) => x.toFixed(1)).join(',')).join(' ');
  const vb = o.etiquetas ? `${-o.tam * 0.1} ${o.tam * 0.02} ${o.tam * 1.2} ${o.tam * 0.98}` : `0 0 ${o.tam} ${o.tam}`;
  let s = `<svg class="radar" viewBox="${vb}" role="img" aria-labelledby="radar-t radar-d">`;
  s += `<title id="radar-t">Perfil de los 5 ejes</title><desc id="radar-d">${valores.map((v) => `${v.nombre}: ${v.valor} de 100`).join('. ')}.</desc>`;
  [0.25, 0.5, 0.75, 1].forEach((f) => { s += `<polygon class="r-malla${f === 0.25 ? ' r-zona' : ''}" points="${poli(Array(n).fill(f))}"/>`; });
  for (let i = 0; i < n; i++) { const [x, y] = pt(i, 1); s += `<line class="r-eje" x1="${c}" y1="${c}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }
  if (o.previo) s += `<polygon class="r-previo" points="${poli(o.previo.map((v) => Math.max(v, 2) / 100))}"/>`;
  s += `<polygon class="r-area" points="${poli(valores.map((v) => Math.max(v.valor, 2) / 100))}"/>`;
  valores.forEach((v, i) => { const [x, y] = pt(i, Math.max(v.valor, 2) / 100); s += `<circle class="r-punto r-${v.nivel}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5"/>`; });
  if (o.etiquetas) {
    valores.forEach((v, i) => {
      const [x, y] = pt(i, 1.2);
      const anc = Math.abs(x - c) < 4 ? 'middle' : x > c ? 'start' : 'end';
      s += `<text class="r-et" x="${x.toFixed(1)}" y="${(y + (y < c - 10 ? -4 : 6)).toFixed(1)}" text-anchor="${anc}"><tspan class="r-num">${v.n}</tspan> ${v.nombre}<tspan class="r-val" x="${x.toFixed(1)}" dy="1.25em">${v.valor}</tspan></text>`;
    });
  }
  return s + '</svg>';
}
