import{A as e,C as t,D as n,E as r,F as i,I as a,L as o,M as s,N as c,O as l,P as u,R as d,S as f,T as p,_ as m,a as h,b as g,c as _,d as ee,f as v,g as te,h as y,i as b,j as x,l as S,m as C,n as ne,o as w,p as T,r as E,s as D,t as re,u as O,v as k,w as ie,x as ae,y as oe}from"./index-CRpumj57.js";var A=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},se=new ae(-1,1,1,-1,0,1),j=new class extends b{constructor(){super(),this.setAttribute(`position`,new O([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new O([0,2,0,0,2,0],2))}},M=class{constructor(e){this._mesh=new m(j,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,se)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},ce=class{base;worker=new Worker(new URL(new URL(`surfaceWorker-8rKdNVFZ.js`,import.meta.url).href,``+import.meta.url),{type:`module`});abort=new AbortController;jobs=new Map;cached=new Map;inFlight=new Map;clips=new Map;queue=Promise.resolve();serial=0;disposed=!1;basisBytes=0;vertices=0;archiveSuffix=`.gz`;lastError;activeClip=``;protectedKeys=new Set;stats={chunks:0,fetchMs:0,workerMs:0,maxWorkerMs:0,requestedClip:``,requestedFrame:0};pinned(e){return e.startsWith(`move/`)||e===`idle/0`||e===`attack/0`||e===`death/0`}constructor(e){this.base=e,this.worker.onmessage=({data:e})=>{let t=this.jobs.get(e.id);t&&(this.jobs.delete(e.id),e.error||!e.buffer?t.reject(Error(e.error??`Missing surface result`)):t.resolve(new Float32Array(e.buffer)))},this.worker.onerror=()=>{for(let e of this.jobs.values())e.reject(Error(`Surface worker failed`));this.jobs.clear()}}fetchArchive(e){let t=e.endsWith(`.gz`)?e.slice(0,-3)+this.archiveSuffix:e;return fetch(this.base+t,{signal:this.abort.signal})}async binary(e){let t=await this.fetchArchive(e);if(!t.ok)throw Error(`Missing native surface: ${t.status}`);let n=await t.arrayBuffer(),r=new Uint8Array(n);return r[0]===31&&r[1]===139?new Response(new Blob([n]).stream().pipeThrough(new DecompressionStream(`gzip`))).arrayBuffer():n}async initialize(e){this.vertices=e.vertices,this.archiveSuffix=e.archiveSuffix===`.gzip`?`.gzip`:`.gz`;let t=new Uint8Array(await this.binary(`ids.bin.gz`));if(t.length!==this.vertices||t.some(e=>e>=50))throw Error(`Invalid native bone mapping`);this.basisBytes=t.byteLength,this.worker.postMessage({type:`ids`,ids:t.buffer},[t.buffer]);for(let[t,n]of Object.entries(e.clips)){let[e,r]=await Promise.all([this.binary(`${t}/basis.bin.gz`),this.binary(`${t}/palette.bin.gz`)]);if(e.byteLength!==this.vertices*24||r.byteLength!==n.frames*n.bones*48||n.bones!==50)throw Error(`Invalid native basis`);this.basisBytes+=e.byteLength+r.byteLength,this.worker.postMessage({type:`basis`,name:t,basis:e,palette:r,bones:n.bones,positionStep:n.positionStep,normalStep:n.normalStep},[e,r]),this.clips.set(t,{definition:n})}await this.request(`idle`,0),await this.request(`attack`,0),e.clips.death&&await this.request(`death`,0);for(let t=0;t<e.clips.move.chunks.length;t++)await this.request(`move`,t)}request(e,t,n=!1){let r=e+`/`+t,i=this.clips.get(e);if(this.cached.get(r))return Promise.resolve();let a=this.inFlight.get(r);if(a)return a;let o=i.definition.chunks[t],s=new Promise((t,i)=>{this.queue=this.queue.then(async()=>{if(this.disposed)throw Error(`Native actor disposed`);if(n&&this.activeClip&&this.activeClip!==e){t();return}let i=performance.now(),a=await this.fetchArchive(e+`/`+o.file);if(!a.ok)throw Error(`Native chunk unavailable`);let s=await a.arrayBuffer(),c=++this.serial,l=performance.now();this.stats.fetchMs=l-i;let u=await new Promise((t,n)=>{this.jobs.set(c,{resolve:t,reject:n}),this.worker.postMessage({type:`chunk`,id:c,name:e,buffer:s,first:o.first,frames:o.frames,stride:this.vertices*3},[s])});for(this.stats.workerMs=performance.now()-l,this.stats.maxWorkerMs=Math.max(this.stats.maxWorkerMs,this.stats.workerMs),this.stats.chunks++,this.cached.set(r,u);[...this.cached.keys()].filter(e=>!this.pinned(e)).length>3;){let e=[...this.cached.keys()].find(e=>!this.pinned(e)&&!this.protectedKeys.has(e));if(e===void 0)break;this.cached.delete(e)}t()}).catch(e=>{this.lastError=e,i(e)})}).finally(()=>this.inFlight.delete(r));return this.inFlight.set(r,s),s}sample(e,t){let n=this.clips.get(e),r=n.definition.chunks.findIndex(e=>t>=e.first&&t<e.first+e.frames);if(r<0)throw Error(`Frame lies outside the native contract`);let i=e+`/`+r,a=this.cached.get(i);if(!a){this.request(e,r).catch(()=>void 0);return}return this.cached.delete(i),this.cached.set(i,a),{chunk:n.definition.chunks[r],residual:a}}surface(e,t,n,r){let i=this.clips.get(e);if(!i||this.disposed)return!1;if(this.activeClip=e,this.lastError){let e=this.lastError;this.lastError=void 0,console.warn(`[Tether surface]`,e)}let a=i.definition,o=Math.max(0,Math.min(a.frames-1,t*a.fps)),s=Math.floor(o),c=Math.min(s+1,a.frames-1),l=o-s;this.stats.requestedClip=e,this.stats.requestedFrame=s,this.protectedKeys.clear();let u=a.chunks.findIndex(e=>s>=e.first&&s<e.first+e.frames);for(let t=0;t<=2;t++){let n=a.loop?(u+t)%a.chunks.length:Math.min(a.chunks.length-1,u+t);this.protectedKeys.add(e+`/`+n)}let d=this.sample(e,s),f=this.sample(e,c);if(e!==`move`)for(let t=1;t<=2;t++){let n=a.loop?(u+t)%a.chunks.length:Math.min(a.chunks.length-1,u+t);n!==u&&this.request(e,n,!0).catch(()=>void 0)}if(!d||!f)return!1;let p=this.vertices*3,m=(s-d.chunk.first)*p*2,h=(c-f.chunk.first)*p*2;for(let e=0;e<p;e++){let t=d.residual[m+e],i=f.residual[h+e];n[e]=t+(i-t)*l;let a=d.residual[m+p+e],o=f.residual[h+p+e];r[e]=a+(o-a)*l}return!0}get decodedBytes(){let e=this.basisBytes;for(let t of this.cached.values())e+=t.byteLength;return e}dispose(){this.disposed=!0,this.abort.abort(),this.worker.terminate();for(let e of this.jobs.values())e.reject(Error(`Native actor disposed`));this.jobs.clear(),this.cached.clear(),this.clips.clear(),this.protectedKeys.clear(),this.basisBytes=0}};async function le(e,t){let n=await fetch(e);if(!n.ok)throw Error(`Native texture unavailable`);let r=await n.arrayBuffer();new Uint8Array(r)[0]===31&&(r=await new Response(new Blob([r]).stream().pipeThrough(new DecompressionStream(`gzip`))).arrayBuffer());let a=new DataView(r);if(new Uint8Array(r)[0]!==171||a.getUint32(12,!0)!==67305985)throw Error(`Invalid native texture`);let o=a.getUint32(36,!0),s=a.getUint32(40,!0),c=a.getUint32(56,!0);if(o!==4096||s!==4096||c!==13)throw Error(`Native mip contract changed`);let l=[],u=64+a.getUint32(60,!0);for(let e=0;e<c;e++){let t=Math.max(1,o>>e),n=Math.max(1,s>>e),i=a.getUint32(u,!0);if(u+=4,i!==Math.ceil(t/4)*Math.ceil(n/4)*16||u+i>r.byteLength)throw Error(`Invalid native mip payload`);l.push({data:new Uint8Array(r,u,i),width:t,height:n}),u+=i+(4-i%4)%4}let d=new D(l,o,s,t,i);return d.minFilter=y,d.magFilter=C,d.needsUpdate=!0,d}async function ue(e,t){let n=await fetch(t+`pbr/textures.json`);if(!n.ok)throw Error(`Native PBR manifest unavailable`);let i=await n.json(),a={},o=new s,c=new URLSearchParams(location.search).get(`gpuTextures`)===`0`?null:e.extensions.has(`EXT_texture_compression_bptc`)?`bc7`:e.extensions.has(`WEBGL_compressed_texture_astc`)?`astc`:null;try{for(let[e,n]of Object.entries(i)){if(c&&n.formats[c])try{a[e]=await le(t+`pbr/`+n.formats[c],c===`bc7`?r:p)}catch(t){console.warn(`[Tether PBR] retaining original`,e,t)}a[e]??=await o.loadAsync(t+`pbr/`+n.original)}return a}catch(t){throw Object.values(a).forEach(e=>e.dispose()),e.dispose(),e.forceContextLoss(),t}}var N={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`},de=class extends A{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof x?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=u.clone(e.uniforms),this.material=new x({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new M(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},P=class extends A{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,4294967295),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,4294967295),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},F=class extends A{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},I=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new a);this._width=n.width,this._height=n.height,t=new d(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:v}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new de(N),this.copyPass.material.blending=0,this.timer=new c}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,4294967295)}this.swapBuffers()}P!==void 0&&(r instanceof P?n=!0:r instanceof F&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new a);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},L=class extends A{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new h}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},R={name:`LuminosityHighPassShader`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new h(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`},z=class e extends A{constructor(e,t=1,n,r){super(),this.strength=t,this.radius=n,this.threshold=r,this.resolution=e===void 0?new a(256,256):new a(e.x,e.y),this.clearColor=new h(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let i=Math.round(this.resolution.x/2),s=Math.round(this.resolution.y/2);this.renderTargetBright=new d(i,s,{type:v,depthBuffer:!1}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let e=0;e<this.nMips;e++){let t=new d(i,s,{type:v,depthBuffer:!1});t.texture.name=`UnrealBloomPass.h`+e,t.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(t);let n=new d(i,s,{type:v,depthBuffer:!1});n.texture.name=`UnrealBloomPass.v`+e,n.texture.generateMipmaps=!1,this.renderTargetsVertical.push(n),i=Math.round(i/2),s=Math.round(s/2)}let c=R;this.highPassUniforms=u.clone(c.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new x({uniforms:this.highPassUniforms,vertexShader:c.vertexShader,fragmentShader:c.fragmentShader}),this.separableBlurMaterials=[];let l=[6,10,14,18,22];i=Math.round(this.resolution.x/2),s=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new a(1/i,1/s),i=Math.round(i/2),s=Math.round(s/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let f=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=f,this.bloomTintColors=[new o(1,1,1),new o(1,1,1),new o(1,1,1),new o(1,1,1),new o(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=u.clone(N.uniforms),this.blendMaterial=new x({uniforms:this.copyUniforms,vertexShader:N.vertexShader,fragmentShader:N.fragmentShader,premultipliedAlpha:!0,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new h,this._oldClearAlpha=1,this._basic=new k,this._fsQuad=new M(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new a(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(t,n,r,i,a){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),a&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let s=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=s.texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[n]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[n]),t.clear(),this._fsQuad.render(t),s=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(r),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(n*n))/n);let r=[],i=[];for(let n=1;n<e;n+=2){let a=t[n],o=n+1<e?t[n+1]:0,s=a+o;r.push((n*a+(n+1)*o)/s),i.push(s)}return new x({defines:{KERNEL_PAIRS:r.length},uniforms:{colorTexture:{value:null},invSize:{value:new a(.5,.5)},direction:{value:new a(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:r},gaussianWeights:{value:i}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new x({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};z.BlurDirectionX=new a(1,0),z.BlurDirectionY=new a(0,1);var B={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`},V=class extends A{constructor(){super(),this.isOutputPass=!0,this.uniforms=u.clone(B.uniforms),this.material=new n({name:B.name,uniforms:this.uniforms,vertexShader:B.vertexShader,fragmentShader:B.fragmentShader}),this._fsQuad=new M(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},w.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},H=Object.freeze({ambient:0,charge:1,gather:2,scan:3,burst:4,age:5,hit:6,life:7}),U=69/30,W=(e,t,n)=>{let r=Math.max(0,Math.min(1,(e-t)/(n-t)));return r*r*(3-2*r)};function fe(e,t,n){let r=Math.max(0,Number.isFinite(t)?t:0);if(n.fill(0),n[H.life]=1,n[H.age]=-1,n[H.ambient]=.18+.035*Math.sin(r*Math.PI*2/1.6),e===`attack`)n[H.charge]=W(r,.35,1.1)*(1-W(r,2.1,2.85)),n[H.gather]=W(r,.25,.78)*(1-W(r,1.15,1.52)),n[H.scan]=W(r,.48,1.42);else if(e===`hit`)for(let e=0;e<4;e++){let t=r-(11/30+e*1.2);t>=0&&(n[H.hit]=Math.max(n[H.hit],Math.exp(-t*14)))}else if(e===`death`){let e=r-U;n[H.age]=e,n[H.life]=1-W(r,U,3.85),n[H.charge]=W(r,1.68,2.25)*(1-W(r,U,2.65)),n[H.gather]=.65*W(r,1.6,2.15)*(1-W(r,2.3,2.5)),n[H.scan]=W(r,1.72,2.3),n[H.burst]=e>=0&&e<1.55?Math.exp(-e*3.4):0,n[H.ambient]*=n[H.life]}return n}var G=`#9c4dff`,pe=`#ff8d38`,K=Math.PI*2;function q(e,t,n=!1){e.customProgramCacheKey=()=>`tether-dorsal-bloom-v1-`+n,e.onBeforeCompile=e=>{Object.assign(e.uniforms,t),e.vertexShader=`attribute float tetherSacMask; attribute vec3 tetherSacRest; varying float vSacMask; varying vec3 vSacRest;
`+e.vertexShader,e.vertexShader=e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
vSacMask = tetherSacMask; vSacRest = tetherSacRest;`),e.fragmentShader=`
      varying float vSacMask;
      varying vec3 vSacRest;
      uniform float sacEnergy;
      uniform float sacCharge;
      uniform float sacScan;
      uniform float sacBurst;
      uniform vec3 sacViolet;
      uniform vec3 sacAmber;
      float sacHash(vec3 p) { return fract(sin(dot(p, vec3(127.1,311.7,74.7))) * 43758.5453); }
      vec3 dorsalEmission() {
        vec3 p = vSacRest;
        float bend = .85*sin(p.y*4.7+p.z*2.1) + .3*sin(p.x*9.0-p.y*3.1);
        float vein = 1.0-smoothstep(.025,.16,abs(sin(p.x*12.0+p.z*6.1+bend)));
        float branch = (1.0-smoothstep(.015,.085,abs(sin(p.z*18.2+p.y*7.3+.8*sin(p.x*5.5))))) * .35;
        float noise = .68*sacHash(floor(p*71.0)) + .32*sacHash(floor(p*23.0));
        float edgeDistance = abs(p.y*.5+.5 - sacScan + (noise-.5)*.10);
        float rim = (1.0-smoothstep(.012,.075,edgeDistance))*sacCharge;
        float amberThread = vein * smoothstep(.68,.97,sin(p.y*9.0+p.z*7.0)*.5+.5);
        vec3 color = sacViolet*(.13+2.8*vein+1.1*branch+5.5*rim);
        color += sacAmber*(.35*amberThread+1.3*rim*noise+.5*sacBurst);
        return max(0.0,vSacMask)*sacEnergy*color;
      }
    `+e.fragmentShader;let r=n?`#include <opaque_fragment>`:`#include <emissivemap_fragment>`,i=n?`outgoingLight += dorsalEmission();
`+r:r+`
totalEmissiveRadiance += dorsalEmission();`;e.fragmentShader=e.fragmentShader.replace(r,i)},e.needsUpdate=!0}function J(e,t,n,r,i,o=!1){let s=new Map,c=[],l=[];function u(e,t){if(s.has(e))return s.get(e);let n=new k({color:0,side:e.side,transparent:e.transparent,opacity:e.opacity,depthWrite:e.depthWrite,toneMapped:!1});return t&&q(n,i,!0),s.set(e,n),n}t.traverse(e=>{e.userData.tetherBloomEffect||(e.isMesh&&c.push({object:e,original:e.material,emission:Array.isArray(e.material)?e.material.map(t=>u(t,e===r)):u(e.material,e===r)}),(e.isLine||e.isPoints)&&l.push(e))});let d=new I(e);d.renderToScreen=!1,d.addPass(new L(t,n));let f=new z(new a(256,256),.85,.42,.18);d.addPass(f);let p=new I(e);p.addPass(new L(t,n));let m=new de(new x({uniforms:{tDiffuse:{value:null},bloomTexture:{value:f.renderTargetsHorizontal[0].texture},amount:{value:.72},alphaOutput:{value:+!!o}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,fragmentShader:`uniform sampler2D tDiffuse;uniform sampler2D bloomTexture;uniform float amount;uniform float alphaOutput;varying vec2 vUv;void main(){vec4 base=texture2D(tDiffuse,vUv);vec3 glow=amount*texture2D(bloomTexture,vUv).rgb;float a=alphaOutput>.5?clamp(base.a+max(max(glow.r,glow.g),glow.b),0.,1.):base.a;vec3 rgb=base.rgb+glow;if(alphaOutput>.5&&a>.00001)rgb/=a;gl_FragColor=vec4(rgb,a);}`,depthTest:!1,depthWrite:!1,toneMapped:!1}));p.addPass(m),p.addPass(new V);let g=new h(0);return{size(e,t){p.setSize(e,t),d.setSize(Math.max(1,Math.round(e*.5)),Math.max(1,Math.round(t*.5)))},render(r){if(!r){e.render(t,n);return}let i=t.background;t.background=g;for(let e of c){e.object.material=e.emission;let t=Array.isArray(e.original)?e.original:[e.original],n=Array.isArray(e.emission)?e.emission:[e.emission];for(let e=0;e<n.length;e++)n[e].visible=t[e].visible}for(let e of l)e.userData.tetherBloomWasVisible=e.visible,e.visible=!1;try{d.render()}finally{t.background=i;for(let e of c)e.object.material=e.original;for(let e of l)e.visible=e.userData.tetherBloomWasVisible}p.render()},dispose(){for(let e of[d,p])e.passes.forEach(e=>e.dispose?.()),e.dispose();s.forEach(e=>e.dispose())}}}function Y(){let e=new b,n=new E(new Float32Array(384),3).setUsage(S),r=new E(new Float32Array(128),1).setUsage(S),i=new E(new Float32Array(384),3),a=[],o=71427,s=()=>(o=Math.imul(o,1664525)+1013904223>>>0,o/4294967296);for(let e=0;e<128;e++){let t=new h(e%5==0?pe:G).multiplyScalar(e%5==0?2.1:2.6);i.setXYZ(e,t.r,t.g,t.b),a.push({phase:s(),angle:s()*K,lift:s(),speed:.5+s(),size:.55+s()*.65})}e.setAttribute(`position`,n),e.setAttribute(`energy`,r),e.setAttribute(`sparkColor`,i);let c=new x({vertexShader:`attribute float energy;attribute vec3 sparkColor;varying vec3 vColor;varying float vEnergy;
      void main(){vec4 p=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*p;
      gl_PointSize=clamp(23.0*energy/max(.5,-p.z),1.0,9.0);vColor=sparkColor;vEnergy=energy;}`,fragmentShader:`varying vec3 vColor;varying float vEnergy;void main(){vec2 p=gl_PointCoord*2.0-1.0;
      float r=dot(p,p);float core=exp(-r*8.0);float halo=exp(-r*2.8)*(1.0-smoothstep(.65,1.0,r));
      gl_FragColor=vec4(vColor,(core*.6+halo*.25)*min(1.0,vEnergy*2.0));}`,transparent:!0,blending:2,depthWrite:!1,toneMapped:!1}),l=new t(e,c);return l.frustumCulled=!1,l.userData.tetherBloomEffect=!0,{points:l,draw(e,t,i,o,s){let c=e/Math.max(.1,t),l=o[0],u=o[1],d=o[2],f=0;for(let t=0;t<128;t++){let o=a[t],p=0,m=0,h=0,g=0;if(t<24){let e=(c+o.phase)%1,t=o.angle+c*K,n=1.08+.15*Math.sin(e*Math.PI);p=Math.cos(t)*l*n,h=Math.sin(t)*d*n,m=u*(e*1.65-.55),g=Math.sin(e*Math.PI)*.3*i[H.life]}else if(t<80){let t=(e*.92+o.phase)%1,n=1.65-.62*t,r=o.angle+t*K*1.4;p=Math.cos(r)*l*n,h=Math.sin(r)*d*n,m=u*(-.65+t*1.55),g=Math.sin(t*Math.PI)*.72*i[H.gather]}else{let e=i[H.age]-.08*o.phase;if(e>=0&&e<1.55){let t=1+e*o.speed*2.7;p=Math.cos(o.angle)*l*t,h=Math.sin(o.angle)*d*t,m=u*(.15+o.lift+e*(1.2+o.lift)-e*e*.95),g=(1-Math.min(1,e/1.55))*.85}}g*=o.size*s,n.setXYZ(t,p,m,h),r.setX(t,g),g>.015&&f++}return n.needsUpdate=r.needsUpdate=!0,f},dispose(){e.dispose(),c.dispose()}}}function me({renderer:e,scene:t,camera:n,mesh:r,positions:i,binding:a,mask:s,rest:c,alphaOutput:l=!1}){let u={sacEnergy:{value:0},sacCharge:{value:0},sacScan:{value:0},sacBurst:{value:0},sacViolet:{value:new h(G)},sacAmber:{value:new h(pe)}};r.geometry.setAttribute(`tetherSacMask`,new E(s,1)),r.geometry.setAttribute(`tetherSacRest`,new E(c,3)),(Array.isArray(r.material)?r.material:[r.material]).forEach(e=>q(e,u));let d=new ee;d.name=`Tether dorsal bloom`,d.userData.tetherBloomEffect=!0;let f=Y();d.add(f.points),r.add(d);let p=new Float32Array(8),m=new o,g=new o,_=new o,v=new o,y=new o,b=new o,x=new te,S=new ie,C=new ie;function ne(e,t,n,r){v.subVectors(t,e).normalize(),y.subVectors(n,e),b.crossVectors(v,y).normalize(),y.crossVectors(b,v).normalize(),x.makeBasis(v,y,b),r.setFromRotationMatrix(x)}m.fromArray(a.axisRest[0]),g.fromArray(a.axisRest[1]),_.fromArray(a.axisRest[2]),ne(m,g,_,C),C.invert();let w=new o().fromArray(a.center).sub(new o().fromArray(a.anchorMean)),T=new o,D=new o,re=J(e,t,n,r,u,l),O=!1,k=`Puls discret`;return{size:re.size,update(e,t,n,r,o,s=0){if(fe(e,t,p),O=r&&o>0&&(p[H.life]>0||p[H.burst]>0),u.sacEnergy.value=O?o*(p[H.ambient]+.68*p[H.charge]+.35*p[H.burst]+.3*Math.max(p[H.hit],s)):0,u.sacCharge.value=p[H.charge],u.sacScan.value=p[H.scan],u.sacBurst.value=p[H.burst],d.visible=O&&(p[H.life]>0||p[H.burst]>0),k=!r||o<=0?`Bloom oprit`:O?p[H.burst]>.01?`Descărcare la ruperea conului`:p[H.gather]>.1?`Particule · încărcare`:p[H.charge]>.2?`Con încărcat`:p[H.hit]>.2?`Impuls la lovitură`:`Puls discret`:`Efect stins`,!d.visible)return 0;m.fromArray(i,a.axes[0]*3),g.fromArray(i,a.axes[1]*3),_.fromArray(i,a.axes[2]*3),ne(m,g,_,S),d.quaternion.copy(S).multiply(C),T.set(0,0,0);for(let e of a.anchors)T.x+=i[e*3],T.y+=i[e*3+1],T.z+=i[e*3+2];return T.multiplyScalar(1/a.anchors.length),D.copy(w).applyQuaternion(d.quaternion),d.position.copy(T).add(D),f.draw(t,n,p,a.radii,o)},render(){re.render(O)},phase(){return k},dispose(){re.dispose(),f.dispose(),r.remove(d)}}}var he=class{start;weights;sourceUV;positions;normals;uv;sourcePositions;factors;triangles;a=new Float64Array(64);b=new Float64Array(64);c=new Float64Array(64);count=0;low=0;high=0;minJacobian=1;maxJacobian=1;constructor(e,t,n,r){this.start=t,this.weights=n,this.sourceUV=r;let i=[];for(let r=0;r<e.length;r+=3)if(e[r]>=t&&e[r]<t+n.length)for(let a=0;a<3;a++){let o=e[r+a];if(o<t||o>=t+n.length)throw Error(`Tentacle face crosses a native part`);i.push(o)}this.triangles=new Uint32Array(i);let a=i.length*7;this.positions=new Float32Array(a*3),this.normals=new Float32Array(a*3),this.uv=new Float32Array(a*2),this.sourcePositions=new Float32Array(a*3),this.factors=new Float32Array(a)}clip(e,t,n,r,i){let a=0;for(let o=0;o<t;o++){let s=o*8,c=(o+t-1)%t*8,l=e[s+2],u=e[c+2],d=i?l>=r:l<=r;if(d!==(i?u>=r:u<=r)){let t=(r-u)/(l-u);for(let r=0;r<8;r++)n[a*8+r]=e[c+r]+(e[s+r]-e[c+r])*t;n[a*8+2]=r,a++}if(d){for(let t=0;t<8;t++)n[a*8+t]=e[s+t];a++}}return a}build(e,t,n,r,i){let a=-1/0,o=1/0;for(let t=0;t<this.weights.length;t++){let n=e[(this.start+t)*3+2];this.weights[t]===0?a=Math.max(a,n):this.weights[t]===1&&(o=Math.min(o,n))}if(!(o>a+1e-5))throw Error(`Extension attempted before native coils unfolded`);let s=1/(o-a),c=1+i*s;if(c<.08)throw Error(`Unsupported tentacle compression`);this.low=a,this.high=o,this.minJacobian=Math.min(1,c),this.maxJacobian=Math.max(1,c),this.count=0;let l=this.triangles;for(let c=0;c<l.length;c+=3){for(let n=0;n<3;n++){let r=l[c+n],i=n*8;for(let n=0;n<3;n++)this.a[i+n]=e[r*3+n],this.a[i+3+n]=t[r*3+n];this.a[i+6]=this.sourceUV[r*2],this.a[i+7]=this.sourceUV[r*2+1]}let u=Math.min(this.a[2],this.a[10],this.a[18]),d=Math.max(this.a[2],this.a[10],this.a[18]);if(d<=a){this.emit(this.a,3,0,n,r,i,s);continue}if(u>=o){this.emit(this.a,3,2,n,r,i,s);continue}if(u>=a&&d<=o){this.emit(this.a,3,1,n,r,i,s);continue}let f=this.clip(this.a,3,this.b,a,!1);this.emit(this.b,f,0,n,r,i,s),f=this.clip(this.a,3,this.b,a,!0),f=this.clip(this.b,f,this.c,o,!1),this.emit(this.c,f,1,n,r,i,s),f=this.clip(this.a,3,this.b,o,!0),this.emit(this.b,f,2,n,r,i,s)}}emit(e,t,n,r,i,a,o){for(let s=1;s<t-1;s++){let t=s*8,c=(s+1)*8,l=e[t]-e[0],u=e[t+1]-e[1],d=e[t+2]-e[2],f=e[c]-e[0],p=e[c+1]-e[1],m=e[c+2]-e[2];if(!(Math.hypot(u*m-d*p,d*f-l*m,l*p-u*f)<1e-13))for(let t=0;t<3;t++){let c=(t===0?0:t===1?s:s+1)*8,l=this.count++,u=n===0?0:n===2?1:Math.max(0,Math.min(1,(e[c+2]-this.low)*o));this.positions[l*3]=e[c]+u*r,this.positions[l*3+1]=e[c+1]+u*i,this.positions[l*3+2]=e[c+2]+u*a;for(let t=0;t<3;t++)this.sourcePositions[l*3+t]=e[c+t];this.factors[l]=u;let d=n===1?o:0,f=1+d*a,p=f*e[c+3],m=f*e[c+4],h=e[c+5]-d*(r*e[c+3]+i*e[c+4]),g=Math.hypot(p,m,h)||1;this.normals[l*3]=p/g,this.normals[l*3+1]=m/g,this.normals[l*3+2]=h/g,this.uv[l*2]=e[c+6],this.uv[l*2+1]=e[c+7]}}}};function ge(e,t){return t?new URL(`../actors/${e}/`,t).href:`assets/actors/${e}/`}var _e=0,X=1728,ve=3,ye=.54,be=ge(`tether-v029-r001`,void 0);async function xe(e){let t=await fetch(be+e+`.json`);if(!t.ok)throw Error(`Tether resource `+e);return t.json()}async function Z(e,t){let n=Uint8Array.from(atob(e),e=>e.charCodeAt(0));return new t(await new Response(new Blob([n]).stream().pipeThrough(new DecompressionStream(`gzip`))).arrayBuffer())}function Se(e,t,n){let r=e.onBeforeCompile,i=e.customProgramCacheKey.bind(e);e.customProgramCacheKey=()=>i()+`|tether-armour-mask`,e.onBeforeCompile=function(e,i){r.call(this,e,i),e.uniforms.tetherRemoved=t,e.uniforms.tetherExtended=n,e.vertexShader=`attribute float tetherPart;varying float vTetherPart;
`+e.vertexShader,e.vertexShader=e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
vTetherPart=tetherPart;`),e.fragmentShader=`uniform float tetherRemoved;uniform float tetherExtended;varying float vTetherPart;
`+e.fragmentShader,e.fragmentShader=e.fragmentShader.replace(`#include <alphatest_fragment>`,`#include <alphatest_fragment>
      if(vTetherPart>8.5&&tetherExtended>.5)discard;
      if(vTetherPart>.5&&vTetherPart<8.5&&mod(floor(tetherRemoved/exp2(floor(vTetherPart-.5))),2.)>.5)discard;`)},e.needsUpdate=!0}async function Ce(t,n,r){let i=`__native-tether-`+ ++_e,a=await xe(`geometry`),s=await xe(`bloom-binding`),[c,u,d,p]=await Promise.all([Z(a.index,Uint32Array),Z(a.uv,Float32Array),Z(s.mask,Float32Array),Z(s.rest,Float32Array)]),v=n.vertices,te=v*3,y=new Float32Array(te),x=new Float32Array(te),C=new b;C.setIndex(new E(c,1)),C.setAttribute(`uv`,new E(u,2));let w=await xe(n.grapple.binding.replace(/\.json$/,``)),D=await Z(w.weights,Float32Array),O=new he(c,w.start,D,u);C.setAttribute(`position`,new E(y,3).setUsage(S)),C.setAttribute(`normal`,new E(x,3).setUsage(S));for(let[e,t,n]of a.groups)C.addGroup(e,t,n);let A=new ne({alpha:!0,premultipliedAlpha:!1,antialias:!0,powerPreference:`high-performance`});A.setSize(X,X,!1),A.setClearColor(0,0),A.toneMapping=6,A.toneMappingExposure=1.05;let se=await ue(A,be),j=a.materials.map(e=>{let t={};for(let[n,r]of Object.entries(e.maps)){let e=se[r].clone();e.colorSpace=n===`basecolor`?l:``,e.needsUpdate=!0,t[n]=e}return new oe({map:t.basecolor??null,normalMap:t.normal??null,roughnessMap:t.roughness??null,metalnessMap:t.metallic??null,color:t.basecolor?16777215:new h().setRGB(...e.color),roughness:t.roughness?1:e.roughness,metalness:t.metallic?1:e.metallic,emissive:new h().setRGB(...e.emission),emissiveIntensity:e.emissionStrength,side:2})}),M=new e,le=n.elevation*Math.PI/180,N=Math.sin(le),de=Math.cos(le),P=n.meters,F=X/(ve*P),I=new ae(-F/2,F/2,ye*F,-.45999999999999996*F,.03,30);I.position.set(0,8*N,8*de),I.lookAt(0,0,0);let L=[new T(14740735,4540506,2),new _(16777215,3),new _(16777215,1.6),new _(16777215,2.8)];L[1].position.set(-3,5,4),L[2].position.set(4,3,2),L[3].position.set(0,4,-4),M.add(...L);let R=new e;R.background=new h(`#626b7b`);for(let e of[[-3,4,3],[4,2,1],[0,3,-4]]){let t=new m(new f(4,3),new k({color:16777215,side:2}));t.position.set(...e),t.lookAt(0,1,0),R.add(t)}let z=new re(A),B=z.fromScene(R,.15,.1,30);M.environment=B.texture,z.dispose(),R.traverse(e=>{e.geometry?.dispose(),e.material?.dispose()});let V=new ee,H=new m(C,j);H.frustumCulled=!1,V.add(H),M.add(V);let U={value:0},W={value:0},fe=new Float32Array(v);fe.fill(9,w.start,w.start+w.count);let G=new b;G.setAttribute(`position`,new E(O.positions,3).setUsage(S)),G.setAttribute(`normal`,new E(O.normals,3).setUsage(S)),G.setAttribute(`uv`,new E(O.uv,2).setUsage(S));let pe=j[0].clone(),K=new m(G,pe);K.frustumCulled=!1,K.visible=!1,V.add(K);let q=[];for(let e=0;e<8;e++){let t=n.parts.find(t=>t.name===`TetherPlate`+String(e).padStart(2,`0`));if(!t)throw Error(`Missing source plate `+e);fe.fill(e+1,t.start,t.start+t.count);let r=[];for(let e=0;e<c.length;e+=3)c[e]>=t.start&&c[e]<t.start+t.count&&r.push(c[e]-t.start,c[e+1]-t.start,c[e+2]-t.start);let i=new b,a=new Float32Array(t.count*3),o=new Float32Array(a.length);i.setIndex(r),i.setAttribute(`position`,new E(a,3).setUsage(S)),i.setAttribute(`normal`,new E(o,3).setUsage(S)),i.setAttribute(`uv`,new E(u.slice(t.start*2,(t.start+t.count)*2),2));let s=j[0].clone();s.transparent=!0;let l=new m(i,s);l.frustumCulled=!1,l.visible=!1,M.add(l),q.push({part:t,mesh:l,p:a,n:o,started:-100,x:0,y:0,z:0,yaw:0,vx:0,vz:0})}C.setAttribute(`tetherPart`,new E(fe,1));let J=me({renderer:A,scene:M,camera:I,mesh:H,positions:y,binding:s,mask:d,rest:p,alphaOutput:!0});J.size(X,X),j.forEach(e=>Se(e,U,W));let Y=new ce(be);try{r(`Preparing Tether`);let e=await xe(`transport`);await Y.initialize(e)}catch(e){throw Y.dispose(),J.dispose(),A.dispose(),A.forceContextLoss(),e}let ge=t.createCanvas(i,X,X);if(!ge)throw Error(`Tether canvas texture unavailable`);let Ce=ge.getContext(),Q=new o,$=new o,we=new ie,Te=0,Ee=-1;function De(e,t){return Y.surface(e,t,y,x)?(C.attributes.position.needsUpdate=C.attributes.normal.needsUpdate=!0,!0):!1}function Oe(e,t,n,r,i){let a=q[e],{part:o}=a;Q.set(0,0,0);for(let e=0;e<o.count;e++)Q.x+=y[(o.start+e)*3],Q.y+=y[(o.start+e)*3+1],Q.z+=y[(o.start+e)*3+2];Q.multiplyScalar(1/o.count);for(let e=0;e<o.count;e++)for(let t=0;t<3;t++)a.p[e*3+t]=y[(o.start+e)*3+t]-Q.getComponent(t),a.n[e*3+t]=x[(o.start+e)*3+t];a.mesh.geometry.attributes.position.needsUpdate=a.mesh.geometry.attributes.normal.needsUpdate=!0,we.setFromAxisAngle(g.DEFAULT_UP,i),$.copy(Q).applyQuaternion(we),a.x=n+$.x*P,a.y=r+$.z*P*N,a.z=$.y,a.yaw=i,a.started=t,$.set(Q.x<0?-.8:.8,0,(e%3-1)*.75).applyQuaternion(we),a.vx=$.x,a.vz=$.z,a.mesh.visible=!0}return{bind(e){e.setTexture(i).setOrigin(.5,ye).setScale(1/ve)},reset(){Te=0;for(let e of q)e.started=-100,e.mesh.visible=!1},draw(e,t,r,i,a,o,s,c,l,u,d){if(!De(e,t))return!1;let f=d?.active&&Math.hypot(d.x,d.z)>1e-7;if(W.value=+!!f,K.visible=f,f){O.build(y,x,d.x,0,d.z),G.setDrawRange(0,O.count);for(let e of[`position`,`normal`,`uv`])G.attributes[e].needsUpdate=!0}let p=Math.atan2(Math.cos(o),Math.sin(o)/N);V.rotation.y=p;for(let e=0;e<8;e++)s&1<<e&&!(Te&1<<e)&&Oe(e,r,i,a,p);Te=s,U.value=s;for(let e of q){let t=r-e.started;if(t<0||t>2.25){e.mesh.visible=!1;continue}e.mesh.visible=!0;let n=Math.min(t,.9);e.mesh.rotation.set(n*(2.2+e.part.start%3),e.yaw+n*1.5,n*(e.part.start%2?2:-2));let o=e.mesh.quaternion,s=2*(o.x*o.y+o.z*o.w),c=1-2*(o.x*o.x+o.z*o.z),l=2*(o.y*o.z-o.x*o.w),u=1/0;for(let t=0;t<e.p.length;t+=3)u=Math.min(u,s*e.p[t]+c*e.p[t+1]+l*e.p[t+2]);let d=Math.max(.008-u,e.z+1.3*t-4.905*t*t);e.mesh.position.set((e.x-i)/P+e.vx*n,d,(e.y-a)/(P*N)+e.vz*n),e.mesh.material.opacity=Math.min(1,(2.25-t)/.55)}return Math.abs(u-Ee)>.02&&(Ee=u,L.forEach((e,t)=>e.intensity=[2,3,1.6,2.8][t]*(1-.6*u))),J.update(d?.holding?`hold`:e,d?.holding?r:t,n.clips[e].duration,c,1,l),J.render(),Ce.clearRect(0,0,X,X),Ce.drawImage(A.domElement,0,0),ge.refresh(),!0},get decodedBytes(){return Y.decodedBytes},get cacheStats(){return Y.stats},dispose(){Y.dispose(),J.dispose(),B.dispose(),C.dispose(),G.dispose(),pe.dispose(),j.forEach(e=>{for(let t of[`map`,`normalMap`,`roughnessMap`,`metalnessMap`])e[t]?.dispose();e.dispose()}),Object.values(se).forEach(e=>e.dispose());for(let e of q)e.mesh.geometry.dispose(),e.mesh.material.dispose();t.remove(i),A.dispose(),A.forceContextLoss()}}}export{Ce as createTetherActor};