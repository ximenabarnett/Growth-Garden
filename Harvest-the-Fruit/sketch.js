// ============================================================
// HARVEST THE FRUIT
// Fine Motor Skills Exercise
// p5.js
// ============================================================


// ============================================================
// GLOBAL STATE
// ============================================================

let apples = [];
let basket;

let gameState = "instructions";
// instructions | customize | settings | playing | complete

let overlayState = "none";
// none | paused | help | confirmExit

let previousMenuState = "instructions";

let difficulty = "medium";

let collectedCount = 0;
let selectedApple = null;

let feedbackMessage = "";
let feedbackType = "";
let feedbackTimer = 0;

let unsuccessfulDrops = 0;


// ============================================================
// CUSTOMIZATION
// ============================================================

let selectedFruit = "apple";
// apple | orange | strawberry | blueberry

let selectedBasket = "classic";
// classic | crate | flower | green | red

let selectedSeason = "spring";
// spring | summer | fall | winter


// ============================================================
// SETTINGS
// ============================================================

let soundEnabled = true;
let musicEnabled = true;
let highVisibility = false;
let reducedMotion = false;


// ============================================================
// AUDIO
// ============================================================

let audioContext = null;

let musicTimer = null;
let musicStep = 0;


// ============================================================
// TIMER
// ============================================================

let timerStartTime = 0;
let elapsedTime = 0;
let timerRunning = false;

let bestTimes = {
  easy: null,
  medium: null,
  hard: null
};


// ============================================================
// DECORATIVE ANIMATION
// ============================================================

let cloudOffset = 0;
let leafParticles = [];
let snowParticles = [];


// ============================================================
// SETUP
// ============================================================

function setup() {

  createCanvas(
    windowWidth,
    windowHeight
  );

  textFont("Arial");

  rectMode(CENTER);
  ellipseMode(CENTER);

  loadBestTimes();
  loadPreferences();

  createSeasonParticles();

  createGame();
}


// ============================================================
// DRAW
// ============================================================

function draw() {

  drawSeasonBackground();


  if (gameState === "instructions") {

    drawInstructionsScreen();

  } else if (gameState === "customize") {

    drawCustomizeScreen();

  } else if (gameState === "settings") {

    drawSettingsScreen();

  } else if (gameState === "playing") {

    drawGame();

  } else if (gameState === "complete") {

    drawCompletionScreen();

  }


  if (overlayState === "paused") {

    drawPauseOverlay();

  } else if (overlayState === "help") {

    drawHelpOverlay();

  } else if (overlayState === "confirmExit") {

    drawExitConfirmation();

  }
}


// ============================================================
// RESPONSIVE HELPERS
// ============================================================

function isNarrowScreen() {

  return width < 950;
}


function isVeryNarrowScreen() {

  return width < 700;
}


function getGroundY() {

  return height * 0.84;
}


function getAccessibilityTextMultiplier() {

  return highVisibility ? 1.18 : 1;
}


function accessibleTextSize(
  normalSize,
  minSize,
  maxSize
) {

  return constrain(
    normalSize *
    getAccessibilityTextMultiplier(),

    minSize,
    maxSize
  );
}


// ============================================================
// SEASON COLORS
// ============================================================

function getSeasonColors() {

  if (selectedSeason === "summer") {

    return {
      sky: [150, 215, 250],
      grass: [116, 194, 69],
      grassDark: [75, 158, 47],
      accent: [255, 207, 64]
    };

  }


  if (selectedSeason === "fall") {

    return {
      sky: [190, 220, 235],
      grass: [151, 177, 72],
      grassDark: [112, 139, 55],
      accent: [221, 118, 46]
    };

  }


  if (selectedSeason === "winter") {

    return {
      sky: [205, 225, 240],
      grass: [220, 235, 232],
      grassDark: [190, 214, 214],
      accent: [90, 145, 185]
    };

  }


  // Spring
  return {
    sky: [190, 225, 245],
    grass: [164, 211, 92],
    grassDark: [132, 194, 70],
    accent: [238, 139, 180]
  };
}


// ============================================================
// SEASON BACKGROUND
// ============================================================

function drawSeasonBackground() {

  let colors =
    getSeasonColors();


  if (highVisibility) {

    background(
      205,
      230,
      245
    );

  } else {

    background(
      colors.sky[0],
      colors.sky[1],
      colors.sky[2]
    );

  }


  drawSunOrWinterSky();

  drawClouds();

  drawGround();

  drawSeasonDecorations();
}


// ============================================================
// SUN / SKY DETAIL
// ============================================================

function drawSunOrWinterSky() {

  if (selectedSeason === "winter") {

    noStroke();

    fill(
      255,
      255,
      255,
      120
    );

    ellipse(
      width * 0.83,
      height * 0.12,
      72,
      72
    );

    return;
  }


  noStroke();


  if (selectedSeason === "fall") {

    fill(
      255,
      197,
      90,
      210
    );

  } else {

    fill(
      255,
      224,
      92,
      220
    );

  }


  ellipse(
    width * 0.84,
    height * 0.11,
    78,
    78
  );
}


// ============================================================
// CLOUDS
// ============================================================

function drawClouds() {

  if (!reducedMotion) {

    cloudOffset += 0.08;

  }


  let positions = [
    [0.14, 0.12, 1.0],
    [0.53, 0.16, 0.78],
    [0.78, 0.23, 0.65]
  ];


  for (
    let i = 0;
    i < positions.length;
    i++
  ) {

    let p =
      positions[i];


    let movement =
      reducedMotion
        ? 0
        : sin(
            frameCount * 0.004 +
            i
          ) * 12;


    drawCloud(
      width * p[0] + movement,
      height * p[1],
      95 * p[2]
    );
  }
}


function drawCloud(
  x,
  y,
  size
) {

  noStroke();

  fill(
    255,
    255,
    255,
    selectedSeason === "winter"
      ? 180
      : 205
  );


  ellipse(
    x,
    y,
    size,
    size * 0.42
  );


  ellipse(
    x - size * 0.26,
    y + size * 0.04,
    size * 0.52,
    size * 0.36
  );


  ellipse(
    x + size * 0.25,
    y + size * 0.03,
    size * 0.58,
    size * 0.38
  );


  ellipse(
    x - size * 0.05,
    y - size * 0.16,
    size * 0.48,
    size * 0.48
  );
}


// ============================================================
// GROUND
// ============================================================

function drawGround() {

  let colors =
    getSeasonColors();


  let groundY =
    getGroundY();


  noStroke();


  if (highVisibility) {

    if (selectedSeason === "winter") {

      fill(
        235,
        245,
        245
      );

    } else {

      fill(
        120,
        185,
        55
      );

    }

  } else {

    fill(
      colors.grass[0],
      colors.grass[1],
      colors.grass[2]
    );

  }


  rectMode(CORNER);


  rect(
    0,
    groundY,
    width,
    height - groundY
  );


  if (highVisibility) {

    if (selectedSeason === "winter") {

      fill(
        205,
        225,
        225
      );

    } else {

      fill(
        75,
        145,
        35
      );

    }

  } else {

    fill(
      colors.grassDark[0],
      colors.grassDark[1],
      colors.grassDark[2]
    );

  }


  rect(
    0,
    groundY + 28,
    width,
    height - groundY - 28
  );


  rectMode(CENTER);
}


// ============================================================
// SEASON DECORATIONS
// ============================================================

function drawSeasonDecorations() {

  if (selectedSeason === "spring") {

    drawSpringDecorations();

  } else if (selectedSeason === "summer") {

    drawSummerDecorations();

  } else if (selectedSeason === "fall") {

    drawFallDecorations();

  } else if (selectedSeason === "winter") {

    drawWinterDecorations();

  }
}


// ============================================================
// SPRING
// ============================================================

function drawSpringDecorations() {

  let groundY =
    getGroundY();


  let flowerPositions = [
    0.07,
    0.12,
    0.18,
    0.52,
    0.58,
    0.64,
    0.91
  ];


  for (
    let i = 0;
    i < flowerPositions.length;
    i++
  ) {

    drawSmallFlower(
      width * flowerPositions[i],
      groundY - 8,
      0.75 + (i % 3) * 0.12
    );
  }
}


// ============================================================
// SUMMER
// ============================================================

function drawSummerDecorations() {

  let groundY =
    getGroundY();


  for (
    let i = 0;
    i < 9;
    i++
  ) {

    let x =
      width *
      (
        0.04 +
        i * 0.115
      );


    drawGrassTuft(
      x,
      groundY + 4,
      12 + (i % 3) * 3
    );
  }


  // Small butterflies
  if (!highVisibility) {

    let move =
      reducedMotion
        ? 0
        : sin(
            frameCount * 0.025
          ) * 10;


    drawButterfly(
      width * 0.57 + move,
      height * 0.44,
      12
    );


    drawButterfly(
      width * 0.09 - move * 0.6,
      height * 0.52,
      9
    );
  }
}


// ============================================================
// FALL
// ============================================================

function createSeasonParticles() {

  leafParticles = [];

  snowParticles = [];


  for (
    let i = 0;
    i < 20;
    i++
  ) {

    leafParticles.push({
      x: random(width),
      y: random(height),
      speed: random(0.4, 1.1),
      drift: random(0.5, 1.5),
      size: random(5, 10)
    });
  }


  for (
    let i = 0;
    i < 28;
    i++
  ) {

    snowParticles.push({
      x: random(width),
      y: random(height),
      speed: random(0.4, 1.2),
      size: random(3, 7)
    });
  }
}


function drawFallDecorations() {

  if (highVisibility) {

    return;

  }


  for (
    let i = 0;
    i < leafParticles.length;
    i++
  ) {

    let leaf =
      leafParticles[i];


    if (!reducedMotion) {

      leaf.y +=
        leaf.speed;


      leaf.x +=
        sin(
          frameCount * 0.01 +
          i
        ) *
        leaf.drift *
        0.25;


      if (
        leaf.y >
        height
      ) {

        leaf.y = -10;

        leaf.x =
          random(width);
      }
    }


    push();

    translate(
      leaf.x,
      leaf.y
    );


    rotate(
      i * 0.6 +
      frameCount *
      (
        reducedMotion
          ? 0
          : 0.005
      )
    );


    noStroke();


    if (i % 3 === 0) {

      fill(
        213,
        87,
        42,
        190
      );

    } else if (i % 3 === 1) {

      fill(
        236,
        151,
        48,
        190
      );

    } else {

      fill(
        174,
        80,
        45,
        190
      );

    }


    ellipse(
      0,
      0,
      leaf.size,
      leaf.size * 0.55
    );


    pop();
  }
}


// ============================================================
// WINTER
// ============================================================

function drawWinterDecorations() {

  if (highVisibility) {

    return;

  }


  for (
    let i = 0;
    i < snowParticles.length;
    i++
  ) {

    let snow =
      snowParticles[i];


    if (!reducedMotion) {

      snow.y +=
        snow.speed;


      if (
        snow.y >
        height
      ) {

        snow.y = -5;

        snow.x =
          random(width);
      }
    }


    noStroke();

    fill(
      255,
      255,
      255,
      210
    );


    ellipse(
      snow.x,
      snow.y,
      snow.size,
      snow.size
    );
  }
}


// ============================================================
// SMALL DECORATIONS
// ============================================================

function drawSmallFlower(
  x,
  y,
  scaleAmount
) {

  push();

  translate(
    x,
    y
  );

  scale(
    scaleAmount
  );


  stroke(
    70,
    135,
    50
  );

  strokeWeight(2);


  line(
    0,
    0,
    0,
    -17
  );


  noStroke();


  let petalColors = [
    [255, 150, 190],
    [245, 230, 90],
    [175, 155, 235],
    [255, 255, 255]
  ];


  let c =
    petalColors[
      floor(
        abs(x) +
        abs(y)
      ) %
      petalColors.length
    ];


  fill(
    c[0],
    c[1],
    c[2]
  );


  for (
    let i = 0;
    i < 6;
    i++
  ) {

    let angle =
      TWO_PI *
      i / 6;


    ellipse(
      cos(angle) * 6,
      -17 +
      sin(angle) * 6,
      8,
      8
    );
  }


  fill(
    244,
    183,
    55
  );


  ellipse(
    0,
    -17,
    7,
    7
  );


  pop();
}


function drawGrassTuft(
  x,
  y,
  size
) {

  stroke(
    50,
    130,
    40
  );

  strokeWeight(2);


  line(
    x,
    y,
    x - size * 0.35,
    y - size
  );


  line(
    x,
    y,
    x,
    y - size * 1.15
  );


  line(
    x,
    y,
    x + size * 0.35,
    y - size
  );
}


function drawButterfly(
  x,
  y,
  size
) {

  noStroke();


  fill(
    244,
    164,
    75,
    200
  );


  ellipse(
    x - size * 0.35,
    y,
    size * 0.65,
    size
  );


  ellipse(
    x + size * 0.35,
    y,
    size * 0.65,
    size
  );


  fill(60);


  ellipse(
    x,
    y,
    size * 0.18,
    size * 0.75
  );
}


// ============================================================
// DIFFICULTY SETTINGS
// ============================================================

function getTotalApples() {

  if (difficulty === "easy") {

    return 6;

  }


  if (difficulty === "hard") {

    return 12;

  }


  return 8;
}


function getAppleSize() {

  if (difficulty === "easy") {

    return constrain(
      height * 0.090,
      65,
      85
    );

  }


  if (difficulty === "hard") {

    return constrain(
      height * 0.043,
      30,
      42
    );

  }


  return constrain(
    height * 0.057,
    38,
    54
  );
}


// ============================================================
// BASKET SIZE
// ============================================================

function getBasketWidth() {

  if (difficulty === "easy") {

    return constrain(
      height * 0.29,
      180,
      250
    );

  }


  if (difficulty === "hard") {

    return constrain(
      height * 0.21,
      140,
      190
    );

  }


  return constrain(
    height * 0.25,
    160,
    215
  );
}


function getBasketHeight() {

  if (difficulty === "easy") {

    return constrain(
      height * 0.15,
      95,
      135
    );

  }


  if (difficulty === "hard") {

    return constrain(
      height * 0.11,
      72,
      100
    );

  }


  return constrain(
    height * 0.13,
    82,
    115
  );
}


// ============================================================
// PLANT DIMENSIONS
// ============================================================

function getTreeDimensions() {

  let canopyH =
    constrain(
      height * 0.38,
      220,
      330
    );


  let canopyW =
    canopyH * 1.75;


  let maxTreeWidth =
    isNarrowScreen()
      ? width * 0.62
      : width * 0.48;


  if (
    canopyW >
    maxTreeWidth
  ) {

    canopyW =
      maxTreeWidth;


    canopyH =
      canopyW / 1.75;
  }


  let trunkH =
    constrain(
      canopyH * 0.76,
      160,
      250
    );


  let trunkW =
    trunkH * 0.32;


  return {
    canopyW,
    canopyH,
    trunkH,
    trunkW
  };
}


// ============================================================
// PLANT POSITION
// ============================================================

function getTreePosition() {

  let dimensions =
    getTreeDimensions();


  let groundY =
    getGroundY();


  let treeX =
    isNarrowScreen()
      ? width * 0.31
      : width * 0.34;


  let trunkBottom =
    groundY + 5;


  let trunkTop =
    trunkBottom -
    dimensions.trunkH;


  let treeY =
    trunkTop +
    dimensions.canopyH * 0.12;


  return {
    treeX,
    treeY,
    trunkBottom,
    trunkTop,
    groundY
  };
}


// ============================================================
// CREATE GAME
// ============================================================

function createGame() {

  apples = [];

  collectedCount = 0;
  selectedApple = null;

  unsuccessfulDrops = 0;

  feedbackMessage = "";
  feedbackType = "";
  feedbackTimer = 0;

  overlayState = "none";


  let basketW =
    getBasketWidth();


  let basketH =
    getBasketHeight();


  let basketX =
    width * 0.77;


  basketX =
    constrain(
      basketX,
      basketW / 2 + 20,
      width - basketW / 2 - 20
    );


  basket = {
    x: basketX,

    y:
      getGroundY() -
      basketH / 2,

    w: basketW,
    h: basketH
  };


  createApples();
}


