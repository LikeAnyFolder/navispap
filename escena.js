(() => {
  const canvas = document.getElementById('nightScene');
  if (!canvas) return;
  const gl = canvas.getContext('webgl', {alpha:false, antialias:false, powerPreference:'low-power'});
  if (!gl) return;
  const vertexSource = `
    attribute vec2 a_position;
    varying vec2 v_uv;
    void main() {
      v_uv = a_position * 0.5 + 0.5;
      gl_Position = vec4(a_position, 0.0, 1.0);
    }`;
  const fragmentSource = `
    precision highp float;
    varying vec2 v_uv;
    uniform float u_time;
    uniform float u_aspect;
    float hash(vec2 p) {
      vec3 q = fract(vec3(p.xyx) * 0.1031);
      q += dot(q, q.yzx + 33.33);
      return fract((q.x + q.y) * q.z);
    }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f*f*(3.0-2.0*f);
      return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x),
                 mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0)),f.x),f.y);
    }
    float fbm(vec2 p) {
      float value=0.0, amplitude=0.5;
      for (int i=0; i<4; i++) {
        value += amplitude*noise(p);
        p = mat2(1.6,1.2,-1.2,1.6)*p + 8.3;
        amplitude *= 0.5;
      }
      return value;
    }
    float ridge(float x, float seed) {
      return 0.56*noise(vec2(x*2.8,seed)) + 0.27*noise(vec2(x*6.7,seed+2.0))
           + 0.12*noise(vec2(x*15.0,seed+4.0)) + 0.05*noise(vec2(x*34.0,seed+7.0));
    }
    void main() {
      vec2 uv=v_uv;
      float aspect=max(u_aspect,0.1);
      vec3 skyTop=vec3(0.055,0.045,0.115);
      vec3 skyHorizon=vec3(0.64,0.37,0.37);
      vec3 color=mix(skyHorizon,skyTop,smoothstep(0.36,1.05,uv.y));
      float haze=fbm(vec2(uv.x*3.0+u_time*0.002,uv.y*8.0));
      float veil=smoothstep(0.47,0.82,haze)*smoothstep(0.42,0.72,uv.y);
      color += vec3(0.13,0.065,0.13)*veil;
      vec2 starGrid=vec2(uv.x*aspect,uv.y)*105.0;
      vec2 cell=floor(starGrid);
      float random=hash(cell);
      vec2 point=vec2(hash(cell+13.2),hash(cell+41.7))*0.7+0.15;
      float star=1.0-smoothstep(0.025,0.13,length(fract(starGrid)-point));
      float twinkle=0.75+0.25*sin(u_time*0.65+random*45.0);
      color += vec3(1.0,0.83,0.62)*star*step(0.86,random)*twinkle*smoothstep(0.52,0.72,uv.y);
      vec2 moon=(uv-vec2(0.72,0.76))*vec2(aspect,1.0);
      float distanceMoon=length(moon), radius=0.092;
      color += vec3(0.58,0.34,0.19)*exp(-distanceMoon*12.0)*0.65;
      float disc=1.0-smoothstep(radius-0.0015,radius+0.0015,distanceMoon);
      vec2 surface=moon/radius;
      float craters=fbm(surface*5.0+vec2(5.0,9.0));
      float sphere=sqrt(max(0.0,1.0-dot(surface,surface)));
      vec3 lunar=mix(vec3(0.76,0.48,0.43),vec3(1.0,0.87,0.66),0.35+0.5*sphere+0.15*craters);
      lunar -= 0.11*smoothstep(0.48,0.72,craters);
      color=mix(color,lunar,disc);
      float farHill=0.34+0.22*ridge(uv.x,2.0);
      float farMask=1.0-smoothstep(farHill-0.001,farHill+0.001,uv.y);
      vec3 farColor=mix(vec3(0.38,0.25,0.34),vec3(0.54,0.34,0.40),smoothstep(0.32,farHill,uv.y));
      color=mix(color,farColor,farMask);
      float midHill=0.29+0.20*ridge(uv.x*1.4,12.0);
      float midMask=1.0-smoothstep(midHill-0.001,midHill+0.001,uv.y);
      color=mix(color,mix(vec3(0.17,0.13,0.24),vec3(0.30,0.21,0.32),smoothstep(0.23,midHill,uv.y)),midMask);
      float nearHill=0.22+0.17*ridge(uv.x*1.9,31.0);
      float nearMask=1.0-smoothstep(nearHill-0.001,nearHill+0.001,uv.y);
      color=mix(color,vec3(0.105,0.085,0.16)+vec3(0.035,0.023,0.035)*noise(uv*12.0),nearMask);
      float horizon=0.345;
      float depth=clamp((horizon-uv.y)/horizon,0.0,1.0);
      float center=0.53+0.18*sin(depth*5.4+0.4)*depth;
      float roadWidth=0.001+0.30*pow(depth,1.55);
      float roadDistance=abs(uv.x-center);
      float roadMask=(1.0-smoothstep(roadWidth,roadWidth+0.0015,roadDistance))*step(uv.y,horizon);
      vec3 asphalt=mix(vec3(0.35,0.23,0.30),vec3(0.12,0.095,0.17),depth);
      asphalt += 0.025*noise(uv*vec2(110.0,35.0));
      float edge=1.0-smoothstep(0.001,0.003,abs(roadDistance-roadWidth*0.94));
      asphalt=mix(asphalt,vec3(0.65,0.43,0.41),edge*0.7);
      float dash=step(0.48,fract(0.38/(depth+0.035)));
      float stripe=(1.0-smoothstep(0.001+depth*0.001,0.002+depth*0.002,roadDistance))*dash;
      asphalt=mix(asphalt,vec3(0.82,0.58,0.43),stripe*0.85);
      color=mix(color,asphalt,roadMask);
      float vignette=1.0-0.25*smoothstep(0.35,0.85,length(uv-0.5));
      gl_FragColor=vec4(color*vignette,1.0);
    }`;
  function compile(type, source) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) { gl.deleteShader(shader); return null; }
    return shader;
  }
  const vertex=compile(gl.VERTEX_SHADER,vertexSource), fragment=compile(gl.FRAGMENT_SHADER,fragmentSource);
  if (!vertex || !fragment) return;
  const program=gl.createProgram(); gl.attachShader(program,vertex); gl.attachShader(program,fragment); gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const buffer=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
  const position=gl.getAttribLocation(program,'a_position'); gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  const time=gl.getUniformLocation(program,'u_time'), aspect=gl.getUniformLocation(program,'u_aspect');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=true, frame=0, previous=0;
  function resize() {
    const width=canvas.clientWidth, height=canvas.clientHeight;
    if (!width || !height) return;
    const pixelBudget=850000;
    const scale=Math.min(devicePixelRatio||1,1.5,Math.sqrt(pixelBudget/(width*height)));
    canvas.width=Math.round(width*scale); canvas.height=Math.round(height*scale);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform1f(aspect,width/height);
    draw(0);
  }
  function draw(timestamp) {
    gl.uniform1f(time,timestamp/1000); gl.drawArrays(gl.TRIANGLES,0,6);
    if (!gl.isContextLost()) canvas.classList.add('ready');
  }
  function animate(timestamp) {
    frame=0;
    if (!visible || document.hidden || reduced.matches || gl.isContextLost()) return;
    if (timestamp-previous>=33) { draw(timestamp); previous=timestamp; }
    frame=requestAnimationFrame(animate);
  }
  function schedule() {
    if (frame) cancelAnimationFrame(frame);
    frame=0;
    if (visible && !document.hidden && !reduced.matches) frame=requestAnimationFrame(animate);
    else if (!gl.isContextLost()) draw(0);
  }
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize',resize);
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => { visible=entries[0].isIntersecting; schedule(); }).observe(canvas);
  document.addEventListener('visibilitychange',schedule);
  reduced.addEventListener('change',schedule);
  canvas.addEventListener('webglcontextlost',event => { event.preventDefault(); if (frame) cancelAnimationFrame(frame); canvas.classList.remove('ready'); });
  canvas.addEventListener('webglcontextrestored',() => { canvas.classList.remove('ready'); location.reload(); });
  resize(); schedule();
})();
