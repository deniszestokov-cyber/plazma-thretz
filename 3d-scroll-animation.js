// ============================================
// 3D SCROLL ANIMATION (Three.js - like Turbulent)
// ============================================

function init3DScrollAnimation() {
    const container = document.querySelector('.scroll-3d-canvas');
    if (!container) {
        console.log('3D container not found');
        return;
    }

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = null;
    
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 15, 25);
    camera.lookAt(0, 0, 0);
    
    const renderer = new THREE.WebGLRenderer({ 
        canvas: document.getElementById('scroll-canvas'),
        alpha: true,
        antialias: true 
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0x667eea, 0.5);
    scene.add(ambientLight);
    
    const pointLight1 = new THREE.PointLight(0xf093fb, 2, 100);
    pointLight1.position.set(10, 10, 10);
    pointLight1.castShadow = true;
    scene.add(pointLight1);
    
    const pointLight2 = new THREE.PointLight(0x667eea, 2, 100);
    pointLight2.position.set(-10, 10, -10);
    scene.add(pointLight2);
    
    // Create glowing ball
    const ballGeometry = new THREE.SphereGeometry(1, 32, 32);
    const ballMaterial = new THREE.MeshStandardMaterial({
        color: 0xf093fb,
        emissive: 0x667eea,
        emissiveIntensity: 0.5,
        metalness: 0.8,
        roughness: 0.2
    });
    const ball = new THREE.Mesh(ballGeometry, ballMaterial);
    ball.castShadow = true;
    ball.position.y = 5;
    scene.add(ball);
    
    // Create track/path
    const trackGroup = new THREE.Group();
    
    // Create isometric blocks for the track
    const blockGeometry = new THREE.BoxGeometry(2, 0.5, 2);
    const blockMaterial = new THREE.MeshStandardMaterial({
        color: 0x003267,
        metalness: 0.3,
        roughness: 0.7
    });
    
    // Create winding path
    const pathPoints = [];
    for (let i = 0; i < 20; i++) {
        const x = Math.sin(i * 0.5) * 5;
        const z = i * 2 - 20;
        const y = Math.sin(i * 0.3) * 2;
        
        pathPoints.push(new THREE.Vector3(x, y, z));
        
        const block = new THREE.Mesh(blockGeometry, blockMaterial);
        block.position.set(x, y, z);
        block.castShadow = true;
        block.receiveShadow = true;
        trackGroup.add(block);
        
        // Add decorative cubes
        if (i % 3 === 0) {
            const cubeGeo = new THREE.BoxGeometry(1, 1, 1);
            const cubeMat = new THREE.MeshStandardMaterial({
                color: 0x04E3FF,
                emissive: 0x04E3FF,
                emissiveIntensity: 0.3
            });
            const cube = new THREE.Mesh(cubeGeo, cubeMat);
            cube.position.set(x + 2, y + 1, z);
            cube.rotation.y = i * 0.5;
            trackGroup.add(cube);
        }
    }
    
    scene.add(trackGroup);
    
    // Create path curve for ball movement
    const curve = new THREE.CatmullRomCurve3(pathPoints);
    
    // Animation variables
    let scrollProgress = 0;
    
    // Update on scroll
    function updateScroll() {
        const heroSection = document.getElementById('hero');
        if (!heroSection) return;
        
        const rect = heroSection.getBoundingClientRect();
        const sectionHeight = heroSection.offsetHeight;
        const viewportHeight = window.innerHeight;
        
        // Calculate scroll progress through hero section
        scrollProgress = Math.max(0, Math.min(1, -rect.top / (sectionHeight - viewportHeight)));
        
        // Move ball along curve
        const point = curve.getPoint(scrollProgress);
        ball.position.copy(point);
        ball.position.y += 1;
        
        // Rotate ball
        ball.rotation.x += 0.05;
        ball.rotation.z += 0.03;
        
        // Move camera
        camera.position.x = Math.sin(scrollProgress * Math.PI * 2) * 15;
        camera.position.z = 25 - scrollProgress * 10;
        camera.position.y = 15 + Math.sin(scrollProgress * Math.PI) * 5;
        camera.lookAt(ball.position);
        
        // Rotate track elements
        trackGroup.children.forEach((child, i) => {
            if (child.geometry.type === 'BoxGeometry' && child.geometry.parameters.width === 1) {
                child.rotation.y += 0.01;
                child.rotation.x = Math.sin(Date.now() * 0.001 + i) * 0.2;
            }
        });
    }
    
    // Animation loop
    function animate() {
        requestAnimationFrame(animate);
        
        // Pulse ball glow
        ballMaterial.emissiveIntensity = 0.5 + Math.sin(Date.now() * 0.003) * 0.3;
        
        // Rotate lights
        pointLight1.position.x = Math.sin(Date.now() * 0.001) * 15;
        pointLight1.position.z = Math.cos(Date.now() * 0.001) * 15;
        
        renderer.render(scene, camera);
    }
    
    // Event listeners
    window.addEventListener('scroll', updateScroll);
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
    
    // Start animation
    animate();
    updateScroll();
    
    console.log('3D Scroll Animation initialized with Three.js!');
}
