/* ═════════════════════════════════════════════════════════════
   MODULE TRACÉ — glyphes vectoriels, validation, générateurs
   — Chaque glyphe = liste de TRAITS dans l'ordre d'écriture scolaire,
     chaque trait = polyligne de points dans une boîte 100×100
     (repères : haut 10, ligne médiane 45, ligne de base 90, jambage ≤ 98).
   — Le sens du trait est le sens des points (départ = 1er point).
   — Pour enrichir : ajouter une entrée à TRACE_GLYPHS.
   (module repris de la version 3, sans DOM)
   ═════════════════════════════════════════════════════════════ */

/* Échantillonne un arc (a0→a1 en degrés ; a1 < a0 = sens anti-horaire à l'écran) */
function arcPts(cx, cy, r, a0, a1, steps){
  steps = steps || 18;
  const out = [];
  for (let i=0;i<=steps;i++){
    const a = (a0 + (a1-a0)*i/steps) * Math.PI/180;
    out.push([cx + r*Math.cos(a), cy + r*Math.sin(a)]);
  }
  return out;
}
const circleCCW = (cx,cy,r,start) => arcPts(cx,cy,r, start===undefined?-90:start, (start===undefined?-90:start)-360, 26);

const TRACE_GLYPHS = {
  /* ---- MAJUSCULES ---- */
  A: [ [[15,90],[50,10]], [[50,10],[85,90]], [[28,62],[72,62]] ],
  B: [ [[22,10],[22,90]], arcPts(22,30,20,-90,90), arcPts(22,69,22,-90,90) ],
  C: [ arcPts(55,50,38,-55,-305) ],
  D: [ [[25,10],[25,90]], arcPts(25,50,40,-90,90) ],
  E: [ [[25,10],[25,90]], [[25,10],[78,10]], [[25,50],[68,50]], [[25,90],[78,90]] ],
  F: [ [[25,10],[25,90]], [[25,10],[78,10]], [[25,50],[68,50]] ],
  G: [ arcPts(52,50,38,-50,-300), [[88,58],[58,58]] ],
  H: [ [[22,10],[22,90]], [[78,10],[78,90]], [[22,50],[78,50]] ],
  I: [ [[50,10],[50,90]] ],
  J: [ [[58,10],[58,72],[52,85],[38,88],[28,78]] ],
  K: [ [[22,10],[22,90]], [[75,10],[24,54]], [[38,44],[76,90]] ],
  L: [ [[26,10],[26,90],[78,90]] ],
  M: [ [[15,90],[15,10],[50,62],[85,10],[85,90]] ],
  N: [ [[20,90],[20,10],[80,90],[80,10]] ],
  O: [ circleCCW(50,50,38) ],
  P: [ [[25,10],[25,90]], arcPts(25,31,21,-90,90) ],
  Q: [ circleCCW(50,48,36), [[62,68],[85,92]] ],
  R: [ [[25,10],[25,90]], arcPts(25,31,21,-90,90), [[30,52],[76,90]] ],
  S: [ [[76,20],[58,10],[38,12],[28,26],[38,42],[58,50],[70,60],[72,76],[58,88],[36,90],[22,78]] ],
  T: [ [[15,10],[85,10]], [[50,10],[50,90]] ],
  U: [ [[20,10],[20,62],[28,84],[50,90],[72,84],[80,62],[80,10]] ],
  V: [ [[15,10],[50,90],[85,10]] ],
  W: [ [[10,10],[30,90],[50,32],[70,90],[90,10]] ],
  X: [ [[18,10],[82,90]], [[82,10],[18,90]] ],
  Y: [ [[15,10],[50,52]], [[85,10],[50,52],[50,90]] ],
  Z: [ [[18,10],[82,10],[18,90],[82,90]] ],
  /* ---- MINUSCULES (script, hauteur d'x 45→90) ---- */
  a: [ circleCCW(46,68,21,-40), [[67,48],[67,90]] ],
  b: [ [[30,10],[30,90]], arcPts(48,68,20,150,-150,20) ],
  c: [ arcPts(52,68,22,-50,-310) ],
  d: [ [[70,10],[70,90]], arcPts(50,68,21,30,-330,20) ],
  e: [ [[28,68],[70,68],[68,55],[52,46],[34,52],[27,68],[33,84],[50,91],[68,84]] ],
  f: [ [[66,16],[54,10],[44,18],[43,90]], [[28,46],[62,46]] ],
  g: [ circleCCW(48,64,19,-40), [[67,46],[67,86],[58,97],[40,95],[32,88]] ],
  h: [ [[30,10],[30,90]], [[30,58],[42,46],[58,48],[61,60],[61,90]] ],
  i: [ [[50,46],[50,90]], [[50,28],[50,33]] ],
  j: [ [[56,46],[56,84],[48,96],[34,94],[27,86]], [[56,28],[56,33]] ],
  k: [ [[30,10],[30,90]], [[60,46],[32,68]], [[42,60],[62,90]] ],
  l: [ [[50,10],[50,90]] ],
  m: [ [[24,46],[24,90]], [[24,56],[34,45],[44,50],[46,60],[46,90]], [[46,58],[56,45],[66,50],[68,60],[68,90]] ],
  n: [ [[30,46],[30,90]], [[30,57],[42,45],[57,48],[61,60],[61,90]] ],
  o: [ circleCCW(50,68,21) ],
  p: [ [[30,46],[30,98]], arcPts(48,67,20,150,-150,20) ],
  q: [ circleCCW(48,66,20,-40), [[67,46],[67,98]] ],
  r: [ [[35,46],[35,90]], [[35,60],[45,47],[58,46],[64,52]] ],
  s: [ [[64,52],[50,45],[36,48],[33,58],[45,66],[58,70],[64,80],[54,89],[38,90],[28,83]] ],
  t: [ [[48,15],[48,82],[56,90],[64,86]], [[32,45],[66,45]] ],
  u: [ [[30,46],[30,76],[38,89],[54,88],[63,78],[65,64],[65,46]], [[65,60],[65,90]] ],
  v: [ [[28,46],[50,90],[72,46]] ],
  w: [ [[22,46],[35,90],[50,58],[65,90],[78,46]] ],
  x: [ [[30,46],[70,90]], [[70,46],[30,90]] ],
  y: [ [[30,46],[50,84]], [[72,46],[50,90],[40,98],[30,94]] ],
  z: [ [[30,46],[70,46],[30,90],[70,90]] ],
  /* ---- CHIFFRES ---- */
  '1': [ [[35,26],[55,10],[55,90]] ],
  '2': [ [[27,26],[36,12],[56,10],[70,20],[70,34],[27,90],[76,90]] ],
  '3': [ [[26,16],[48,10],[64,20],[62,38],[46,47],[62,55],[70,70],[60,86],[38,91],[24,81]] ],
  '4': [ [[58,10],[22,62],[82,62]], [[64,34],[64,90]] ],
  '5': [ [[70,10],[32,10],[29,45],[50,40],[66,48],[70,66],[60,84],[38,90],[25,80]] ],
  '6': [ [[64,12],[42,24],[30,48],[28,70],[38,88],[58,89],[68,76],[66,60],[52,52],[34,58]] ],
  '7': [ [[22,10],[80,10],[46,90]] ],
  '8': [ [[50,48],[32,38],[34,16],[50,10],[66,16],[68,38],[50,48],[29,62],[32,85],[50,91],[68,85],[71,62],[50,48]] ],
  '9': [ circleCCW(48,30,19,-20), [[67,28],[64,64],[56,90]] ],
};
/* Le 0 : ellipse anti-horaire (rx 26, ry 40), départ en haut */
TRACE_GLYPHS['0'] = [ (function(){ const out=[]; for(let i=0;i<=26;i++){ const a=(-90-360*i/26)*Math.PI/180; out.push([50+26*Math.cos(a),50+40*Math.sin(a)]); } return out; })() ];

