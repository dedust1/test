const canvas = document.getElementById('artCanvas');
const ctx = canvas.getContext('2d');
const algorithmSelect = document.getElementById('algorithm');
const colorModeSelect = document.getElementById('colorMode');
const speedSlider = document.getElementById('speed');
const complexitySlider = document.getElementById('complexity');
const baseColorInput = document.getElementById('baseColor');
const scaleSlider = document.getElementById('scale');

let isAnimating = false;
let animationTime = 0;
const speedValue = document.getElementById('speedValue');
const complexityValue = document.getElementById('complexityValue');
const scaleValue = document.getElementById('scaleValue');

// Update slider value displays
speedSlider.addEventListener('input', () => {
    speedValue.textContent = speedSlider.value;
});

complexitySlider.addEventListener('input', () => {
    complexityValue.textContent = complexitySlider.value;
});

scaleSlider.addEventListener('input', () => {
    scaleValue.textContent = parseFloat(scaleSlider.value).toFixed(1);
});

// Color palettes
const colorPalettes = {
    rainbow: (value) => {
        const hue = (value * 360) % 360;
        return `hsl(${hue}, 100%, 50%)`;
    },
    fire: (value) => {
        if (value < 0.3) return `rgb(${Math.floor(255 * (value / 0.3))}, 0, 0)`;
        if (value < 0.7) return `rgb(255, ${Math.floor(255 * ((value - 0.3) / 0.4))}, 0)`;
        return `rgb(255, 255, ${Math.floor(255 * ((value - 0.7) / 0.3))})`;
    },
    ocean: (value) => {
        return `rgb(0, ${Math.floor(100 + 155 * value)}, ${Math.floor(150 + 105 * value)})`;
    },
    night: (value) => {
        return `rgb(${Math.floor(30 + 50 * value)}, ${Math.floor(30 + 80 * value)}, ${Math.floor(50 + 200 * value)})`;
    },
    sunset: (value) => {
        if (value < 0.5) return `rgb(255, ${Math.floor(100 * (value / 0.5))}, 0)`;
        return `rgb(${Math.floor(255 - 100 * ((value - 0.5) / 0.5))}, ${Math.floor(100 + 155 * ((value - 0.5) / 0.5))}, 0)`;
    },
    monochrome: (value) => {
        const gray = Math.floor(255 * value);
        return `rgb(${gray}, ${gray}, ${gray})`;
    }
};

function getColor(value) {
    const colorMode = colorModeSelect.value;
    const palette = colorPalettes[colorMode];
    return palette((value + animationTime * 0.01) % 1);
}

function hexToHsl(hex) {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

        switch (max) {
            case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
            case g: h = ((b - r) / d + 2) / 6; break;
            case b: h = ((r - g) / d + 4) / 6; break;
        }
    }

    return { h: h * 360, s: s * 100, l: l * 100 };
}

// Perlin-like noise (simple pseudo-noise)
function noise(x, y, seed = 0) {
    const n = Math.sin(x * 12.9898 + y * 78.233 + seed * 43.14) * 43758.5453;
    return n - Math.floor(n);
}

function smoothstep(t) {
    return t * t * (3 - 2 * t);
}

function perlinNoise(x, y, scale = 1) {
    const xi = Math.floor(x / scale);
    const yi = Math.floor(y / scale);
    const xf = (x / scale) - xi;
    const yf = (y / scale) - yi;

    const u = smoothstep(xf);
    const v = smoothstep(yf);

    const n00 = noise(xi, yi);
    const n10 = noise(xi + 1, yi);
    const n01 = noise(xi, yi + 1);
    const n11 = noise(xi + 1, yi + 1);

    const nx0 = n00 * (1 - u) + n10 * u;
    const nx1 = n01 * (1 - u) + n11 * u;
    return nx0 * (1 - v) + nx1 * v;
}

// Mandelbrot Set
function mandelbrot() {
    const imageData = ctx.createImageData(canvas.width, canvas.height);
    const data = imageData.data;
    const maxIter = 50 + complexitySlider.value;
    const scale = parseFloat(scaleSlider.value);

    for (let py = 0; py < canvas.height; py++) {
        for (let px = 0; px < canvas.width; px++) {
            let x = (px - canvas.width / 2) * (4 / canvas.width) / scale;
            let y = (py - canvas.height / 2) * (4 / canvas.width) / scale;

            let iteration = 0;
            let zx = 0, zy = 0;

            while (zx * zx + zy * zy <= 4 && iteration < maxIter) {
                const temp = zx * zx - zy * zy + x;
                zy = 2 * zx * zy + y;
                zx = temp;
                iteration++;
            }

            const value = iteration / maxIter;
            const color = getColor(value);
            const rgbMatch = color.match(/\d+/g);
            const idx = (py * canvas.width + px) * 4;
            data[idx] = parseInt(rgbMatch[0]);
            data[idx + 1] = parseInt(rgbMatch[1]);
            data[idx + 2] = parseInt(rgbMatch[2]);
            data[idx + 3] = 255;
        }
    }

    ctx.putImageData(imageData, 0, 0);
}

