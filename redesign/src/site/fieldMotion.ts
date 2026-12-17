import { FieldPacing } from './fieldPacing.mjs';

// Each particle retains its own coordinates on the surface as it circulates.
const strands = 56;
const samples = 166;
const count = strands * samples;
const candidates = 168;

function particles() {
  let seed = 943;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const buffer = new Float32Array((count + 2 * candidates + 1) * 3);
  for (let row = 0; row < strands; row++) {
    const phase = (row & 1) * Math.PI / samples;
    for (let i = 0; i < samples; i++) {
      // Swap adjacent samples on odd strands. Reading every second vertex
      // then gives a staggered half-density surface from the same GPU buffer.
      const offset = (row * samples + (i ^ (row & 1))) * 3;
      buffer[offset] = 2 * Math.PI * i / samples + phase;
      buffer[offset + 1] = 2 * Math.PI * row / strands;
    }
  }
  // Keep the overlay attached to the same moving particles, including in
  // half-density mode. Each pair projects one point and the query endpoint.
  for (let i = 0; i < candidates; i++) {
    // Sample every region of the surface.
    const source = 2 * Math.floor((i + random()) * count / (2 * candidates)) * 3;
    const target = (count + 2 * i) * 3;
    buffer.copyWithin(target, source, source + 3);
    buffer.copyWithin(target + 3, source, source + 3);
    // Negative orbit.z marks a neighbor (-1), a link origin (-2) or
    // the single query marker (-3).
    buffer[target + 2] = -1;
    buffer[target + 5] = -2;
  }
  buffer[buffer.length - 1] = -3;
  return buffer;
}

const vertex = `
  attribute vec3 orbit;
  uniform float time, scale, twistOffset;
  uniform mat3 camera;
  uniform vec2 bounds;
  uniform vec3 cursor, pulse;
  uniform mediump int pass;
  varying mediump vec4 tint;
  varying mediump float diameter;

  void cull() {
    gl_Position = vec4(2., 2., 0., 1.);
    gl_PointSize = 1.;
  }

  void main() {
    float u = orbit.x + time * .115;
    float v = orbit.y + .5 * u + .07 * sin(3. * u) + .24 * time;
    float cv = cos(v), sv = sin(v);
    float twist = 1.5 * u + twistOffset;
    float c = cos(twist), s = sin(twist);
    const float major = 191., widthBase = 77., widthChange = 14., thickness = 40.;
    const float lobe = 17., lift = 54.;
    float width = widthBase + widthChange * sin(3. * u + 1.4);
    mat2 rotation = mat2(c, s, -s, c);
    vec2 around = vec2(cos(u), sin(u));
    vec2 section = rotation * vec2(width * cv, thickness * sv);
    float radius = major + lobe * cos(3. * u) + section.x;
    vec3 p = vec3(radius * around, lift * sin(2. * u - .6) + section.y);

    p = camera * p;
    vec2 pos = p.xy;
    float focus = 0., wave = 0.;
    if (cursor.z > 0.) {
      vec2 delta = pos - cursor.xy;
      focus = cursor.z * (1. - smoothstep(0., 105., length(delta)));
      pos += delta * .48 * focus;
    }

    // One expanding wave follows the last tap. Use the surface depth to stagger its arrival.
    if (pulse.z < 2.1) {
      vec2 ray = pos - pulse.xy;
      float distanceToWave = length(ray) - pulse.z * 265. + .08 * p.z;
      wave = (1. - smoothstep(0., 42., abs(distanceToWave))) * (1. - smoothstep(.1, 2.1, pulse.z));
      pos += ray / max(1., length(ray)) * wave * 10.;
    }

    // The projected area shrinks where dots converge. Fade those folds
    // and the back face to keep the silhouette open as it turns.
    vec2 along = vec2(-around.y, around.x);
    vec2 dv = rotation * vec2(-width * sv, thickness * cv);
    vec2 du = 1.5 * vec2(-section.y, section.x) + 3. * widthChange * cos(3. * u + 1.4) * cv * vec2(c, s);
    vec3 tangent = vec3(radius * along + (du.x - 3. * lobe * sin(3. * u)) * around, du.y + 2. * lift * cos(2. * u - .6));
    vec3 across = vec3(dv.x * around, dv.y);
    float facing = (camera * cross(tangent, across)).z / (major * widthBase);
    if (pass == 0 && facing <= -.10) { cull(); return; }
    float front = smoothstep(-.04, .45, facing);
    if (pass != 0) {
      float dist = length(pos - cursor.xy);
      float match = (1. - smoothstep(60., 103., dist)) * smoothstep(8., 26., dist) * front;
      bool center = orbit.z == -3.;
      if (orbit.z < -1.) pos = cursor.xy;
      float fade = cursor.z * (center ? 1. : match);
      if (fade == 0.) { cull(); return; }
      vec2 screen = pos / bounds;
      gl_Position = vec4(screen.x, -screen.y, 0., 1.);
      diameter = scale * (center ? 17. : 10.);
      gl_PointSize = diameter + 1.;
      tint = vec4(center ? vec3(0., .45, .74) : vec3(0., .66, .96), fade * (pass == 1 ? .88 : 1.));
      return;
    }
    // Keep illumination achromatic until a point is queried.
    float light = .5 + .5 * sin(u + .005 * section.x + 1.2);
    float crest = smoothstep(.81, 1., cos(u - .54 * time + .008 * section.y + 1.));
    // Lift the folds where many particles overlap in projection.
    float edge = 1. - smoothstep(0., .5, abs(facing));
    float gray = mix(.17, .47, .53 * light + .47 * front) + .12 * edge + .055 * crest;
    float energy = smoothstep(.08, .75, focus);
    vec3 color = mix(vec3(gray), vec3(0., .66, .96), energy);
    float alpha = .86 * smoothstep(-.10, .34, facing);
    float size = 1.14 + .23 * front + p.z * .001;
    diameter = 1.84 * scale * size * (1. + .10 * crest + .24 * wave - .13 * focus);
    vec2 screen = pos / bounds;
    tint = vec4(color, alpha * (1. - .84 * focus));
    gl_Position = vec4(screen.x, -screen.y, 0., 1.);
    gl_PointSize = diameter + 1.;
  }
`;