/* tracés préparatoires (petite section) : traits, rond, croix, zigzag, vague */
Object.assign(TRACE_GLYPHS, {
  _v: [ [[50,12],[50,88]] ],
  _h: [ [[12,50],[88,50]] ],
  _d: [ [[18,16],[82,84]] ],
  _o: [ circleCCW(50,50,34) ],
  _x: [ [[20,20],[80,80]], [[80,20],[20,80]] ],
  _z: [ [[12,70],[31,30],[50,70],[69,30],[88,70]] ],
  _w: [ (function(){ const o = []; for (let i = 0; i <= 30; i++){ const x = 10 + i * 80 / 30; o.push([x, 50 - 18 * Math.sin(i / 30 * Math.PI * 3)]); } return o; })() ],
});

/* ---------- Géométrie de validation ---------- */
function dist(a, b){ const dx=a[0]-b[0], dy=a[1]-b[1]; return Math.sqrt(dx*dx+dy*dy); }
function distToSeg(p, a, b){
  const vx=b[0]-a[0], vy=b[1]-a[1];
  const L2 = vx*vx+vy*vy;
  if (!L2) return dist(p,a);
  let t = ((p[0]-a[0])*vx + (p[1]-a[1])*vy) / L2;
  t = Math.max(0, Math.min(1, t));
  return dist(p, [a[0]+t*vx, a[1]+t*vy]);
}
function distToPath(p, path){
  let d = Infinity;
  for (let i=0;i<path.length-1;i++) d = Math.min(d, distToSeg(p, path[i], path[i+1]));
  return d;
}
function pathLength(path){ let L=0; for (let i=0;i<path.length-1;i++) L += dist(path[i], path[i+1]); return L; }
function resamplePath(path, step){
  if (path.length < 2) return path.slice();
  const out = [path[0].slice()];
  let carry = 0;
  for (let i=0;i<path.length-1;i++){
    const a = path[i], b = path[i+1], L = dist(a,b);
    if (!L) continue;
    let t = (step - carry) / L;
    while (t <= 1){
      out.push([a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t]);
      t += step / L;
    }
    carry = (carry + L) % step;
  }
  out.push(path[path.length-1].slice());
  return out;
}