// Julia Set
function julia() {
    const imageData = ctx.createImageData(canvas.width, canvas.height);
    const data = imageData.data;
    const maxIter = 50 + complexitySlider.value;
    const scale = parseFloat(scaleSlider.value);

    const angle = animationTime * 0.01;
    const cx = Math.cos(angle) * 0.7;
    const cy = Math.sin(angle) * 0.27;

    for (let py = 0; py < canvas.height; py++) {
        for (let px = 0; px < canvas.width; px++) {
            let zx = (px - canvas.width / 2) * (4 / canvas.width) / scale;
            let zy = (py - canvas.height / 2) * (4 / canvas.width) / scale;

            let iteration = 0;
            while (zx * zx + zy * zy <= 4 && iteration < maxIter) {
                const temp = zx * zx - zy * zy + cx;
                zy = 2 * zx * zy + cy;
                zx = temp;
                iteration++;
            }

            const value = iteration / maxIter;
            const color = getColor(value);
            const rgbMatch = color.match(/\d+/g);
            const idx = (py * canvas.width + px) * 4;
            data[idx] = parseInt(rgbMatch[0]);
            data[idx + 1] = parseInt(rgbMatch[1]);
            data[idx + 2] = parseInt(rgbMatch[2]);
            data[idx + 3] = 255;
        }
    }

    ctx.putImageData(imageData, 0, 0);
}

// Perlin Noise
function perlinNoiseArt() {
    const imageData = ctx.createImageData(canvas.width, canvas.height);
    const data = imageData.data;
    const scale = 50 / parseFloat(scaleSlider.value);

    for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
            const value = perlinNoise(x, y, scale) * 0.7 +
                         perlinNoise(x * 2, y * 2, scale / 2) * 0.2 +
                         perlinNoise(x * 4, y * 4, scale / 4) * 0.1;

            const color = getColor(value);
            const rgbMatch = color.match(/\d+/g);
            const idx = (y * canvas.width + x) * 4;
            data[idx] = parseInt(rgbMatch[0]);
            data[idx + 1] = parseInt(rgbMatch[1]);
            data[idx + 2] = parseInt(rgbMatch[2]);
            data[idx + 3] = 255;
        }
    }

    ctx.putImageData(imageData, 0, 0);
}

// Spiral Waves
function spiralWaves() {
    const imageData = ctx.createImageData(canvas.width, canvas.height);
    const data = imageData.data;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const complexity = complexitySlider.value / 10;
    const scale = parseFloat(scaleSlider.value);

    for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
            const dx = (x - centerX) * scale;
            const dy = (y - centerY) * scale;
            const angle = Math.atan2(dy, dx);
            const distance = Math.sqrt(dx * dx + dy * dy);

            const value = Math.sin((distance * complexity + angle * 4 + animationTime * 0.1) * 0.05) * 0.5 + 0.5;

            const color = getColor(value);
            const rgbMatch = color.match(/\d+/g);
            const idx = (y * canvas.width + x) * 4;
            data[idx] = parseInt(rgbMatch[0]);
            data[idx + 1] = parseInt(rgbMatch[1]);
            data[idx + 2] = parseInt(rgbMatch[2]);
            data[idx + 3] = 255;
        }
    }

    ctx.putImageData(imageData, 0, 0);
}

// Cellular Automata
function cellularAutomata() {
    const imageData = ctx.createImageData(canvas.width, canvas.height);
    const data = imageData.data;
    const cellSize = Math.max(1, Math.floor(11 - complexitySlider.value / 10));
    let grid = [];

    // Initialize grid
    for (let y = 0; y < canvas.height; y += cellSize) {
        for (let x = 0; x < canvas.width; x += cellSize) {
            if (Math.random() < 0.3) {
                for (let dy = 0; dy < cellSize && y + dy < canvas.height; dy++) {
                    for (let dx = 0; dx < cellSize && x + dx < canvas.width; dx++) {
                        const idx = ((y + dy) * canvas.width + (x + dx)) * 4;
                        const color = getColor(0.5 + animationTime * 0.01);
                        const rgbMatch = color.match(/\d+/g);
                        data[idx] = parseInt(rgbMatch[0]);
                        data[idx + 1] = parseInt(rgbMatch[1]);
                        data[idx + 2] = parseInt(rgbMatch[2]);
                        data[idx + 3] = 255;
                    }
                }
            }
        }
    }

    ctx.putImageData(imageData, 0, 0);
}

