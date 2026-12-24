/* Orcontec | Vitrine de troféus. Leitor GLB local para as malhas desta seção.
 * Nenhuma dependência externa. A cena é desenhada apenas em resposta à interação.
 * As imagens de prévia permanecem disponíveis se o WebGL não funcionar. */
(() => {
    "use strict";

    const vertexSource = `#version 300 es
        precision highp float;
        in vec3 aPosition;
        in vec3 aNormal;
        in vec2 aUV;
        uniform vec2 uRotation;
        uniform vec2 uScale;
        uniform float uCenter;
        uniform float uHeight;
        out vec3 vNormal;
        out vec2 vUV;
        out vec3 vPosition;
        vec3 rotate(vec3 p) {
            float c = cos(uRotation.x), s = sin(uRotation.x);
            p = vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);
            c = cos(uRotation.y); s = sin(uRotation.y);
            return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);
        }
        void main() {
            vec3 p = rotate(aPosition-vec3(0.,uCenter,0.));
            gl_Position = vec4(p.x*uScale.x,p.y*uScale.y,-p.z/uHeight,1.);
            vPosition = p;
            vNormal = rotate(aNormal);
            vUV = aUV;
        }`;
    const fragmentSource = `#version 300 es
        precision highp float;
        in vec3 vNormal;
        in vec2 vUV;
        in vec3 vPosition;
        uniform vec4 uBase;
        uniform vec2 uMaterial;
        uniform bool uTextured;
        uniform sampler2D uTexture;
        out vec4 outColor;
        void main() {
            vec3 n = normalize(vNormal);
            vec3 color = uBase.rgb;
            if (uTextured) color *= pow(texture(uTexture,vUV).rgb,vec3(2.2));
            float metal = uMaterial.x, roughness = uMaterial.y;
            vec3 l = normalize(vec3(-.6,.85,1.));
            vec3 fill = normalize(vec3(.85,.3,.6));
            vec3 v = vec3(0.,0.,1.);
            float diff = max(dot(n,l),0.);
            float diff2 = max(dot(n,fill),0.);
            float fresnel = pow(1.-max(dot(n,v),0.),4.);
            vec3 reflection = reflect(-v,n);
            float sky = smoothstep(-.55,.8,reflection.y);
            float softbox = pow(max(dot(reflection,normalize(vec3(-.45,.6,1.))),0.),6.);
            float spec = pow(max(dot(n,normalize(l+v)),0.),mix(80.,7.,roughness));
            vec3 diffuse = color*(.48+.55*diff+.22*diff2);
            float studio = smoothstep(-1.7,1.7,vPosition.x+.32*vPosition.y);
            vec3 metallic = color*(.25+.46*sky+.37*softbox+.21*studio);
            vec3 linear = mix(diffuse,metallic,metal);
            float softReflection = pow(max(dot(reflection,normalize(vec3(-.5,.4,1.))),0.),4.);
            linear += (mix(vec3(.025),color,.85*metal)*spec*.45 + vec3(.025)*fresnel);
            linear += vec3(.027)*softReflection*(1.-roughness)*(.20+.8*studio);
            if (uBase.a < 1.) {
                linear = mix(linear,vec3(.70,.86,.82),.25);
            }
            outColor = vec4(pow(max(linear,vec3(0.)),vec3(1./2.2)),uBase.a);
        }`;

    function compile(gl, type, source) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            const reason = gl.getShaderInfoLog(shader);
            gl.deleteShader(shader);
            throw new Error(reason);
        }
        return shader;
    }

    function programFor(gl) {
        const vs = compile(gl, gl.VERTEX_SHADER, vertexSource);
        const fs = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
        const program = gl.createProgram();
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            throw new Error(gl.getProgramInfoLog(program));
        }
        return program;
    }

    async function readGLB(url) {
        const response = await fetch(url);
        if (!response.ok) throw new Error("Modelo indisponível");
        const file = await response.arrayBuffer();
        const header = new DataView(file);
        if (header.getUint32(0, true) !== 0x46546c67 || header.getUint32(4, true) !== 2) {
            throw new Error("Formato GLB incompatível");
        }
        const jsonLength = header.getUint32(12, true);
        const json = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 20, jsonLength)));
        const binary = 28 + jsonLength;
        function bytes(index) {
            const view = json.bufferViews[index];
            return new Uint8Array(file, binary + (view.byteOffset || 0), view.byteLength);
        }
        function accessor(index) {
            const spec = json.accessors[index];
            const view = json.bufferViews[spec.bufferView];
            const unit = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array, 5121: Uint8Array }[spec.componentType];
            const dimensions = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[spec.type];
            if (!unit || !dimensions || view.byteStride) throw new Error("Malha GLB incompatível");
            return new unit(file, binary + (view.byteOffset || 0) + (spec.byteOffset || 0), spec.count * dimensions);
        }
        return { json, accessor, bytes };
    }

    async function buildScene(gl, data) {
        const { json, accessor, bytes } = data;
        const program = programFor(gl);
        gl.useProgram(program);
        const attributes = {};
        const uniforms = {};
        ["aPosition", "aNormal", "aUV"].forEach(name => attributes[name] = gl.getAttribLocation(program, name));
        ["uRotation", "uScale", "uCenter", "uHeight", "uBase", "uMaterial", "uTextured", "uTexture"].forEach(name => uniforms[name] = gl.getUniformLocation(program, name));

        const textures = [];
        for (const texture of json.textures || []) {
            const source = json.images[texture.source];
            const blob = new Blob([bytes(source.bufferView)], { type: source.mimeType });
            const bitmap = await createImageBitmap(blob, { colorSpaceConversion: "none" });
            const handle = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, handle);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.generateMipmap(gl.TEXTURE_2D);
            bitmap.close();
            textures.push(handle);
        }

        const shapes = [];
        let minY = Infinity;
        let maxY = -Infinity;
        let maxX = 0;
        let maxZ = 0;
        const bindArray = (values, location, dimension) => {
            const buffer = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.bufferData(gl.ARRAY_BUFFER, values, gl.STATIC_DRAW);
            gl.enableVertexAttribArray(location);
            gl.vertexAttribPointer(location, dimension, gl.FLOAT, false, 0, 0);
        };
        // All models in this package use a single, baked mesh at the origin.
        for (const item of json.meshes[0].primitives) {
            const positions = accessor(item.attributes.POSITION);
            for (let i = 0; i < positions.length; i += 3) {
                maxX = Math.max(maxX, Math.abs(positions[i]));
                minY = Math.min(minY, positions[i + 1]);
                maxY = Math.max(maxY, positions[i + 1]);
                maxZ = Math.max(maxZ, Math.abs(positions[i + 2]));
            }
            const vao = gl.createVertexArray();
            gl.bindVertexArray(vao);
            bindArray(positions, attributes.aPosition, 3);
            bindArray(accessor(item.attributes.NORMAL), attributes.aNormal, 3);
            bindArray(item.attributes.TEXCOORD_0 !== undefined
                ? accessor(item.attributes.TEXCOORD_0) : new Float32Array(positions.length / 3 * 2), attributes.aUV, 2);
            const indices = accessor(item.indices);
            const indexBuffer = gl.createBuffer();
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
            gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
            const material = json.materials[item.material] || {};
            const pbr = material.pbrMetallicRoughness || {};
            shapes.push({
                vao,
                count: indices.length,
                type: indices instanceof Uint32Array ? gl.UNSIGNED_INT : indices instanceof Uint16Array ? gl.UNSIGNED_SHORT : gl.UNSIGNED_BYTE,
                base: pbr.baseColorFactor || [1, 1, 1, 1],
                metallic: pbr.metallicFactor ?? 1,
                roughness: pbr.roughnessFactor ?? 1,
                texture: pbr.baseColorTexture ? textures[pbr.baseColorTexture.index] : null,
                blend: material.alphaMode === "BLEND"
            });
        }
        gl.bindVertexArray(null);
        gl.enable(gl.DEPTH_TEST);
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.BACK);
        gl.clearColor(0, 0, 0, 0);
        gl.uniform1i(uniforms.uTexture, 0);
        return {
            draw(canvas, yaw, pitch) {
                const height = maxY - minY;
                const width = 2 * Math.hypot(maxX, maxZ);
                const aspect = canvas.width / canvas.height;
                const scale = 1.82 / Math.max(height, width / aspect);
                gl.viewport(0, 0, canvas.width, canvas.height);
                gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
                gl.useProgram(program);
                gl.uniform2f(uniforms.uRotation, yaw, pitch);
                gl.uniform2f(uniforms.uScale, scale / aspect, scale);
                gl.uniform1f(uniforms.uCenter, (maxY + minY) / 2);
                gl.uniform1f(uniforms.uHeight, height);
                const draw = shape => {
                    gl.bindVertexArray(shape.vao);
                    gl.uniform4fv(uniforms.uBase, shape.base);
                    gl.uniform2f(uniforms.uMaterial, shape.metallic, shape.roughness);
                    gl.uniform1i(uniforms.uTextured, Boolean(shape.texture));
                    gl.activeTexture(gl.TEXTURE0);
                    gl.bindTexture(gl.TEXTURE_2D, shape.texture);
                    gl.drawElements(gl.TRIANGLES, shape.count, shape.type, 0);
                };
                gl.disable(gl.BLEND);
                gl.depthMask(true);
                shapes.filter(shape => !shape.blend).forEach(draw);
                gl.enable(gl.BLEND);
                gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
                gl.depthMask(false);
                shapes.filter(shape => shape.blend).forEach(draw);
                gl.depthMask(true);
                gl.bindVertexArray(null);
            }
        };
    }

    function initCard(card) {
        const button = card.querySelector(".premio-action");
        const stage = card.querySelector(".premio-stage");
        const canvas = card.querySelector("canvas");
        const note = card.querySelector(".premio-instrucao");
        const home = { yaw: -.14, pitch: -.075 };
        let yaw = home.yaw;
        let pitch = home.pitch;
        let scene;
        let gl;
        let pointer;
        let frame = 0;
        let resizeObserver;
        let active = false;
        let failed = false;
        const resize = () => {
            if (!active) return;
            const dpr = Math.min(window.devicePixelRatio || 1, 1.65);
            const width = Math.round(stage.clientWidth * dpr);
            const height = Math.round(stage.clientHeight * dpr);
            if (!width || !height) return;
            if (canvas.width !== width || canvas.height !== height) {
                canvas.width = width;
                canvas.height = height;
            }
            scene.draw(canvas, yaw, pitch);
        };
        const schedule = () => {
            if (!frame && active) frame = requestAnimationFrame(() => { frame = 0; resize(); });
        };
        const fallback = () => {
            failed = true;
            active = false;
            stage.classList.remove("is-interactive");
            canvas.hidden = true;
            canvas.tabIndex = -1;
            button.hidden = true;
            note.textContent = "Visualização 3D interativa indisponível neste navegador.";
            resizeObserver?.disconnect();
        };
        button.hidden = false;
        button.addEventListener("click", async () => {
            if (failed) return;
            if (active) {
                yaw = home.yaw;
                pitch = home.pitch;
                schedule();
                canvas.focus({ preventScroll: true });
                return;
            }
            try {
                button.disabled = true;
                button.textContent = "Carregando 3D…";
                gl = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power", premultipliedAlpha: true });
                if (!gl) throw new Error("WebGL 2 indisponível");
                scene = await buildScene(gl, await readGLB(card.dataset.model));
                canvas.hidden = false;
                canvas.tabIndex = 0;
                active = true;
                stage.classList.add("is-interactive");
                button.textContent = "Restaurar vista";
                button.setAttribute("aria-label", "Restaurar vista do troféu " + card.querySelector(".premio-meta").textContent + ", " + card.querySelector("h3").textContent);
                button.disabled = false;
                note.textContent = "Arraste para girar ou use as setas do teclado.";
                if ("ResizeObserver" in window) {
                    resizeObserver = new ResizeObserver(schedule);
                    resizeObserver.observe(stage);
                }
                window.addEventListener("resize", schedule, { passive: true });
                canvas.addEventListener("webglcontextlost", event => { event.preventDefault(); fallback(); });
                resize();
                canvas.focus({ preventScroll: true });
            } catch (error) {
                console.warn("Vitrine Orcontec:", error.message);
                gl?.getExtension("WEBGL_lose_context")?.loseContext();
                fallback();
            }
        });
        canvas.addEventListener("pointerdown", event => {
            if (!active || (event.pointerType === "mouse" && event.button !== 0)) return;
            pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
            canvas.setPointerCapture(event.pointerId);
            canvas.classList.add("is-dragging");
        });
        canvas.addEventListener("pointermove", event => {
            if (!pointer || event.pointerId !== pointer.id) return;
            yaw += (event.clientX - pointer.x) * .012;
            if (event.pointerType !== "touch") {
                pitch = Math.max(-.55, Math.min(.55, pitch + (event.clientY - pointer.y) * .009));
            }
            pointer.x = event.clientX;
            pointer.y = event.clientY;
            schedule();
        });
        const release = () => { pointer = null; canvas.classList.remove("is-dragging"); };
        ["pointerup", "pointercancel", "lostpointercapture"].forEach(event => canvas.addEventListener(event, release));
        canvas.addEventListener("keydown", event => {
            if (!active) return;
            switch (event.key) {
                case "ArrowLeft": yaw -= .19; break;
                case "ArrowRight": yaw += .19; break;
                case "ArrowUp": pitch = Math.max(-.55, pitch - .12); break;
                case "ArrowDown": pitch = Math.min(.55, pitch + .12); break;
                case "Home": yaw = home.yaw; pitch = home.pitch; break;
                default: return;
            }
            event.preventDefault();
            schedule();
        });
    }

    document.querySelectorAll(".premio-card").forEach(initCard);
})();