const fragment = `
  precision mediump float;
  uniform mediump int pass;
  varying vec4 tint;
  varying float diameter;
  void main() {
    if (pass == 1) {
      gl_FragColor = tint;
      return;
    }
    float r = length(gl_PointCoord - .5) * (diameter + 1.);
    float coverage = smoothstep(-.5, .5, .5 * diameter - r);
    vec3 color = tint.rgb;
    if (pass == 2) color = mix(color, vec3(1.), smoothstep(.29, .37, length(gl_PointCoord - .5)));
    gl_FragColor = vec4(color, tint.a * coverage);
  }
`;

// Compose the YZ, XZ, XY rotations once per frame in WebGL column-major order.
function updateCamera(matrix: Float32Array, t: number, tiltX: number, tiltY: number) {
  const { sin, cos } = Math;
  const a = .536 + .076 * sin(.64 * t) - tiltY;
  const b = .105 * sin(.43 * t) - tiltX;
  const c = -.347 + .09 * sin(.38 * t);
  const ca = cos(a), cb = cos(b), cc = cos(c);
  const sa = sin(a), sb = sin(b), sc = sin(c);
  matrix[0] = cc * cb;
  matrix[1] = sc * cb;
  matrix[2] = sb;
  matrix[3] = -cc * sb * sa - sc * ca;
  matrix[4] = -sc * sb * sa + cc * ca;
  matrix[5] = cb * sa;
  matrix[6] = -cc * sb * ca + sc * sa;
  matrix[7] = -sc * sb * ca - cc * sa;
  matrix[8] = cb * ca;
}