// ============================================================
// FRUIT POSITIONS
// ============================================================

function createApples() {

  apples = [];


  // =========================================================
  // TREE FRUIT POSITIONS
  // Apples + oranges
  // =========================================================

  let treePositions = [

    [-0.25, -0.18],
    [0.00, -0.27],
    [0.25, -0.17],

    [-0.33, 0.04],
    [-0.11, 0.01],
    [0.18, 0.05],

    [-0.23, 0.23],
    [0.26, 0.22],

    [-0.38, -0.09],
    [0.38, -0.04],

    [0.05, 0.21],
    [0.08, -0.10],

    [-0.36, 0.16],
    [0.36, 0.14],

    [-0.13, -0.23],
    [0.16, -0.24]

  ];


  // =========================================================
  // BUSH FRUIT POSITIONS
  // Strawberry + blueberry
  //
  // These are intentionally concentrated toward the center
  // of the bush so fruit cannot float outside the leaves.
  // =========================================================

  let bushPositions = [

    [-0.27, -0.15],
    [-0.08, -0.20],
    [ 0.12, -0.18],
    [ 0.28, -0.12],

    [-0.34,  0.00],
    [-0.15, -0.02],
    [ 0.05,  0.00],
    [ 0.24,  0.01],

    [-0.28,  0.14],
    [-0.08,  0.13],
    [ 0.13,  0.14],
    [ 0.31,  0.12],

    [-0.18,  0.25],
    [ 0.02,  0.24],
    [ 0.21,  0.23],

    [ 0.00, -0.09]

  ];


  let isBushFruit =

    selectedFruit === "strawberry" ||
    selectedFruit === "blueberry";


  let positions =

    isBushFruit
      ? bushPositions.slice()
      : treePositions.slice();


  shuffleArray(
    positions
  );


  let dimensions =
    getTreeDimensions();


  let tree =
    getTreePosition();


  let total =
    getTotalApples();


  let fruitSize =
    getAppleSize();


  // =========================================================
  // CREATE EACH FRUIT
  // =========================================================

  for (
    let i = 0;
    i < total;
    i++
  ) {

    let p =
      positions[i];


    let x;
    let y;


    // ========================================================
    // STRAWBERRY / BLUEBERRY BUSH
    // ========================================================

    if (isBushFruit) {

      /*
        These dimensions intentionally match the actual
        visible bush much more closely.

        The important difference is that we position fruit
        relative to the bush itself instead of using the
        full tree canopy height.
      */

      let bushW =
        dimensions.canopyW * 0.78;


      let bushH =
        dimensions.canopyH * 0.48;


      let bushCenterX =
        tree.treeX;


      let bushCenterY =

        getGroundY() -

        bushH * 0.58;


      x =

        bushCenterX +

        p[0] *
        bushW;


      y =

        bushCenterY +

        p[1] *
        bushH;


      // ======================================================
      // EXTRA SAFETY LIMITS
      // ======================================================

      /*
        Even if screen dimensions change dramatically,
        fruit cannot escape above/below the leafy region.
      */

      let topLimit =

        bushCenterY -

        bushH * 0.36;


      let bottomLimit =

        bushCenterY +

        bushH * 0.30;


      y =
        constrain(
          y,
          topLimit,
          bottomLimit
        );


      let leftLimit =

        bushCenterX -

        bushW * 0.40;


      let rightLimit =

        bushCenterX +

        bushW * 0.40;


      x =
        constrain(
          x,
          leftLimit,
          rightLimit
        );

    }


    // ========================================================
    // APPLE / ORANGE TREE
    // ========================================================

    else {

      x =

        tree.treeX +

        p[0] *
        dimensions.canopyW;


      y =

        tree.treeY +

        p[1] *
        dimensions.canopyH;
    }


    apples.push(

      new Fruit(
        x,
        y,
        fruitSize,
        i + 1
      )

    );
  }
}


// ============================================================
// SHUFFLE
// ============================================================

function shuffleArray(
  array
) {

  for (
    let i = array.length - 1;
    i > 0;
    i--
  ) {

    let j =
      floor(
        random(
          i + 1
        )
      );


    let temp =
      array[i];


    array[i] =
      array[j];


    array[j] =
      temp;
  }
}


// ============================================================
// OPENING SCREEN LAYOUT
// ============================================================

function getInstructionsLayout() {

  let horizontalPadding =
    constrain(
      width * 0.05,
      20,
      70
    );


  let panelW =
    min(
      width -
      horizontalPadding * 2,
      780
    );


  let panelH =
    min(
      height * 0.90,
      720
    );


  panelH =
    min(
      panelH,
      height - 30
    );


  return {
    centerX: width / 2,
    centerY: height / 2,
    panelW,
    panelH,
    top:
      height / 2 -
      panelH / 2
  };
}


// ============================================================
// OPENING SCREEN
// ============================================================

function drawInstructionsScreen() {

  let layout =
    getInstructionsLayout();


  let centerX =
    layout.centerX;


  let centerY =
    layout.centerY;


  let panelW =
    layout.panelW;


  let panelH =
    layout.panelH;


  let top =
    layout.top;


  drawCard(
    centerX,
    centerY,
    panelW,
    panelH,
    26
  );


  // =========================================================
  // TITLE
  // =========================================================

  fill(
    highVisibility
      ? 10
      : color(
          48,
          100,
          60
        )
  );


  textAlign(
    CENTER,
    CENTER
  );


  textStyle(BOLD);


  textSize(
    accessibleTextSize(
      panelW * 0.052,
      28,
      highVisibility ? 48 : 42
    )
  );


  text(
    "Harvest the Fruit",
    centerX,
    top +
    panelH * 0.09
  );


  fill(
    highVisibility
      ? 15
      : 90
  );


  textStyle(
    highVisibility
      ? BOLD
      : NORMAL
  );


  textSize(
    accessibleTextSize(
      panelW * 0.025,
      15,
      highVisibility ? 23 : 20
    )
  );


  text(
    "Fine Motor Skills Exercise",
    centerX,
    top +
    panelH * 0.155
  );


  // =========================================================
  // INSTRUCTIONS
  // =========================================================

  let instructionWidth =
    panelW * 0.82;


  let instructionY =
    top +
    panelH * 0.245;


  let instructionSize =
    accessibleTextSize(
      panelW * 0.022,
      13,
      highVisibility ? 20 : 17
    );


  let spacing =
    constrain(
      panelH * 0.067,
      42,
      52
    );


  fill(
    highVisibility
      ? 10
      : 55
  );


  textAlign(
    CENTER,
    TOP
  );


  textStyle(
    highVisibility
      ? BOLD
      : NORMAL
  );


  textSize(
    instructionSize
  );


  textLeading(
    instructionSize * 1.30
  );


  text(
    "1. Click and drag a fruit towards the basket.",
    centerX,
    instructionY,
    instructionWidth
  );


  text(
    "2. Release the fruit when the basket highlights.",
    centerX,
    instructionY + spacing,
    instructionWidth
  );


  text(
    "3. If a fruit misses the basket, pick it up from the grass and try again.",
    centerX,
    instructionY +
    spacing * 2,
    instructionWidth
  );


  // =========================================================
  // CURRENT CUSTOMIZATION
  // =========================================================

  let currentY =
    top +
    panelH * 0.50;


  fill(
    highVisibility
      ? 10
      : 75
  );


  textStyle(BOLD);


  textSize(
    accessibleTextSize(
      panelW * 0.020,
      13,
      highVisibility ? 18 : 16
    )
  );


  text(
    capitalize(selectedFruit) +
    " • " +
    capitalize(selectedSeason) +
    " • " +
    getBasketDisplayName(),

    centerX,
    currentY
  );


  drawDifficultySelection();


  drawOpeningMenuButtons();
}


// ============================================================
// DIFFICULTY SELECTION
// ============================================================

function getDifficultyLayout() {

  let card =
    getInstructionsLayout();


  let spacing =
    min(
      card.panelW * 0.22,
      145
    );


  let buttonW =
    constrain(
      card.panelW * 0.19,
      90,
      125
    );


  let buttonH =
    highVisibility
      ? 52
      : 46;


  return {
    centerX:
      card.centerX,

    y:
      card.top +
      card.panelH * 0.63,

    spacing,
    buttonW,
    buttonH,
    panelW:
      card.panelW
  };
}


function drawDifficultySelection() {

  let layout =
    getDifficultyLayout();


  fill(
    highVisibility
      ? 10
      : 65
  );


  textAlign(
    CENTER,
    CENTER
  );


  textStyle(BOLD);


  textSize(
    accessibleTextSize(
      layout.panelW * 0.021,
      14,
      highVisibility ? 19 : 17
    )
  );


  text(
    "Choose Difficulty",
    layout.centerX,
    layout.y - 43
  );


  drawDifficultyButton(
    layout.centerX -
    layout.spacing,
    layout.y,
    "easy",
    "Easy",
    "6 large fruit",
    layout
  );


  drawDifficultyButton(
    layout.centerX,
    layout.y,
    "medium",
    "Medium",
    "8 medium fruit",
    layout
  );


  drawDifficultyButton(
    layout.centerX +
    layout.spacing,
    layout.y,
    "hard",
    "Hard",
    "12 small fruit",
    layout
  );
}


function drawDifficultyButton(
  x,
  y,
  value,
  label,
  description,
  layout
) {

  let selected =
    difficulty === value;


  if (selected) {

    fill(
      highVisibility
        ? color(
            0,
            75,
            150
          )
        : color(
            65,
            145,
            75
          )
    );

  } else {

    fill(
      highVisibility
        ? 255
        : 235
    );
  }


  if (highVisibility) {

    stroke(15);

    strokeWeight(3);

  } else {

    noStroke();

  }


  rect(
    x,
    y,
    layout.buttonW,
    layout.buttonH,
    10
  );


  noStroke();


  fill(
    selected
      ? 255
      : highVisibility
        ? 10
        : 70
  );


  textAlign(
    CENTER,
    CENTER
  );


  textStyle(BOLD);


  textSize(
    accessibleTextSize(
      layout.buttonW * 0.115,
      12,
      highVisibility ? 16 : 14
    )
  );


  text(
    label,
    x,
    y
  );


  fill(
    highVisibility
      ? 15
      : 85
  );


  textStyle(
    highVisibility
      ? BOLD
      : NORMAL
  );


  textSize(
    accessibleTextSize(
      layout.buttonW * 0.09,
      10,
      highVisibility ? 13 : 12
    )
  );


  text(
    description,
    x,
    y +
    layout.buttonH * 0.86
  );
}


function pointInsideDifficulty(
  px,
  py,
  value
) {

  let layout =
    getDifficultyLayout();


  let x =
    layout.centerX;


  if (
    value === "easy"
  ) {

    x -=
      layout.spacing;

  } else if (
    value === "hard"
  ) {

    x +=
      layout.spacing;
  }


  return pointInsideRectangle(
    px,
    py,
    x,
    layout.y,
    layout.buttonW,
    layout.buttonH
  );
}


// ============================================================
// OPENING BUTTONS
// ============================================================

function getOpeningButtonsLayout() {

  let card =
    getInstructionsLayout();


  let smallW =
    constrain(
      card.panelW * 0.25,
      145,
      190
    );


  let startW =
    constrain(
      card.panelW * 0.34,
      185,
      245
    );


  let buttonH =
    highVisibility
      ? 58
      : 52;


  return {
    customizeX:
      card.centerX -
      smallW / 2 -
      12,

    settingsX:
      card.centerX +
      smallW / 2 +
      12,

    menuY:
      card.top +
      card.panelH * 0.78,

    smallW,
    startW,
    buttonH,

    startX:
      card.centerX,

    startY:
      card.top +
      card.panelH * 0.90
  };
}


function drawOpeningMenuButtons() {

  let layout =
    getOpeningButtonsLayout();


  drawMenuButton(
    layout.customizeX,
    layout.menuY,
    layout.smallW,
    layout.buttonH,
    "Customize",
    false
  );


  drawMenuButton(
    layout.settingsX,
    layout.menuY,
    layout.smallW,
    layout.buttonH,
    "Settings",
    false
  );


  drawMenuButton(
    layout.startX,
    layout.startY,
    layout.startW,
    layout.buttonH,
    "START EXERCISE",
    true
  );
}


function pointInsideCustomizeButton(
  px,
  py
) {

  let layout =
    getOpeningButtonsLayout();


  return pointInsideRectangle(
    px,
    py,
    layout.customizeX,
    layout.menuY,
    layout.smallW,
    layout.buttonH
  );
}


function pointInsideSettingsButton(
  px,
  py
) {

  let layout =
    getOpeningButtonsLayout();


  return pointInsideRectangle(
    px,
    py,
    layout.settingsX,
    layout.menuY,
    layout.smallW,
    layout.buttonH
  );
}


function pointInsideStartButton(
  px,
  py
) {

  let layout =
    getOpeningButtonsLayout();


  return pointInsideRectangle(
    px,
    py,
    layout.startX,
    layout.startY,
    layout.startW,
    layout.buttonH
  );
}


// ============================================================
// GENERIC CARD
// ============================================================

function drawCard(
  x,
  y,
  w,
  h,
  radius
) {

  noStroke();

  fill(
    0,
    0,
    0,
    28
  );


  rect(
    x + 6,
    y + 7,
    w,
    h,
    radius
  );


  fill(255);


  if (highVisibility) {

    stroke(15);

    strokeWeight(3);

  } else {

    noStroke();

  }


  rect(
    x,
    y,
    w,
    h,
    radius
  );


  noStroke();
}


// ============================================================
// GENERIC MENU BUTTON
// ============================================================

function drawMenuButton(
  x,
  y,
  w,
  h,
  label,
  primary
) {

  if (primary) {

    fill(
      highVisibility
        ? color(
            0,
            75,
            150
          )
        : color(
            69,
            154,
            79
          )
    );

  } else {

    fill(
      highVisibility
        ? 255
        : color(
            242,
            248,
            241
          )
    );
  }


  if (
    highVisibility ||
    !primary
  ) {

    stroke(
      highVisibility
        ? 10
        : color(
            80,
            140,
            85
          )
    );


    strokeWeight(
      highVisibility
        ? 3
        : 2
    );

  } else {

    noStroke();

  }


  rect(
    x,
    y,
    w,
    h,
    13
  );


  noStroke();


  fill(
    primary
      ? 255
      : highVisibility
        ? 10
        : color(
            55,
            110,
            65
          )
  );


  textAlign(
    CENTER,
    CENTER
  );


  textStyle(BOLD);


  textSize(
    accessibleTextSize(
      w * 0.075,
      13,
      highVisibility ? 19 : 17
    )
  );


  text(
    label,
    x,
    y,
    w * 0.92
  );
}


// ============================================================
// CUSTOMIZE SCREEN
// ============================================================

function getCustomizeLayout() {

  let margin =
    constrain(
      width * 0.035,
      18,
      50
    );


  let panelW =
    min(
      width -
      margin * 2,
      1120
    );


  let panelH =
    min(
      height * 0.91,
      760
    );


  return {
    x: width / 2,
    y: height / 2,
    w: panelW,
    h: panelH,
    top:
      height / 2 -
      panelH / 2,
    left:
      width / 2 -
      panelW / 2
  };
}


