// ============================================================
// HARVEST THE FRUIT
// Fine Motor Skills Exercise
// p5.js
// ============================================================


// ============================================================
// GLOBAL VARIABLES
// ============================================================

let apples = [];
let basket;

let gameState = "instructions";
// instructions | playing | complete

let overlayState = "none";
// none | paused | help | confirmExit

let difficulty = "medium";

let collectedCount = 0;
let selectedApple = null;

let feedbackMessage = "";
let feedbackType = "";
let feedbackTimer = 0;

let soundEnabled = true;
let highVisibility = false;

let audioContext = null;
let unsuccessfulDrops = 0;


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
// SETUP
// ============================================================

function setup() {
  createCanvas(windowWidth, windowHeight);

  textFont("Arial");

  rectMode(CENTER);
  ellipseMode(CENTER);

  loadBestTimes();
  createGame();
}


// ============================================================
// DRAW
// ============================================================

function draw() {
  drawBackground();

  if (gameState === "instructions") {
    drawInstructionsScreen();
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
// BACKGROUND
// ============================================================

function drawBackground() {
  if (highVisibility) {
    background(205, 230, 245);
  } else {
    background(190, 225, 245);
  }
}


// ============================================================
// RESPONSIVE HELPERS
// ============================================================

function isNarrowScreen() {
  return width < 950;
}


function getGroundY() {
  return height * 0.84;
}


// ============================================================
// ACCESSIBILITY HELPERS
// ============================================================

function getAccessibilityTextMultiplier() {
  return highVisibility ? 1.20 : 1;
}


function accessibleTextSize(normalSize, minSize, maxSize) {
  return constrain(
    normalSize * getAccessibilityTextMultiplier(),
    minSize,
    maxSize
  );
}


// ============================================================
// DIFFICULTY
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
  // Easy = large targets
  if (difficulty === "easy") {
    return constrain(
      height * 0.090,
      65,
      85
    );
  }

  // Hard = smallest targets
  if (difficulty === "hard") {
    return constrain(
      height * 0.043,
      30,
      42
    );
  }

  // Medium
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
// TREE DIMENSIONS
// ============================================================

function getTreeDimensions() {
  let canopyH = constrain(
    height * 0.38,
    220,
    330
  );

  // Fixed ratio prevents stretching.
  let canopyW = canopyH * 1.75;

  let maxTreeWidth;

  if (isNarrowScreen()) {
    maxTreeWidth = width * 0.62;
  } else {
    maxTreeWidth = width * 0.48;
  }

  if (canopyW > maxTreeWidth) {
    canopyW = maxTreeWidth;
    canopyH = canopyW / 1.75;
  }

  let trunkH = constrain(
    canopyH * 0.76,
    160,
    250
  );

  let trunkW = trunkH * 0.32;

  return {
    canopyW,
    canopyH,
    trunkH,
    trunkW
  };
}


// ============================================================
// TREE POSITION
// ============================================================

function getTreePosition() {
  let dimensions = getTreeDimensions();
  let groundY = getGroundY();

  let treeX;

  if (isNarrowScreen()) {
    treeX = width * 0.32;
  } else {
    treeX = width * 0.34;
  }

  let trunkBottom = groundY + 5;
  let trunkTop = trunkBottom - dimensions.trunkH;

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

  let basketW = getBasketWidth();
  let basketH = getBasketHeight();

  let basketX = width * 0.77;

  basketX = constrain(
    basketX,
    basketW / 2 + 20,
    width - basketW / 2 - 20
  );

  basket = {
    x: basketX,
    y: getGroundY() - basketH / 2,
    w: basketW,
    h: basketH
  };

  createApples();
}


// ============================================================
// CREATE APPLES
// ============================================================

function createApples() {
  apples = [];

  let positions = [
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

  shuffleArray(positions);

  let dimensions = getTreeDimensions();
  let tree = getTreePosition();

  let total = getTotalApples();
  let appleSize = getAppleSize();

  for (let i = 0; i < total; i++) {
    let p = positions[i];

    let x =
      tree.treeX +
      p[0] * dimensions.canopyW;

    let y =
      tree.treeY +
      p[1] * dimensions.canopyH;

    apples.push(
      new Apple(
        x,
        y,
        appleSize,
        i + 1
      )
    );
  }
}


// ============================================================
// SHUFFLE
// ============================================================

function shuffleArray(array) {
  for (
    let i = array.length - 1;
    i > 0;
    i--
  ) {
    let j = floor(random(i + 1));

    let temp = array[i];

    array[i] = array[j];
    array[j] = temp;
  }
}


// ============================================================
// GROUND
// ============================================================

function drawGround() {
  let groundY = getGroundY();

  noStroke();

  if (highVisibility) {
    fill(120, 185, 55);
  } else {
    fill(164, 211, 92);
  }

  rectMode(CORNER);

  rect(
    0,
    groundY,
    width,
    height - groundY
  );

  if (highVisibility) {
    fill(65, 125, 30);
  } else {
    fill(132, 194, 70);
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
// OPENING SCREEN LAYOUT
// ============================================================

function getInstructionsLayout() {
  let horizontalPadding = constrain(
    width * 0.05,
    20,
    70
  );

  let panelW = min(
    width - horizontalPadding * 2,
    760
  );

  let panelH = min(
    height * 0.88,
    690
  );

  panelH = min(
    panelH,
    height - 36
  );

  let centerX = width / 2;
  let centerY = height / 2;

  return {
    centerX,
    centerY,
    panelW,
    panelH,
    top: centerY - panelH / 2
  };
}


// ============================================================
// OPENING / INSTRUCTIONS SCREEN
// ============================================================

function drawInstructionsScreen() {
  drawGround();

  let layout = getInstructionsLayout();

  let centerX = layout.centerX;
  let centerY = layout.centerY;

  let panelW = layout.panelW;
  let panelH = layout.panelH;

  let top = layout.top;

  // Shadow
  noStroke();

  fill(0, 0, 0, 35);

  rect(
    centerX + 6,
    centerY + 7,
    panelW,
    panelH,
    25
  );

  // Card
  fill(255);

  if (highVisibility) {
    stroke(20);
    strokeWeight(3);
  } else {
    noStroke();
  }

  rect(
    centerX,
    centerY,
    panelW,
    panelH,
    25
  );

  noStroke();

  // Title
  if (highVisibility) {
    fill(15);
  } else {
    fill(48, 100, 60);
  }

  textAlign(CENTER, CENTER);
  textStyle(BOLD);

  textSize(
    accessibleTextSize(
      panelW * 0.055,
      27,
      highVisibility ? 48 : 42
    )
  );

  text(
    "Harvest the Fruit",
    centerX,
    top + panelH * 0.105
  );

  // Subtitle
  fill(
    highVisibility
      ? 20
      : 90
  );

  textStyle(
    highVisibility
      ? BOLD
      : NORMAL
  );

  textSize(
    accessibleTextSize(
      panelW * 0.027,
      15,
      highVisibility ? 23 : 20
    )
  );

  text(
    "Fine Motor Skills Exercise",
    centerX,
    top + panelH * 0.19
  );

  // Instructions
  let instructionWidth =
    panelW * 0.80;

  let instructionY =
    top + panelH * 0.31;

  let instructionSize =
    accessibleTextSize(
      panelW * 0.024,
      13,
      highVisibility ? 21 : 18
    );

  let instructionSpacing =
    constrain(
      panelH * 0.080,
      42,
      58
    );

  fill(
    highVisibility
      ? 15
      : 55
  );

  textAlign(CENTER, TOP);

  textStyle(
    highVisibility
      ? BOLD
      : NORMAL
  );

  textSize(instructionSize);

  textLeading(
    instructionSize * 1.30
  );

  text(
    "1. Click and drag an apple towards the basket.",
    centerX,
    instructionY,
    instructionWidth
  );

  text(
    "2. Release the apple when the basket highlights.",
    centerX,
    instructionY + instructionSpacing,
    instructionWidth
  );

  text(
    "3. If an apple misses the basket, pick it up from the grass and try again.",
    centerX,
    instructionY + instructionSpacing * 2,
    instructionWidth
  );

  drawDifficultySelection();
  drawStartButton();
}


// ============================================================
// DIFFICULTY SELECTION
// ============================================================

function getDifficultyLayout() {
  let card = getInstructionsLayout();

  let spacing = min(
    card.panelW * 0.22,
    145
  );

  let buttonW = constrain(
    card.panelW * 0.19,
    90,
    125
  );

  let buttonH;

  if (highVisibility) {
    buttonH = constrain(
      card.panelH * 0.085,
      48,
      56
    );
  } else {
    buttonH = constrain(
      card.panelH * 0.072,
      42,
      48
    );
  }

  return {
    centerX: card.centerX,

    y:
      card.top +
      card.panelH * 0.68,

    spacing,
    buttonW,
    buttonH,
    panelW: card.panelW
  };
}


function drawDifficultySelection() {
  let layout = getDifficultyLayout();

  fill(
    highVisibility
      ? 15
      : 65
  );

  textAlign(CENTER, CENTER);
  textStyle(BOLD);

  textSize(
    accessibleTextSize(
      layout.panelW * 0.022,
      14,
      highVisibility ? 20 : 17
    )
  );

  text(
    "Choose Difficulty",
    layout.centerX,
    layout.y - 45
  );

  drawDifficultyButton(
    layout.centerX - layout.spacing,
    layout.y,
    "easy",
    "Easy",
    "6 large apples",
    layout
  );

  drawDifficultyButton(
    layout.centerX,
    layout.y,
    "medium",
    "Medium",
    "8 medium apples",
    layout
  );

  drawDifficultyButton(
    layout.centerX + layout.spacing,
    layout.y,
    "hard",
    "Hard",
    "12 small apples",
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
    if (highVisibility) {
      fill(0, 75, 150);
    } else {
      fill(65, 145, 75);
    }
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

  if (selected) {
    fill(255);
  } else {
    fill(
      highVisibility
        ? 10
        : 70
    );
  }

  textAlign(CENTER, CENTER);
  textStyle(BOLD);

  textSize(
    accessibleTextSize(
      layout.buttonW * 0.12,
      12,
      highVisibility ? 17 : 14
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
      layout.buttonW * 0.095,
      10,
      highVisibility ? 14 : 12
    )
  );

  text(
    description,
    x,
    y + layout.buttonH * 0.88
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

  if (value === "easy") {
    x =
      layout.centerX -
      layout.spacing;
  } else if (value === "hard") {
    x =
      layout.centerX +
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
// START BUTTON
// ============================================================

function getStartButtonLayout() {
  let card =
    getInstructionsLayout();

  return {
    x: card.centerX,

    y:
      card.top +
      card.panelH * 0.88,

    w: constrain(
      card.panelW * 0.36,
      175,
      highVisibility ? 250 : 230
    ),

    h: constrain(
      card.panelH *
      (
        highVisibility
          ? 0.095
          : 0.085
      ),

      highVisibility ? 55 : 48,
      highVisibility ? 66 : 60
    )
  };
}


function drawStartButton() {
  let button =
    getStartButtonLayout();

  if (highVisibility) {
    fill(0, 75, 150);
    stroke(10);
    strokeWeight(3);
  } else {
    fill(69, 154, 79);
    noStroke();
  }

  rect(
    button.x,
    button.y,
    button.w,
    button.h,
    14
  );

  noStroke();
  fill(255);

  textAlign(CENTER, CENTER);
  textStyle(BOLD);

  textSize(
    accessibleTextSize(
      button.w * 0.085,
      15,
      highVisibility ? 22 : 20
    )
  );

  text(
    "START EXERCISE",
    button.x,
    button.y
  );
}


function pointInsideStartButton(
  px,
  py
) {
  let button =
    getStartButtonLayout();

  return pointInsideRectangle(
    px,
    py,
    button.x,
    button.y,
    button.w,
    button.h
  );
}


// ============================================================
// START GAME
// ============================================================

function startGame() {
  createGame();

  gameState = "playing";
  overlayState = "none";

  initializeAudio();

  startTimer();
}


// ============================================================
// GAME
// ============================================================

function drawGame() {
  drawHeader();
  drawGround();
  drawTree();
  drawBasket();
  drawCollectedApples();

  for (let apple of apples) {
    apple.update();
    apple.display();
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

  if (highVisibility) {
    stroke(15);
    strokeWeight(2);
  } else {
    noStroke();
  }

  fill(255);

  rect(
    width / 2,
    headerH / 2,
    width,
    headerH
  );

  noStroke();

  if (highVisibility) {
    fill(10);
  } else {
    fill(48, 92, 60);
  }

  textAlign(CENTER, CENTER);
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
    "Drag each apple from the tree into the basket.",
    width / 2,
    78,
    width * 0.70
  );
}


// ============================================================
// GAME CONTROL LAYOUT
// ============================================================

function getGameControlLayout() {
  let gap = constrain(
    width * 0.012,
    6,
    12
  );

  let controlHeight =
    highVisibility
      ? 48
      : 42;

  if (isNarrowScreen()) {
    let usableWidth =
      width - 16;

    let buttonW =
      (
        usableWidth -
        gap * 3
      ) / 4;

    buttonW = constrain(
      buttonW,
      80,
      highVisibility ? 150 : 140
    );

    let totalWidth =
      buttonW * 4 +
      gap * 3;

    let firstX =
      width / 2 -
      totalWidth / 2 +
      buttonW / 2;

    return {
      y:
        highVisibility
          ? 130
          : 115,

      buttonW,
      buttonH: controlHeight,

      soundX: firstX,

      pauseX:
        firstX +
        buttonW +
        gap,

      helpX:
        firstX +
        (buttonW + gap) * 2,

      visibilityX:
        firstX +
        (buttonW + gap) * 3
    };
  }

  return {
    y:
      highVisibility
        ? 112
        : 105,

    buttonW:
      highVisibility
        ? 135
        : 110,

    buttonH:
      highVisibility
        ? 46
        : 38,

    soundX:
      highVisibility
        ? 85
        : 75,

    pauseX:
      highVisibility
        ? 230
        : 195,

    helpX:
      highVisibility
        ? 375
        : 310,

    visibilityX:
      highVisibility
        ? 535
        : 435
  };
}


// ============================================================
// GAME CONTROLS
// ============================================================

function drawGameControls() {
  drawBackButton();
  drawSoundButton();
  drawPauseButton();
  drawHelpButton();
  drawVisibilityButton();
}


function drawSmallControlButton(
  x,
  y,
  w,
  h,
  label,
  active
) {
  if (active) {
    if (highVisibility) {
      fill(0, 75, 150);
    } else {
      fill(69, 154, 79);
    }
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
    w,
    h,
    9
  );

  noStroke();

  if (active) {
    fill(255);
  } else {
    fill(
      highVisibility
        ? 10
        : 70
    );
  }

  textAlign(CENTER, CENTER);
  textStyle(BOLD);

  textSize(
    accessibleTextSize(
      w * 0.11,
      10,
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
// SOUND BUTTON
// ============================================================

function drawSoundButton() {
  let layout =
    getGameControlLayout();

  drawSmallControlButton(
    layout.soundX,
    layout.y,
    layout.buttonW,
    layout.buttonH,

    soundEnabled
      ? "Sound: ON"
      : "Sound: OFF",

    soundEnabled
  );
}


function pointInsideSoundButton(
  px,
  py
) {
  let layout =
    getGameControlLayout();

  return pointInsideRectangle(
    px,
    py,
    layout.soundX,
    layout.y,
    layout.buttonW,
    layout.buttonH
  );
}


// ============================================================
// PAUSE BUTTON
// ============================================================

function drawPauseButton() {
  let layout =
    getGameControlLayout();

  drawSmallControlButton(
    layout.pauseX,
    layout.y,
    layout.buttonW,
    layout.buttonH,
    "Pause",
    false
  );
}


function pointInsidePauseButton(
  px,
  py
) {
  let layout =
    getGameControlLayout();

  return pointInsideRectangle(
    px,
    py,
    layout.pauseX,
    layout.y,
    layout.buttonW,
    layout.buttonH
  );
}


// ============================================================
// INSTRUCTIONS BUTTON
// ============================================================

function drawHelpButton() {
  let layout =
    getGameControlLayout();

  drawSmallControlButton(
    layout.helpX,
    layout.y,
    layout.buttonW,
    layout.buttonH,
    "Instructions",
    false
  );
}


function pointInsideHelpButton(
  px,
  py
) {
  let layout =
    getGameControlLayout();

  return pointInsideRectangle(
    px,
    py,
    layout.helpX,
    layout.y,
    layout.buttonW,
    layout.buttonH
  );
}


// ============================================================
// HIGH VISIBILITY BUTTON
// ============================================================

function drawVisibilityButton() {
  let layout =
    getGameControlLayout();

  drawSmallControlButton(
    layout.visibilityX,
    layout.y,
    layout.buttonW,
    layout.buttonH,

    highVisibility
      ? "High Visibility: ON"
      : "High Visibility: OFF",

    highVisibility
  );
}


function pointInsideVisibilityButton(
  px,
  py
) {
  let layout =
    getGameControlLayout();

  return pointInsideRectangle(
    px,
    py,
    layout.visibilityX,
    layout.y,
    layout.buttonW,
    layout.buttonH
  );
}


// ============================================================
// BACK BUTTON
// ============================================================

function getBackButtonLayout() {
  let w = constrain(
    width * 0.14,
    highVisibility ? 110 : 95,
    highVisibility ? 145 : 125
  );

  return {
    x: w / 2 + 8,

    y:
      highVisibility
        ? 55
        : 50,

    w,

    h:
      highVisibility
        ? 58
        : 50
  };
}


function drawBackButton() {
  let button =
    getBackButtonLayout();

  fill(
    highVisibility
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
    button.x,
    button.y,
    button.w,
    button.h,
    10
  );

  noStroke();

  fill(
    highVisibility
      ? 10
      : 65
  );

  textAlign(CENTER, CENTER);
  textStyle(BOLD);

  textSize(
    accessibleTextSize(
      button.w * 0.15,
      14,
      highVisibility ? 21 : 18
    )
  );

  text(
    "← Back",
    button.x,
    button.y
  );
}


function pointInsideBackButton(
  px,
  py
) {
  let button =
    getBackButtonLayout();

  return pointInsideRectangle(
    px,
    py,
    button.x,
    button.y,
    button.w,
    button.h
  );
}


// ============================================================
// TREE
// ============================================================

function drawTree() {
  let dimensions =
    getTreeDimensions();

  let position =
    getTreePosition();

  let treeX = position.treeX;
  let treeY = position.treeY;

  let groundY = position.groundY;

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
    highVisibility ? 55 : 28
  );

  ellipse(
    treeX,
    groundY + 7,
    trunkW * 2.2,
    20
  );

  // Trunk
  if (highVisibility) {
    stroke(35, 25, 15);
    strokeWeight(6);
  } else {
    stroke(90, 55, 28);
    strokeWeight(4);
  }

  fill(145, 92, 45);

  beginShape();

  vertex(
    treeX - trunkW * 0.32,
    trunkTop
  );

  vertex(
    treeX - trunkW * 0.28,
    trunkBottom - 25
  );

  vertex(
    treeX - trunkW * 0.72,
    trunkBottom
  );

  vertex(
    treeX,
    trunkBottom - 4
  );

  vertex(
    treeX + trunkW * 0.72,
    trunkBottom
  );

  vertex(
    treeX + trunkW * 0.28,
    trunkBottom - 25
  );

  vertex(
    treeX + trunkW * 0.32,
    trunkTop
  );

  endShape(CLOSE);

  // Trunk detail
  if (highVisibility) {
    stroke(55, 35, 20);
    strokeWeight(4);
  } else {
    stroke(120, 76, 40);
    strokeWeight(3);
  }

  line(
    treeX - trunkW * 0.10,
    trunkTop + 40,
    treeX - trunkW * 0.08,
    trunkBottom - 45
  );

  line(
    treeX + trunkW * 0.12,
    trunkTop + 65,
    treeX + trunkW * 0.08,
    trunkBottom - 35
  );

  // Branches
  if (highVisibility) {
    stroke(55, 35, 20);
  } else {
    stroke(112, 72, 40);
  }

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
    treeX - canopyW * 0.20,
    treeY - canopyH * 0.10
  );

  line(
    treeX,
    trunkTop + 40,
    treeX + canopyW * 0.20,
    treeY - canopyH * 0.10
  );

  line(
    treeX,
    trunkTop + 25,
    treeX,
    treeY - canopyH * 0.25
  );

  // Canopy
  if (highVisibility) {
    stroke(15, 55, 20);
    strokeWeight(4);
  } else {
    noStroke();
  }

  if (highVisibility) {
    fill(25, 95, 35);
  } else {
    fill(52, 126, 66);
  }

  ellipse(
    treeX,
    treeY,
    canopyW,
    canopyH
  );

  if (highVisibility) {
    fill(35, 120, 45);
  } else {
    fill(72, 151, 76);
  }

  ellipse(
    treeX - canopyW * 0.25,
    treeY - canopyH * 0.05,
    canopyW * 0.50,
    canopyH * 0.72
  );

  ellipse(
    treeX + canopyW * 0.25,
    treeY - canopyH * 0.05,
    canopyW * 0.50,
    canopyH * 0.72
  );

  if (highVisibility) {
    fill(45, 145, 50);
  } else {
    fill(79, 160, 82);
  }

  ellipse(
    treeX,
    treeY - canopyH * 0.27,
    canopyW * 0.48,
    canopyH * 0.62
  );

  ellipse(
    treeX - canopyW * 0.18,
    treeY - canopyH * 0.23,
    canopyW * 0.38,
    canopyH * 0.52
  );

  ellipse(
    treeX + canopyW * 0.18,
    treeY - canopyH * 0.23,
    canopyW * 0.38,
    canopyH * 0.52
  );

  noStroke();
}


// ============================================================
// BASKET
// ============================================================

function appleOverBasket() {
  if (selectedApple === null) {
    return false;
  }

  return isInsideBasket(
    selectedApple.x,
    selectedApple.y
  );
}


function drawBasket() {
  let x = basket.x;
  let w = basket.w;
  let h = basket.h;

  let groundY =
    getGroundY();

  let y =
    groundY -
    h / 2;

  basket.y = y;

  let highlighted =
    appleOverBasket();

  // Shadow
  noStroke();

  fill(
    0,
    0,
    0,
    highVisibility ? 55 : 25
  );

  ellipse(
    x,
    groundY + 7,
    w * 0.90,
    18
  );

  // Drop target
  if (highlighted) {
    if (highVisibility) {
      fill(255, 235, 0, 105);

      stroke(0);
      strokeWeight(7);
    } else {
      fill(95, 190, 105, 70);

      stroke(75, 175, 85);
      strokeWeight(5);
    }

    ellipse(
      x,
      y,
      w * 1.45,
      h * 1.75
    );

    noFill();

    ellipse(
      x,
      y,
      w * 1.25,
      h * 1.50
    );
  }

  // Handle
  noFill();

  if (
    highlighted &&
    highVisibility
  ) {
    stroke(0);
    strokeWeight(8);
  } else if (highlighted) {
    stroke(65, 150, 75);
    strokeWeight(7);
  } else if (highVisibility) {
    stroke(20);
    strokeWeight(8);
  } else {
    stroke(100, 60, 30);

    strokeWeight(
      constrain(
        w * 0.035,
        6,
        8
      )
    );
  }

  arc(
    x,
    y - h * 0.30,
    w * 0.70,
    h * 1.15,
    PI,
    TWO_PI
  );

  // Basket body
  if (highVisibility) {
    stroke(15);
    strokeWeight(6);
  } else if (highlighted) {
    stroke(65, 150, 75);
    strokeWeight(5);
  } else {
    stroke(105, 68, 38);
    strokeWeight(4);
  }

  if (highVisibility) {
    fill(235, 170, 70);
  } else {
    fill(207, 148, 78);
  }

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
  if (highVisibility) {
    stroke(45, 30, 15);
    strokeWeight(4);
  } else {
    stroke(140, 85, 40);

    strokeWeight(
      constrain(
        w * 0.012,
        2,
        3
      )
    );
  }

  for (
    let i = -2;
    i <= 2;
    i++
  ) {
    line(
      x + i * w * 0.13,
      y - h * 0.20,
      x + i * w * 0.10,
      y + h * 0.43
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
      i * h * 0.18;

    line(
      x - w * 0.42,
      lineY,
      x + w * 0.42,
      lineY
    );
  }

  // Label
  noStroke();

  if (highVisibility) {
    fill(5);
  } else if (highlighted) {
    fill(45, 130, 60);
  } else {
    fill(50);
  }

  textAlign(CENTER, CENTER);
  textStyle(BOLD);

  textSize(
    accessibleTextSize(
      w * 0.075,
      14,
      highVisibility ? 21 : 17
    )
  );

  if (highlighted) {
    text(
      "DROP HERE",
      x,
      groundY + 28
    );
  } else {
    text(
      "BASKET",
      x,
      groundY + 28
    );
  }
}


// ============================================================
// COLLECTED APPLES
// ============================================================

function drawCollectedApples() {
  if (collectedCount === 0) {
    return;
  }

  let positions = [
    [-0.28, 0.14],
    [0.00, 0.14],
    [0.28, 0.14],

    [-0.18, 0.02],
    [0.18, 0.02],

    [-0.32, -0.09],
    [0.00, -0.09],
    [0.32, -0.09],

    [-0.20, -0.20],
    [0.20, -0.20],

    [-0.07, -0.25],
    [0.07, -0.25]
  ];

  let size = min(
    getAppleSize() * 0.50,
    25
  );

  for (
    let i = 0;
    i < collectedCount;
    i++
  ) {
    let appleX =
      basket.x +
      positions[i][0] * basket.w;

    let appleY =
      basket.y +
      positions[i][1] * basket.h;

    drawSmallApple(
      appleX,
      appleY,
      size
    );
  }
}


function drawSmallApple(
  x,
  y,
  size
) {
  push();

  translate(x, y);

  if (highVisibility) {
    stroke(5);
    strokeWeight(3);
    fill(255, 30, 30);
  } else {
    stroke(120, 20, 20);
    strokeWeight(1.5);
    fill(225, 48, 45);
  }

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

  if (highVisibility) {
    stroke(10);
    strokeWeight(3);
  } else {
    stroke(80, 50, 25);
    strokeWeight(2);
  }

  line(
    0,
    -size * 0.32,
    size * 0.04,
    -size * 0.48
  );

  noStroke();

  if (highVisibility) {
    fill(0, 75, 15);
  } else {
    fill(30, 120, 40);
  }

  ellipse(
    size * 0.13,
    -size * 0.40,
    size * 0.24,
    size * 0.11
  );

  pop();
}


// ============================================================
// RIGHT-SIDE INFORMATION LAYOUT
// ============================================================

function getSidePanelLayout() {
  let sidePadding = constrain(
    width * 0.018,
    10,
    24
  );

  let panelW = constrain(
    width * 0.21,
    165,
    225
  );

  panelW = min(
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

    // Compact difficulty pill is kept
    // above the basket instead of using
    // a large third information card.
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

  let x = layout.x;
  let y = layout.progressY;

  // Shadow
  noStroke();

  fill(0, 0, 0, 30);

  rect(
    x + 5,
    y + 6,
    panelW,
    panelH,
    18
  );

  // Card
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
    panelW,
    panelH,
    18
  );

  noStroke();

  // Label
  fill(
    highVisibility
      ? 10
      : 65
  );

  textAlign(CENTER, CENTER);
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
    y - panelH * 0.28
  );

  // Count
  let total =
    getTotalApples();

  if (highVisibility) {
    fill(0, 65, 140);
  } else {
    fill(55, 125, 67);
  }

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

  // Progress bar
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
    y + panelH * 0.30,
    barW,
    barH,
    8
  );

  let progress =
    collectedCount / total;

  if (progress > 0) {
    rectMode(CORNER);

    noStroke();

    if (highVisibility) {
      fill(0, 85, 180);
    } else {
      fill(76, 160, 80);
    }

    rect(
      x - barW / 2,
      y +
      panelH * 0.30 -
      barH / 2,
      barW * progress,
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

  let x = layout.x;
  let y = layout.timerY;

  // Shadow
  noStroke();

  fill(0, 0, 0, 30);

  rect(
    x + 5,
    y + 5,
    panelW,
    panelH,
    16
  );

  // Card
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
    panelW,
    panelH,
    16
  );

  noStroke();

  // Time label
  fill(
    highVisibility
      ? 10
      : 70
  );

  textAlign(CENTER, CENTER);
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
    y - panelH * 0.28
  );

  // Current time
  if (highVisibility) {
    fill(0, 65, 140);
  } else {
    fill(55, 125, 67);
  }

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

  // Best time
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
    bestTimes[difficulty];

  let bestText =
    best === null
      ? "Best: --:--.-"
      : "Best: " + formatTime(best);

  text(
    bestText,
    x,
    y + panelH * 0.30
  );
}


// ============================================================
// COMPACT DIFFICULTY PILL
// ============================================================

function drawDifficultyLabel() {
  let layout =
    getSidePanelLayout();

  let label;

  if (difficulty === "easy") {
    label = "Easy  •  6 apples";
  } else if (difficulty === "hard") {
    label = "Hard  •  12 apples";
  } else {
    label = "Medium  •  8 apples";
  }

  let pillW = constrain(
    layout.panelW * 0.78,
    135,
    180
  );

  let pillH =
    highVisibility
      ? 42
      : 36;

  // Shadow
  noStroke();

  fill(0, 0, 0, 20);

  rect(
    layout.x + 3,
    layout.difficultyY + 3,
    pillW,
    pillH,
    pillH / 2
  );

  // Pill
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

  textAlign(CENTER, CENTER);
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
// APPLE CLASS
// ============================================================

class Apple {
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

    // Falling physics
    this.falling = false;
    this.velocityY = 0;

    this.gravity = constrain(
      height * 0.0009,
      0.55,
      0.85
    );

    this.onGround = false;

    // Success animation
    this.successAnimating = false;
    this.animationProgress = 0;
  }


  update() {
    // Falling after a missed drop
    if (this.falling) {
      this.velocityY +=
        this.gravity;

      this.y +=
        this.velocityY;

      let appleBottom =
        this.y +
        this.size * 0.40;

      if (
        appleBottom >=
        getGroundY()
      ) {
        this.y =
          getGroundY() -
          this.size * 0.40;

        this.velocityY = 0;
        this.falling = false;
        this.onGround = true;
      }
    }

    // Success animation
    if (this.successAnimating) {
      this.animationProgress +=
        0.12;

      if (
        this.animationProgress >= 1
      ) {
        this.successAnimating = false;
        this.collected = true;
        this.animationProgress = 0;
      }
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
      scaleAmount = 1.12;
    }

    if (this.successAnimating) {
      scaleAmount = lerp(
        1.12,
        0.15,
        this.animationProgress
      );
    }

    scale(scaleAmount);

    // Shadow
    noStroke();

    fill(
      0,
      0,
      0,
      highVisibility ? 55 : 30
    );

    ellipse(
      4,
      6,
      this.size * 0.90,
      this.size * 0.85
    );

    // Apple body
    if (highVisibility) {
      stroke(5);
      strokeWeight(5);
      fill(255, 25, 25);
    } else {
      stroke(120, 20, 20);
      strokeWeight(2);
      fill(225, 48, 45);
    }

    ellipse(
      -this.size * 0.12,
      0,
      this.size * 0.58,
      this.size * 0.75
    );

    ellipse(
      this.size * 0.12,
      0,
      this.size * 0.58,
      this.size * 0.75
    );

    // Highlight
    noStroke();

    if (highVisibility) {
      fill(255, 210, 210, 220);
    } else {
      fill(255, 150, 140, 210);
    }

    ellipse(
      -this.size * 0.17,
      -this.size * 0.12,
      this.size * 0.12,
      this.size * 0.18
    );

    // Stem
    if (highVisibility) {
      stroke(5);
      strokeWeight(5);
    } else {
      stroke(80, 50, 25);
      strokeWeight(3);
    }

    line(
      0,
      -this.size * 0.34,
      this.size * 0.04,
      -this.size * 0.50
    );

    // Leaf
    if (highVisibility) {
      stroke(5);
      strokeWeight(2);
      fill(0, 85, 15);
    } else {
      noStroke();
      fill(30, 120, 40);
    }

    ellipse(
      this.size * 0.13,
      -this.size * 0.43,
      this.size * 0.26,
      this.size * 0.12
    );

    pop();
  }


  contains(
    px,
    py
  ) {
    if (
      this.falling ||
      this.successAnimating ||
      this.collected
    ) {
      return false;
    }

    let d = dist(
      px,
      py,
      this.x,
      this.y
    );

    // Invisible hit area is intentionally
    // larger than the apple itself.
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
      this.successAnimating ||
      this.collected
    ) {
      return;
    }

    this.dragging = true;
    this.onGround = false;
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
    if (!this.dragging) {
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

    this.x = constrain(
      this.x,
      margin,
      width - margin
    );

    this.y = constrain(
      this.y,
      getHeaderHeight() + margin,
      getGroundY() - margin
    );
  }


  release() {
    if (!this.dragging) {
      return;
    }

    this.dragging = false;

    // Correct drop
    if (
      isInsideBasket(
        this.x,
        this.y
      )
    ) {
      collectedCount++;

      this.successAnimating = true;
      this.animationProgress = 0;

      this.falling = false;
      this.onGround = false;

      showFeedback(
        "Great job! Apple collected!",
        "success"
      );

      playSuccessSound();

      if (navigator.vibrate) {
        navigator.vibrate(80);
      }

      checkGameComplete();
    }

    // Incorrect drop
    else {
      unsuccessfulDrops++;

      // Apple falls to grass and stays
      // available to pick up again.
      this.falling = true;
      this.onGround = false;
      this.velocityY = 0;

      showFeedback(
        "Almost! Try dropping it inside the basket.",
        "retry"
      );

      playRetrySound();

      if (navigator.vibrate) {
        navigator.vibrate(
          [40, 40, 40]
        );
      }
    }
  }
}


// ============================================================
// BASKET COLLISION
// ============================================================

function isInsideBasket(
  x,
  y
) {
  let horizontalPadding =
    basket.w * 0.08;

  let verticalPadding =
    basket.h * 0.15;

  return (
    x >
    basket.x -
    basket.w / 2 -
    horizontalPadding &&

    x <
    basket.x +
    basket.w / 2 +
    horizontalPadding &&

    y >
    basket.y -
    basket.h / 2 -
    verticalPadding &&

    y <
    basket.y +
    basket.h / 2 +
    verticalPadding
  );
}


// ============================================================
// FEEDBACK
// ============================================================

function showFeedback(
  message,
  type
) {
  feedbackMessage = message;
  feedbackType = type;

  if (type === "retry") {
    // About 5 seconds at 60 FPS.
    feedbackTimer = 300;
  } else {
    // About 2 seconds.
    feedbackTimer = 120;
  }
}


function drawFeedback() {
  if (feedbackTimer <= 0) {
    return;
  }

  feedbackTimer--;

  let boxW = min(
    width *
    (
      highVisibility
        ? 0.58
        : 0.50
    ),

    highVisibility
      ? 560
      : 470
  );

  let boxH =
    highVisibility
      ? 70
      : 52;

  let x =
    width / 2;

  let y =
    getHeaderHeight() +
    (
      highVisibility
        ? 40
        : 28
    );

  // Box
  if (
    feedbackType ===
    "success"
  ) {
    if (highVisibility) {
      fill(235, 255, 235);
    } else {
      fill(225, 245, 228);
    }
  } else {
    if (highVisibility) {
      fill(255, 245, 200);
    } else {
      fill(255, 235, 225);
    }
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

  // Text
  if (highVisibility) {
    fill(5);
  } else if (
    feedbackType ===
    "success"
  ) {
    fill(35, 110, 50);
  } else {
    fill(160, 55, 35);
  }

  textAlign(CENTER, CENTER);
  textStyle(BOLD);

  textSize(
    accessibleTextSize(
      boxW * 0.04,
      13,
      highVisibility ? 22 : 17
    )
  );

  let prefix = "";

  if (highVisibility) {
    if (
      feedbackType ===
      "success"
    ) {
      prefix = "✓ ";
    } else {
      prefix = "TRY AGAIN: ";
    }
  }

  text(
    prefix + feedbackMessage,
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
  if (!timerRunning) {
    return;
  }

  elapsedTime =
    millis() -
    timerStartTime;

  timerRunning = false;
}


function resumeTimer() {
  if (timerRunning) {
    return;
  }

  timerStartTime =
    millis() -
    elapsedTime;

  timerRunning = true;
}


function stopTimer() {
  if (!timerRunning) {
    return;
  }

  elapsedTime =
    millis() -
    timerStartTime;

  timerRunning = false;
}


function getCurrentTime() {
  if (timerRunning) {
    return (
      millis() -
      timerStartTime
    );
  }

  return elapsedTime;
}


function formatTime(milliseconds) {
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
      (milliseconds % 1000) /
      100
    );

  return (
    nf(minutes, 2) +
    ":" +
    nf(seconds, 2) +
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
        parsed.easy !== undefined
      ) {
        bestTimes.easy =
          parsed.easy;
      }

      if (
        parsed.medium !== undefined
      ) {
        bestTimes.medium =
          parsed.medium;
      }

      if (
        parsed.hard !== undefined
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
      JSON.stringify(bestTimes)
    );
  } catch (error) {
    console.log(
      "Best times could not be saved."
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
  noStroke();

  fill(0, 0, 0, 40);

  rect(
    x + 6,
    y + 6,
    w,
    h,
    22
  );

  fill(255);

  if (highVisibility) {
    stroke(10);
    strokeWeight(4);
  } else {
    noStroke();
  }

  rect(
    x,
    y,
    w,
    h,
    22
  );

  noStroke();
}


function drawOverlayButton(
  x,
  y,
  w,
  h,
  label,
  primary
) {
  if (primary) {
    if (highVisibility) {
      fill(0, 75, 150);
    } else {
      fill(69, 154, 79);
    }
  } else {
    if (highVisibility) {
      fill(255);
    } else {
      fill(245, 250, 245);
    }
  }

  if (highVisibility) {
    stroke(10);
    strokeWeight(3);
  } else if (!primary) {
    stroke(69, 154, 79);
    strokeWeight(2);
  } else {
    noStroke();
  }

  rect(
    x,
    y,
    w,
    h,
    12
  );

  noStroke();

  if (primary) {
    fill(255);
  } else {
    if (highVisibility) {
      fill(5);
    } else {
      fill(55, 125, 67);
    }
  }

  textAlign(CENTER, CENTER);
  textStyle(BOLD);

  textSize(
    accessibleTextSize(
      w * 0.07,
      13,
      highVisibility ? 19 : 15
    )
  );

  text(
    label,
    x,
    y
  );
}


// ============================================================
// HELP / INSTRUCTIONS OVERLAY
// ============================================================

function getHelpOverlayLayout() {
  let sidePadding = constrain(
    width * 0.06,
    18,
    70
  );

  let w = min(
    width - sidePadding * 2,
    650
  );

  let h = min(
    height * 0.68,
    highVisibility ? 470 : 430
  );

  h = min(
    h,
    height - 44
  );

  let centerX = width / 2;
  let centerY = height / 2;

  return {
    centerX,
    centerY,
    w,
    h,
    top: centerY - h / 2
  };
}


function drawHelpOverlay() {
  drawOverlayBackground();

  let layout =
    getHelpOverlayLayout();

  let centerX =
    layout.centerX;

  let centerY =
    layout.centerY;

  let w = layout.w;
  let h = layout.h;

  let top = layout.top;

  drawOverlayCard(
    centerX,
    centerY,
    w,
    h
  );

  // Title
  if (highVisibility) {
    fill(10);
  } else {
    fill(45, 110, 60);
  }

  textAlign(CENTER, CENTER);
  textStyle(BOLD);

  textSize(
    accessibleTextSize(
      w * 0.052,
      25,
      highVisibility ? 40 : 34
    )
  );

  text(
    "How to Play",
    centerX,
    top + h * 0.15
  );

  // Instructions
  let instructionWidth =
    w * 0.80;

  let instructionY =
    top + h * 0.31;

  let instructionSize =
    accessibleTextSize(
      w * 0.027,
      13,
      highVisibility ? 21 : 17
    );

  let spacing = constrain(
    h * 0.14,
    45,
    65
  );

  fill(
    highVisibility
      ? 10
      : 60
  );

  textAlign(CENTER, TOP);

  textStyle(
    highVisibility
      ? BOLD
      : NORMAL
  );

  textSize(instructionSize);

  textLeading(
    instructionSize * 1.30
  );

  text(
    "1. Click and drag an apple towards the basket.",
    centerX,
    instructionY,
    instructionWidth
  );

  text(
    "2. Release the apple when the basket highlights.",
    centerX,
    instructionY + spacing,
    instructionWidth
  );

  text(
    "3. If an apple misses the basket, pick it up from the grass and try again.",
    centerX,
    instructionY + spacing * 2,
    instructionWidth
  );

  // Continue
  let buttonW = constrain(
    w * 0.36,
    155,
    highVisibility ? 220 : 200
  );

  let buttonH = constrain(
    h * 0.12,
    highVisibility ? 55 : 46,
    highVisibility ? 65 : 55
  );

  let buttonY =
    top + h * 0.86;

  drawOverlayButton(
    centerX,
    buttonY,
    buttonW,
    buttonH,
    "CONTINUE",
    true
  );
}


// ============================================================
// PAUSE OVERLAY
// ============================================================

function getPauseLayout() {
  let w = min(
    width * 0.82,
    520
  );

  let h = min(
    height * 0.55,
    330
  );

  h = min(
    h,
    height - 40
  );

  return {
    x: width / 2,
    y: height / 2,
    w,
    h,

    buttonW: min(
      w * 0.55,
      highVisibility ? 245 : 220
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

  if (highVisibility) {
    fill(10);
  } else {
    fill(45, 110, 60);
  }

  textAlign(CENTER, CENTER);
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
    layout.y - layout.h * 0.27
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
    layout.y - layout.h * 0.12,
    layout.w * 0.80
  );

  drawOverlayButton(
    layout.x,
    layout.y + layout.h * 0.10,
    layout.buttonW,
    highVisibility ? 62 : 55,
    "RESUME EXERCISE",
    true
  );

  drawOverlayButton(
    layout.x,
    layout.y + layout.h * 0.32,
    layout.buttonW,
    highVisibility ? 58 : 50,
    "EXIT EXERCISE",
    false
  );
}


// ============================================================
// EXIT CONFIRMATION
// ============================================================

function getExitLayout() {
  let w = min(
    width * 0.82,
    540
  );

  let h = min(
    height * 0.52,
    330
  );

  h = min(
    h,
    height - 40
  );

  return {
    x: width / 2,
    y: height / 2,
    w,
    h,

    buttonW: min(
      w * 0.34,
      highVisibility ? 200 : 180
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

  if (highVisibility) {
    fill(10);
  } else {
    fill(45, 110, 60);
  }

  textAlign(CENTER, CENTER);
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
    layout.y - layout.h * 0.27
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
    layout.y - layout.h * 0.10,
    layout.w * 0.80
  );

  let buttonY =
    layout.y +
    layout.h * 0.23;

  drawOverlayButton(
    layout.x -
    layout.buttonW / 2 -
    layout.gap,

    buttonY,

    layout.buttonW,
    layout.buttonH,

    "KEEP PLAYING",
    true
  );

  drawOverlayButton(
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
  let padding = constrain(
    width * 0.06,
    20,
    70
  );

  let panelW = min(
    width - padding * 2,
    650
  );

  let panelH = min(
    height * 0.76,
    580
  );

  panelH = min(
    panelH,
    height - 40
  );

  return {
    x: width / 2,
    y: height / 2,
    panelW,
    panelH
  };
}


function drawCompletionScreen() {
  drawGround();

  let layout =
    getCompletionLayout();

  drawOverlayCard(
    layout.x,
    layout.y,
    layout.panelW,
    layout.panelH
  );

  let checkSize = constrain(
    layout.panelW * 0.13,
    70,
    highVisibility ? 95 : 85
  );

  // Checkmark
  if (highVisibility) {
    fill(0, 75, 150);
    stroke(10);
    strokeWeight(3);
  } else {
    fill(72, 160, 80);
    noStroke();
  }

  ellipse(
    layout.x,
    layout.y - layout.panelH * 0.32,
    checkSize,
    checkSize
  );

  noStroke();

  fill(255);

  textAlign(CENTER, CENTER);
  textStyle(BOLD);

  textSize(
    checkSize * 0.52
  );

  text(
    "✓",
    layout.x,
    layout.y - layout.panelH * 0.32
  );

  // Title
  if (highVisibility) {
    fill(10);
  } else {
    fill(45, 110, 60);
  }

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
    layout.y - layout.panelH * 0.14
  );

  // Apples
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
    " apples!",

    layout.x,
    layout.y - layout.panelH * 0.02
  );

  // Difficulty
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
    layout.y + layout.panelH * 0.07
  );

  // Final time
  if (highVisibility) {
    fill(0, 65, 140);
  } else {
    fill(55, 125, 67);
  }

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
    formatTime(elapsedTime),

    layout.x,
    layout.y + layout.panelH * 0.17
  );

  // Best
  fill(
    highVisibility
      ? 10
      : 90
  );

  textStyle(BOLD);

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
      bestTimes[difficulty]
    ),

    layout.x,
    layout.y + layout.panelH * 0.26
  );

  // Encouragement
  if (highVisibility) {
    fill(10);
  } else {
    fill(55, 125, 67);
  }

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
    layout.y + layout.panelH * 0.35,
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

  let buttonW = min(
    layout.panelW * 0.34,
    highVisibility ? 220 : 200
  );

  let buttonH = constrain(
    layout.panelH * 0.10,
    highVisibility ? 56 : 48,
    highVisibility ? 66 : 55
  );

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

  drawOverlayButton(
    buttons.playX,
    buttons.y,
    buttons.buttonW,
    buttons.buttonH,
    "PLAY AGAIN",
    true
  );

  drawOverlayButton(
    buttons.returnX,
    buttons.y,
    buttons.buttonW,
    buttons.buttonH,
    "RETURN TO GARDEN",
    false
  );
}


function pointInsidePlayAgainButton(
  px,
  py
) {
  let buttons =
    getCompletionButtons();

  return pointInsideRectangle(
    px,
    py,
    buttons.playX,
    buttons.y,
    buttons.buttonW,
    buttons.buttonH
  );
}


function pointInsideReturnButton(
  px,
  py
) {
  let buttons =
    getCompletionButtons();

  return pointInsideRectangle(
    px,
    py,
    buttons.returnX,
    buttons.y,
    buttons.buttonW,
    buttons.buttonH
  );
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
    px > x - w / 2 &&
    px < x + w / 2 &&
    py > y - h / 2 &&
    py < y + h / 2
  );
}


// ============================================================
// AUDIO
// ============================================================

function initializeAudio() {
  if (audioContext === null) {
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


function playTone(
  frequency,
  duration,
  volume
) {
  if (!soundEnabled) {
    return;
  }

  try {
    initializeAudio();

    if (!audioContext) {
      return;
    }

    let oscillator =
      audioContext.createOscillator();

    let gain =
      audioContext.createGain();

    oscillator.connect(gain);

    gain.connect(
      audioContext.destination
    );

    oscillator.type = "sine";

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
    // Game continues without audio.
  }
}


function playSuccessSound() {
  if (!soundEnabled) {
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
  if (!soundEnabled) {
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
  if (!soundEnabled) {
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
// GAME COMPLETE
// ============================================================

function checkGameComplete() {
  if (
    collectedCount >=
    getTotalApples()
  ) {
    stopTimer();

    let previousBest =
      bestTimes[difficulty];

    if (
      previousBest === null ||
      elapsedTime < previousBest
    ) {
      bestTimes[difficulty] =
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
          gameState = "complete";
          overlayState = "none";
        }
      },
      700
    );
  }
}


// ============================================================
// MOUSE
// ============================================================

function mousePressed() {
  // Overlay
  if (
    overlayState !==
    "none"
  ) {
    handleOverlayClick(
      mouseX,
      mouseY
    );

    return;
  }

  // Opening screen
  if (
    gameState ===
    "instructions"
  ) {
    if (
      pointInsideDifficulty(
        mouseX,
        mouseY,
        "easy"
      )
    ) {
      difficulty = "easy";
      createGame();
      return;
    }

    if (
      pointInsideDifficulty(
        mouseX,
        mouseY,
        "medium"
      )
    ) {
      difficulty = "medium";
      createGame();
      return;
    }

    if (
      pointInsideDifficulty(
        mouseX,
        mouseY,
        "hard"
      )
    ) {
      difficulty = "hard";
      createGame();
      return;
    }

    if (
      pointInsideStartButton(
        mouseX,
        mouseY
      )
    ) {
      startGame();
    }

    return;
  }

  // Completion
  if (
    gameState ===
    "complete"
  ) {
    if (
      pointInsidePlayAgainButton(
        mouseX,
        mouseY
      )
    ) {
      restartGame();
      return;
    }

    if (
      pointInsideReturnButton(
        mouseX,
        mouseY
      )
    ) {
      returnToGarden();
      return;
    }

    return;
  }

  if (
    gameState !==
    "playing"
  ) {
    return;
  }

  // Controls
  if (
    pointInsideBackButton(
      mouseX,
      mouseY
    )
  ) {
    requestExit();
    return;
  }

  if (
    pointInsideSoundButton(
      mouseX,
      mouseY
    )
  ) {
    soundEnabled =
      !soundEnabled;

    return;
  }

  if (
    pointInsidePauseButton(
      mouseX,
      mouseY
    )
  ) {
    overlayState = "paused";

    pauseTimer();

    return;
  }

  if (
    pointInsideHelpButton(
      mouseX,
      mouseY
    )
  ) {
    overlayState = "help";

    pauseTimer();

    return;
  }

  if (
    pointInsideVisibilityButton(
      mouseX,
      mouseY
    )
  ) {
    highVisibility =
      !highVisibility;

    return;
  }

  // Apples
  for (
    let i = apples.length - 1;
    i >= 0;
    i--
  ) {
    let apple =
      apples[i];

    if (
      apple.contains(
        mouseX,
        mouseY
      )
    ) {
      selectedApple = apple;

      apple.startDrag(
        mouseX,
        mouseY
      );

      break;
    }
  }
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
  if (
    touches.length === 0
  ) {
    return false;
  }

  let tx = touches[0].x;
  let ty = touches[0].y;

  // Overlay
  if (
    overlayState !==
    "none"
  ) {
    handleOverlayClick(
      tx,
      ty
    );

    return false;
  }

  // Opening
  if (
    gameState ===
    "instructions"
  ) {
    if (
      pointInsideDifficulty(
        tx,
        ty,
        "easy"
      )
    ) {
      difficulty = "easy";
      createGame();
      return false;
    }

    if (
      pointInsideDifficulty(
        tx,
        ty,
        "medium"
      )
    ) {
      difficulty = "medium";
      createGame();
      return false;
    }

    if (
      pointInsideDifficulty(
        tx,
        ty,
        "hard"
      )
    ) {
      difficulty = "hard";
      createGame();
      return false;
    }

    if (
      pointInsideStartButton(
        tx,
        ty
      )
    ) {
      startGame();
    }

    return false;
  }

  // Complete
  if (
    gameState ===
    "complete"
  ) {
    if (
      pointInsidePlayAgainButton(
        tx,
        ty
      )
    ) {
      restartGame();
      return false;
    }

    if (
      pointInsideReturnButton(
        tx,
        ty
      )
    ) {
      returnToGarden();
      return false;
    }

    return false;
  }

  // Playing
  if (
    gameState ===
    "playing"
  ) {
    if (
      pointInsideBackButton(
        tx,
        ty
      )
    ) {
      requestExit();
      return false;
    }

    if (
      pointInsideSoundButton(
        tx,
        ty
      )
    ) {
      soundEnabled =
        !soundEnabled;

      return false;
    }

    if (
      pointInsidePauseButton(
        tx,
        ty
      )
    ) {
      overlayState = "paused";

      pauseTimer();

      return false;
    }

    if (
      pointInsideHelpButton(
        tx,
        ty
      )
    ) {
      overlayState = "help";

      pauseTimer();

      return false;
    }

    if (
      pointInsideVisibilityButton(
        tx,
        ty
      )
    ) {
      highVisibility =
        !highVisibility;

      return false;
    }

    for (
      let i = apples.length - 1;
      i >= 0;
      i--
    ) {
      let apple =
        apples[i];

      if (
        apple.contains(
          tx,
          ty
        )
      ) {
        selectedApple = apple;

        apple.startDrag(
          tx,
          ty
        );

        break;
      }
    }
  }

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
  // Pause
  if (
    overlayState ===
    "paused"
  ) {
    let layout =
      getPauseLayout();

    let resumeHeight =
      highVisibility
        ? 62
        : 55;

    let exitHeight =
      highVisibility
        ? 58
        : 50;

    if (
      pointInsideRectangle(
        px,
        py,
        layout.x,
        layout.y + layout.h * 0.10,
        layout.buttonW,
        resumeHeight
      )
    ) {
      overlayState = "none";

      resumeTimer();

      return;
    }

    if (
      pointInsideRectangle(
        px,
        py,
        layout.x,
        layout.y + layout.h * 0.32,
        layout.buttonW,
        exitHeight
      )
    ) {
      overlayState =
        "confirmExit";

      return;
    }
  }

  // Help
  else if (
    overlayState ===
    "help"
  ) {
    let layout =
      getHelpOverlayLayout();

    let buttonW = constrain(
      layout.w * 0.36,
      155,
      highVisibility ? 220 : 200
    );

    let buttonH = constrain(
      layout.h * 0.12,
      highVisibility ? 55 : 46,
      highVisibility ? 65 : 55
    );

    let buttonY =
      layout.top +
      layout.h * 0.86;

    if (
      pointInsideRectangle(
        px,
        py,
        layout.centerX,
        buttonY,
        buttonW,
        buttonH
      )
    ) {
      overlayState = "none";

      resumeTimer();

      return;
    }
  }

  // Exit confirmation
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
      overlayState = "none";

      resumeTimer();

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

  gameState = "playing";
  overlayState = "none";

  startTimer();
}


// ============================================================
// RETURN TO GARDEN
// ============================================================

function returnToGarden() {
  timerRunning = false;
  elapsedTime = 0;
  window.location.href = "../index.html";
}


// ============================================================
// CAPITALIZE
// ============================================================

function capitalize(word) {
  return (
    word.charAt(0).toUpperCase() +
    word.slice(1)
  );
}


// ============================================================
// WINDOW RESIZE
// ============================================================

function windowResized() {
  // Preserve the timer before rebuilding
  // the responsive layout.
  let wasPlaying =
    gameState === "playing";

  let savedElapsed =
    getCurrentTime();

  let wasRunning =
    timerRunning;

  resizeCanvas(
    windowWidth,
    windowHeight
  );

  createGame();

  // Restore timer instead of resetting it
  // when the browser is resized.
  if (wasPlaying) {
    elapsedTime =
      savedElapsed;

    if (wasRunning) {
      timerStartTime =
        millis() -
        elapsedTime;

      timerRunning = true;
    } else {
      timerRunning = false;
    }
  }
}