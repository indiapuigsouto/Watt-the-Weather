const canvas = document.getElementById('earthCanvas');
const ctx = canvas.getContext('2d');

canvas.width = 900;
canvas.height = 450;

const W = canvas.width;
const H = canvas.height;

const imageURL = 'https://images.unsplash.com/photo-1713098965471-d324f294a71d?crop=entropy&cs=srgb&fm=jpg&ixid=M3wzMjM4NDZ8MHwxfHJhbmRvbXx8fHx8fHx8fDE3NTc2NzQzODl8&ixlib=rb-4.1.0&q=85';
const img = new Image();
img.crossOrigin = "Anonymous";
img.src = imageURL;

let marker = null; 


const speedSelect = document.getElementById('speed');
const toggleBtn = document.getElementById('toggle');
let cycleDuration = Number(speedSelect.value);
let paused = false;

speedSelect.addEventListener('change', (e) => {
  cycleDuration = Number(e.target.value);
});

toggleBtn.addEventListener('click', () => {
  paused = !paused;
  toggleBtn.textContent = paused ? 'Play' : 'Pause';
});

const deg2rad = Math.PI / 180;
const cosLon = new Float32Array(W);
const sinLon = new Float32Array(W);
const sinLat = new Float32Array(H);
const cosLat = new Float32Array(H);

for (let x = 0; x < W; x++) {
  const lon = (x / W) * 360 - 180;
  const r = lon * deg2rad;
  cosLon[x] = Math.cos(r);
  sinLon[x] = Math.sin(r);
}
for (let y = 0; y < H; y++) {
  const lat = 90 - (y / H) * 180;
  const r = lat * deg2rad;
  sinLat[y] = Math.sin(r);
  cosLat[y] = Math.cos(r);
}

function smoothstep(a, b, x) {
  let t = (x - a) / (b - a);
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
}

function drawMarker(lat, lon) {
  const x = ((lon + 180) / 360) * W;
  const y = ((90 - lat) / 180) * H;

  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fillStyle = "red";
  ctx.fill();
  ctx.strokeStyle = "white";
  ctx.lineWidth = 1;
  ctx.stroke();
}

img.onload = () => {
  function frame() {
    if (!paused) {
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(img, 0, 0, W, H);

      const now = Date.now();
      const t = (now % cycleDuration) / cycleDuration;
      const subsolarLonDeg = t * 360 - 180;
      const sLon = subsolarLonDeg * deg2rad;
      const cs = Math.cos(sLon);
      const ss = Math.sin(sLon);

      const delta = 0; // equinox
      const sinDelta = Math.sin(delta);
      const cosDelta = Math.cos(delta);

      try {
        const imageData = ctx.getImageData(0, 0, W, H);
        const data = imageData.data;
        let p = 0;
        for (let y = 0; y < H; y++) {
          const sLat = sinLat[y];
          const cLat = cosLat[y];
          for (let x = 0; x < W; x++) {
            const cosH = cosLon[x] * cs + sinLon[x] * ss;
            const cosZ = sLat * sinDelta + cLat * cosDelta * cosH;
            const tterm = smoothstep(-0.07, 0.07, cosZ);
            const bright = 0.12 + 0.88 * tterm;
            const gammaCorrect = Math.pow(bright, 0.85);

            data[p] = Math.round(data[p] * gammaCorrect);
            data[p + 1] = Math.round(data[p + 1] * gammaCorrect);
            data[p + 2] = Math.round(data[p + 2] * gammaCorrect);
            p += 4;
          }
        }
        ctx.putImageData(imageData, 0, 0);
      } catch (err) {
        
      }

      if (marker) {
        drawMarker(marker.lat, marker.lon);
      }
    }

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
};


document.getElementById("goBtn").addEventListener("click", async () => {
  const q = document.getElementById("locationInput").value.trim();
  if (!q) return;

  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}`;
  try {
    const res = await fetch(url);
    const data = await res.json();
    if (data && data.length > 0) {
      const lat = parseFloat(data[0].lat);
      const lon = parseFloat(data[0].lon);
      marker = { lat, lon };
    } else {
      alert("Location not found.");
    }
  } catch (err) {
    console.error("Geocoding failed", err);
  }
});