// Voronoi Diagram
function voronoi() {
    const numPoints = 10 + Math.floor(complexitySlider.value / 5);
    const points = [];

    for (let i = 0; i < numPoints; i++) {
        points.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            hue: (i / numPoints) * 360
        });
    }

    const imageData = ctx.createImageData(canvas.width, canvas.height);
    const data = imageData.data;

    for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
            let minDist = Infinity;
            let closestPoint = 0;

            for (let i = 0; i < points.length; i++) {
                const dx = x - points[i].x;
                const dy = y - points[i].y;
                const dist = dx * dx + dy * dy;

                if (dist < minDist) {
                    minDist = dist;
                    closestPoint = i;
                }
            }

            const value = (closestPoint / numPoints + animationTime * 0.01) % 1;
            const color = getColor(value);
            const rgbMatch = color.match(/\d+/g);
            const idx = (y * canvas.width + x) * 4;
            data[idx] = parseInt(rgbMatch[0]);
            data[idx + 1] = parseInt(rgbMatch[1]);
            data[idx + 2] = parseInt(rgbMatch[2]);
            data[idx + 3] = 255;
        }
    }

    ctx.putImageData(imageData, 0, 0);
}

// Fractal Tree
function fractalTree() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const startX = canvas.width / 2;
    const startY = canvas.height * 0.9;
    const angle = -Math.PI / 2;
    const depth = Math.floor(complexitySlider.value / 10);
    const scale = parseFloat(scaleSlider.value);

    function branch(x, y, angle, length, depth) {
        if (depth === 0 || length < 1) return;

        const endX = x + Math.cos(angle) * length * scale;
        const endY = y + Math.sin(angle) * length * scale;

        ctx.strokeStyle = getColor(1 - depth / (complexitySlider.value / 10));
        ctx.lineWidth = Math.max(1, depth);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        const angleVariation = 0.3 + animationTime * 0.001;
        branch(endX, endY, angle - angleVariation, length * 0.7, depth - 1);
        branch(endX, endY, angle + angleVariation, length * 0.7, depth - 1);
    }

    branch(startX, startY, angle, 100, depth);
}

// Particle Flow
function particleFlow() {
    if (!window.particles) {
        window.particles = [];
        const numParticles = 100 + complexitySlider.value * 2;

        for (let i = 0; i < numParticles; i++) {
            window.particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                age: Math.random() * 100
            });
        }
    }

    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const scale = parseFloat(scaleSlider.value);

    window.particles.forEach(p => {
        const fx = perlinNoise(p.x, p.y, 50) - 0.5;
        const fy = perlinNoise(p.x + 1000, p.y + 1000, 50) - 0.5;

        p.vx = p.vx * 0.95 + fx * 0.05;
        p.vy = p.vy * 0.95 + fy * 0.05;

        p.x += p.vx * scale;
        p.y += p.vy * scale;
        p.age++;

        if (p.x < 0 || p.x > canvas.width || p.y < 0 || p.y > canvas.height) {
            p.x = Math.random() * canvas.width;
            p.y = Math.random() * canvas.height;
            p.age = 0;
        }

        ctx.fillStyle = getColor(p.age / 200);
        ctx.fillRect(p.x, p.y, 2, 2);
    });
}

function generateArt() {
    const algorithm = algorithmSelect.value;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    switch (algorithm) {
        case 'mandelbrot':
            mandelbrot();
            break;
        case 'julia':
            julia();
            break;
        case 'perlin-noise':
            perlinNoiseArt();
            break;
        case 'spiral':
            spiralWaves();
            break;
        case 'cellular':
            cellularAutomata();
            break;
        case 'voronoi':
            voronoi();
            break;
        case 'fractal-tree':
            fractalTree();
            break;
        case 'particle-flow':
            particleFlow();
            break;
    }
}

function toggleAnimation() {
    isAnimating = !isAnimating;

    function animate() {
        animationTime += parseInt(speedSlider.value);
        generateArt();

        if (isAnimating) {
            requestAnimationFrame(animate);
        }
    }

    if (isAnimating) {
        animate();
    }
}

function downloadArt() {
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = `algorithmic-art-${Date.now()}.png`;
    link.click();
}

function randomizeSettings() {
    algorithmSelect.value = Object.keys({
        'mandelbrot': 1,
        'julia': 1,
        'perlin-noise': 1,
        'spiral': 1,
        'cellular': 1,
        'voronoi': 1,
        'fractal-tree': 1,
        'particle-flow': 1
    })[Math.floor(Math.random() * 8)];

    colorModeSelect.value = Object.keys(colorPalettes)[Math.floor(Math.random() * Object.keys(colorPalettes).length)];
    speedSlider.value = Math.floor(Math.random() * 100) + 1;
    complexitySlider.value = Math.floor(Math.random() * 100) + 1;
    scaleSlider.value = (Math.random() * 2.9 + 0.1).toFixed(1);
    baseColorInput.value = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');

    speedValue.textContent = speedSlider.value;
    complexityValue.textContent = complexitySlider.value;
    scaleValue.textContent = parseFloat(scaleSlider.value).toFixed(1);

    generateArt();
}

// Generate initial art
generateArt();
