
let tiles = [];
let score = 0;
let audioCtx;

let fallSpeed = 3;
let spawnInterval = 45;

let gameState = 'START';
let timeLeft = 60;
let lastTime = 0;

let pressedKey = -1;
let pressTimer = 0;
let feedbacks = [];

let notes = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];

// Original design dimensions
const DESIGN_WIDTH = 600;
const DESIGN_HEIGHT = 400;

function setup() {
  createCanvas(windowWidth, windowHeight);

  textAlign(CENTER, CENTER);
  textSize(24);

  let AudioContext = window.AudioContext || window.webkitAudioContext;
  audioCtx = new AudioContext();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function draw() {
  background('skyblue');

  // Scale the original design to fill the browser window
  push();
  scale(width / DESIGN_WIDTH, height / DESIGN_HEIGHT);

  if (gameState === 'START') {
    drawStartScreen();
  }
  else if (gameState === 'PLAYING') {
    drawGameScreen();
    runTimer();
  }
  else if (gameState === 'COMPLETED') {
    drawGameScreen();
    drawCompletionScreen();
  }

  pop();
}

function drawStartScreen() {
  fill('saddlebrown');
  noStroke();

  rect(54, 80, 142, 120);
  rect(354, 150, 142, 120);
  rect(204, 50, 142, 120);

  fill('white');
  stroke('black');
  strokeWeight(2);

  for (let i = 0; i < 6; i++) {
    rect(i * 100, 320, 100, 80);
  }

  fill('black');
  noStroke();

  rect(70, 320, 60, 45);
  rect(170, 320, 60, 45);
  rect(370, 320, 60, 45);
  rect(470, 320, 60, 45);

  fill('black');
  stroke('white');
  strokeWeight(4);

  textSize(56);
  text("Piano Tiles", 300, 120);

  fill('white');
  stroke('black');
  strokeWeight(3);

  rect(140, 180, 320, 80, 10);

  fill('black');
  noStroke();

  textSize(32);
  text("Start Exercise", 300, 220);
}

function drawGameScreen() {
  stroke('lightgreen');
  strokeWeight(2);

  line(150, 0, 150, 400);
  line(300, 0, 300, 400);
  line(450, 0, 450, 400);

  fill('forestgreen');
  noStroke();

  rect(0, 300, 600, 100);

  // Piano keys
  for (let i = 0; i < 4; i++) {
    stroke('black');
    strokeWeight(2);

    if (pressedKey === i && pressTimer > 0) {
      fill('gray');
    } else {
      fill('white');
    }

    rect(i * 150 + 2, 300, 146, 100);
  }

  // Falling piano tiles
  if (gameState === 'PLAYING') {
    if (frameCount % spawnInterval === 0) {
      tiles.push({
        col: floor(random(4)),
        y: -120
      });
    }

    fill('saddlebrown');
    noStroke();

    for (let i = tiles.length - 1; i >= 0; i--) {
      let t = tiles[i];

      t.y += fallSpeed;

      rect(t.col * 150 + 4, t.y, 142, 120);

      if (t.y > 400) {
        tiles.splice(i, 1);
      }
    }
  }

  // Feedback messages
  for (let i = feedbacks.length - 1; i >= 0; i--) {
    let f = feedbacks[i];

    fill(f.color);
    noStroke();
    textSize(24);

    text(f.text, f.x, f.y);

    f.y -= 1.5;
    f.alpha -= 5;

    if (f.alpha <= 0) {
      feedbacks.splice(i, 1);
    }
  }

  // Score and timer
  fill('white');
  stroke('black');
  strokeWeight(2);

  rect(100, 10, 400, 70, 10);

  fill('black');
  noStroke();
  textSize(28);

  text(
    "Growth: " + score + " | Time: " + ceil(timeLeft),
    300,
    45
  );

  if (pressTimer > 0) {
    pressTimer--;
  }
}

function drawCompletionScreen() {
  fill(0, 150);
  noStroke();

  rect(0, 0, 600, 400);

  fill('white');
  textSize(48);

  text("Exercise Completed!", 300, 120);

  textSize(32);
  text("Final Growth: " + score, 300, 180);

  fill('white');
  stroke('black');
  strokeWeight(3);

  rect(140, 240, 320, 70, 10);

  fill('black');
  noStroke();

  textSize(28);
  text("Back to Home", 300, 275);
}

function runTimer() {
  let currentTime = millis();

  let elapsedTime = (currentTime - lastTime) / 1000;

  timeLeft = 60 - elapsedTime;

  if (timeLeft <= 0) {
    timeLeft = 0;
    gameState = 'COMPLETED';
  }
}

function mousePressed() {
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  // Convert screen coordinates to original design coordinates
  let gameMouseX = mouseX / (width / DESIGN_WIDTH);
  let gameMouseY = mouseY / (height / DESIGN_HEIGHT);

  // Start screen
  if (gameState === 'START') {
    if (
      gameMouseX > 140 &&
      gameMouseX < 460 &&
      gameMouseY > 180 &&
      gameMouseY < 260
    ) {
      startGame();
    }

    return;
  }

  // Completion screen
  if (gameState === 'COMPLETED') {
    if (
      gameMouseX > 140 &&
      gameMouseX < 460 &&
      gameMouseY > 240 &&
      gameMouseY < 310
    ) {
      gameState = 'START';
    }

    return;
  }

  // Determine which piano key was pressed
  let col = floor(gameMouseX / 150);

  if (col < 0 || col > 3) {
    return;
  }

  pressedKey = col;
  pressTimer = 10;

  let lowest = null;
  let idx = -1;

  for (let i = 0; i < tiles.length; i++) {
    if (
      tiles[i].col === col &&
      (!lowest || tiles[i].y > lowest.y)
    ) {
      lowest = tiles[i];
      idx = i;
    }
  }

  // Correct tile
  if (lowest && lowest.y > 180) {
    tiles.splice(idx, 1);

    score += 10;

    feedbacks.push({
      x: col * 150 + 75,
      y: 250,
      text: "+10",
      color: 'green',
      alpha: 255
    });

    fallSpeed = 3 + floor(score / 50) * 0.5;

    spawnInterval = max(
      15,
      45 - floor(score / 50) * 3
    );

    let randomNote = random(notes);

    playNote(randomNote, 0.3, 'sine', 0.3);
  }

  // Incorrect tile
  else {
    score -= 5;

    feedbacks.push({
      x: gameMouseX,
      y: gameMouseY,
      text: "-5",
      color: 'red',
      alpha: 255
    });

    playErrorSound();
  }
}

function startGame() {
  gameState = 'PLAYING';

  score = 0;
  tiles = [];
  feedbacks = [];

  fallSpeed = 3;
  spawnInterval = 45;

  timeLeft = 60;
  lastTime = millis();

  pressedKey = -1;
  pressTimer = 0;
}

function playNote(note, duration, type, volume) {
  if (!audioCtx) return;

  const freqMap = {
    'C4': 261.63,
    'D4': 293.66,
    'E4': 329.63,
    'F4': 349.23,
    'G4': 392.00,
    'A4': 440.00,
    'B4': 493.88,
    'C5': 523.25
  };

  let freq = freqMap[note];

  if (!freq) return;

  let osc = audioCtx.createOscillator();
  let gain = audioCtx.createGain();

  osc.type = type;
  osc.frequency.value = freq;

  gain.gain.setValueAtTime(volume, audioCtx.currentTime);

  gain.gain.exponentialRampToValueAtTime(
    0.001,
    audioCtx.currentTime + duration
  );

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

function playErrorSound() {
  if (!audioCtx) return;

  let osc = audioCtx.createOscillator();
  let gain = audioCtx.createGain();

  osc.type = 'sawtooth';

  osc.frequency.setValueAtTime(
    200,
    audioCtx.currentTime
  );

  osc.frequency.exponentialRampToValueAtTime(
    50,
    audioCtx.currentTime + 0.2
  );

  gain.gain.setValueAtTime(
    0.3,
    audioCtx.currentTime
  );

  gain.gain.exponentialRampToValueAtTime(
    0.001,
    audioCtx.currentTime + 0.2
  );

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start();
  osc.stop(audioCtx.currentTime + 0.2);
}
