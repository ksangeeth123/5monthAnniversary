// Quotes for each of the 11 photos
const quotes = [
  "Every moment with you feels like a beautiful dream.",
  "You are my favorite place to be.",
  "Five months down, forever to go.",
  "You make ordinary days extraordinary.",
  "I found my happiness in you.",
  "Every picture tells a story of our love.",
  "You are the reason behind my smile.",
  "Together is my favorite place.",
  "I still fall for you every single day.",
  "Our journey has only just begun.",
  "Thank you for making these five months unforgettable."
];

// App Configuration & State
const totalSlides = 11;
const slideDuration = 18000; // 18 seconds per slide

let currentSlideIndex = 0;
let isPlaying = false;
let slideProgress = 0; // in milliseconds
let totalElapsedTime = 0; // in milliseconds
let lastTime = 0;
let hasFinishedOneLoop = false;
let isMuted = false;

// Typing Animation State
let typingTimer = null;

// DOM Elements
const bgMusic = document.getElementById('bg-music');
const coverScreen = document.getElementById('cover-screen');
const slideshowScreen = document.getElementById('slideshow-screen');
const finalScreen = document.getElementById('final-screen');

const startBtn = document.getElementById('start-btn');
const playPauseBtn = document.getElementById('play-pause-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const audioToggleBtn = document.getElementById('audio-toggle-btn');
const skipToEndBtn = document.getElementById('skip-to-end-btn');
const replayBtn = document.getElementById('replay-btn');

const activePhoto = document.getElementById('active-photo');
const photoCaptionText = document.getElementById('photo-caption-text');
const quoteText = document.getElementById('quote-text');
const slideProgressBar = document.getElementById('slide-progress');
const currentSlideNum = document.getElementById('current-slide-num');
const totalSlideNum = document.getElementById('total-slide-num');
const particleContainer = document.getElementById('particle-container');
const bgCollage = document.getElementById('bg-collage');

// --- Initialization ---

document.addEventListener('DOMContentLoaded', () => {
  // Set total slides in UI
  totalSlideNum.textContent = String(totalSlides).padStart(2, '0');
  
  // Set up background collage
  createBackgroundCollage();
  
  // Add Event Listeners
  startBtn.addEventListener('click', startStory);
  playPauseBtn.addEventListener('click', togglePlay);
  prevBtn.addEventListener('click', prevSlide);
  nextBtn.addEventListener('click', () => nextSlide(true));
  audioToggleBtn.addEventListener('click', toggleAudio);
  skipToEndBtn.addEventListener('click', transitionToFinalScreen);
  replayBtn.addEventListener('click', replayStory);
  
  // Audio events sync slideshow play state
  bgMusic.addEventListener('play', () => {
    isPlaying = true;
    updatePlayPauseButton();
  });
  
  bgMusic.addEventListener('pause', () => {
    isPlaying = false;
    updatePlayPauseButton();
  });
  
  bgMusic.addEventListener('ended', handleAudioEnded);
  
  // Keyboard navigation
  document.addEventListener('keydown', handleKeyDown);
});

// --- Cover Screen Action ---

function startStory() {
  // Try playing audio (handles browser interaction policies)
  bgMusic.play()
    .then(() => {
      isPlaying = true;
    })
    .catch((error) => {
      console.warn("Autoplay audio failed or was blocked by browser. Starting slideshow in paused audio mode.", error);
      isPlaying = true;
    });

  // Transition screen
  coverScreen.classList.remove('active');
  slideshowScreen.classList.add('active');
  
  // Load first slide
  loadSlide(0);
  
  // Start Particle loop
  startParticles();
  
  // Start timing loop
  lastTime = performance.now();
  requestAnimationFrame(animate);
}

// --- Animation & Progress Loop ---

function animate(timestamp) {
  if (!lastTime) lastTime = timestamp;
  const deltaTime = timestamp - lastTime;
  lastTime = timestamp;
  
  // Only advance progress if playing AND the slideshow screen is active
  if (isPlaying && slideshowScreen.classList.contains('active')) {
    slideProgress += deltaTime;
    totalElapsedTime += deltaTime;
    
    if (slideProgress >= slideDuration) {
      slideProgress = 0;
      nextSlide();
    }
    
    // Update progress bar width
    const progressPercent = Math.min((slideProgress / slideDuration) * 100, 100);
    slideProgressBar.style.width = `${progressPercent}%`;
  }
  
  requestAnimationFrame(animate);
}

// --- Slide Management ---

function loadSlide(index) {
  // Reset progress bar
  slideProgress = 0;
  slideProgressBar.style.width = '0%';
  
  // Update index
  currentSlideIndex = index;
  
  const polaroid = document.getElementById('polaroid-frame');
  
  // Animate in first slide without exit transition
  if (polaroid.classList.contains('showing')) {
    polaroid.classList.remove('showing');
    polaroid.classList.add('exiting');
    
    setTimeout(() => {
      updateSlideContent();
      
      polaroid.classList.remove('exiting');
      polaroid.classList.add('entering');
      
      // Force reflow
      void polaroid.offsetWidth;
      
      polaroid.classList.remove('entering');
      polaroid.classList.add('showing');
    }, 800);
  } else {
    updateSlideContent();
    polaroid.classList.add('showing');
  }
}

function updateSlideContent() {
  const polaroid = document.getElementById('polaroid-frame');
  
  // Update photo source
  activePhoto.src = `${currentSlideIndex + 1}.jpg`;
  
  // Update index display
  currentSlideNum.textContent = String(currentSlideIndex + 1).padStart(2, '0');
  
  // Update Polaroid handwriting caption
  photoCaptionText.innerHTML = `Us &bull; Memory #${currentSlideIndex + 1}`;
  
  // Apply a slight random rotation to polaroid frame
  const randomRotation = (Math.random() * 8 - 4).toFixed(1); // -4deg to +4deg
  polaroid.style.transform = `rotate(${randomRotation}deg) scale(1.02)`;
  
  // Trigger typewriter typing effect for the quote
  typeWriter(quotes[currentSlideIndex], quoteText, 45);
}

function nextSlide(userTriggered = false) {
  let nextIndex = currentSlideIndex + 1;
  
  if (nextIndex >= totalSlides) {
    hasFinishedOneLoop = true;
    
    // If the music has ended OR if it has been 3 minutes AND user is clicking next at the end of slide 11
    if (bgMusic.ended || (totalElapsedTime >= 180000 && userTriggered)) {
      transitionToFinalScreen();
      return;
    }
    nextIndex = 0; // loop back to first photo
  }
  
  loadSlide(nextIndex);
}

function prevSlide() {
  let prevIndex = currentSlideIndex - 1;
  if (prevIndex < 0) {
    prevIndex = totalSlides - 1;
  }
  loadSlide(prevIndex);
}

// Typewriter Quote Animation
function typeWriter(text, element, speed) {
  if (typingTimer) clearTimeout(typingTimer);
  
  element.textContent = '';
  element.classList.add('typing');
  
  let charIndex = 0;
  function type() {
    if (charIndex < text.length) {
      element.textContent += text.charAt(charIndex);
      charIndex++;
      typingTimer = setTimeout(type, speed);
    } else {
      element.classList.remove('typing');
    }
  }
  
  type();
}

// --- Background Collage ---

function createBackgroundCollage() {
  bgCollage.innerHTML = '';
  
  // Generate collage images randomly positioned
  for (let i = 0; i < totalSlides; i++) {
    const img = document.createElement('img');
    img.src = `${i + 1}.jpg`;
    img.classList.add('collage-img');
    
    // Distribute photos randomly across quadrants to prevent massive overlap
    const quadrant = i % 4;
    let top, left;
    
    switch(quadrant) {
      case 0: // Top-Left
        top = Math.random() * 35;
        left = Math.random() * 35;
        break;
      case 1: // Top-Right
        top = Math.random() * 35;
        left = 55 + Math.random() * 35;
        break;
      case 2: // Bottom-Left
        top = 55 + Math.random() * 35;
        left = Math.random() * 35;
        break;
      case 3: // Bottom-Right
        top = 55 + Math.random() * 35;
        left = 55 + Math.random() * 35;
        break;
    }
    
    // Randomize dimensions (180px - 320px)
    const size = Math.floor(Math.random() * 140) + 180;
    
    // Style coordinates
    img.style.top = `${top}%`;
    img.style.left = `${left}%`;
    img.style.width = `${size}px`;
    img.style.height = `${size}px`;
    
    // Vary the floating speed and delays to look organic
    const duration = Math.floor(Math.random() * 25) + 35; // 35s to 60s
    const delay = -Math.floor(Math.random() * 30); // Negative delay starts animation mid-cycle
    
    img.style.animationDuration = `${duration}s`;
    img.style.animationDelay = `${delay}s`;
    
    bgCollage.appendChild(img);
  }
}

// --- Romantic Particles Generator ---

let particleInterval = null;

function startParticles() {
  if (particleInterval) clearInterval(particleInterval);
  
  // Spawn a particle every 450ms
  particleInterval = setInterval(spawnParticle, 450);
}

function stopParticles() {
  if (particleInterval) {
    clearInterval(particleInterval);
    particleInterval = null;
  }
}

function spawnParticle() {
  // Only spawn if tab is active to preserve memory
  if (document.hidden) return;
  
  const particle = document.createElement('div');
  particle.classList.add('particle');
  
  // Decide if heart or sparkle
  const symbols = ['❤️', '💖', '💕', '✨', '🌸', '💫'];
  const isSparkle = Math.random() > 0.6;
  const symbol = isSparkle 
    ? symbols[Math.floor(Math.random() * 3) + 3] // ✨, 🌸, 💫
    : symbols[Math.floor(Math.random() * 3)];    // ❤️, 💖, 💕
  
  particle.textContent = symbol;
  
  // Random placement and sizes
  const size = Math.floor(Math.random() * 16) + 12; // 12px to 28px
  const left = Math.random() * 96 + 2; // 2% to 98%
  const duration = Math.random() * 4 + 6; // 6s to 10s
  
  particle.style.left = `${left}%`;
  particle.style.fontSize = `${size}px`;
  particle.style.animationDuration = `${duration}s`;
  
  if (isSparkle) {
    particle.style.color = '#ffb703'; // Warm gold sparkle
    particle.style.textShadow = '0 0 8px rgba(255, 183, 3, 0.6)';
  } else {
    particle.style.color = '#ff4d6d'; // Romantic pink/red
    particle.style.textShadow = '0 0 8px rgba(255, 77, 109, 0.4)';
  }
  
  particleContainer.appendChild(particle);
  
  // Automatically clean up DOM element after animation completes
  setTimeout(() => {
    particle.remove();
  }, duration * 1000);
}

// --- Audio Controls ---

function togglePlay() {
  if (isPlaying) {
    bgMusic.pause();
  } else {
    bgMusic.play().catch(e => console.warn("Audio play failed on click", e));
  }
}

function updatePlayPauseButton() {
  const icon = playPauseBtn.querySelector('i');
  if (isPlaying) {
    icon.className = 'fa-solid fa-pause';
    playPauseBtn.setAttribute('aria-label', 'Pause Slideshow');
  } else {
    icon.className = 'fa-solid fa-play';
    playPauseBtn.setAttribute('aria-label', 'Play Slideshow');
  }
}

function toggleAudio() {
  isMuted = !isMuted;
  bgMusic.muted = isMuted;
  
  const icon = audioToggleBtn.querySelector('i');
  if (isMuted) {
    icon.className = 'fa-solid fa-volume-xmark';
    audioToggleBtn.style.color = 'rgba(255, 255, 255, 0.4)';
  } else {
    icon.className = 'fa-solid fa-volume-high';
    audioToggleBtn.style.color = 'var(--cream-white)';
  }
}

function handleAudioEnded() {
  // If the slideshow has lasted at least 3 minutes (180,000 ms), transition to final screen.
  // Otherwise, loop the music (we loop the audio naturally, but this serves as a fallback).
  if (totalElapsedTime >= 180000) {
    transitionToFinalScreen();
  } else {
    bgMusic.currentTime = 0;
    bgMusic.play().catch(e => console.warn("Failed to replay audio", e));
  }
}

// --- Screen Navigation & Transitions ---

function transitionToFinalScreen() {
  isPlaying = false;
  bgMusic.pause();
  
  // Transition screens
  slideshowScreen.classList.remove('active');
  finalScreen.classList.add('active');
  
  // Stop generating particles to conserve resources, or keep them for final screen?
  // Let's speed up particles slightly on the final screen for a nice celebratory effect!
  stopParticles();
  particleInterval = setInterval(spawnParticle, 300); // Faster spawning on letter screen
}

function replayStory() {
  // Reset all states
  currentSlideIndex = 0;
  slideProgress = 0;
  totalElapsedTime = 0;
  hasFinishedOneLoop = false;
  
  // Play music from the start
  bgMusic.currentTime = 0;
  bgMusic.play()
    .then(() => {
      isPlaying = true;
    })
    .catch(e => {
      console.warn(e);
      isPlaying = true;
    });
    
  // Transition screens
  finalScreen.classList.remove('active');
  slideshowScreen.classList.add('active');
  
  // Load first slide
  loadSlide(0);
  
  // Reset particle interval
  stopParticles();
  startParticles();
}

// Keyboard controls handler
function handleKeyDown(e) {
  if (!slideshowScreen.classList.contains('active')) return;
  
  if (e.key === 'ArrowRight') {
    nextSlide(true);
  } else if (e.key === 'ArrowLeft') {
    prevSlide();
  } else if (e.key === ' ') { // Spacebar to pause/play
    e.preventDefault();
    togglePlay();
  }
}