export function createField(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', {
    alpha: false, antialias: false, depth: false, powerPreference: 'low-power',
  });
  if (!gl) return null;
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return null;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  const buffer = gl.createBuffer();
  if (!buffer) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, particles(), gl.STATIC_DRAW);
  const orbit = gl.getAttribLocation(program, 'orbit');
  gl.enableVertexAttribArray(orbit);
  gl.clearColor(1, 1, 1, 1);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  const time = gl.getUniformLocation(program, 'time');
  const camera = gl.getUniformLocation(program, 'camera');
  const twist = gl.getUniformLocation(program, 'twistOffset');
  const matrix = new Float32Array(9);
  const pacing = new FieldPacing();
  const scale = gl.getUniformLocation(program, 'scale');
  const bounds = gl.getUniformLocation(program, 'bounds');
  const pass = gl.getUniformLocation(program, 'pass');
  const cursor = gl.getUniformLocation(program, 'cursor');
  const pulse = gl.getUniformLocation(program, 'pulse');
  let targetX = 0, targetY = 0, hover = 0;
  let x = 0, y = 0, strength = 0;
  let pulseX = 0, pulseY = 0, started = -3;
  let seconds = 0, last = 0, frame = 0, movingUntil = 0;
  let units = 1, halfWidth = 0, halfHeight = 0;

  let touchUntil = 0;

  function move(event: PointerEvent) {
    targetX = event.offsetX * units - halfWidth;
    targetY = event.offsetY * units - halfHeight;
    if (!strength || event.pointerType === 'touch') {
      x = targetX;
      y = targetY;
    }
    hover = event.pointerType === 'touch' ? 0 : 1;
    touchUntil = 0;
    movingUntil = performance.now() + 700;
  }
  function leave() {
    hover = 0;
    movingUntil = performance.now() + 700;
  }
  function tap(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0) return;
    move(event);
    pulseX = targetX;
    pulseY = targetY;
    started = seconds;
    if (event.pointerType === 'touch') touchUntil = seconds + 1.65;
  }

  function bindParticles(step: number) {
    const stride = step * 3 * Float32Array.BYTES_PER_ELEMENT;
    gl.vertexAttribPointer(orbit, 3, gl.FLOAT, false, stride, 0);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const posterWidth = canvas.parentElement.getBoundingClientRect().width;
    if (!rect.width || !posterWidth) return;
    units = 640 / posterWidth;
    const density = Math.min(2, Math.max(1.4, devicePixelRatio));
    const width = Math.round(Math.min(1440, rect.width * density) * (pacing.reduced ? .75 : 1));
    const height = Math.round(width * rect.height / rect.width);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    halfWidth = rect.width * units / 2;
    halfHeight = rect.height * units / 2;
    gl.uniform2f(bounds, halfWidth, halfHeight);
    // Preserve approximate dot coverage when sampling half the particles.
    gl.uniform1f(scale, width / (units * rect.width) * (pacing.reduced ? Math.SQRT2 : 1));
    bindParticles(pacing.reduced ? 2 : 1);
  }
  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    const reduced = pacing.reduced;
    if (!pacing.due(now, now < movingUntil || seconds - started < 2.1)) return;
    if (pacing.reduced !== reduced) resize();
    const elapsed = last ? now - last : 0;
    last = now;
    const dt = Math.min(elapsed / 1000, .064);
    seconds += dt;
    const smooth = 1 - Math.exp(-dt * 15);
    x += (targetX - x) * smooth;
    y += (targetY - y) * smooth;
    const active = seconds < touchUntil ? 1 : hover;
    strength += (active - strength) * (1 - Math.exp(-dt * 8));
    if (strength < .001) strength = 0;
    updateCamera(matrix, seconds, x * strength * .00065, y * strength * .00065);
    gl.uniformMatrix3fv(camera, false, matrix);
    gl.uniform1f(twist, .24 + .32 * Math.sin(.56 * seconds));
    gl.uniform1f(time, seconds);
    gl.uniform3f(cursor, x, y, strength);
    gl.uniform3f(pulse, pulseX, pulseY, seconds - started);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, pacing.reduced ? count / 2 : count);

    if (strength) {
      // Pass 1 draws pairs. Pass 2 skips each redundant link origin.
      if (pacing.reduced) bindParticles(1);
      gl.uniform1i(pass, 1);
      gl.drawArrays(gl.LINES, count, candidates * 2);
      bindParticles(2);
      gl.uniform1i(pass, 2);
      gl.drawArrays(gl.POINTS, count / 2, candidates + 1);
      gl.uniform1i(pass, 0);
      if (!pacing.reduced) bindParticles(1);
    }
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerleave', leave);
  canvas.addEventListener('pointerdown', tap);
  function stop() {
    cancelAnimationFrame(frame);
    frame = last = movingUntil = 0;
    pacing.reset();
    hover = strength = touchUntil = 0;
    started = -3;
  }
  return {
    start() {
      if (frame) return;
      resize();
      draw(performance.now());
    },
    stop,
    dispose() {
      stop();
      observer.disconnect();
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('pointerdown', tap);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