function drawCustomizeScreen() {

  let layout =
    getCustomizeLayout();


  drawCard(
    layout.x,
    layout.y,
    layout.w,
    layout.h,
    26
  );


  // Title
  fill(
    highVisibility
      ? 10
      : color(
          48,
          100,
          60
        )
  );


  textAlign(
    CENTER,
    CENTER
  );


  textStyle(BOLD);


  textSize(
    accessibleTextSize(
      layout.w * 0.035,
      27,
      highVisibility ? 42 : 36
    )
  );


  text(
    "Customize Your Garden",
    layout.x,
    layout.top +
    layout.h * 0.075
  );


  fill(
    highVisibility
      ? 15
      : 90
  );


  textStyle(
    highVisibility
      ? BOLD
      : NORMAL
  );


  textSize(
    accessibleTextSize(
      layout.w * 0.015,
      13,
      highVisibility ? 18 : 16
    )
  );


  text(
    "Choose your fruit, basket, and season.",
    layout.x,
    layout.top +
    layout.h * 0.125
  );


  let previewW =
    isNarrowScreen()
      ? layout.w * 0.88
      : layout.w * 0.40;


  let controlsW =
    isNarrowScreen()
      ? layout.w * 0.88
      : layout.w * 0.48;


  let previewX =
    isNarrowScreen()
      ? layout.x
      : layout.left +
        layout.w * 0.25;


  let controlsX =
    isNarrowScreen()
      ? layout.x
      : layout.left +
        layout.w * 0.73;


  let previewY =
    isNarrowScreen()
      ? layout.top +
        layout.h * 0.31
      : layout.top +
        layout.h * 0.47;


  let previewH =
    isNarrowScreen()
      ? layout.h * 0.25
      : layout.h * 0.58;


  drawCustomizationPreview(
    previewX,
    previewY,
    previewW,
    previewH
  );


  let controlsTop =
    isNarrowScreen()
      ? layout.top +
        layout.h * 0.47
      : layout.top +
        layout.h * 0.20;


  drawCustomizationControls(
    controlsX,
    controlsTop,
    controlsW,
    layout
  );


  drawCustomizeBottomButtons(
    layout
  );
}


// ============================================================
// CUSTOMIZATION PREVIEW
// ============================================================

function drawCustomizationPreview(
  x,
  y,
  w,
  h
) {

  push();


  // Clip-like preview card
  fill(
    245,
    250,
    245
  );


  if (highVisibility) {

    stroke(15);

    strokeWeight(3);

  } else {

    stroke(
      205,
      220,
      205
    );

    strokeWeight(2);

  }


  rect(
    x,
    y,
    w,
    h,
    18
  );


  noStroke();


  fill(
    highVisibility
      ? 10
      : color(
          70,
          120,
          75
        )
  );


  textAlign(
    CENTER,
    CENTER
  );


  textStyle(BOLD);


  textSize(
    accessibleTextSize(
      w * 0.05,
      14,
      highVisibility ? 20 : 17
    )
  );


  text(
    "Preview",
    x,
    y -
    h * 0.40
  );


  // Mini landscape
  let skyY =
    y + h * 0.02;


  let miniGroundY =
    y + h * 0.27;


  let colors =
    getSeasonColors();


  rectMode(CORNER);


  noStroke();


  fill(
    colors.sky[0],
    colors.sky[1],
    colors.sky[2]
  );


  rect(
    x - w * 0.43,
    skyY - h * 0.24,
    w * 0.86,
    h * 0.43,
    10
  );


  fill(
    colors.grass[0],
    colors.grass[1],
    colors.grass[2]
  );


  rect(
    x - w * 0.43,
    miniGroundY,
    w * 0.86,
    h * 0.18,
    0,
    0,
    10,
    10
  );


  rectMode(CENTER);


  drawMiniPlant(
    x - w * 0.18,
    miniGroundY,
    min(
      w,
      h
    ) * 0.50
  );


  drawMiniBasket(
    x + w * 0.23,
    miniGroundY - h * 0.02,
    min(
      w,
      h
    ) * 0.28
  );


  pop();
}


function drawMiniPlant(
  x,
  groundY,
  size
) {

  if (
    selectedFruit === "apple" ||
    selectedFruit === "orange"
  ) {

    stroke(
      95,
      58,
      30
    );

    strokeWeight(4);


    line(
      x,
      groundY,
      x,
      groundY -
      size * 0.50
    );


    noStroke();


    fill(
      selectedSeason === "fall"
        ? color(
            165,
            118,
            48
          )
        : selectedSeason === "winter"
          ? color(
              75,
              115,
              80
            )
          : color(
              65,
              145,
              75
            )
    );


    ellipse(
      x,
      groundY -
      size * 0.58,
      size * 0.95,
      size * 0.62
    );


    let fruits = [
      [-0.22, -0.64],
      [0.05, -0.76],
      [0.24, -0.59],
      [-0.08, -0.48],
      [0.18, -0.43]
    ];


    for (
      let p of fruits
    ) {

      drawFruitShape(
        x +
        p[0] * size,
        groundY +
        p[1] * size,
        size * 0.10,
        selectedFruit,
        false
      );
    }

  } else {

    noStroke();


    fill(
      48,
      135,
      62
    );


    ellipse(
      x,
      groundY -
      size * 0.22,
      size,
      size * 0.42
    );


    ellipse(
      x -
      size * 0.26,
      groundY -
      size * 0.18,
      size * 0.52,
      size * 0.34
    );


    ellipse(
      x +
      size * 0.27,
      groundY -
      size * 0.18,
      size * 0.55,
      size * 0.34
    );


    let fruits = [
      [-0.25, -0.25],
      [-0.05, -0.32],
      [0.18, -0.27],
      [0.31, -0.18],
      [-0.13, -0.15]
    ];


    for (
      let p of fruits
    ) {

      drawFruitShape(
        x +
        p[0] * size,
        groundY +
        p[1] * size,
        selectedFruit === "blueberry"
          ? size * 0.07
          : size * 0.10,
        selectedFruit,
        false
      );
    }
  }
}


function drawMiniBasket(
  x,
  groundY,
  size
) {

  let miniBasket = {
    x,
    y:
      groundY -
      size * 0.28,
    w: size,
    h: size * 0.58
  };


  drawBasketStyle(
    miniBasket,
    false,
    true
  );
}


// ============================================================
// CUSTOMIZATION CONTROLS
// ============================================================

function drawCustomizationControls(
  centerX,
  top,
  areaW,
  screenLayout
) {

  let rowGap =
    isNarrowScreen()
      ? 100
      : 155;


  drawChoiceSection(
    centerX,
    top,
    areaW,
    "Fruit",
    [
      ["apple", "Apple"],
      ["orange", "Orange"],
      ["strawberry", "Strawberry"],
      ["blueberry", "Blueberry"]
    ],
    selectedFruit,
    "fruit"
  );


  drawChoiceSection(
    centerX,
    top + rowGap,
    areaW,
    "Basket",
    [
      ["classic", "Classic"],
      ["crate", "Crate"],
      ["flower", "Flower"],
      ["green", "Green"],
      ["red", "Red"]
    ],
    selectedBasket,
    "basket"
  );


  drawChoiceSection(
    centerX,
    top + rowGap * 2,
    areaW,
    "Season",
    [
      ["spring", "Spring"],
      ["summer", "Summer"],
      ["fall", "Fall"],
      ["winter", "Winter"]
    ],
    selectedSeason,
    "season"
  );
}


function drawChoiceSection(
  centerX,
  y,
  areaW,
  title,
  options,
  selectedValue,
  group
) {

  fill(
    highVisibility
      ? 10
      : 60
  );


  textAlign(
    CENTER,
    CENTER
  );


  textStyle(BOLD);


  textSize(
    accessibleTextSize(
      areaW * 0.045,
      14,
      highVisibility ? 20 : 17
    )
  );


  text(
    title,
    centerX,
    y
  );


  let gap =
    8;


  let maxPerRow =
    options.length === 5
      ? 3
      : 4;


  let buttonW =
    min(
      105,
      (
        areaW -
        gap *
        (
          maxPerRow - 1
        )
      ) /
      maxPerRow
    );


  buttonW =
    max(
      buttonW,
      72
    );


  let buttonH =
    highVisibility
      ? 45
      : 40;


  for (
    let i = 0;
    i < options.length;
    i++
  ) {

    let row =
      floor(
        i /
        maxPerRow
      );


    let col =
      i %
      maxPerRow;


    let itemsInRow =
      min(
        maxPerRow,
        options.length -
        row *
        maxPerRow
      );


    let rowWidth =
      itemsInRow *
      buttonW +
      (
        itemsInRow - 1
      ) *
      gap;


    let startX =
      centerX -
      rowWidth / 2 +
      buttonW / 2;


    let x =
      startX +
      col *
      (
        buttonW +
        gap
      );


    let buttonY =
      y +
      37 +
      row *
      (
        buttonH +
        8
      );


    drawChoiceButton(
      x,
      buttonY,
      buttonW,
      buttonH,
      options[i][1],
      selectedValue ===
      options[i][0]
    );
  }
}


function drawChoiceButton(
  x,
  y,
  w,
  h,
  label,
  selected
) {

  if (selected) {

    fill(
      highVisibility
        ? color(
            0,
            75,
            150
          )
        : color(
            72,
            151,
            82
          )
    );

  } else {

    fill(255);
  }


  stroke(
    highVisibility
      ? 15
      : color(
          175,
          195,
          175
        )
  );


  strokeWeight(
    highVisibility
      ? 3
      : 2
  );


  rect(
    x,
    y,
    w,
    h,
    10
  );


  noStroke();


  fill(
    selected
      ? 255
      : highVisibility
        ? 10
        : 70
  );


  textAlign(
    CENTER,
    CENTER
  );


  textStyle(BOLD);


  textSize(
    accessibleTextSize(
      w * 0.12,
      11,
      highVisibility ? 15 : 13
    )
  );


  text(
    label,
    x,
    y,
    w * 0.92
  );
}


// ============================================================
// CUSTOMIZE BOTTOM BUTTONS
// ============================================================

function getCustomizeBottomButtons(
  layout
) {

  let w =
    constrain(
      layout.w * 0.18,
      135,
      185
    );


  let h =
    highVisibility
      ? 55
      : 50;


  let y =
    layout.top +
    layout.h * 0.91;


  return {
    resetX:
      layout.x -
      w -
      14,

    saveX:
      layout.x,

    backX:
      layout.x +
      w +
      14,

    y,
    w,
    h
  };
}


function drawCustomizeBottomButtons(
  layout
) {

  let buttons =
    getCustomizeBottomButtons(
      layout
    );


  drawMenuButton(
    buttons.resetX,
    buttons.y,
    buttons.w,
    buttons.h,
    "Reset",
    false
  );


  drawMenuButton(
    buttons.saveX,
    buttons.y,
    buttons.w,
    buttons.h,
    "Save",
    true
  );


  drawMenuButton(
    buttons.backX,
    buttons.y,
    buttons.w,
    buttons.h,
    "Back",
    false
  );
}


// ============================================================
// CUSTOMIZATION CLICK DETECTION
// ============================================================

function handleCustomizationClick(
  px,
  py
) {

  let layout =
    getCustomizeLayout();


  let previewW =
    isNarrowScreen()
      ? layout.w * 0.88
      : layout.w * 0.40;


  let controlsW =
    isNarrowScreen()
      ? layout.w * 0.88
      : layout.w * 0.48;


  let controlsX =
    isNarrowScreen()
      ? layout.x
      : layout.left +
        layout.w * 0.73;


  let controlsTop =
    isNarrowScreen()
      ? layout.top +
        layout.h * 0.47
      : layout.top +
        layout.h * 0.20;


  let rowGap =
    isNarrowScreen()
      ? 100
      : 155;


  if (
    handleChoiceClick(
      px,
      py,
      controlsX,
      controlsTop,
      controlsW,
      [
        ["apple", "Apple"],
        ["orange", "Orange"],
        ["strawberry", "Strawberry"],
        ["blueberry", "Blueberry"]
      ],
      "fruit"
    )
  ) {

    return;
  }


  if (
    handleChoiceClick(
      px,
      py,
      controlsX,
      controlsTop +
      rowGap,
      controlsW,
      [
        ["classic", "Classic"],
        ["crate", "Crate"],
        ["flower", "Flower"],
        ["green", "Green"],
        ["red", "Red"]
      ],
      "basket"
    )
  ) {

    return;
  }


  if (
    handleChoiceClick(
      px,
      py,
      controlsX,
      controlsTop +
      rowGap * 2,
      controlsW,
      [
        ["spring", "Spring"],
        ["summer", "Summer"],
        ["fall", "Fall"],
        ["winter", "Winter"]
      ],
      "season"
    )
  ) {

    return;
  }


  let buttons =
    getCustomizeBottomButtons(
      layout
    );


  if (
    pointInsideRectangle(
      px,
      py,
      buttons.resetX,
      buttons.y,
      buttons.w,
      buttons.h
    )
  ) {

    resetCustomization();

    return;
  }


  if (
    pointInsideRectangle(
      px,
      py,
      buttons.saveX,
      buttons.y,
      buttons.w,
      buttons.h
    )
  ) {

    savePreferences();

    createSeasonParticles();

    gameState =
      "instructions";

    return;
  }


  if (
    pointInsideRectangle(
      px,
      py,
      buttons.backX,
      buttons.y,
      buttons.w,
      buttons.h
    )
  ) {

    savePreferences();

    createSeasonParticles();

    gameState =
      "instructions";
  }
}


function handleChoiceClick(
  px,
  py,
  centerX,
  y,
  areaW,
  options,
  group
) {

  let gap =
    8;


  let maxPerRow =
    options.length === 5
      ? 3
      : 4;


  let buttonW =
    min(
      105,
      (
        areaW -
        gap *
        (
          maxPerRow - 1
        )
      ) /
      maxPerRow
    );


  buttonW =
    max(
      buttonW,
      72
    );


  let buttonH =
    highVisibility
      ? 45
      : 40;


  for (
    let i = 0;
    i < options.length;
    i++
  ) {

    let row =
      floor(
        i /
        maxPerRow
      );


    let col =
      i %
      maxPerRow;


    let itemsInRow =
      min(
        maxPerRow,
        options.length -
        row *
        maxPerRow
      );


    let rowWidth =
      itemsInRow *
      buttonW +
      (
        itemsInRow - 1
      ) *
      gap;


    let startX =
      centerX -
      rowWidth / 2 +
      buttonW / 2;


    let x =
      startX +
      col *
      (
        buttonW +
        gap
      );


    let buttonY =
      y +
      37 +
      row *
      (
        buttonH +
        8
      );


    if (
      pointInsideRectangle(
        px,
        py,
        x,
        buttonY,
        buttonW,
        buttonH
      )
    ) {

      if (
        group === "fruit"
      ) {

        selectedFruit =
          options[i][0];

      } else if (
        group === "basket"
      ) {

        selectedBasket =
          options[i][0];

      } else if (
        group === "season"
      ) {

        selectedSeason =
          options[i][0];


        createSeasonParticles();


        if (
          musicEnabled &&
          audioContext
        ) {

          restartSeasonMusic();
        }
      }


      savePreferences();

      return true;
    }
  }


  return false;
}


// ============================================================
// RESET CUSTOMIZATION
// ============================================================

function resetCustomization() {

  selectedFruit =
    "apple";


  selectedBasket =
    "classic";


  selectedSeason =
    "spring";


  savePreferences();

  createSeasonParticles();


  if (
    musicEnabled &&
    audioContext
  ) {

    restartSeasonMusic();
  }
}


// ============================================================
// SETTINGS SCREEN
// ============================================================

function getSettingsLayout() {

  let w =
    min(
      width * 0.88,
      720
    );


  let h =
    min(
      height * 0.82,
      620
    );


  return {
    x: width / 2,
    y: height / 2,
    w,
    h,
    top:
      height / 2 -
      h / 2
  };
}


