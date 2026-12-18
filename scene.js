(function () {
  var W = 0, H = 0, F = [], SP = null, zoom = -1;
  function makeFlake(size) {
    var cv = document.createElement('canvas'); cv.width = cv.height = size;
    var g = cv.getContext('2d');
    g.translate(size / 2, size / 2);
    g.strokeStyle = 'rgba(236,246,255,.95)'; g.lineCap = 'round';
    var arms = 6, len = size * .42;
    function branch(x, y, ang, l, depth) {
      if (depth > 2 || l < 3) return;
      var nx = x + Math.cos(ang) * l, ny = y + Math.sin(ang) * l;
      g.lineWidth = Math.max(.4, (3 - depth) * .9);
      g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
      if (depth < 2) {
        branch(nx, ny, ang + .62, l * .5, depth + 1);
        branch(nx, ny, ang - .62, l * .5, depth + 1);
        branch(x + Math.cos(ang) * l * .5, y + Math.sin(ang) * l * .5, ang + .9, l * .35, depth + 1);
        branch(x + Math.cos(ang) * l * .5, y + Math.sin(ang) * l * .5, ang - .9, l * .35, depth + 1);
      }
    }
    for (var i = 0; i < arms; i++) branch(0, 0, i / arms * 6.2832, len, 0);
    g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(0, 0, size * .02, 0, 6.2832); g.fill();
    return cv;
  }
  function init(S) {
    W = S.W; H = S.H; SP = AK.glow('rgba(220,238,255,1)', 32);
    F = [];
    for (var i = 0; i < 13; i++) F.push({ x: Math.random() * W, y: Math.random() * H, s: 40 + Math.random() * 60,
      rot: Math.random() * 6.28, vr: (Math.random() - .5) * .3, v: 4 + Math.random() * 10, ph: Math.random() * 6.3, img: makeFlake(160) });
  }
  function resize(w, h) { W = w; H = h; }
  function frame(c, S) {
    var t = S.t, p = S.p;
    c.globalCompositeOperation = 'lighter';
    for (var i = 0; i < F.length; i++) {
      var f = F[i], isZ = (zoom === i);
      if (!isZ) {
        f.y += f.v * S.dt / 1000 * (1 + p); f.x += Math.sin(t * .3 + f.ph) * 8 * S.dt / 1000; f.rot += f.vr * S.dt / 1000;
        if (f.y > H + 60) { f.y = -60; f.x = Math.random() * W; }
      } else {
        f.x += (W / 2 - f.x) * .12; f.y += (H * .5 - f.y) * .12;
      }
      var sc = isZ ? Math.min(W, H) / 300 : 1;
      var sz = f.s * sc * (isZ ? 3.4 : 1);
      c.save(); c.translate(f.x, f.y); c.rotate(isZ ? f.rot * .2 : f.rot);
      c.globalAlpha = isZ ? .95 : .55;
      c.drawImage(f.img, -sz / 2, -sz / 2, sz, sz);
      c.restore();
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  window.addEventListener('pointerdown', function (e) {
    if (zoom >= 0) { zoom = -1; return; }
    var best = -1, bd = 90 * 90;
    for (var i = 0; i < F.length; i++) { var dx = F[i].x - e.clientX, dy = F[i].y - e.clientY, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i; } }
    if (best >= 0) zoom = best;
  });
  AK.start({ init: init, frame: frame, resize: resize });
  AK.sound('assets/amb.mp3');
})();
