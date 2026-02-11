import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

interface BubbleData {
  mesh: THREE.Mesh;
  initialSpeed: number;
  velocity: THREE.Vector3;
  baseY: number;
}

interface PetalData {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  rotationSpeed: { x: number; y: number; z: number };
}

interface PinkDreamscapeProps {
  triggerExplosion: boolean;
  onExplosionComplete: () => void;
  isValentineMode?: boolean;
}

export const PinkDreamscape: React.FC<PinkDreamscapeProps> = ({ 
  triggerExplosion, 
  onExplosionComplete,
  isValentineMode = false 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Refs for scene objects
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const centralHeartRef = useRef<THREE.Mesh | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  
  // Extra Petals for Valentine Mode
  const extraPetalsRef = useRef<PetalData[]>([]);
  
  // Animation Control Refs
  const particleVelocitiesRef = useRef<Float32Array | null>(null);
  const speedMultiplierRef = useRef<{ value: number }>({ value: 1 });
  const isTouchRef = useRef(false); // Track input type

  // Audio Context Ref
  const audioCtxRef = useRef<AudioContext | null>(null);
  
  // Initialize Audio Context (lazy load)
  const initAudio = () => {
    if (!audioCtxRef.current) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        audioCtxRef.current = new AudioContextClass();
      }
    }
    if (audioCtxRef.current?.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  const playPopSound = () => {
    if (!audioCtxRef.current) return;
    
    const osc = audioCtxRef.current.createOscillator();
    const gain = audioCtxRef.current.createGain();
    
    osc.connect(gain);
    gain.connect(audioCtxRef.current.destination);
    
    // Soft sine wave "bloop"
    osc.type = 'sine';
    const now = audioCtxRef.current.currentTime;
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
    
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    
    osc.start(now);
    osc.stop(now + 0.15);
  };

  // Handle Valentine Mode (Dynamic Petal Count)
  useEffect(() => {
    if (!sceneRef.current) return;

    if (isValentineMode) {
      // Add extra petals
      const petalGeometry = new THREE.PlaneGeometry(0.4, 0.4);
      const petalMaterial = new THREE.MeshBasicMaterial({
        color: 0xffdae9,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
      });

      const newPetals: PetalData[] = [];
      const count = 50; // Increased count

      for (let i = 0; i < count; i++) {
        const mesh = new THREE.Mesh(petalGeometry, petalMaterial);
        mesh.position.set(
          (Math.random() - 0.5) * 60,
          (Math.random() - 0.5) * 60,
          (Math.random() - 0.5) * 30 + 10 // Closer to camera
        );
        
        sceneRef.current.add(mesh);
        newPetals.push({
          mesh,
          velocity: new THREE.Vector3(
            (Math.random() - 0.5) * 0.08,
            (Math.random() - 0.5) * 0.08,
            0
          ),
          rotationSpeed: {
            x: Math.random() * 0.03,
            y: Math.random() * 0.03,
            z: Math.random() * 0.03
          }
        });
      }
      extraPetalsRef.current = newPetals;
    } else {
      // Remove extra petals
      extraPetalsRef.current.forEach(p => {
        if (sceneRef.current) sceneRef.current.remove(p.mesh);
        p.mesh.geometry.dispose();
      });
      extraPetalsRef.current = [];
    }
  }, [isValentineMode]);
  
  // Handle Explosion Trigger
  useEffect(() => {
    if (triggerExplosion && centralHeartRef.current && sceneRef.current && cameraRef.current) {
      initAudio(); // Ensure audio is ready
      const scene = sceneRef.current;
      const camera = cameraRef.current;

      // 1. Hide Central Heart immediately
      centralHeartRef.current.visible = false;

      // 2. Accelerate Bubbles Briefly
      gsap.to(speedMultiplierRef.current, {
        value: 8,
        duration: 1,
        ease: "power2.in",
        yoyo: true,
        repeat: 1,
        onComplete: () => {
          gsap.to(speedMultiplierRef.current, { value: 1, duration: 2 });
        }
      });

      // 3. Create Explosion Particles
      const particleCount = 1000;
      const geometry = new THREE.BufferGeometry();
      const positions = new Float32Array(particleCount * 3);
      const colors = new Float32Array(particleCount * 3);
      const velocities = new Float32Array(particleCount * 3);

      const color1 = new THREE.Color(0xdc143c); // Red
      const color2 = new THREE.Color(0xffd700); // Gold

      for (let i = 0; i < particleCount; i++) {
        // Start at center with slight spread
        positions[i * 3] = (Math.random() - 0.5) * 0.5;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 0.5;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 0.5;

        // Explode outward
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos((Math.random() * 2) - 1);
        const speed = 0.2 + Math.random() * 0.5; // Explosion speed

        velocities[i * 3] = speed * Math.sin(phi) * Math.cos(theta);
        velocities[i * 3 + 1] = speed * Math.sin(phi) * Math.sin(theta);
        velocities[i * 3 + 2] = speed * Math.cos(phi);

        // Mix colors
        const mixedColor = color1.clone().lerp(color2, Math.random());
        colors[i * 3] = mixedColor.r;
        colors[i * 3 + 1] = mixedColor.g;
        colors[i * 3 + 2] = mixedColor.b;
      }

      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const material = new THREE.PointsMaterial({
        size: 0.3,
        vertexColors: true,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const particles = new THREE.Points(geometry, material);
      scene.add(particles);
      particlesRef.current = particles;
      particleVelocitiesRef.current = velocities;

      // 4. Camera Zoom (Enhanced)
      gsap.to(camera.position, {
        z: 12, // Closer zoom for intimacy
        duration: 2.5,
        ease: "power3.inOut"
      });

      // 5. Cleanup/Callback after animation
      setTimeout(() => {
        onExplosionComplete();
      }, 2000);
    }
  }, [triggerExplosion, onExplosionComplete]);


  useEffect(() => {
    if (!containerRef.current) return;

    // --- Scene Setup ---
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = null; 

    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 20;
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    containerRef.current.appendChild(renderer.domElement);

    // --- Lighting ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const hemisphereLight = new THREE.HemisphereLight(0xffeeb1, 0x080820, 0.5);
    scene.add(hemisphereLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(10, 20, 10);
    scene.add(dirLight);

    const pointLight = new THREE.PointLight(0xffadd2, 1, 50);
    pointLight.position.set(0, 10, 10);
    scene.add(pointLight);

    // --- Shared Geometry Construction ---
    const createHeartGeometry = (scale = 1, depth = 0.4) => {
      const heartShape = new THREE.Shape();
      const x = 0, y = 0;
      heartShape.moveTo(x + 0.5, y + 0.5);
      heartShape.bezierCurveTo(x + 0.5, y + 0.5, x + 0.4, y, x, y);
      heartShape.bezierCurveTo(x - 0.6, y, x - 0.6, y + 0.7, x - 0.6, y + 0.7);
      heartShape.bezierCurveTo(x - 0.6, y + 1.1, x - 0.3, y + 1.54, x + 0.5, y + 1.9);
      heartShape.bezierCurveTo(x + 1.2, y + 1.54, x + 1.6, y + 1.1, x + 1.6, y + 0.7);
      heartShape.bezierCurveTo(x + 1.6, y + 0.7, x + 1.6, y, x + 1.0, y);
      heartShape.bezierCurveTo(x + 0.7, y, x + 0.5, y + 0.5, x + 0.5, y + 0.5);

      const extrudeSettings = {
        steps: 2,
        depth: depth,
        bevelEnabled: true,
        bevelThickness: 0.1,
        bevelSize: 0.1,
        bevelSegments: 4, 
      };

      const geometry = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
      geometry.center();
      geometry.scale(scale, scale, scale);
      return geometry;
    };

    // --- Background Bubbles ---
    const bubbleGeometry = createHeartGeometry(1, 0.4);
    const bubbleMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xff69b4,
      emissive: 0x550022,
      roughness: 0.1,
      metalness: 0.1,
      transmission: 0.9,
      thickness: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      ior: 1.5,
    });

    const bubbles: BubbleData[] = [];
    const bubbleCount = 60;
    const spawnRangeX = 40;
    const spawnRangeY = 40;
    const spawnRangeZ = 15;

    for (let i = 0; i < bubbleCount; i++) {
      const mesh = new THREE.Mesh(bubbleGeometry, bubbleMaterial);
      mesh.position.set(
        (Math.random() - 0.5) * spawnRangeX,
        (Math.random() - 0.5) * spawnRangeY,
        (Math.random() - 0.5) * spawnRangeZ
      );
      
      const scale = 0.5 + Math.random() * 1.5;
      mesh.scale.set(scale, scale, scale);
      mesh.rotation.set((Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5);

      scene.add(mesh);

      bubbles.push({
        mesh,
        initialSpeed: 0.02 + Math.random() * 0.04,
        velocity: new THREE.Vector3(0, 0, 0),
        baseY: mesh.position.y
      });
    }

    // --- Digital Petals (Base Layer) ---
    const petalGeometry = new THREE.PlaneGeometry(0.4, 0.4);
    const petalMaterial = new THREE.MeshBasicMaterial({
      color: 0xffdae9,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8
    });

    const petals: PetalData[] = [];
    const petalCount = 30;

    for (let i = 0; i < petalCount; i++) {
      const mesh = new THREE.Mesh(petalGeometry, petalMaterial);
      mesh.position.set(
        (Math.random() - 0.5) * 50,
        (Math.random() - 0.5) * 50,
        (Math.random() - 0.5) * 20
      );
      
      scene.add(mesh);
      petals.push({
        mesh,
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 0.05,
          (Math.random() - 0.5) * 0.05,
          0
        ),
        rotationSpeed: {
          x: Math.random() * 0.02,
          y: Math.random() * 0.02,
          z: Math.random() * 0.02
        }
      });
    }

    // --- Central Heart (The Focus) ---
    const centerGeometry = createHeartGeometry(4.5, 1.5);
    const centerMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xdc143c,
      emissive: 0x330000,
      roughness: 0.2,
      metalness: 0.4,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      reflectivity: 1,
    });
    
    const centralHeart = new THREE.Mesh(centerGeometry, centerMaterial);
    centralHeart.position.set(0, 0, 0);
    centralHeart.visible = !triggerExplosion; 
    scene.add(centralHeart);
    centralHeartRef.current = centralHeart;

    // --- Interaction Logic ---
    const mouse = new THREE.Vector2(-9999, -9999);
    const raycaster = new THREE.Raycaster();
    const planeZ = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    
    const handleMouseMove = (event: MouseEvent) => {
      isTouchRef.current = false;
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };

    const handleTouchMove = (event: TouchEvent) => {
      isTouchRef.current = true;
      // Initialize audio on first touch
      initAudio();
      
      if (event.touches.length > 0) {
        const touch = event.touches[0];
        mouse.x = (touch.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(touch.clientY / window.innerHeight) * 2 + 1;
      }
    };
    
    // Add click listener to init audio on desktop too
    window.addEventListener('click', initAudio, { once: true });

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchstart', handleTouchMove, { passive: false });

    // --- Animation Loop ---
    const clock = new THREE.Clock();
    
    const animate = () => {
      requestAnimationFrame(animate);
      const time = clock.getElapsedTime();

      // 1. Animate Central Heart (only if visible)
      if (centralHeartRef.current && centralHeartRef.current.visible) {
        centralHeartRef.current.position.y = Math.sin(time * 1.5) * 0.5;
        centralHeartRef.current.rotation.y = Math.sin(time * 0.5) * 0.2;
      }

      // 2. Animate Explosion Particles
      if (particlesRef.current && particleVelocitiesRef.current) {
        const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
        const velocities = particleVelocitiesRef.current;
        const count = positions.length / 3;

        for (let i = 0; i < count; i++) {
          positions[i * 3] += velocities[i * 3];
          positions[i * 3 + 1] += velocities[i * 3 + 1];
          positions[i * 3 + 2] += velocities[i * 3 + 2];
          
          // Slight drag
          velocities[i * 3] *= 0.98;
          velocities[i * 3 + 1] *= 0.98;
          velocities[i * 3 + 2] *= 0.98;
        }
        particlesRef.current.geometry.attributes.position.needsUpdate = true;
        
        // Fade out
        const material = particlesRef.current.material as THREE.PointsMaterial;
        if (material.opacity > 0) {
            material.opacity -= 0.005;
        }
        
        particlesRef.current.rotation.y += 0.002;
      }

      // 3. Animate Background Bubbles
      raycaster.setFromCamera(mouse, camera);
      const targetV3 = new THREE.Vector3(); 
      raycaster.ray.intersectPlane(planeZ, targetV3);

      bubbles.forEach((bubble) => {
        // Apply Speed Multiplier from GSAP animation
        bubble.mesh.position.y += bubble.initialSpeed * speedMultiplierRef.current.value;

        if (bubble.mesh.position.y > 20) {
          bubble.mesh.position.y = -20;
          bubble.mesh.position.x = (Math.random() - 0.5) * spawnRangeX;
          bubble.velocity.set(0, 0, 0);
        }

        const interactionTarget = targetV3.clone();
        interactionTarget.z = bubble.mesh.position.z; 
        const distance = bubble.mesh.position.distanceTo(interactionTarget);
        
        // Dynamic repulsion radius (larger for touch)
        const repulsionRadius = isTouchRef.current ? 9 : 6;

        if (distance < repulsionRadius) {
          const repulsionDir = new THREE.Vector3()
            .subVectors(bubble.mesh.position, interactionTarget)
            .normalize();
          const force = (repulsionRadius - distance) * 0.15;
          bubble.velocity.add(repulsionDir.multiplyScalar(force));
          
          // Trigger sound occasionally to avoid spam
          if (Math.random() > 0.96) {
             playPopSound();
          }
        }

        bubble.mesh.position.add(bubble.velocity);
        bubble.velocity.multiplyScalar(0.92);
        bubble.mesh.rotation.y += 0.01;
        bubble.mesh.rotation.z += 0.005;
      });

      // 4. Animate Petals (Base + Extra)
      const allPetals = [...petals, ...extraPetalsRef.current];
      allPetals.forEach(petal => {
        petal.mesh.position.add(petal.velocity);
        petal.mesh.rotation.x += petal.rotationSpeed.x;
        petal.mesh.rotation.y += petal.rotationSpeed.y;
        petal.mesh.rotation.z += petal.rotationSpeed.z;

        // Reset if off screen
        if (petal.mesh.position.y < -25 || petal.mesh.position.x > 30) {
            petal.mesh.position.y = 25;
            petal.mesh.position.x = (Math.random() - 0.5) * 50;
        }
      });

      renderer.render(scene, camera);
    };

    animate();

    // --- Cleanup ---
    const handleResize = () => {
      if (!containerRef.current || !cameraRef.current) return;
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      cameraRef.current.aspect = width / height;
      cameraRef.current.updateProjectionMatrix();
      
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchstart', handleTouchMove);
      window.removeEventListener('click', initAudio);
      if (containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
      bubbleGeometry.dispose();
      centerGeometry.dispose();
      petalGeometry.dispose();
      bubbleMaterial.dispose();
      centerMaterial.dispose();
      petalMaterial.dispose();
      renderer.dispose();
      audioCtxRef.current?.close();
    };
  }, []);

  return <div ref={containerRef} className="absolute inset-0 z-0" />;
};