// The thin layer between Blood and the browser: WebGL calls, sound, text and input. No game rules live here.
export function makeGame({ gl, module, onText, audio }) {
  let mem, ex;
  const td = new TextDecoder(), S = (p, n) => td.decode(new Uint8Array(mem.buffer, p >>> 0, n >>> 0).slice()), F = (p, n) => new Float32Array(mem.buffer, p >>> 0, n >>> 0);
  const progs = [null], meshes = [null], texs = [null], targets = [null]; let cur = null, inst = gl.createBuffer(), size = [1, 1];
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw Error('This browser cannot draw into high-range colour buffers.');
  gl.getExtension('OES_texture_float_linear');
  const loc = (p, n) => (p.u[n] !== undefined ? p.u[n] : (p.u[n] = gl.getUniformLocation(p.p, n)));
  const par = (t, a, b, s, r) => { gl.texParameteri(t, gl.TEXTURE_MIN_FILTER, a); gl.texParameteri(t, gl.TEXTURE_MAG_FILTER, b); gl.texParameteri(t, gl.TEXTURE_WRAP_S, s); gl.texParameteri(t, gl.TEXTURE_WRAP_T, r); };
  const env = {
    js_program(a, b, c, d) {
      const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, S(a, b)], [gl.FRAGMENT_SHADER, S(c, d)]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error('Shader: ' + gl.getShaderInfoLog(h) + '\n' + s.split('\n').map((l, i) => (i + 1) + ' ' + l).join('\n').slice(0, 200)); gl.attachShader(p, h); }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error('Link: ' + gl.getProgramInfoLog(p)); return progs.push({ p, u: {} }) - 1;
    },
    js_use(i) { cur = progs[i]; gl.useProgram(cur.p); },
    js_mesh(p, n, q, k) {
      const a = gl.createVertexArray(); gl.bindVertexArray(a);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, F(p, n), gl.STATIC_DRAW);
      for (const [i, c, o] of [[0, 3, 0], [1, 3, 12], [2, 2, 24]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, c, gl.FLOAT, false, 32, o); }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(mem.buffer, q >>> 0, k >>> 0), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, inst); for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(3 + i); gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(3 + i, 1); }
      gl.bindVertexArray(null); return meshes.push({ a, k }) - 1;
    },
    js_draw(i, p, n) { if (!n) return; gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, F(p, n), gl.STREAM_DRAW); gl.bindVertexArray(meshes[i].a); gl.drawElementsInstanced(gl.TRIANGLES, meshes[i].k, gl.UNSIGNED_INT, 0, n / 16); },
    js_full() { gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLES, 0, 3); },
    js_uniform(a, b, p, n, w) { const l = loc(cur, S(a, b)); if (l === null) return; const v = F(p, n); if (w === 16) gl.uniformMatrix4fv(l, false, v); else gl['uniform' + w + 'fv'](l, v); },
    js_uniform_int(a, b, v) { const l = loc(cur, S(a, b)); if (l !== null) gl.uniform1i(l, v); },
    // Kinds: 0 wraps with mips, 1 plain, 2 smooth-edged scene, 3 shadow, 4 scene with depth and mips, 5 plain with mips.
    js_target(w, h, kind) {
      const f = gl.createFramebuffer(), t = { f, w, h, t: null, rb: [] }; gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      const rb = (fmt, at, s) => { const r = gl.createRenderbuffer(); t.rb.push(r); gl.bindRenderbuffer(gl.RENDERBUFFER, r); if (s) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, fmt, w, h); else gl.renderbufferStorage(gl.RENDERBUFFER, fmt, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, r); };
      if (kind === 2) { rb(gl.RGBA16F, gl.COLOR_ATTACHMENT0, 4); rb(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT, 4); }
      else {
        t.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t.t);
        if (kind === 3) { gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, w, h); par(gl.TEXTURE_2D, gl.LINEAR, gl.LINEAR, gl.CLAMP_TO_EDGE, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t.t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); }
        else { const m = kind !== 1; gl.texStorage2D(gl.TEXTURE_2D, m ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, gl.RGBA16F, w, h); par(gl.TEXTURE_2D, m ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR, gl.LINEAR, kind ? gl.CLAMP_TO_EDGE : gl.REPEAT, kind ? gl.CLAMP_TO_EDGE : gl.REPEAT); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.t, 0); if (kind === 4) rb(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT, 0); }
      }
      const s = gl.checkFramebufferStatus(gl.FRAMEBUFFER); if (s !== gl.FRAMEBUFFER_COMPLETE) throw Error('Target ' + kind + ' ' + s); return targets.push(t) - 1;
    },
    js_drop(i) { const t = targets[i]; if (!t) return; gl.deleteFramebuffer(t.f); if (t.t) gl.deleteTexture(t.t); t.rb.forEach(r => gl.deleteRenderbuffer(r)); targets[i] = null; },
    js_bind(i) { const t = targets[i]; gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.f : null); gl.viewport(0, 0, t ? t.w : size[0], t ? t.h : size[1]); },
    js_resolve(a, b) { const s = targets[a], d = targets[b]; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, s.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, d.f); gl.blitFramebuffer(0, 0, s.w, s.h, 0, 0, d.w, d.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]); },
    js_texture(unit, i) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, i ? targets[i].t : null); },
    js_mips(i) { gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, targets[i].t); gl.generateMipmap(gl.TEXTURE_2D); gl.bindTexture(gl.TEXTURE_2D, null); },
    js_clear() { gl.depthMask(true); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); },
    // Blend: 0 off, 1 over, 2 add.
    js_state(test, write, blend, close) {
      test ? gl.enable(gl.DEPTH_TEST) : gl.disable(gl.DEPTH_TEST); gl.depthMask(!!write); gl.depthFunc(gl.LEQUAL); gl.depthRange(0, close ? 0.02 : 1);
      if (blend) { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, blend === 1 ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE, gl.ZERO, gl.ONE); } else gl.disable(gl.BLEND);
    },
    // A slip in laying out words must not stop the game.
    js_text(slot, p, n) { const s = S(p, n); try { onText(slot, s); } catch (e) { console.error(e); } },
    js_sample(i, p, n, rate) { audio && audio.sample(i, F(p, n).slice(), rate); },
    js_play(i, gain, rate, pan, far) { audio && audio.play(i, gain, rate, pan, far); },
  };
  ex = new WebAssembly.Instance(module, { env }).exports; mem = ex.memory; ex.__wasm_call_ctors && ex.__wasm_call_ctors();
  const h = ex.bc_new();
  return { ex, h, mem, resize(w, hh) { size = [w, hh]; }, step: () => ex.bc_load(h), frame: (dt, w, hh) => { size = [w, hh]; ex.bc_frame(h, dt, w, hh); }, input: (k, x, y) => ex.bc_input(h, k, x, y) };
}
