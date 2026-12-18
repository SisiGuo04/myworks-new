// A tube drawn as circular cross-sections along a trefoil curve.
const tau = Math.PI * 2;
const { sin, cos, atan2, hypot } = Math;

function curve(t) {
  return [sin(t) + 2 * sin(2*t), cos(t) - 2 * cos(2*t), -1.09 * sin(3*t)];
}

function rotate([x,y,z], pitch, yaw, roll) {
  const a = x*cos(yaw) + z*sin(yaw);
  const b = z*cos(yaw) - x*sin(yaw);
  const c = y*cos(pitch) - b*sin(pitch);
  return [a*cos(roll) - c*sin(roll), a*sin(roll) + c*cos(roll), y*sin(pitch) + b*cos(pitch)];
}

function draw(ctx, pitch, yaw, roll, dark) {
  const count = 450, radius = .84;
  const rings = [];
  for (let i = 0; i < count; i++) {
    const t = i * tau / count;
    const [x,y,z] = rotate(curve(t), pitch, yaw, roll);
    const [u,v,w] = rotate(curve(t+.001), pitch, yaw, roll);
    const tilt = Math.abs((w-z)/hypot(u-x,v-y,w-z));
    rings.push({x,y,z, angle:atan2(v-y,u-x), tilt});
  }
  const mid = key => {
    const values = rings.map(r => r[key]);
    return (Math.max(...values) + Math.min(...values)) / 2;
  };
  ctx.setTransform(ctx.canvas.width/8,0,0,ctx.canvas.height/8,0,0);
  ctx.clearRect(0,0,8,8);
  ctx.translate(4-mid('x'), 4-mid('y'));
  rings.sort((a,b) => a.z-b.z);
  ctx.lineWidth = .015;
  for (const {x,y,z,angle,tilt} of rings) {
    ctx.beginPath();
    ctx.ellipse(x,y,radius*(.32+.68*tilt),radius,angle,0,tau);
    const shade = Math.min(1, Math.max(0, .5 - .38*z + .04*y));
    ctx.fillStyle = dark ? 'rgb(31 27 24 / .12)' : `rgb(255 ${250-shade*42} ${241-shade*63} / .115)`;
    ctx.fill();
    ctx.strokeStyle = `rgb(${255-shade*32} ${85-shade*52} ${12-shade*6})`;
    ctx.stroke();
  }
}

export function mountKnot(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  let pitch = 0, yaw = 0, start, frame;
  function paint() {
    frame = 0;
    const width = Math.min(1500, Math.round(canvas.clientWidth * Math.max(2, window.devicePixelRatio)));
    if (canvas.width !== width) canvas.width = canvas.height = width;
    draw(ctx, pitch, yaw, .31, document.documentElement.dataset.theme === "dark");
  }
  function refresh() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function reset() {
    pitch = yaw = 0;
    refresh();
  }
  new ResizeObserver(refresh).observe(canvas);
  canvas.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    start = {x:event.clientX, y:event.clientY, pitch, yaw};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", event => {
    if (!start || !canvas.hasPointerCapture(event.pointerId)) return;
    const speed = Math.PI / canvas.clientWidth;
    pitch = start.pitch - (event.clientY-start.y)*speed;
    yaw = start.yaw + (event.clientX-start.x)*speed;
    refresh();
  });
  canvas.addEventListener("lostpointercapture", () => start = null);
  canvas.addEventListener("keydown", event => {
    switch (event.key) {
      case "ArrowLeft": yaw -= .13; break;
      case "ArrowRight": yaw += .13; break;
      case "ArrowUp": pitch += .13; break;
      case "ArrowDown": pitch -= .13; break;
      case "Enter": return reset();
      default: return;
    }
    event.preventDefault();
    refresh();
  });
  document.querySelector(".reset").addEventListener("click", reset);
  return refresh;
}