function drawSettingsScreen() {

  let layout =
    getSettingsLayout();


  drawCard(
    layout.x,
    layout.y,
    layout.w,
    layout.h,
    26
  );


  fill(
    highVisibility
      ? 10
      : color(
          48,
          100,
          60
        )
  );


  textAlign(
    CENTER,
    CENTER
  );


  textStyle(BOLD);


  textSize(
    accessibleTextSize(
      layout.w * 0.055,
      28,
      highVisibility ? 44 : 38
    )
  );


  text(
    "Settings",
    layout.x,
    layout.top +
    layout.h * 0.11
  );


  fill(
    highVisibility
      ? 15
      : 90
  );


  textStyle(
    highVisibility
      ? BOLD
      : NORMAL
  );


  textSize(
    accessibleTextSize(
      layout.w * 0.025,
      14,
      highVisibility ? 20 : 17
    )
  );


  text(
    "Adjust sound and accessibility options.",
    layout.x,
    layout.top +
    layout.h * 0.18
  );


  let rowStart =
    layout.top +
    layout.h * 0.31;


  let rowGap =
    layout.h * 0.135;


  drawSettingRow(
    layout.x,
    rowStart,
    layout.w * 0.72,
    "Sound Effects",
    soundEnabled,
    "sound"
  );


  drawSettingRow(
    layout.x,
    rowStart +
    rowGap,
    layout.w * 0.72,
    "Seasonal Music",
    musicEnabled,
    "music"
  );


  drawSettingRow(
    layout.x,
    rowStart +
    rowGap * 2,
    layout.w * 0.72,
    "High Visibility",
    highVisibility,
    "visibility"
  );


  drawSettingRow(
    layout.x,
    rowStart +
    rowGap * 3,
    layout.w * 0.72,
    "Reduced Motion",
    reducedMotion,
    "motion"
  );


  drawMenuButton(
    layout.x,
    layout.top +
    layout.h * 0.89,
    constrain(
      layout.w * 0.30,
      160,
      210
    ),
    highVisibility
      ? 58
      : 52,
    "BACK",
    true
  );
}


function drawSettingRow(
  centerX,
  y,
  w,
  label,
  enabled,
  type
) {

  fill(
    highVisibility
      ? 255
      : color(
          247,
          250,
          247
        )
  );


  stroke(
    highVisibility
      ? 15
      : color(
          215,
          225,
          215
        )
  );


  strokeWeight(
    highVisibility
      ? 3
      : 2
  );


  rect(
    centerX,
    y,
    w,
    highVisibility
      ? 66
      : 58,
    14
  );


  noStroke();


  fill(
    highVisibility
      ? 10
      : 60
  );


  textAlign(
    LEFT,
    CENTER
  );


  textStyle(BOLD);


  textSize(
    accessibleTextSize(
      w * 0.035,
      14,
      highVisibility ? 20 : 17
    )
  );


  text(
    label,
    centerX -
    w * 0.43,
    y
  );


  drawToggle(
    centerX +
    w * 0.34,
    y,
    enabled
  );
}


function drawToggle(
  x,
  y,
  enabled
) {

  let w =
    highVisibility
      ? 82
      : 72;


  let h =
    highVisibility
      ? 38
      : 34;


  fill(
    enabled
      ? highVisibility
        ? color(
            0,
            75,
            150
          )
        : color(
            69,
            154,
            79
          )
      : 205
  );


  stroke(
    highVisibility
      ? 10
      : 165
  );


  strokeWeight(
    highVisibility
      ? 3
      : 2
  );


  rect(
    x,
    y,
    w,
    h,
    h / 2
  );


  noStroke();

  fill(255);


  let knobX =
    enabled
      ? x +
        w * 0.23
      : x -
        w * 0.23;


  ellipse(
    knobX,
    y,
    h * 0.72,
    h * 0.72
  );


  fill(
    highVisibility
      ? 10
      : 70
  );


  textAlign(
    CENTER,
    CENTER
  );


  textStyle(BOLD);


  textSize(
    highVisibility
      ? 11
      : 10
  );


  text(
    enabled
      ? "ON"
      : "OFF",
    x,
    y
  );
}


// ============================================================
// SETTINGS CLICK
// ============================================================

function handleSettingsClick(
  px,
  py
) {

  let layout =
    getSettingsLayout();


  let rowStart =
    layout.top +
    layout.h * 0.31;


  let rowGap =
    layout.h * 0.135;


  let rowW =
    layout.w * 0.72;


  let rowH =
    highVisibility
      ? 66
      : 58;


  if (
    pointInsideRectangle(
      px,
      py,
      layout.x,
      rowStart,
      rowW,
      rowH
    )
  ) {

    soundEnabled =
      !soundEnabled;


    savePreferences();

    return;
  }


  if (
    pointInsideRectangle(
      px,
      py,
      layout.x,
      rowStart +
      rowGap,
      rowW,
      rowH
    )
  ) {

    musicEnabled =
      !musicEnabled;


    savePreferences();


    if (musicEnabled) {

      initializeAudio();

      startSeasonMusic();

    } else {

      stopSeasonMusic();
    }


    return;
  }


  if (
    pointInsideRectangle(
      px,
      py,
      layout.x,
      rowStart +
      rowGap * 2,
      rowW,
      rowH
    )
  ) {

    highVisibility =
      !highVisibility;


    savePreferences();

    return;
  }


  if (
    pointInsideRectangle(
      px,
      py,
      layout.x,
      rowStart +
      rowGap * 3,
      rowW,
      rowH
    )
  ) {

    reducedMotion =
      !reducedMotion;


    savePreferences();

    return;
  }


  let backW =
    constrain(
      layout.w * 0.30,
      160,
      210
    );


  let backH =
    highVisibility
      ? 58
      : 52;


  if (
    pointInsideRectangle(
      px,
      py,
      layout.x,
      layout.top +
      layout.h * 0.89,
      backW,
      backH
    )
  ) {

    savePreferences();

    gameState =
      previousMenuState;
  }
}


// ============================================================
// START GAME
// ============================================================

function startGame() {

  createGame();

  gameState =
    "playing";


  overlayState =
    "none";


  initializeAudio();


  if (musicEnabled) {

    startSeasonMusic();
  }


  startTimer();
}


// ============================================================
// GAME SCREEN
// ============================================================

function drawGame() {

  drawHeader();

  drawPlant();

  // Basket back/handle first
  drawBasketBack();

  // Collected fruit goes behind front rim
  drawCollectedFruit();

  // Basket front drawn over collected fruit
  drawBasketFront();


  for (
    let fruit of apples
  ) {

    fruit.update();

    fruit.display();
  }


  drawProgressPanel();

  drawTimerPanel();

  drawDifficultyLabel();

  drawFeedback();

  drawGameControls();
}


// ============================================================
// HEADER
// ============================================================

function getHeaderHeight() {

  if (isNarrowScreen()) {

    return highVisibility
      ? 155
      : 140;
  }


  return highVisibility
    ? 125
    : 115;
}


function drawHeader() {

  let headerH =
    getHeaderHeight();


  fill(255);


  if (highVisibility) {

    stroke(15);

    strokeWeight(2);

  } else {

    noStroke();
  }


  rect(
    width / 2,
    headerH / 2,
    width,
    headerH
  );


  noStroke();


  fill(
    highVisibility
      ? 10
      : color(
          48,
          92,
          60
        )
  );


  textAlign(
    CENTER,
    CENTER
  );


  textStyle(BOLD);


  textSize(
    accessibleTextSize(
      min(
        width * 0.045,
        height * 0.05
      ),
      26,
      highVisibility ? 46 : 40
    )
  );


  text(
    "Harvest the Fruit",
    width / 2,
    30
  );


  fill(
    highVisibility
      ? 15
      : 80
  );


  textStyle(
    highVisibility
      ? BOLD
      : NORMAL
  );


  textSize(
    accessibleTextSize(
      width * 0.021,
      14,
      highVisibility ? 21 : 18
    )
  );


  text(
    "Drag each fruit into the basket.",
    width / 2,
    78,
    width * 0.70
  );
}


// ============================================================
// PLANT
// ============================================================

function drawPlant() {

  if (
    selectedFruit === "apple" ||
    selectedFruit === "orange"
  ) {

    drawFruitTree();

  } else if (
    selectedFruit === "strawberry"
  ) {

    drawStrawberryPlants();

  } else {

    drawBlueberryBush();
  }
}


// ============================================================
// TREE
// ============================================================

function drawFruitTree() {

  let dimensions =
    getTreeDimensions();


  let position =
    getTreePosition();


  let treeX =
    position.treeX;


  let treeY =
    position.treeY;


  let groundY =
    position.groundY;


  let trunkBottom =
    position.trunkBottom;


  let trunkTop =
    position.trunkTop;


  let canopyW =
    dimensions.canopyW;


  let canopyH =
    dimensions.canopyH;


  let trunkW =
    dimensions.trunkW;


  // Shadow
  noStroke();


  fill(
    0,
    0,
    0,
    highVisibility
      ? 55
      : 28
  );


  ellipse(
    treeX,
    groundY + 7,
    trunkW * 2.2,
    20
  );


  // Trunk
  stroke(
    highVisibility
      ? 35
      : 90,

    highVisibility
      ? 25
      : 55,

    highVisibility
      ? 15
      : 28
  );


  strokeWeight(
    highVisibility
      ? 6
      : 4
  );


  fill(
    145,
    92,
    45
  );


  beginShape();


  vertex(
    treeX -
    trunkW * 0.32,
    trunkTop
  );


  vertex(
    treeX -
    trunkW * 0.28,
    trunkBottom - 25
  );


  vertex(
    treeX -
    trunkW * 0.72,
    trunkBottom
  );


  vertex(
    treeX,
    trunkBottom - 4
  );


  vertex(
    treeX +
    trunkW * 0.72,
    trunkBottom
  );


  vertex(
    treeX +
    trunkW * 0.28,
    trunkBottom - 25
  );


  vertex(
    treeX +
    trunkW * 0.32,
    trunkTop
  );


  endShape(CLOSE);


  // Branches
  stroke(
    highVisibility
      ? color(
          55,
          35,
          20
        )
      : color(
          112,
          72,
          40
        )
  );


  strokeWeight(
    constrain(
      canopyH *
      (
        highVisibility
          ? 0.048
          : 0.038
      ),
      highVisibility ? 10 : 8,
      highVisibility ? 15 : 12
    )
  );


  line(
    treeX,
    trunkTop + 40,
    treeX -
    canopyW * 0.20,
    treeY -
    canopyH * 0.10
  );


  line(
    treeX,
    trunkTop + 40,
    treeX +
    canopyW * 0.20,
    treeY -
    canopyH * 0.10
  );


  line(
    treeX,
    trunkTop + 25,
    treeX,
    treeY -
    canopyH * 0.25
  );


  // Canopy color changes by season
  let darkLeaf;
  let midLeaf;
  let lightLeaf;


  if (
    selectedSeason === "fall"
  ) {

    darkLeaf =
      color(
        136,
        102,
        45
      );


    midLeaf =
      color(
        181,
        117,
        45
      );


    lightLeaf =
      color(
        207,
        142,
        52
      );

  } else if (
    selectedSeason === "winter"
  ) {

    darkLeaf =
      color(
        47,
        90,
        61
      );


    midLeaf =
      color(
        62,
        111,
        72
      );


    lightLeaf =
      color(
        77,
        128,
        82
      );

  } else {

    darkLeaf =
      color(
        52,
        126,
        66
      );


    midLeaf =
      color(
        72,
        151,
        76
      );


    lightLeaf =
      color(
        79,
        160,
        82
      );
  }


  if (highVisibility) {

    stroke(
      15,
      55,
      20
    );

    strokeWeight(4);

  } else {

    noStroke();
  }


  fill(darkLeaf);


  ellipse(
    treeX,
    treeY,
    canopyW,
    canopyH
  );


  fill(midLeaf);


  ellipse(
    treeX -
    canopyW * 0.25,
    treeY -
    canopyH * 0.05,
    canopyW * 0.50,
    canopyH * 0.72
  );


  ellipse(
    treeX +
    canopyW * 0.25,
    treeY -
    canopyH * 0.05,
    canopyW * 0.50,
    canopyH * 0.72
  );


  fill(lightLeaf);


  ellipse(
    treeX,
    treeY -
    canopyH * 0.27,
    canopyW * 0.48,
    canopyH * 0.62
  );


  ellipse(
    treeX -
    canopyW * 0.18,
    treeY -
    canopyH * 0.23,
    canopyW * 0.38,
    canopyH * 0.52
  );


  ellipse(
    treeX +
    canopyW * 0.18,
    treeY -
    canopyH * 0.23,
    canopyW * 0.38,
    canopyH * 0.52
  );


  // Snow caps
  if (
    selectedSeason === "winter" &&
    !highVisibility
  ) {

    noStroke();

    fill(
      245,
      250,
      250,
      220
    );


    ellipse(
      treeX,
      treeY -
      canopyH * 0.34,
      canopyW * 0.38,
      canopyH * 0.15
    );


    ellipse(
      treeX -
      canopyW * 0.25,
      treeY -
      canopyH * 0.15,
      canopyW * 0.25,
      canopyH * 0.11
    );


    ellipse(
      treeX +
      canopyW * 0.25,
      treeY -
      canopyH * 0.15,
      canopyW * 0.25,
      canopyH * 0.11
    );
  }


  noStroke();
}


// ============================================================
// STRAWBERRY PLANTS
// ============================================================

function drawStrawberryPlants() {

  let dimensions =
    getTreeDimensions();


  let tree =
    getTreePosition();


  let groundY =
    getGroundY();


  let centerX =
    tree.treeX;


  let bushW =
    dimensions.canopyW *
    0.90;


  // Ground shadow
  noStroke();

  fill(
    0,
    0,
    0,
    25
  );


  ellipse(
    centerX,
    groundY + 5,
    bushW * 0.85,
    22
  );


  let clusters = [
    [-0.28, -0.10, 0.48],
    [0.00, -0.16, 0.58],
    [0.29, -0.09, 0.48],
    [-0.13, -0.27, 0.42],
    [0.16, -0.26, 0.42]
  ];


  for (
    let c of clusters
  ) {

    let x =
      centerX +
      c[0] *
      bushW;


    let y =
      groundY +
      c[1] *
      dimensions.canopyH;


    let s =
      c[2] *
      dimensions.canopyH;


    stroke(
      highVisibility
        ? 15
        : color(
            42,
            100,
            40
          )
    );


    strokeWeight(
      highVisibility
        ? 4
        : 2
    );


    fill(
      selectedSeason === "fall"
        ? color(
            83,
            128,
            55
          )
        : color(
            62,
            145,
            65
          )
    );


    ellipse(
      x,
      y,
      s,
      s * 0.55
    );


    // Leaf lobes
    ellipse(
      x - s * 0.25,
      y - s * 0.05,
      s * 0.50,
      s * 0.40
    );


    ellipse(
      x + s * 0.25,
      y - s * 0.05,
      s * 0.50,
      s * 0.40
    );
  }


  // Small white flowers
  if (
    selectedSeason !== "winter"
  ) {

    for (
      let i = 0;
      i < 6;
      i++
    ) {

      drawSmallFlower(
        centerX -
        bushW * 0.35 +
        i *
        bushW * 0.14,
        groundY -
        dimensions.canopyH *
        (
          0.17 +
          (i % 2) *
          0.06
        ),
        0.55
      );
    }
  }
}


// ============================================================
// BLUEBERRY BUSH
// ============================================================