/* Valide un trait utilisateur contre un trait modèle.
   tol : tolérance en unités de la boîte 100×100 (large 3-5 ans, fine 6-8).
   Règles : bon départ (sens du trait), bonne arrivée, couverture complète
   du modèle, pas d'excursion loin du modèle, pas de gribouillage (longueur). */
function validateStroke(user, tmpl, tol){
  if (!user || user.length < 2) return { ok:false, why:'court' };
  const tSamp = resamplePath(tmpl, 4);
  const uSamp = resamplePath(user, 3);
  if (dist(uSamp[0], tmpl[0]) > tol*1.5) return { ok:false, why:'depart' };
  if (dist(uSamp[uSamp.length-1], tmpl[tmpl.length-1]) > tol*1.5) return { ok:false, why:'arrivee' };
  for (const tp of tSamp){                       // couverture : chaque point du modèle est approché
    let near = false;
    for (const up of uSamp){ if (dist(tp, up) <= tol){ near = true; break; } }
    if (!near) return { ok:false, why:'trou' };
  }
  for (const up of uSamp){                       // pas d'excursion hors du chemin
    if (distToPath(up, tmpl) > tol*1.6) return { ok:false, why:'sorti' };
  }
  const lu = pathLength(user), lt = Math.max(8, pathLength(tmpl));
  if (lu > lt * 2.6) return { ok:false, why:'gribouillage' };
  return { ok:true };
}
EA.Trace = { TRACE_GLYPHS, validateStroke, resamplePath, pathLength };
