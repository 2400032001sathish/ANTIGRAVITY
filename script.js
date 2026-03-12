function goToSignup(service) {
    localStorage.setItem("selectedService", service);
    window.location.href = "signup.html";
}
// Scene
const scene = new THREE.Scene();

// Camera
const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
camera.position.z = 5;

// Renderer
const renderer = new THREE.WebGLRenderer({ alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById("canvas-container").appendChild(renderer.domElement);

// Rotating Neon Cube
const geometry = new THREE.BoxGeometry();
const material = new THREE.MeshBasicMaterial({
    color: 0x00f7ff,
    wireframe: true
});
const cube = new THREE.Mesh(geometry, material);
scene.add(cube);

// Galaxy Particles
const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 5000;

const posArray = new Float32Array(particlesCount * 3);

for (let i = 0; i < particlesCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 50;
}

particlesGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(posArray, 3)
);

const particlesMaterial = new THREE.PointsMaterial({
    size: 0.02,
    color: 0xffffff
});

const particlesMesh = new THREE.Points(
    particlesGeometry,
    particlesMaterial
);

scene.add(particlesMesh);

// Animation
function animate() {
    requestAnimationFrame(animate);

    cube.rotation.x += 0.01;
    cube.rotation.y += 0.01;

    particlesMesh.rotation.y += 0.0005;

    renderer.render(scene, camera);
}
animate();

// Responsive
window.addEventListener("resize", () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
});

// Scroll to Contact
function scrollToContact() {
    document.getElementById("contact").scrollIntoView({
        behavior: "smooth"
    });
}

// =========================
// SCROLL ANIMATIONS
// =========================
document.addEventListener("DOMContentLoaded", function() {
    // Initialize scroll animation observer
    const observerOptions = {
        root: null,
        rootMargin: "-50px 0px -20% 0px",
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                // Once animated, stop observing to keep it visible
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe all scroll-animate elements
    const animateElements = document.querySelectorAll(".scroll-animate, .card, .contact-card, .social-btn, .map-placeholder, .founder-section, .last-line");
    animateElements.forEach(el => {
        observer.observe(el);
    });
});