function drawBlueberryBush() {

  let dimensions =
    getTreeDimensions();


  let tree =
    getTreePosition();


  let groundY =
    getGroundY();


  let centerX =
    tree.treeX;


  let bushW =
    dimensions.canopyW *
    0.90;


  let bushH =
    dimensions.canopyH *
    0.56;


  noStroke();


  fill(
    0,
    0,
    0,
    25
  );


  ellipse(
    centerX,
    groundY + 5,
    bushW * 0.86,
    22
  );


  if (highVisibility) {

    stroke(
      15,
      55,
      20
    );

    strokeWeight(4);

  } else {

    noStroke();
  }


  let leafColor =
    selectedSeason === "fall"
      ? color(
          100,
          130,
          58
        )
      : color(
          55,
          135,
          68
        );


  fill(leafColor);


  ellipse(
    centerX,
    groundY -
    bushH * 0.42,
    bushW * 0.80,
    bushH
  );


  ellipse(
    centerX -
    bushW * 0.27,
    groundY -
    bushH * 0.30,
    bushW * 0.48,
    bushH * 0.70
  );


  ellipse(
    centerX +
    bushW * 0.27,
    groundY -
    bushH * 0.30,
    bushW * 0.48,
    bushH * 0.70
  );


  if (
    selectedSeason === "winter" &&
    !highVisibility
  ) {

    noStroke();

    fill(
      245,
      250,
      250,
      220
    );


    ellipse(
      centerX,
      groundY -
      bushH * 0.72,
      bushW * 0.48,
      bushH * 0.17
    );
  }
}


// ============================================================
// BASKET POSITION / DROP ZONES
// ============================================================

function getBasketTopY() {

  return (
    basket.y -
    basket.h * 0.25
  );
}


function appleOverBasket() {

  if (
    selectedApple === null
  ) {

    return false;
  }


  return isValidDropZone(
    selectedApple.x,
    selectedApple.y
  );
}


function isValidDropZone(
  x,
  y
) {

  // Directly over basket body
  let insideBody =
    x >
    basket.x -
    basket.w * 0.52 &&

    x <
    basket.x +
    basket.w * 0.52 &&

    y >
    basket.y -
    basket.h * 0.60 &&

    y <
    basket.y +
    basket.h * 0.55;


  // Above the basket opening
  let aboveOpening =
    x >
    basket.x -
    basket.w * 0.42 &&

    x <
    basket.x +
    basket.w * 0.42 &&

    y >
    basket.y -
    basket.h * 1.55 &&

    y <=
    basket.y -
    basket.h * 0.35;


  return (
    insideBody ||
    aboveOpening
  );
}


// ============================================================
// BASKET DRAWING
// ============================================================

function drawBasketBack() {

  let highlighted =
    appleOverBasket();


  let groundY =
    getGroundY();


  basket.y =
    groundY -
    basket.h / 2;


  // Shadow
  noStroke();


  fill(
    0,
    0,
    0,
    highVisibility
      ? 55
      : 25
  );


  ellipse(
    basket.x,
    groundY + 7,
    basket.w * 0.90,
    18
  );


  // Drop zone
  if (highlighted) {

    if (highVisibility) {

      fill(
        255,
        235,
        0,
        95
      );


      stroke(0);

      strokeWeight(6);

    } else {

      fill(
        105,
        205,
        115,
        65
      );


      stroke(
        55,
        150,
        70
      );


      strokeWeight(5);
    }


    ellipse(
      basket.x,
      basket.y -
      basket.h * 0.40,
      basket.w * 1.30,
      basket.h * 1.35
    );


    // Arrow from above
    fill(
      highVisibility
        ? 0
        : color(
            45,
            125,
            60
          )
    );


    noStroke();


    textAlign(
      CENTER,
      CENTER
    );


    textStyle(BOLD);


    textSize(
      accessibleTextSize(
        basket.w * 0.075,
        14,
        highVisibility ? 21 : 17
      )
    );


    text(
      "DROP HERE ↓",
      basket.x,
      basket.y -
      basket.h * 1.15
    );
  }


  drawBasketStyle(
    basket,
    highlighted,
    false,
    true
  );
}


function drawBasketFront() {

  drawBasketStyle(
    basket,
    appleOverBasket(),
    false,
    false
  );


  // Label
  noStroke();


  fill(
    highVisibility
      ? 5
      : appleOverBasket()
        ? color(
            45,
            130,
            60
          )
        : 50
  );


  textAlign(
    CENTER,
    CENTER
  );


  textStyle(BOLD);


  textSize(
    accessibleTextSize(
      basket.w * 0.075,
      14,
      highVisibility ? 21 : 17
    )
  );


  text(
    appleOverBasket()
      ? "DROP HERE"
      : "BASKET",

    basket.x,
    getGroundY() + 28
  );
}


// ============================================================
// BASKET STYLE
// ============================================================

function drawBasketStyle(
  b,
  highlighted,
  mini,
  drawBackOnly = false
) {

  let x =
    b.x;


  let y =
    b.y;


  let w =
    b.w;


  let h =
    b.h;


  let outline =
    highVisibility
      ? color(15)
      : color(
          100,
          60,
          30
        );


  let bodyColor;


  if (
    selectedBasket === "green"
  ) {

    bodyColor =
      color(
        91,
        157,
        87
      );

  } else if (
    selectedBasket === "red"
  ) {

    bodyColor =
      color(
        190,
        72,
        62
      );

  } else if (
    selectedBasket === "crate"
  ) {

    bodyColor =
      color(
        174,
        115,
        61
      );

  } else {

    bodyColor =
      color(
        207,
        148,
        78
      );
  }


  // Handle/back
  if (drawBackOnly) {

    noFill();


    stroke(outline);


    strokeWeight(
      mini
        ? 3
        : highVisibility
          ? 8
          : constrain(
              w * 0.035,
              6,
              8
            )
    );


    if (
      selectedBasket !== "crate"
    ) {

      arc(
        x,
        y -
        h * 0.30,
        w * 0.70,
        h * 1.15,
        PI,
        TWO_PI
      );
    }


    return;
  }


  // Body
  stroke(outline);


  strokeWeight(
    mini
      ? 2
      : highVisibility
        ? 6
        : 4
  );


  fill(bodyColor);


  if (
    selectedBasket === "crate"
  ) {

    rect(
      x,
      y + h * 0.08,
      w * 0.88,
      h * 0.72,
      6
    );


    // Crate boards
    stroke(
      highVisibility
        ? 25
        : color(
            120,
            75,
            38
          )
    );


    strokeWeight(
      mini
        ? 1.5
        : 3
    );


    line(
      x - w * 0.44,
      y - h * 0.03,
      x + w * 0.44,
      y - h * 0.03
    );


    line(
      x - w * 0.44,
      y + h * 0.18,
      x + w * 0.44,
      y + h * 0.18
    );


    line(
      x - w * 0.22,
      y - h * 0.27,
      x - w * 0.22,
      y + h * 0.44
    );


    line(
      x + w * 0.22,
      y - h * 0.27,
      x + w * 0.22,
      y + h * 0.44
    );

  } else {

    beginShape();


    vertex(
      x - w / 2,
      y - h * 0.25
    );


    vertex(
      x + w / 2,
      y - h * 0.25
    );


    vertex(
      x + w * 0.38,
      y + h / 2
    );


    vertex(
      x - w * 0.38,
      y + h / 2
    );


    endShape(CLOSE);


    // Weave
    stroke(
      highVisibility
        ? 40
        : color(
            140,
            85,
            40
          )
    );


    strokeWeight(
      mini
        ? 1
        : highVisibility
          ? 4
          : 2.5
    );


    for (
      let i = -2;
      i <= 2;
      i++
    ) {

      line(
        x +
        i *
        w * 0.13,
        y -
        h * 0.20,
        x +
        i *
        w * 0.10,
        y +
        h * 0.43
      );
    }


    for (
      let i = 0;
      i < 3;
      i++
    ) {

      let lineY =
        y -
        h * 0.03 +
        i *
        h * 0.18;


      line(
        x -
        w * 0.42,
        lineY,
        x +
        w * 0.42,
        lineY
      );
    }
  }


  // Flower decoration
  if (
    selectedBasket === "flower"
  ) {

    drawBasketFlower(
      x,
      y + h * 0.10,
      min(
        w,
        h
      ) *
      (
        mini
          ? 0.22
          : 0.28
      )
    );
  }


  // Rim drawn last
  stroke(outline);


  strokeWeight(
    mini
      ? 2
      : highVisibility
        ? 6
        : 4
  );


  fill(
    selectedBasket === "crate"
      ? color(
          151,
          91,
          45
        )
      : bodyColor
  );


  rect(
    x,
    y -
    h * 0.23,
    w * 0.98,
    h * 0.15,
    8
  );
}


function drawBasketFlower(
  x,
  y,
  size
) {

  push();

  translate(
    x,
    y
  );


  noStroke();

  fill(255);


  for (
    let i = 0;
    i < 8;
    i++
  ) {

    let angle =
      TWO_PI *
      i / 8;


    ellipse(
      cos(angle) *
      size * 0.38,
      sin(angle) *
      size * 0.38,
      size * 0.50,
      size * 0.27
    );
  }


  fill(
    244,
    186,
    54
  );


  ellipse(
    0,
    0,
    size * 0.50,
    size * 0.50
  );


  pop();
}


// ============================================================
// COLLECTED FRUIT INSIDE BASKET
// ============================================================

function drawCollectedFruit() {

  if (
    collectedCount === 0
  ) {

    return;
  }


  let positions = [

    [-0.27, -0.23],
    [0.00, -0.27],
    [0.27, -0.23],

    [-0.18, -0.13],
    [0.18, -0.13],

    [-0.33, -0.06],
    [0.00, -0.07],
    [0.33, -0.06],

    [-0.20, 0.02],
    [0.20, 0.02],

    [-0.07, -0.16],
    [0.08, -0.17]

  ];


  let size =
    min(
      getAppleSize() * 0.52,
      basket.h * 0.31
    );


  for (
    let i = 0;
    i < collectedCount;
    i++
  ) {

    let p =
      positions[i];


    let fruitX =
      basket.x +
      p[0] *
      basket.w;


    let fruitY =
      basket.y +
      p[1] *
      basket.h;


    drawFruitShape(
      fruitX,
      fruitY,
      size,
      selectedFruit,
      true
    );
  }
}


// ============================================================
// FRUIT CLASS
// ============================================================

class Fruit {

  constructor(
    x,
    y,
    size,
    number
  ) {

    this.x = x;
    this.y = y;

    this.homeX = x;
    this.homeY = y;

    this.size = size;
    this.number = number;

    this.dragging = false;
    this.collected = false;

    this.offsetX = 0;
    this.offsetY = 0;

    this.falling = false;
    this.velocityY = 0;

    this.gravity =
      constrain(
        height * 0.0009,
        0.55,
        0.85
      );

    this.onGround = false;

    this.missedHighlightTimer = 0;

    this.successAnimating = false;
    this.animationProgress = 0;

    this.fallingIntoBasket = false;
    this.basketFallTargetY = 0;
  }


  update() {

    // Missed fruit falling to ground
    if (this.falling) {

      this.velocityY +=
        this.gravity;


      this.y +=
        this.velocityY;


      let fruitBottom =
        this.y +
        this.size * 0.42;


      if (
        fruitBottom >=
        getGroundY()
      ) {

        this.y =
          getGroundY() -
          this.size * 0.42;


        this.velocityY = 0;

        this.falling = false;

        this.onGround = true;

        this.missedHighlightTimer =
          300;


        this.moveAwayFromBasketIfNeeded();
      }
    }


    // Fruit falling down into basket
    if (
      this.fallingIntoBasket
    ) {

      this.velocityY +=
        this.gravity * 0.75;


      this.y +=
        this.velocityY;


      if (
        this.y >=
        this.basketFallTargetY
      ) {

        this.fallingIntoBasket =
          false;


        this.successAnimating =
          true;


        this.animationProgress =
          0;
      }
    }


    if (
      this.missedHighlightTimer >
      0
    ) {

      this.missedHighlightTimer--;
    }


    if (
      this.successAnimating
    ) {

      this.animationProgress +=
        reducedMotion
          ? 0.30
          : 0.12;


      if (
        this.animationProgress >= 1
      ) {

        this.successAnimating =
          false;


        this.collected =
          true;


        this.animationProgress =
          0;
      }
    }
  }


  moveAwayFromBasketIfNeeded() {

    let safeDistance =
      basket.w * 0.72;


    let distanceFromBasket =
      abs(
        this.x -
        basket.x
      );


    if (
      distanceFromBasket <
      safeDistance
    ) {

      let moveLeft =
        basket.x >
        width * 0.62;


      if (moveLeft) {

        this.x =
          basket.x -
          safeDistance -
          this.size * 0.70;

      } else {

        this.x =
          basket.x +
          safeDistance +
          this.size * 0.70;
      }


      this.x =
        constrain(
          this.x,
          this.size,
          width -
          this.size
        );
    }
  }


  display() {

    if (
      this.collected &&
      !this.successAnimating
    ) {

      return;
    }


    push();


    translate(
      this.x,
      this.y
    );


    let scaleAmount = 1;


    if (this.dragging) {

      scaleAmount =
        1.10;
    }


    if (
      this.successAnimating
    ) {

      scaleAmount =
        lerp(
          1.05,
          0.15,
          this.animationProgress
        );
    }


    scale(
      scaleAmount
    );


    // Ground retry highlight
    if (
      this.onGround &&
      this.missedHighlightTimer >
      0
    ) {

      let pulse =
        reducedMotion
          ? 1
          : 1 +
            sin(
              frameCount *
              0.12
            ) *
            0.08;


      noFill();


      stroke(
        highVisibility
          ? 0
          : color(
              255,
              195,
              50
            )
      );


      strokeWeight(
        highVisibility
          ? 5
          : 4
      );


      ellipse(
        0,
        0,
        this.size *
        1.55 *
        pulse,
        this.size *
        1.55 *
        pulse
      );


      noStroke();


      fill(
        highVisibility
          ? 10
          : color(
              130,
              80,
              20
            )
      );


      textAlign(
        CENTER,
        BOTTOM
      );


      textStyle(BOLD);


      textSize(
        accessibleTextSize(
          this.size * 0.24,
          10,
          highVisibility ? 16 : 13
        )
      );


      text(
        "Pick me up!",
        0,
        -this.size * 0.85
      );
    }


    drawFruitShape(
      0,
      0,
      this.size,
      selectedFruit,
      false
    );


    pop();
  }


  contains(
    px,
    py
  ) {

    if (
      this.falling ||
      this.fallingIntoBasket ||
      this.successAnimating ||
      this.collected
    ) {

      return false;
    }


    let d =
      dist(
        px,
        py,
        this.x,
        this.y
      );


    return (
      d <
      this.size *
      (
        highVisibility
          ? 1.05
          : 0.90
      )
    );
  }


  startDrag(
    px,
    py
  ) {

    if (
      this.falling ||
      this.fallingIntoBasket ||
      this.successAnimating ||
      this.collected
    ) {

      return;
    }


    this.dragging = true;

    this.onGround = false;

    this.missedHighlightTimer = 0;

    this.velocityY = 0;


    this.offsetX =
      this.x - px;


    this.offsetY =
      this.y - py;
  }


  drag(
    px,
    py
  ) {

    if (
      !this.dragging
    ) {

      return;
    }


    this.x =
      px +
      this.offsetX;


    this.y =
      py +
      this.offsetY;


    let margin =
      this.size * 0.50;


    this.x =
      constrain(
        this.x,
        margin,
        width -
        margin
      );


    this.y =
      constrain(
        this.y,
        getHeaderHeight() +
        margin,
        getGroundY() -
        margin
      );
  }


  release() {

    if (
      !this.dragging
    ) {

      return;
    }


    this.dragging = false;


    if (
      isValidDropZone(
        this.x,
        this.y
      )
    ) {

      collectedCount++;


      this.falling = false;

      this.onGround = false;


      // If fruit is above basket,
      // visibly fall down into it.
      if (
        this.y <
        getBasketTopY()
      ) {

        this.fallingIntoBasket =
          true;


        this.velocityY =
          0;


        this.x =
          constrain(
            this.x,
            basket.x -
            basket.w * 0.30,
            basket.x +
            basket.w * 0.30
          );


        this.basketFallTargetY =
          basket.y -
          basket.h * 0.16;

      } else {

        this.successAnimating =
          true;


        this.animationProgress =
          0;
      }


      showFeedback(
        "Great job! Fruit collected!",
        "success"
      );


      playSuccessSound();


      if (
        navigator.vibrate
      ) {

        navigator.vibrate(80);
      }


      checkGameComplete();

    } else {

      unsuccessfulDrops++;


      this.falling = true;

      this.onGround = false;

      this.velocityY = 0;


      showFeedback(
        "Almost! Pick up the fruit from the grass and try again.",
        "retry"
      );


      playRetrySound();


      if (
        navigator.vibrate
      ) {

        navigator.vibrate(
          [
            40,
            40,
            40
          ]
        );
      }
    }
  }
}


