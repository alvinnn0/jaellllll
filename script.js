document.addEventListener('DOMContentLoaded', () => {

  // ---------- Generador matemático de la flor ASCII ----------
  const W = 96, H = 60;
  const cx = 48, cy = 18;
  const dyScale = 2.15;
  const kPetalos = 4;
  const Rmax = 19;

  const densos  = ['@','#','%','&','8'];
  const medios  = ['*','+','x','o','X','O','0'];
  const bordes  = ['.',':',',',"'",'`','-'];
  const letras  = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'.split('');
  const numeros = '0123456789'.split('');

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function crearGrid() {
    const grid = Array.from({ length: H }, () => Array(W).fill(null));

    // Borde inferior real de la flor (donde el tallo debe conectar)
    const radioVerticalFlor = Rmax / dyScale; // en filas
    const filaBaseFlor = cy + Math.round(radioVerticalFlor);

    // ---- Pétalos ----
    for (let row = 0; row < H; row++) {
      for (let col = 0; col < W; col++) {
        const dx = col - cx;
        const dy = (row - cy) * dyScale;
        const theta = Math.atan2(dy, dx);
        const radius = Math.sqrt(dx * dx + dy * dy);
        const frontera = Rmax * Math.abs(Math.cos(kPetalos * theta));

        if (radius <= frontera && radius > 4.2) {
          const t = radius / frontera;
          let ch;
          if (t < 0.35) ch = pick(densos);
          else if (t < 0.7) ch = pick(medios);
          else ch = pick(bordes);
          if (Math.random() < 0.13) ch = pick(letras.concat(numeros));
          grid[row][col] = { ch, tipo: 'petalo' };
        }
      }
    }

    // ---- Centro ----
    for (let row = 0; row < H; row++) {
      for (let col = 0; col < W; col++) {
        const dx = col - cx;
        const dy = (row - cy) * dyScale;
        const radius = Math.sqrt(dx * dx + dy * dy);
        if (radius <= 4.2) {
          let ch = pick(densos);
          if (Math.random() < 0.3) ch = pick(numeros);
          grid[row][col] = { ch, tipo: 'centro' };
        }
      }
    }

    // ---- Tallo: empieza pegado a la base de la flor (sin espacio) ----
    const stemTop = filaBaseFlor - 1; // se solapa 1 fila con el petalo inferior
    const stemBottom = stemTop + 24;
    const stemChars = ['|', '‖', 'I', 'l'];
    for (let row = stemTop; row < stemBottom && row < H; row++) {
      for (let col = cx - 2; col <= cx + 2; col++) {
        const dist = Math.abs(col - cx);
        if (dist <= 1 || Math.random() < 0.4) {
          grid[row][col] = { ch: pick(stemChars), tipo: 'tallo' };
        }
      }
    }

    // ---- Hojas: mas pequeñas, pegadas al tallo, sin invadir los petalos ----
    const hojaChars = ['~','v','w','V','^'];
    function dibujarHoja(filaBase, direccion) {
      const largo = 9;
      for (let i = 0; i < largo; i++) {
        const progreso = i / largo;
        const ancho = Math.round(Math.sin(progreso * Math.PI) * 3) + 1;
        for (let j = -ancho; j <= ancho; j++) {
          const col = cx + direccion * (i + 1);
          const row = filaBase + j;
          if (row >= 0 && row < H && col >= 0 && col < W && !grid[row][col]) {
            const bordeHoja = ancho - Math.abs(j) <= 1;
            grid[row][col] = {
              ch: bordeHoja ? pick(['^','v','<','>']) : pick(hojaChars),
              tipo: 'hoja'
            };
          }
        }
      }
    }
    // Colocadas debajo del punto donde termina la flor, pegadas al tallo
    dibujarHoja(stemTop + 9, -1);
    dibujarHoja(stemTop + 15, 1);

    // ---- Maceta ----
    const maceta = stemBottom;
    const macetaChars = ['=','#','-','_'];
    if (maceta + 4 < H) {
      for (let row = maceta; row < maceta + 4; row++) {
        const estrechar = row - maceta;
        for (let col = cx - 9 + estrechar; col <= cx + 9 - estrechar; col++) {
          if (col >= 0 && col < W) grid[row][col] = { ch: pick(macetaChars), tipo: 'maceta' };
        }
      }
    }

    return grid;
  }

  const grid = crearGrid();

  const claseTipo = {
    petalo: 'c-petalo',
    centro: 'c-centro',
    tallo: 'c-tallo',
    hoja: 'c-hoja',
    maceta: 'c-maceta'
  };

  const tokens = [];
  for (let row = 0; row < H; row++) {
    for (let col = 0; col < W; col++) {
      const celda = grid[row][col];
      if (celda) {
        tokens.push(`<span class="${claseTipo[celda.tipo]}">${celda.ch}</span>`);
      } else {
        tokens.push(' ');
      }
    }
    tokens.push('\n');
  }

  const contenedor = document.getElementById('flor-ascii');
  let i = 0;
  const porTick = 14;
  const velocidad = 3;

  function dibujarASCII() {
    if (i < tokens.length) {
      let html = '';
      for (let k = 0; k < porTick && i < tokens.length; k++, i++) {
        html += tokens[i];
      }
      contenedor.innerHTML += html;
    } else {
      contenedor.classList.add('terminado');
      return;
    }
    setTimeout(dibujarASCII, velocidad);
  }

  contenedor.innerHTML = '<span class="cursor">▌</span>';
  setTimeout(() => {
    contenedor.innerHTML = '';
    dibujarASCII();
  }, 100);

  // ---------- Pétalos cayendo de fondo ----------
  const contenedorParticulas = document.getElementById('particulas');
  function crearMota() {
    const mota = document.createElement('div');
    mota.className = 'mota';
    const size = 6 + Math.random() * 10;
    mota.style.width = size + 'px';
    mota.style.height = size + 'px';
    mota.style.left = Math.random() * 100 + 'vw';
    mota.style.setProperty('--drift', (Math.random() * 80 - 40) + 'px');
    mota.style.animationDuration = (8 + Math.random() * 10) + 's';
    contenedorParticulas.appendChild(mota);
    setTimeout(() => mota.remove(), 20000);
  }
  setInterval(crearMota, 600);
  for (let i = 0; i < 8; i++) setTimeout(crearMota, i * 300);

});