// ============================================================
// DRAW FRUIT
// ============================================================

function drawFruitShape(
  x,
  y,
  size,
  fruitType,
  small
) {

  push();

  translate(
    x,
    y
  );


  let outlineWeight =
    highVisibility
      ? max(
          3,
          size * 0.07
        )
      : max(
          1.5,
          size * 0.035
        );


  if (
    fruitType === "orange"
  ) {

    stroke(
      highVisibility
        ? 10
        : color(
            170,
            75,
            15
          )
    );


    strokeWeight(
      outlineWeight
    );


    fill(
      highVisibility
        ? color(
            255,
            135,
            0
          )
        : color(
            242,
            137,
            35
          )
    );


    ellipse(
      0,
      0,
      size * 0.80,
      size * 0.78
    );


    // Orange texture
    if (
      !small &&
      !highVisibility
    ) {

      noStroke();

      fill(
        255,
        180,
        70,
        120
      );


      ellipse(
        -size * 0.16,
        -size * 0.12,
        size * 0.10,
        size * 0.10
      );
    }


    stroke(
      75,
      55,
      20
    );


    strokeWeight(
      max(
        2,
        size * 0.04
      )
    );


    line(
      0,
      -size * 0.34,
      size * 0.03,
      -size * 0.48
    );


    noStroke();


    fill(
      highVisibility
        ? color(
            0,
            85,
            15
          )
        : color(
            40,
            125,
            45
          )
    );


    ellipse(
      size * 0.12,
      -size * 0.40,
      size * 0.25,
      size * 0.12
    );

  } else if (
    fruitType === "strawberry"
  ) {

    stroke(
      highVisibility
        ? 5
        : color(
            145,
            25,
            25
          )
    );


    strokeWeight(
      outlineWeight
    );


    fill(
      highVisibility
        ? color(
            255,
            25,
            35
          )
        : color(
            225,
            50,
            55
          )
    );


    beginShape();


    vertex(
      -size * 0.34,
      -size * 0.22
    );


    bezierVertex(
      -size * 0.40,
      size * 0.12,
      -size * 0.12,
      size * 0.45,
      0,
      size * 0.52
    );


    bezierVertex(
      size * 0.12,
      size * 0.45,
      size * 0.40,
      size * 0.12,
      size * 0.34,
      -size * 0.22
    );


    bezierVertex(
      size * 0.18,
      -size * 0.40,
      -size * 0.18,
      -size * 0.40,
      -size * 0.34,
      -size * 0.22
    );


    endShape(CLOSE);


    // Leaves
    noStroke();


    fill(
      highVisibility
        ? color(
            0,
            90,
            20
          )
        : color(
            45,
            135,
            55
          )
    );


    for (
      let i = 0;
      i < 5;
      i++
    ) {

      let angle =
        TWO_PI *
        i / 5;


      ellipse(
        cos(angle) *
        size * 0.16,
        -size * 0.30 +
        sin(angle) *
        size * 0.07,
        size * 0.28,
        size * 0.13
      );
    }


    if (
      !small
    ) {

      noStroke();

      fill(
        255,
        220,
        110
      );


      let seeds = [
        [-0.16, 0.02],
        [0.13, 0.00],
        [-0.08, 0.20],
        [0.08, 0.25],
        [0.00, 0.38]
      ];


      for (
        let s of seeds
      ) {

        ellipse(
          s[0] * size,
          s[1] * size,
          size * 0.05,
          size * 0.075
        );
      }
    }

  } else if (
    fruitType === "blueberry"
  ) {

    stroke(
      highVisibility
        ? 5
        : color(
            35,
            45,
            100
          )
    );


    strokeWeight(
      outlineWeight
    );


    fill(
      highVisibility
        ? color(
            40,
            75,
            210
          )
        : color(
            70,
            92,
            180
          )
    );


    ellipse(
      0,
      0,
      size * 0.82,
      size * 0.82
    );


    noStroke();


    fill(
      210,
      220,
      255,
      160
    );


    ellipse(
      -size * 0.15,
      -size * 0.15,
      size * 0.16,
      size * 0.16
    );


    fill(
      highVisibility
        ? 5
        : color(
            40,
            55,
            100
          )
    );


    beginShape();


    for (
      let i = 0;
      i < 5;
      i++
    ) {

      let angle =
        -HALF_PI +
        TWO_PI *
        i / 5;


      vertex(
        cos(angle) *
        size * 0.12,
        -size * 0.31 +
        sin(angle) *
        size * 0.12
      );
    }


    endShape(CLOSE);

  } else {

    // APPLE
    stroke(
      highVisibility
        ? 5
        : color(
            120,
            20,
            20
          )
    );


    strokeWeight(
      outlineWeight
    );


    fill(
      highVisibility
        ? color(
            255,
            25,
            25
          )
        : color(
            225,
            48,
            45
          )
    );


    ellipse(
      -size * 0.12,
      0,
      size * 0.58,
      size * 0.75
    );


    ellipse(
      size * 0.12,
      0,
      size * 0.58,
      size * 0.75
    );


    noStroke();


    fill(
      255,
      highVisibility ? 210 : 150,
      highVisibility ? 210 : 140,
      210
    );


    ellipse(
      -size * 0.17,
      -size * 0.12,
      size * 0.12,
      size * 0.18
    );


    stroke(
      highVisibility
        ? 5
        : color(
            80,
            50,
            25
          )
    );


    strokeWeight(
      max(
        2,
        size * 0.045
      )
    );


    line(
      0,
      -size * 0.34,
      size * 0.04,
      -size * 0.50
    );


    noStroke();


    fill(
      highVisibility
        ? color(
            0,
            85,
            15
          )
        : color(
            30,
            120,
            40
          )
    );


    ellipse(
      size * 0.13,
      -size * 0.43,
      size * 0.26,
      size * 0.12
    );
  }


  pop();
}


// ============================================================
// SIDE PANEL LAYOUT
// ============================================================

function getSidePanelLayout() {

  let sidePadding =
    constrain(
      width * 0.018,
      10,
      24
    );


  let panelW =
    constrain(
      width * 0.21,
      165,
      225
    );


  panelW =
    min(
      panelW,
      width * 0.27
    );


  let x =
    width -
    panelW / 2 -
    sidePadding;


  let headerBottom =
    getHeaderHeight();


  return {
    x,
    panelW,

    progressY:
      headerBottom + 78,

    timerY:
      headerBottom + 215,

    difficultyY:
      headerBottom + 295
  };
}


// ============================================================
// PROGRESS PANEL
// ============================================================

function drawProgressPanel() {

  let layout =
    getSidePanelLayout();


  let panelW =
    layout.panelW;


  let panelH =
    highVisibility
      ? 130
      : 120;


  let x =
    layout.x;


  let y =
    layout.progressY;


  drawCard(
    x,
    y,
    panelW,
    panelH,
    18
  );


  fill(
    highVisibility
      ? 10
      : 65
  );


  textAlign(
    CENTER,
    CENTER
  );


  textStyle(BOLD);


  textSize(
    accessibleTextSize(
      panelW * 0.08,
      14,
      highVisibility ? 21 : 18
    )
  );


  text(
    "Fruit Collected",
    x,
    y -
    panelH * 0.28
  );


  let total =
    getTotalApples();


  fill(
    highVisibility
      ? color(
          0,
          65,
          140
        )
      : color(
          55,
          125,
          67
        )
  );


  textSize(
    accessibleTextSize(
      panelW * 0.13,
      23,
      highVisibility ? 34 : 29
    )
  );


  text(
    collectedCount +
    " / " +
    total,
    x,
    y - 1
  );


  let barW =
    panelW * 0.74;


  let barH =
    highVisibility
      ? 17
      : 14;


  fill(
    highVisibility
      ? 245
      : 220
  );


  if (highVisibility) {

    stroke(15);

    strokeWeight(2);

  } else {

    noStroke();
  }


  rect(
    x,
    y +
    panelH * 0.30,
    barW,
    barH,
    8
  );


  let progress =
    collectedCount /
    total;


  if (
    progress >
    0
  ) {

    rectMode(CORNER);

    noStroke();


    fill(
      highVisibility
        ? color(
            0,
            85,
            180
          )
        : color(
            76,
            160,
            80
          )
    );


    rect(
      x -
      barW / 2,
      y +
      panelH * 0.30 -
      barH / 2,
      barW *
      progress,
      barH,
      8
    );


    rectMode(CENTER);
  }
}


// ============================================================
// TIMER PANEL
// ============================================================

function drawTimerPanel() {

  let layout =
    getSidePanelLayout();


  let panelW =
    layout.panelW;


  let panelH =
    highVisibility
      ? 112
      : 100;


  let x =
    layout.x;


  let y =
    layout.timerY;


  drawCard(
    x,
    y,
    panelW,
    panelH,
    16
  );


  fill(
    highVisibility
      ? 10
      : 70
  );


  textAlign(
    CENTER,
    CENTER
  );


  textStyle(BOLD);


  textSize(
    accessibleTextSize(
      panelW * 0.065,
      12,
      highVisibility ? 19 : 15
    )
  );


  text(
    "Time",
    x,
    y -
    panelH * 0.28
  );


  fill(
    highVisibility
      ? color(
          0,
          65,
          140
        )
      : color(
          55,
          125,
          67
        )
  );


  textSize(
    accessibleTextSize(
      panelW * 0.13,
      22,
      highVisibility ? 34 : 29
    )
  );


  text(
    formatTime(
      getCurrentTime()
    ),
    x,
    y
  );


  fill(
    highVisibility
      ? 10
      : 90
  );


  textStyle(
    highVisibility
      ? BOLD
      : NORMAL
  );


  textSize(
    accessibleTextSize(
      panelW * 0.06,
      11,
      highVisibility ? 17 : 14
    )
  );


  let best =
    bestTimes[
      difficulty
    ];


  text(
    best === null
      ? "Best: --:--.-"
      : "Best: " +
        formatTime(best),
    x,
    y +
    panelH * 0.30
  );
}


// ============================================================
// DIFFICULTY PILL
// ============================================================

function drawDifficultyLabel() {

  let layout =
    getSidePanelLayout();


  let label =
    capitalize(difficulty) +
    "  •  " +
    getTotalApples() +
    " fruit";


  let pillW =
    constrain(
      layout.panelW * 0.78,
      135,
      180
    );


  let pillH =
    highVisibility
      ? 42
      : 36;


  fill(255);


  if (highVisibility) {

    stroke(15);

    strokeWeight(3);

  } else {

    noStroke();
  }


  rect(
    layout.x,
    layout.difficultyY,
    pillW,
    pillH,
    pillH / 2
  );


  noStroke();


  fill(
    highVisibility
      ? 10
      : 70
  );


  textAlign(
    CENTER,
    CENTER
  );


  textStyle(BOLD);


  textSize(
    accessibleTextSize(
      pillW * 0.075,
      11,
      highVisibility ? 16 : 14
    )
  );


  text(
    label,
    layout.x,
    layout.difficultyY
  );
}


// ============================================================
// GAME CONTROLS
// ============================================================

function getGameControlLayout() {

  let gap =
    constrain(
      width * 0.014,
      8,
      14
    );


  // NARROW SCREEN
  if (isNarrowScreen()) {

    let buttonW =
      constrain(
        (
          width -
          24 -
          gap * 3
        ) / 4,
        85,
        145
      );


    let totalW =
      buttonW * 4 +
      gap * 3;


    let firstX =
      width / 2 -
      totalW / 2 +
      buttonW / 2;


    return {

      y:
        highVisibility
          ? 130
          : 115,

      buttonW: buttonW,

      buttonH:
        highVisibility
          ? 48
          : 42,

      backX:
        firstX,

      pauseX:
        firstX +
        (
          buttonW +
          gap
        ),

      helpX:
        firstX +
        (
          buttonW +
          gap
        ) * 2,

      settingsX:
        firstX +
        (
          buttonW +
          gap
        ) * 3
    };
  }


  // FULL / WIDE SCREEN
  let buttonW =
    highVisibility
      ? 145
      : 130;


  let totalW =
    buttonW * 4 +
    gap * 3;


  let firstX =
    width / 2 -
    totalW / 2 +
    buttonW / 2;


  return {

    y:
      highVisibility
        ? 112
        : 105,

    buttonW: buttonW,

    buttonH:
      highVisibility
        ? 46
        : 42,

    backX:
      firstX,

    pauseX:
      firstX +
      buttonW +
      gap,

    helpX:
      firstX +
      (
        buttonW +
        gap
      ) * 2,

    settingsX:
      firstX +
      (
        buttonW +
        gap
      ) * 3
  };
}


function drawGameControls() {

  let layout =
    getGameControlLayout();


  drawSmallControlButton(
    layout.backX,
    layout.y,
    layout.buttonW,
    layout.buttonH,
    "← Back",
    false
  );


  drawSmallControlButton(
    layout.pauseX,
    layout.y,
    layout.buttonW,
    layout.buttonH,
    "Pause",
    false
  );


  drawSmallControlButton(
    layout.helpX,
    layout.y,
    layout.buttonW,
    layout.buttonH,
    "Instructions",
    false
  );


  drawSmallControlButton(
    layout.settingsX,
    layout.y,
    layout.buttonW,
    layout.buttonH,
    "Settings",
    false
  );
}


function drawSmallControlButton(
  x,
  y,
  w,
  h,
  label,
  active
) {

  fill(
    active
      ? highVisibility
        ? color(
            0,
            75,
            150
          )
        : color(
            69,
            154,
            79
          )
      : highVisibility
        ? 255
        : 235
  );


  if (highVisibility) {

    stroke(15);

    strokeWeight(3);

  } else {

    noStroke();
  }


  rect(
    x,
    y,
    w,
    h,
    9
  );


  noStroke();


  fill(
    active
      ? 255
      : highVisibility
        ? 10
        : 70
  );


  textAlign(
    CENTER,
    CENTER
  );


  textStyle(BOLD);


  textSize(
    accessibleTextSize(
      w * 0.105,
      10,
      highVisibility ? 14 : 12
    )
  );


  text(
    label,
    x,
    y,
    w * 0.92
  );
}


// ============================================================
// CONTROL HIT TESTS
// ============================================================

function pointInsideGameControl(
  px,
  py,
  control
) {

  let layout =
    getGameControlLayout();


  return pointInsideRectangle(
    px,
    py,
    layout[control],
    layout.y,
    layout.buttonW,
    layout.buttonH
  );
}


// ============================================================
// FEEDBACK
// ============================================================

function showFeedback(
  message,
  type
) {

  feedbackMessage =
    message;


  feedbackType =
    type;


  feedbackTimer =
    type === "retry"
      ? 300
      : 120;
}


function drawFeedback() {

  if (
    feedbackTimer <= 0
  ) {

    return;
  }


  feedbackTimer--;


  let boxW =
    min(
      width *
      (
        highVisibility
          ? 0.60
          : 0.52
      ),
      highVisibility
        ? 590
        : 500
    );


  let boxH =
    highVisibility
      ? 76
      : 58;


  let x =
    width / 2;


  let y =
    getHeaderHeight() +
    (
      highVisibility
        ? 42
        : 30
    );


  if (
    feedbackType === "success"
  ) {

    fill(
      highVisibility
        ? color(
            235,
            255,
            235
          )
        : color(
            225,
            245,
            228
          )
    );

  } else {

    fill(
      highVisibility
        ? color(
            255,
            245,
            195
          )
        : color(
            255,
            235,
            225
          )
    );
  }


  if (highVisibility) {

    stroke(10);

    strokeWeight(4);

  } else {

    noStroke();
  }


  rect(
    x,
    y,
    boxW,
    boxH,
    15
  );


  noStroke();


  fill(
    highVisibility
      ? 5
      : feedbackType ===
        "success"
        ? color(
            35,
            110,
            50
          )
        : color(
            155,
            55,
            35
          )
  );


  textAlign(
    CENTER,
    CENTER
  );


  textStyle(BOLD);


  textSize(
    accessibleTextSize(
      boxW * 0.035,
      13,
      highVisibility ? 21 : 17
    )
  );


  let prefix = "";


  if (highVisibility) {

    prefix =
      feedbackType ===
      "success"
        ? "✓ "
        : "TRY AGAIN: ";
  }


  text(
    prefix +
    feedbackMessage,
    x,
    y,
    boxW * 0.90
  );
}


// ============================================================
// TIMER
// ============================================================

function startTimer() {

  elapsedTime = 0;

  timerStartTime =
    millis();

  timerRunning = true;
}


function pauseTimer() {

  if (
    !timerRunning
  ) {

    return;
  }


  elapsedTime =
    millis() -
    timerStartTime;


  timerRunning = false;
}


function resumeTimer() {

  if (
    timerRunning
  ) {

    return;
  }


  timerStartTime =
    millis() -
    elapsedTime;


  timerRunning = true;
}


function stopTimer() {

  if (
    !timerRunning
  ) {

    return;
  }


  elapsedTime =
    millis() -
    timerStartTime;


  timerRunning = false;
}


function getCurrentTime() {

  if (
    timerRunning
  ) {

    return (
      millis() -
      timerStartTime
    );
  }


  return elapsedTime;
}


function formatTime(
  milliseconds
) {

  if (
    milliseconds === null ||
    milliseconds === undefined
  ) {

    return "--:--.-";
  }


  let totalSeconds =
    milliseconds / 1000;


  let minutes =
    floor(
      totalSeconds / 60
    );


  let seconds =
    floor(
      totalSeconds % 60
    );


  let tenths =
    floor(
      (
        milliseconds %
        1000
      ) /
      100
    );


  return (
    nf(
      minutes,
      2
    ) +
    ":" +
    nf(
      seconds,
      2
    ) +
    "." +
    tenths
  );
}


// ============================================================
// BEST TIMES
// ============================================================

function loadBestTimes() {

  try {

    let saved =
      localStorage.getItem(
        "harvestFruitBestTimes"
      );


    if (saved) {

      let parsed =
        JSON.parse(saved);


      if (
        parsed.easy !==
        undefined
      ) {

        bestTimes.easy =
          parsed.easy;
      }


      if (
        parsed.medium !==
        undefined
      ) {

        bestTimes.medium =
          parsed.medium;
      }


      if (
        parsed.hard !==
        undefined
      ) {

        bestTimes.hard =
          parsed.hard;
      }
    }

  } catch (error) {

    console.log(
      "Best times could not be loaded."
    );
  }
}


function saveBestTimes() {

  try {

    localStorage.setItem(
      "harvestFruitBestTimes",
      JSON.stringify(
        bestTimes
      )
    );

  } catch (error) {

    console.log(
      "Best times could not be saved."
    );
  }
}


// ============================================================
// PREFERENCES
// ============================================================

function loadPreferences() {

  try {

    let saved =
      localStorage.getItem(
        "harvestFruitPreferences"
      );


    if (!saved) {

      return;
    }


    let p =
      JSON.parse(saved);


    if (p.fruit) {

      selectedFruit =
        p.fruit;
    }


    if (p.basket) {

      selectedBasket =
        p.basket;
    }


    if (p.season) {

      selectedSeason =
        p.season;
    }


    if (
      typeof p.soundEnabled ===
      "boolean"
    ) {

      soundEnabled =
        p.soundEnabled;
    }


    if (
      typeof p.musicEnabled ===
      "boolean"
    ) {

      musicEnabled =
        p.musicEnabled;
    }


    if (
      typeof p.highVisibility ===
      "boolean"
    ) {

      highVisibility =
        p.highVisibility;
    }


    if (
      typeof p.reducedMotion ===
      "boolean"
    ) {

      reducedMotion =
        p.reducedMotion;
    }

  } catch (error) {

    console.log(
      "Preferences could not be loaded."
    );
  }
}


function savePreferences() {

  try {

    let preferences = {
      fruit:
        selectedFruit,

      basket:
        selectedBasket,

      season:
        selectedSeason,

      soundEnabled,
      musicEnabled,
      highVisibility,
      reducedMotion
    };


    localStorage.setItem(
      "harvestFruitPreferences",
      JSON.stringify(
        preferences
      )
    );

  } catch (error) {

    console.log(
      "Preferences could not be saved."
    );
  }
}


// ============================================================
// AUDIO INITIALIZATION
// ============================================================

function initializeAudio() {

  if (
    audioContext === null
  ) {

    try {

      audioContext =
        new (
          window.AudioContext ||
          window.webkitAudioContext
        )();

    } catch (error) {

      return;
    }
  }


  if (
    audioContext &&
    audioContext.state ===
    "suspended"
  ) {

    audioContext.resume();
  }
}


// ============================================================
// SOUND EFFECT TONE
// ============================================================

function playTone(
  frequency,
  duration,
  volume,
  type = "sine"
) {

  if (
    !soundEnabled
  ) {

    return;
  }


  playRawTone(
    frequency,
    duration,
    volume,
    type
  );
}


function playRawTone(
  frequency,
  duration,
  volume,
  type = "sine"
) {

  try {

    initializeAudio();


    if (
      !audioContext
    ) {

      return;
    }


    let oscillator =
      audioContext.createOscillator();


    let gain =
      audioContext.createGain();


    oscillator.connect(
      gain
    );


    gain.connect(
      audioContext.destination
    );


    oscillator.type =
      type;


    oscillator.frequency.value =
      frequency;


    gain.gain.setValueAtTime(
      volume,
      audioContext.currentTime
    );


    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime +
      duration
    );


    oscillator.start();


    oscillator.stop(
      audioContext.currentTime +
      duration
    );

  } catch (error) {

    // Continue without audio.
  }
}


// ============================================================
// SOUND EFFECTS
// ============================================================

function playSuccessSound() {

  if (
    !soundEnabled
  ) {

    return;
  }


  playTone(
    523,
    0.15,
    0.08
  );


  setTimeout(
    function () {

      playTone(
        659,
        0.18,
        0.08
      );

    },
    100
  );
}


function playRetrySound() {

  if (
    !soundEnabled
  ) {

    return;
  }


  playTone(
    330,
    0.16,
    0.055
  );


  setTimeout(
    function () {

      playTone(
        250,
        0.20,
        0.05
      );

    },
    130
  );
}


function playCompletionSound() {

  if (
    !soundEnabled
  ) {

    return;
  }


  playTone(
    523,
    0.15,
    0.07
  );


  setTimeout(
    function () {

      playTone(
        659,
        0.15,
        0.07
      );

    },
    120
  );


  setTimeout(
    function () {

      playTone(
        784,
        0.25,
        0.08
      );

    },
    240
  );
}


// ============================================================
// SEASONAL MUSIC
// ============================================================

function getSeasonMelody() {

  if (
    selectedSeason === "summer"
  ) {

    return {
      notes: [
        392,
        440,
        523,
        440,
        659,
        523,
        440,
        392
      ],
      duration: 0.30,
      interval: 430,
      type: "triangle",
      volume: 0.018
    };

  }


  if (
    selectedSeason === "fall"
  ) {

    return {
      notes: [
        330,
        392,
        440,
        392,
        349,
        330,
        294,
        330
      ],
      duration: 0.42,
      interval: 560,
      type: "sine",
      volume: 0.017
    };

  }


  if (
    selectedSeason === "winter"
  ) {

    return {
      notes: [
        523,
        659,
        784,
        659,
        587,
        698,
        659,
        523
      ],
      duration: 0.50,
      interval: 650,
      type: "sine",
      volume: 0.014
    };

  }


  // Spring
  return {
    notes: [
      523,
      587,
      659,
      784,
      659,
      587,
      523,
      659
    ],
    duration: 0.34,
    interval: 480,
    type: "triangle",
    volume: 0.016
  };
}


function startSeasonMusic() {

  if (
    !musicEnabled
  ) {

    return;
  }


  initializeAudio();


  if (
    !audioContext
  ) {

    return;
  }


  stopSeasonMusic();


  musicStep = 0;


  playNextMusicNote();


  let melody =
    getSeasonMelody();


  musicTimer =
    setInterval(
      playNextMusicNote,
      melody.interval
    );
}


function playNextMusicNote() {

  if (
    !musicEnabled ||
    gameState !== "playing"
  ) {

    return;
  }


  let melody =
    getSeasonMelody();


  let frequency =
    melody.notes[
      musicStep %
      melody.notes.length
    ];


  playRawTone(
    frequency,
    melody.duration,
    melody.volume,
    melody.type
  );


  musicStep++;
}


function stopSeasonMusic() {

  if (
    musicTimer !== null
  ) {

    clearInterval(
      musicTimer
    );


    musicTimer = null;
  }
}


function restartSeasonMusic() {

  stopSeasonMusic();


  if (
    musicEnabled &&
    gameState === "playing"
  ) {

    startSeasonMusic();
  }
}


// ============================================================
// GAME COMPLETE
// ============================================================

function checkGameComplete() {

  if (
    collectedCount >=
    getTotalApples()
  ) {

    stopTimer();

    stopSeasonMusic();


    let previousBest =
      bestTimes[
        difficulty
      ];


    if (
      previousBest === null ||
      elapsedTime <
      previousBest
    ) {

      bestTimes[
        difficulty
      ] =
        elapsedTime;


      saveBestTimes();
    }


    playCompletionSound();


    setTimeout(
      function () {

        if (
          gameState ===
          "playing"
        ) {

          gameState =
            "complete";


          overlayState =
            "none";
        }

      },
      700
    );
  }
}


// ============================================================
// OVERLAY HELPERS
// ============================================================

function drawOverlayBackground() {

  noStroke();


  fill(
    0,
    0,
    0,
    highVisibility
      ? 150
      : 110
  );


  rect(
    width / 2,
    height / 2,
    width,
    height
  );
}


function drawOverlayCard(
  x,
  y,
  w,
  h
) {

  drawCard(
    x,
    y,
    w,
    h,
    22
  );
}


// ============================================================
// HELP OVERLAY
// ============================================================

function getHelpOverlayLayout() {

  let w =
    min(
      width * 0.88,
      650
    );


  let h =
    min(
      height * 0.68,
      highVisibility
        ? 470
        : 430
    );


  h =
    min(
      h,
      height - 44
    );


  return {
    centerX:
      width / 2,

    centerY:
      height / 2,

    w,
    h,

    top:
      height / 2 -
      h / 2
  };
}


function drawHelpOverlay() {

  drawOverlayBackground();


  let layout =
    getHelpOverlayLayout();


  drawOverlayCard(
    layout.centerX,
    layout.centerY,
    layout.w,
    layout.h
  );


  fill(
    highVisibility
      ? 10
      : color(
          45,
          110,
          60
        )
  );


  textAlign(
    CENTER,
    CENTER
  );


  textStyle(BOLD);


  textSize(
    accessibleTextSize(
      layout.w * 0.052,
      25,
      highVisibility ? 40 : 34
    )
  );


  text(
    "How to Play",
    layout.centerX,
    layout.top +
    layout.h * 0.15
  );


  let instructionWidth =
    layout.w * 0.80;


  let instructionY =
    layout.top +
    layout.h * 0.31;


  let instructionSize =
    accessibleTextSize(
      layout.w * 0.027,
      13,
      highVisibility ? 21 : 17
    );


  let spacing =
    constrain(
      layout.h * 0.14,
      45,
      65
    );


  fill(
    highVisibility
      ? 10
      : 60
  );


  textAlign(
    CENTER,
    TOP
  );


  textStyle(
    highVisibility
      ? BOLD
      : NORMAL
  );


  textSize(
    instructionSize
  );


  textLeading(
    instructionSize * 1.30
  );


  text(
    "1. Click and drag a fruit towards the basket.",
    layout.centerX,
    instructionY,
    instructionWidth
  );


  text(
    "2. Release the fruit when the basket highlights.",
    layout.centerX,
    instructionY + spacing,
    instructionWidth
  );


  text(
    "3. If a fruit misses the basket, pick it up from the grass and try again.",
    layout.centerX,
    instructionY +
    spacing * 2,
    instructionWidth
  );


  drawMenuButton(
    layout.centerX,
    layout.top +
    layout.h * 0.86,
    constrain(
      layout.w * 0.36,
      155,
      210
    ),
    highVisibility
      ? 60
      : 54,
    "CONTINUE",
    true
  );
}


// ============================================================
// PAUSE OVERLAY
// ============================================================

function getPauseLayout() {

  let w =
    min(
      width * 0.82,
      520
    );


  let h =
    min(
      height * 0.55,
      330
    );


  return {
    x: width / 2,
    y: height / 2,
    w,
    h,

    buttonW:
      min(
        w * 0.55,
        highVisibility
          ? 245
          : 220
      )
  };
}


function drawPauseOverlay() {

  drawOverlayBackground();


  let layout =
    getPauseLayout();


  drawOverlayCard(
    layout.x,
    layout.y,
    layout.w,
    layout.h
  );


  fill(
    highVisibility
      ? 10
      : color(
          45,
          110,
          60
        )
  );


  textAlign(
    CENTER,
    CENTER
  );


  textStyle(BOLD);


  textSize(
    accessibleTextSize(
      layout.w * 0.065,
      25,
      highVisibility ? 40 : 34
    )
  );


  text(
    "Exercise Paused",
    layout.x,
    layout.y -
    layout.h * 0.27
  );


  fill(
    highVisibility
      ? 15
      : 80
  );


  textStyle(
    highVisibility
      ? BOLD
      : NORMAL
  );


  textSize(
    accessibleTextSize(
      layout.w * 0.033,
      14,
      highVisibility ? 21 : 17
    )
  );


  text(
    "Take your time. Your progress is saved.",
    layout.x,
    layout.y -
    layout.h * 0.12,
    layout.w * 0.80
  );


  drawMenuButton(
    layout.x,
    layout.y +
    layout.h * 0.10,
    layout.buttonW,
    highVisibility
      ? 62
      : 55,
    "RESUME EXERCISE",
    true
  );


  drawMenuButton(
    layout.x,
    layout.y +
    layout.h * 0.32,
    layout.buttonW,
    highVisibility
      ? 58
      : 50,
    "EXIT EXERCISE",
    false
  );
}


// ============================================================
// EXIT CONFIRMATION
// ============================================================

function getExitLayout() {

  let w =
    min(
      width * 0.82,
      540
    );


  let h =
    min(
      height * 0.52,
      330
    );


  return {
    x: width / 2,
    y: height / 2,
    w,
    h,

    buttonW:
      min(
        w * 0.34,
        highVisibility
          ? 200
          : 180
      ),

    buttonH:
      highVisibility
        ? 62
        : 55,

    gap: 12
  };
}


function drawExitConfirmation() {

  drawOverlayBackground();


  let layout =
    getExitLayout();


  drawOverlayCard(
    layout.x,
    layout.y,
    layout.w,
    layout.h
  );


  fill(
    highVisibility
      ? 10
      : color(
          45,
          110,
          60
        )
  );


  textAlign(
    CENTER,
    CENTER
  );


  textStyle(BOLD);


  textSize(
    accessibleTextSize(
      layout.w * 0.055,
      24,
      highVisibility ? 36 : 30
    )
  );


  text(
    "Leave Exercise?",
    layout.x,
    layout.y -
    layout.h * 0.27
  );


  fill(
    highVisibility
      ? 10
      : 70
  );


  textStyle(
    highVisibility
      ? BOLD
      : NORMAL
  );


  textSize(
    accessibleTextSize(
      layout.w * 0.032,
      14,
      highVisibility ? 21 : 17
    )
  );


  text(
    "Your current progress will be lost.",
    layout.x,
    layout.y -
    layout.h * 0.10,
    layout.w * 0.80
  );


  let buttonY =
    layout.y +
    layout.h * 0.23;


  drawMenuButton(
    layout.x -
    layout.buttonW / 2 -
    layout.gap,
    buttonY,
    layout.buttonW,
    layout.buttonH,
    "KEEP PLAYING",
    true
  );


  drawMenuButton(
    layout.x +
    layout.buttonW / 2 +
    layout.gap,
    buttonY,
    layout.buttonW,
    layout.buttonH,
    "LEAVE",
    false
  );
}


// ============================================================
// COMPLETION SCREEN
// ============================================================

function getCompletionLayout() {

  let panelW =
    min(
      width * 0.88,
      650
    );


  let panelH =
    min(
      height * 0.76,
      580
    );


  return {
    x: width / 2,
    y: height / 2,
    panelW,
    panelH
  };
}


function drawCompletionScreen() {

  let layout =
    getCompletionLayout();


  drawOverlayCard(
    layout.x,
    layout.y,
    layout.panelW,
    layout.panelH
  );


  let checkSize =
    constrain(
      layout.panelW * 0.13,
      70,
      highVisibility ? 95 : 85
    );


  fill(
    highVisibility
      ? color(
          0,
          75,
          150
        )
      : color(
          72,
          160,
          80
        )
  );


  if (highVisibility) {

    stroke(10);

    strokeWeight(3);

  } else {

    noStroke();
  }


  ellipse(
    layout.x,
    layout.y -
    layout.panelH * 0.32,
    checkSize,
    checkSize
  );


  noStroke();

  fill(255);


  textAlign(
    CENTER,
    CENTER
  );


  textStyle(BOLD);


  textSize(
    checkSize * 0.52
  );


  text(
    "✓",
    layout.x,
    layout.y -
    layout.panelH * 0.32
  );


  fill(
    highVisibility
      ? 10
      : color(
          45,
          110,
          60
        )
  );


  textSize(
    accessibleTextSize(
      layout.panelW * 0.06,
      28,
      highVisibility ? 44 : 38
    )
  );


  text(
    "Great Job!",
    layout.x,
    layout.y -
    layout.panelH * 0.14
  );


  fill(
    highVisibility
      ? 10
      : 70
  );


  textStyle(
    highVisibility
      ? BOLD
      : NORMAL
  );


  textSize(
    accessibleTextSize(
      layout.panelW * 0.032,
      16,
      highVisibility ? 23 : 20
    )
  );


  text(
    "You harvested all " +
    getTotalApples() +
    " " +
    getFruitPluralName() +
    "!",

    layout.x,
    layout.y -
    layout.panelH * 0.02
  );


  textSize(
    accessibleTextSize(
      layout.panelW * 0.025,
      14,
      highVisibility ? 20 : 16
    )
  );


  text(
    "Difficulty: " +
    capitalize(difficulty),

    layout.x,
    layout.y +
    layout.panelH * 0.07
  );


  fill(
    highVisibility
      ? color(
          0,
          65,
          140
        )
      : color(
          55,
          125,
          67
        )
  );


  textStyle(BOLD);


  textSize(
    accessibleTextSize(
      layout.panelW * 0.037,
      18,
      highVisibility ? 29 : 23
    )
  );


  text(
    "Your Time: " +
    formatTime(
      elapsedTime
    ),

    layout.x,
    layout.y +
    layout.panelH * 0.17
  );


  fill(
    highVisibility
      ? 10
      : 90
  );


  textSize(
    accessibleTextSize(
      layout.panelW * 0.028,
      14,
      highVisibility ? 22 : 18
    )
  );


  text(
    "Best Time: " +
    formatTime(
      bestTimes[
        difficulty
      ]
    ),

    layout.x,
    layout.y +
    layout.panelH * 0.26
  );


  fill(
    highVisibility
      ? 10
      : color(
          55,
          125,
          67
        )
  );


  textStyle(BOLD);


  textSize(
    accessibleTextSize(
      layout.panelW * 0.025,
      14,
      highVisibility ? 20 : 17
    )
  );


  text(
    "Great work using controlled hand movements!",
    layout.x,
    layout.y +
    layout.panelH * 0.35,
    layout.panelW * 0.80
  );


  drawCompletionButtons();
}


// ============================================================
// COMPLETION BUTTONS
// ============================================================

function getCompletionButtons() {

  let layout =
    getCompletionLayout();


  let buttonW =
    min(
      layout.panelW * 0.34,
      highVisibility
        ? 220
        : 200
    );


  let buttonH =
    highVisibility
      ? 62
      : 55;


  let gap = 12;


  let y =
    layout.y +
    layout.panelH * 0.44;


  return {
    playX:
      layout.x -
      buttonW / 2 -
      gap,

    returnX:
      layout.x +
      buttonW / 2 +
      gap,

    y,
    buttonW,
    buttonH
  };
}


function drawCompletionButtons() {

  let buttons =
    getCompletionButtons();


  drawMenuButton(
    buttons.playX,
    buttons.y,
    buttons.buttonW,
    buttons.buttonH,
    "PLAY AGAIN",
    true
  );


  drawMenuButton(
    buttons.returnX,
    buttons.y,
    buttons.buttonW,
    buttons.buttonH,
    "RETURN TO GARDEN",
    false
  );
}


// ============================================================
// NAMES
// ============================================================

function getFruitPluralName() {

  if (
    selectedFruit === "strawberry"
  ) {

    return "strawberries";
  }


  if (
    selectedFruit === "blueberry"
  ) {

    return "blueberries";
  }


  if (
    selectedFruit === "orange"
  ) {

    return "oranges";
  }


  return "apples";
}


function getBasketDisplayName() {

  if (
    selectedBasket === "crate"
  ) {

    return "Wooden Crate";
  }


  if (
    selectedBasket === "flower"
  ) {

    return "Flower Basket";
  }


  if (
    selectedBasket === "green"
  ) {

    return "Green Basket";
  }


  if (
    selectedBasket === "red"
  ) {

    return "Red Basket";
  }


  return "Classic Basket";
}


// ============================================================
// GENERIC HIT DETECTION
// ============================================================

function pointInsideRectangle(
  px,
  py,
  x,
  y,
  w,
  h
) {

  return (
    px >
    x - w / 2 &&

    px <
    x + w / 2 &&

    py >
    y - h / 2 &&

    py <
    y + h / 2
  );
}


// ============================================================
// POINTER HANDLER
// ============================================================

function handlePointerPressed(
  px,
  py
) {

  // =========================================================
  // OVERLAYS
  // =========================================================

  if (
    overlayState !==
    "none"
  ) {

    handleOverlayClick(
      px,
      py
    );

    return;
  }


  // =========================================================
  // OPENING SCREEN
  // =========================================================

  if (
    gameState ===
    "instructions"
  ) {


    if (
      pointInsideDifficulty(
        px,
        py,
        "medium"
      )
    ) {

      difficulty =
        "medium";

      createGame();

      return;
    }


    if (
      pointInsideDifficulty(
        px,
        py,
        "hard"
      )
    ) {

      difficulty =
        "hard";

      createGame();

      return;
    }


    if (
      pointInsideCustomizeButton(
        px,
        py
      )
    ) {

      gameState =
        "customize";

      return;
    }


    if (
      pointInsideSettingsButton(
        px,
        py
      )
    ) {

      previousMenuState =
        "instructions";


      gameState =
        "settings";

      return;
    }


    if (
      pointInsideStartButton(
        px,
        py
      )
    ) {

      startGame();

      return;
    }


    return;
  }


  // =========================================================
  // CUSTOMIZE
  // =========================================================

  if (
    gameState ===
    "customize"
  ) {

    handleCustomizationClick(
      px,
      py
    );

    return;
  }


  // =========================================================
  // SETTINGS
  // =========================================================

  if (
    gameState ===
    "settings"
  ) {

    handleSettingsClick(
      px,
      py
    );

    return;
  }


  // =========================================================
  // COMPLETE
  // =========================================================

  if (
    gameState ===
    "complete"
  ) {

    let buttons =
      getCompletionButtons();


    if (
      pointInsideRectangle(
        px,
        py,
        buttons.playX,
        buttons.y,
        buttons.buttonW,
        buttons.buttonH
      )
    ) {

      restartGame();

      return;
    }


    if (
      pointInsideRectangle(
        px,
        py,
        buttons.returnX,
        buttons.y,
        buttons.buttonW,
        buttons.buttonH
      )
    ) {

      returnToGarden();

      return;
    }


    return;
  }


  // =========================================================
  // PLAYING
  // =========================================================

  if (
    gameState !==
    "playing"
  ) {

    return;
  }


  if (
    pointInsideGameControl(
      px,
      py,
      "backX"
    )
  ) {

    requestExit();

    return;
  }


  if (
    pointInsideGameControl(
      px,
      py,
      "soundX"
    )
  ) {

    soundEnabled =
      !soundEnabled;


    savePreferences();

    return;
  }


  if (
    pointInsideGameControl(
      px,
      py,
      "pauseX"
    )
  ) {

    overlayState =
      "paused";


    pauseTimer();

    stopSeasonMusic();

    return;
  }


  if (
    pointInsideGameControl(
      px,
      py,
      "helpX"
    )
  ) {

    overlayState =
      "help";


    pauseTimer();

    stopSeasonMusic();

    return;
  }


  if (
    pointInsideGameControl(
      px,
      py,
      "settingsX"
    )
  ) {

    previousMenuState =
      "playing";


    pauseTimer();

    stopSeasonMusic();


    gameState =
      "settings";

    return;
  }


  // =========================================================
  // FRUIT SELECTION
  // =========================================================

  for (
    let i =
      apples.length - 1;
    i >= 0;
    i--
  ) {

    let fruit =
      apples[i];


    if (
      fruit.contains(
        px,
        py
      )
    ) {

      selectedApple =
        fruit;


      fruit.startDrag(
        px,
        py
      );


      break;
    }
  }
}


// ============================================================
// MOUSE
// ============================================================

function mousePressed() {

  initializeAudio();


  handlePointerPressed(
    mouseX,
    mouseY
  );
}


function mouseDragged() {

  if (
    gameState === "playing" &&
    overlayState === "none" &&
    selectedApple !== null
  ) {

    selectedApple.drag(
      mouseX,
      mouseY
    );
  }
}


function mouseReleased() {

  if (
    gameState === "playing" &&
    overlayState === "none" &&
    selectedApple !== null
  ) {

    selectedApple.release();

    selectedApple = null;
  }
}


// ============================================================
// TOUCH
// ============================================================

function touchStarted() {

  initializeAudio();


  if (
    touches.length === 0
  ) {

    return false;
  }


  handlePointerPressed(
    touches[0].x,
    touches[0].y
  );


  return false;
}


function touchMoved() {

  if (
    gameState === "playing" &&
    overlayState === "none" &&
    selectedApple !== null &&
    touches.length > 0
  ) {

    selectedApple.drag(
      touches[0].x,
      touches[0].y
    );
  }


  return false;
}


function touchEnded() {

  if (
    gameState === "playing" &&
    overlayState === "none" &&
    selectedApple !== null
  ) {

    selectedApple.release();

    selectedApple = null;
  }


  return false;
}


// ============================================================
// OVERLAY CLICK HANDLING
// ============================================================

function handleOverlayClick(
  px,
  py
) {

  if (
    overlayState ===
    "paused"
  ) {

    let layout =
      getPauseLayout();


    if (
      pointInsideRectangle(
        px,
        py,
        layout.x,
        layout.y +
        layout.h * 0.10,
        layout.buttonW,
        highVisibility
          ? 62
          : 55
      )
    ) {

      overlayState =
        "none";


      resumeTimer();


      if (musicEnabled) {

        startSeasonMusic();
      }


      return;
    }


    if (
      pointInsideRectangle(
        px,
        py,
        layout.x,
        layout.y +
        layout.h * 0.32,
        layout.buttonW,
        highVisibility
          ? 58
          : 50
      )
    ) {

      overlayState =
        "confirmExit";

      return;
    }
  }


  else if (
    overlayState ===
    "help"
  ) {

    let layout =
      getHelpOverlayLayout();


    let buttonW =
      constrain(
        layout.w * 0.36,
        155,
        210
      );


    let buttonH =
      highVisibility
        ? 60
        : 54;


    if (
      pointInsideRectangle(
        px,
        py,
        layout.centerX,
        layout.top +
        layout.h * 0.86,
        buttonW,
        buttonH
      )
    ) {

      overlayState =
        "none";


      resumeTimer();


      if (musicEnabled) {

        startSeasonMusic();
      }


      return;
    }
  }


  else if (
    overlayState ===
    "confirmExit"
  ) {

    let layout =
      getExitLayout();


    let buttonY =
      layout.y +
      layout.h * 0.23;


    let keepX =
      layout.x -
      layout.buttonW / 2 -
      layout.gap;


    let leaveX =
      layout.x +
      layout.buttonW / 2 +
      layout.gap;


    if (
      pointInsideRectangle(
        px,
        py,
        keepX,
        buttonY,
        layout.buttonW,
        layout.buttonH
      )
    ) {

      overlayState =
        "none";


      resumeTimer();


      if (musicEnabled) {

        startSeasonMusic();
      }


      return;
    }


    if (
      pointInsideRectangle(
        px,
        py,
        leaveX,
        buttonY,
        layout.buttonW,
        layout.buttonH
      )
    ) {

      returnToGarden();

      return;
    }
  }
}


// ============================================================
// EXIT
// ============================================================

function requestExit() {

  pauseTimer();

  stopSeasonMusic();


  if (
    collectedCount === 0 &&
    unsuccessfulDrops === 0
  ) {

    returnToGarden();

    return;
  }


  overlayState =
    "confirmExit";
}


// ============================================================
// RESTART
// ============================================================

function restartGame() {

  createGame();

  gameState =
    "playing";


  overlayState =
    "none";


  startTimer();


  if (musicEnabled) {

    startSeasonMusic();
  }
}


// ============================================================
// RETURN TO GARDEN
// ============================================================

function returnToGarden() {

  timerRunning = false;

  elapsedTime = 0;

  stopSeasonMusic();


  /*
    TEMPORARY:
    This returns to Harvest the Fruit's opening screen.

    When your team's main Growth Garden homepage is ready,
    this is the function you will connect to it.
  */


  createGame();


  gameState =
    "instructions";


  overlayState =
    "none";
}


// ============================================================
// CAPITALIZE
// ============================================================

function capitalize(
  word
) {

  return (
    word
      .charAt(0)
      .toUpperCase() +
    word.slice(1)
  );
}


// ============================================================
// WINDOW RESIZE
// ============================================================

function windowResized() {

  let oldGameState =
    gameState;


  let oldOverlay =
    overlayState;


  let savedElapsed =
    getCurrentTime();


  let wasRunning =
    timerRunning;


  let savedCollected =
    collectedCount;


  resizeCanvas(
    windowWidth,
    windowHeight
  );


  createSeasonParticles();


  // Rebuild responsive positions.
  createGame();


  gameState =
    oldGameState;


  overlayState =
    oldOverlay;


  // Timer survives resize.
  elapsedTime =
    savedElapsed;


  if (
    oldGameState ===
    "playing" &&
    wasRunning
  ) {

    timerStartTime =
      millis() -
      elapsedTime;


    timerRunning = true;

  } else {

    timerRunning = false;
  }


  /*
    The responsive layout regenerates fruit positions after a
    resize. This is intentional so nothing remains off-screen.
    Best times and user customization remain saved.
  */
}