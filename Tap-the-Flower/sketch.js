// ============================================================
// FLOWER POWER - TAP THE FLOWER
// COMPLETE PASTE-READY VERSION
// ============================================================

const DESIGN_WIDTH = 1200;
const DESIGN_HEIGHT = 700;

let gameScale = 1;
let offsetX = 0;
let offsetY = 0;

// ============================================================
// GAME STATE
// ============================================================

let screen = "home";

let selectedTheme = "Fall";
let difficulty = "Easy";

let flowers = [];
let particles = [];
let tapFeedback = [];

// Generated sound effects (no external audio files required)
let audioContext = null;
let soundEnabled = true;
let backgroundMusic = null;

function ensureAudio() {
    if (!soundEnabled) return;

    if (!audioContext) {
        let AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) audioContext = new AudioCtx();
    }

    if (audioContext && audioContext.state == "suspended") {
        audioContext.resume();
    }
}

function playTone(frequency, duration, volume, type) {

    // If sound is turned off, do not play anything
    if (!soundEnabled) {
        return;
    }

    ensureAudio();

    if (!audioContext) {
        return;
    }

    let now = audioContext.currentTime;

    let oscillator = audioContext.createOscillator();
    let gain = audioContext.createGain();

    oscillator.type = type || "sine";

    oscillator.frequency.setValueAtTime(
        frequency,
        now
    );

    gain.gain.setValueAtTime(
        volume,
        now
    );

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        now + duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start(now);
    oscillator.stop(now + duration);
}

function playUiSound() {
    playTone(330, 0.08, 0.025, "sine");
}

function playBloomSound() {
    playTone(660, 0.12, 0.025, "sine");
    setTimeout(() => playTone(880, 0.14, 0.018, "sine"), 70);
}

function playTapSound() {
    playTone(784, 0.12, 0.03, "triangle");
    setTimeout(() => playTone(988, 0.14, 0.026, "sine"), 55);
    setTimeout(() => playTone(1175, 0.18, 0.022, "sine"), 110);
}

function playEarlySound() {
    playTone(220, 0.13, 0.025, "square");
}

function playWiltSound() {
    ensureAudio();

    if (!audioContext) return;

    // Sad descending sound when a flower wilts
    playTone(420, 0.18, 0.045, "sine");

    setTimeout(() => {
        playTone(330, 0.20, 0.04, "sine");
    }, 130);

    setTimeout(() => {
        playTone(240, 0.28, 0.035, "triangle");
    }, 260);

    setTimeout(() => {
        playTone(170, 0.35, 0.025, "triangle");
    }, 400);
}

function startBackgroundMusic() {

    if (!soundEnabled) return;

    if (!backgroundMusic) {
        backgroundMusic =
            document.getElementById("background-music");
    }

    // If there is no background music element, continue normally
    if (!backgroundMusic) {
        return;
    }

    backgroundMusic.volume = 0.16;

    if (backgroundMusic.paused) {
        backgroundMusic.play().catch(error => {
            console.warn(
                "Background music could not be played:",
                error
            );
        });
    }
}

function pauseBackgroundMusic(reset = false) {
    if (!backgroundMusic) return;

    backgroundMusic.pause();

    if (reset) {
        backgroundMusic.currentTime = 0;
    }
}

let score = 0;
let earlyClicks = 0;
let missedClicks = 0;
let wiltedFlowers = 0;

let reactionTime = 0;
let bestReactionTime = 0;
let totalReactionTime = 0;

let message = "";

let gameLength = 45;
let startTime = 0;

let maxFlowers = 2;
let growthSpeed = 0.15;

let minSpawnTime = 2500;
let maxSpawnTime = 4000;

let nextFlowerTime = 0;

let wiltTime = 4000;
let wiltDisplayTime = 1000;

let minimumFlowerDistance = 190;

let gamePaused = false;
let pauseStartTime = 0;
let countdownActive = false;
let countdownStartTime = 0;
let countdownDuration = 4000;

// Background animation
let clouds = [];
let leaves = [];
let snowflakes = [];
let petals = [];
let stars = [];

// ============================================================
// SETUP
// ============================================================

function setup() {

    createCanvas(
        windowWidth,
        windowHeight
    );

    textFont("Arial");

    calculateGameScale();

    createBackgroundAnimations();
}

// ============================================================
// WINDOW RESIZE
// ============================================================

function windowResized() {

    resizeCanvas(
        windowWidth,
        windowHeight
    );

    calculateGameScale();
}

// ============================================================
// RESPONSIVE SCALE
// ============================================================

function calculateGameScale() {

    let scaleX = width / DESIGN_WIDTH;
    let scaleY = height / DESIGN_HEIGHT;

    gameScale = min(scaleX, scaleY);

    offsetX =
        (width - DESIGN_WIDTH * gameScale) / 2;

    offsetY =
        (height - DESIGN_HEIGHT * gameScale) / 2;
}

// ============================================================
// MOUSE POSITION
// ============================================================

function getGameMouseX() {
    return (mouseX - offsetX) / gameScale;
}

function getGameMouseY() {
    return (mouseY - offsetY) / gameScale;
}

// ============================================================
// BACKGROUND ANIMATION OBJECTS
// ============================================================

function createBackgroundAnimations() {

    clouds = [];

    for (
        let i = 0;
        i < 6;
        i++
    ) {

        clouds.push({

            x:
                random(width),

            y:
                random(
                    70,
                    300
                ),

            size:
                random(
                    0.6,
                    1.3
                ),

            speed:
                random(
                    0.08,
                    0.25
                )
        });
    }


    leaves = [];

    for (
        let i = 0;
        i < 35;
        i++
    ) {

        leaves.push({

            x:
                random(
                    DESIGN_WIDTH
                ),

            y:
                random(
                    DESIGN_HEIGHT
                ),

            size:
                random(
                    5,
                    12
                ),

            speed:
                random(
                    0.4,
                    1.2
                ),

            phase:
                random(
                    TWO_PI
                )
        });
    }


    snowflakes = [];

    for (
        let i = 0;
        i < 55;
        i++
    ) {

        snowflakes.push({

            x:
                random(
                    DESIGN_WIDTH
                ),

            y:
                random(
                    DESIGN_HEIGHT
                ),

            size:
                random(
                    3,
                    8
                ),

            speed:
                random(
                    0.4,
                    1.3
                ),

            phase:
                random(
                    TWO_PI
                )
        });
    }


    petals = [];

    for (
        let i = 0;
        i < 35;
        i++
    ) {

        petals.push({

            x:
                random(
                    DESIGN_WIDTH
                ),

            y:
                random(
                    DESIGN_HEIGHT
                ),

            size:
                random(
                    5,
                    11
                ),

            speed:
                random(
                    0.3,
                    1
                ),

            phase:
                random(
                    TWO_PI
                )
        });
    }


    stars = [];

    for (
        let i = 0;
        i < 90;
        i++
    ) {

        stars.push({

            x:
                random(
                    DESIGN_WIDTH
                ),

            y:
                random(
                    110,
                    475
                ),

            size:
                random(
                    1,
                    4
                ),

            phase:
                random(
                    TWO_PI
                )
        });
    }
}

// ============================================================
// DRAW
// ============================================================

function draw() {

    background(
        190,
        225,
        245
    );

    if (screen == "game") {
        drawGameSideBleed();
    }

    push();

    translate(offsetX, offsetY);
    scale(gameScale);


    if (
        screen == "home"
    ) {

        drawHomeScreen();
    }

    else if (
        screen == "setup"
    ) {

        drawSetupScreen();
    }

    else if (
        screen == "game"
    ) {

        drawGame();
    }

    else if (
        screen == "results"
    ) {

        drawResultsScreen();
    }


    drawParticles();

    drawTapFeedback();

    pop();
}

function drawGameSideBleed() {
    let leftWidth = offsetX;
    let rightX = offsetX + DESIGN_WIDTH * gameScale;
    let rightWidth = width - rightX;
    let gameTop = offsetY;
    let gameBottom = offsetY + DESIGN_HEIGHT * gameScale;

    let skyColor = [250, 220, 170];
    let groundColor = [135, 185, 75];

    if (selectedTheme == "Cherry") {
        skyColor = [245, 220, 232];
        groundColor = [160, 215, 125];
    } else if (selectedTheme == "Winter") {
        skyColor = [190, 220, 242];
        groundColor = [245, 250, 255];
    } else if (selectedTheme == "Space") {
        skyColor = [13, 16, 48];
        groundColor = null;
    }

    noStroke();
fill(...skyColor);

// Left side
rect(
    0,
    0,
    leftWidth,
    height
);

// Right side
rect(
    rightX,
    0,
    rightWidth,
    height
);

// Fill space ABOVE the game
rect(
    0,
    0,
    width,
    gameTop
);

// Fill space BELOW the game
rect(
    0,
    gameBottom,
    width,
    height - gameBottom
);


    if (groundColor) {
        fill(...groundColor);
        let groundY = offsetY + 480 * gameScale;
        rect(0, groundY, leftWidth, height - groundY);
        rect(rightX, groundY, rightWidth, height - groundY);
    }
}

// ============================================================
// FULL SCREEN MENU BACKGROUND
// ============================================================

function drawFullScreenBackground() {

    // =========================================================
    // GAME SCREEN FULL-WINDOW BACKGROUNDS
    // =========================================================

    if (screen === "game") {

        // FALL
        if (selectedTheme === "Fall") {

            background(
                250,
                220,
                170
            );

            noStroke();

            // Distant green area
            fill(
                160,
                195,
                90
            );

            rect(
                0,
                height * 0.68,
                width,
                height * 0.32
            );

            // Foreground grass
            fill(
                135,
                185,
                75
            );

            rect(
                0,
                height * 0.78,
                width,
                height * 0.22
            );
        }


        // =====================================================
        // SPACE
        // =====================================================

        else if (selectedTheme === "Space") {

            background(
                13,
                16,
                48
            );

            noStroke();

            // Purple nebula
            fill(
                90,
                40,
                170,
                25
            );

            ellipse(
                width * 0.18,
                height * 0.45,
                width * 0.45,
                height * 0.45
            );


            // Blue nebula
            fill(
                20,
                140,
                190,
                20
            );

            ellipse(
                width * 0.75,
                height * 0.40,
                width * 0.50,
                height * 0.45
            );


            // Ground
            fill(
                58,
                54,
                91
            );

            rect(
                0,
                height * 0.68,
                width,
                height * 0.32
            );


            // Distant lunar terrain
            fill(
                82,
                76,
                116
            );

            ellipse(
                width * 0.25,
                height,
                width * 0.8,
                height * 0.45
            );


            fill(
                68,
                63,
                103
            );

            ellipse(
                width * 0.80,
                height,
                width * 0.7,
                height * 0.38
            );
        }


        // =====================================================
        // WINTER
        // =====================================================

        else if (selectedTheme === "Winter") {

            background(
                190,
                220,
                242
            );

            noStroke();


            // Snow
            fill(
                245,
                250,
                255
            );

            rect(
                0,
                height * 0.68,
                width,
                height * 0.32
            );


            // Snow hill
            fill(
                225,
                240,
                250
            );

            ellipse(
                width * 0.28,
                height,
                width * 0.85,
                height * 0.45
            );
        }


        // =====================================================
        // CHERRY BLOSSOM
        // =====================================================

        else if (selectedTheme === "Cherry") {

            background(
                245,
                220,
                232
            );

            noStroke();


            // Grass
            fill(
                160,
                215,
                125
            );

            rect(
                0,
                height * 0.68,
                width,
                height * 0.32
            );


            // Hill
            fill(
                145,
                200,
                115
            );

            ellipse(
                width * 0.28,
                height,
                width * 0.85,
                height * 0.45
            );
        }


        return;
    }


    // =========================================================
    // HOME / SETUP / RESULTS BACKGROUND
    // =========================================================

    background(
        190,
        225,
        245
    );


    if (
        screen === "home" ||
        screen === "setup" ||
        screen === "results"
    ) {

        noStroke();


        // =====================================================
        // SUN GLOW
        // =====================================================

        for (
            let s = 220;
            s >= 100;
            s -= 20
        ) {

            fill(
                255,
                220,
                90,
                10
            );

            circle(
                width * 0.84,
                height * 0.16,
                s
            );
        }


        // Sun
        fill(
            255,
            220,
            80
        );

        circle(
            width * 0.84,
            height * 0.16,
            80
        );


        // Clouds
        drawClouds();


        // =====================================================
        // GRASS
        // =====================================================

        fill(
            170,
            220,
            95
        );

        rect(
            0,
            height * 0.80,
            width,
            height * 0.20
        );


        fill(
            125,
            195,
            65
        );

        rect(
            0,
            height * 0.90,
            width,
            height * 0.10
        );
    }
}

// ============================================================
// CLOUDS
// ============================================================

function drawClouds() {

    for (
        let cloud of clouds
    ) {

        cloud.x +=
            cloud.speed;


        if (
            cloud.x >
            width + 180
        ) {

            cloud.x =
                -180;
        }


        drawCloud(
            cloud.x,
            cloud.y,
            cloud.size
        );
    }
}

function drawCloud(
    x,
    y,
    s
) {

    noStroke();

    fill(
        255,
        255,
        255,
        205
    );


    ellipse(
        x,
        y,
        120 * s,
        45 * s
    );


    ellipse(
        x - 35 * s,
        y + 5 * s,
        65 * s,
        38 * s
    );


    ellipse(
        x + 40 * s,
        y + 5 * s,
        75 * s,
        42 * s
    );


    ellipse(
        x - 10 * s,
        y - 20 * s,
        65 * s,
        58 * s
    );


    ellipse(
        x + 30 * s,
        y - 15 * s,
        60 * s,
        50 * s
    );
}

// ============================================================
// HOME SCREEN
// ============================================================

function drawHomeScreen() {

    drawCard(
        300,
        50,
        600,
        575
    );


    // Header panel

    noStroke();

    fill(
        225,
        245,
        225
    );

    rect(
        320,
        70,
        560,
        115,
        20
    );

    fill(
        255,
        225,
        130,
        70
    );

    circle(
        DESIGN_WIDTH / 2,
        285,
        175
    );

    for (let i = 0; i < 6; i++) {
        let angle =
            TWO_PI * i / 6 +
            frameCount * 0.008;

        push();
        translate(
            DESIGN_WIDTH / 2 + cos(angle) * 100,
            285 + sin(angle) * 62
        );
        rotate(angle);
        fill(255, 170, 195, 175);
        ellipse(0, 0, 12, 7);
        pop();
    }


    // Title

    fill(
        45,
        105,
        60
    );

    textAlign(
        CENTER
    );

    textStyle(
        BOLD
    );

    textSize(
        50
    );


    text(
        "Tap the Flower",
        DESIGN_WIDTH / 2,
        125
    );


    fill(
        90
    );

    textStyle(
        NORMAL
    );

    textSize(
        20
    );


    text(
        "Grow your focus, one bloom at a time",
        DESIGN_WIDTH / 2,
        160
    );


    // Animated flower

    push();

    translate(
        DESIGN_WIDTH / 2,
        285 +
        sin(
            frameCount *
            0.035
        ) *
        5
    );

    rotate(
        sin(
            frameCount *
            0.02
        ) *
        0.04
    );

    drawMenuFlower(
        0,
        0,
        105
    );

    pop();


    fill(
        65
    );

    textSize(
        18
    );


    text(
        "Watch each flower bloom.",
        DESIGN_WIDTH / 2,
        395
    );


    text(
        "Tap the moment it opens to keep your garden thriving.",
        DESIGN_WIDTH / 2,
        428
    );


    text(
        "How quick are your reflexes?",
        DESIGN_WIDTH / 2,
        461
    );


    drawGreenButton(
        455,
        510,
        290,
        70,
        "LET'S GROW!"
    );


    fill(
        110
    );

    textStyle(
        NORMAL
    );

    textSize(
        13
    );


    text(
        "A little focus goes a long way",
        DESIGN_WIDTH / 2,
        600
    );


    textAlign(
        LEFT
    );
}

// ============================================================
// SETUP SCREEN
// ============================================================

function drawSetupScreen() {

    drawGrayButton(
        25,
        25,
        110,
        50,
        "← Back"
    );


    drawCard(
        220,
        25,
        760,
        650
    );


    fill(
        45,
        105,
        60
    );

    textAlign(
        CENTER
    );

    textStyle(
        BOLD
    );

    textSize(
        42
    );


    text(
        "Customize Your Garden",
        DESIGN_WIDTH / 2,
        80
    );


    fill(
        95
    );

    textStyle(
        NORMAL
    );

    textSize(
        18
    );


    text(
        "Choose a theme and difficulty before you begin.",
        DESIGN_WIDTH / 2,
        115
    );


    // Instructions

    fill(
        245,
        249,
        245
    );

    noStroke();


    rect(
        285,
        140,
        630,
        155,
        18
    );


    fill(
        65
    );

    textAlign(
        LEFT
    );

    textStyle(
        BOLD
    );

    textSize(
        17
    );


    text(
        "HOW TO PLAY",
        320,
        175
    );


    textStyle(
        NORMAL
    );

    textSize(
        16
    );


    text(
        "1. Watch for a flower to grow.",
        320,
        205
    );

    text(
        "2. Wait until the flower fully blooms.",
        320,
        232
    );

    text(
        "3. Tap when TAP! appears.",
        320,
        259
    );

    text(
        "4. Be quick — flowers will eventually wilt.",
        320,
        286
    );


    // Themes

    textAlign(
        CENTER
    );

    fill(
        65
    );

    textStyle(
        BOLD
    );

    textSize(
        18
    );


    text(
        "CHOOSE THEME",
        DESIGN_WIDTH / 2,
        335
    );


    drawChoiceButton(
        310,
        355,
        130,
        48,
        "Fall",
        selectedTheme == "Fall"
    );


    drawChoiceButton(
        460,
        355,
        130,
        48,
        "Space",
        selectedTheme == "Space"
    );


    drawChoiceButton(
        610,
        355,
        130,
        48,
        "Winter",
        selectedTheme == "Winter"
    );


    drawChoiceButton(
        760,
        355,
        130,
        48,
        "Cherry",
        selectedTheme == "Cherry"
    );


    fill(
        105
    );

    textStyle(
        NORMAL
    );

    textSize(
        12
    );


    text(
        "Autumn Leaves",
        375,
        425
    );

    text(
        "Alien Galaxy",
        525,
        425
    );

    text(
        "Snowfall",
        675,
        425
    );

    text(
        "Petals",
        825,
        425
    );


    // Difficulty

    fill(
        65
    );

    textStyle(
        BOLD
    );

    textSize(
        18
    );


    text(
        "CHOOSE DIFFICULTY",
        DESIGN_WIDTH / 2,
        470
    );


    drawChoiceButton(
        365,
        490,
        140,
        48,
        "Easy",
        difficulty == "Easy"
    );


    drawChoiceButton(
        530,
        490,
        140,
        48,
        "Medium",
        difficulty == "Medium"
    );


    drawChoiceButton(
        695,
        490,
        140,
        48,
        "Hard",
        difficulty == "Hard"
    );


    fill(
        100
    );

    textStyle(
        NORMAL
    );

    textSize(
        12
    );


    text(
        "Relaxed",
        435,
        558
    );

    text(
        "Balanced",
        600,
        558
    );

    text(
        "Challenge",
        765,
        558
    );


    drawGreenButton(
        485,
        590,
        230,
        55,
        "LET'S GROW!"
    );


    textAlign(
        LEFT
    );
}

// ============================================================
// GAME
// ============================================================

function drawGame() {

    drawGameBackground();

    // ============================================================
// START COUNTDOWN
// ============================================================

if (countdownActive) {

    let elapsed =
        millis() - countdownStartTime;

    let countdownNumber =
        3 - floor(elapsed / 1000);

// Soft countdown circle behind the number
noStroke();

fill(0, 0, 0, 110);

circle(
    DESIGN_WIDTH / 2,
    DESIGN_HEIGHT / 2,
    220
);

    textAlign(CENTER, CENTER);
    textStyle(BOLD);

    if (countdownNumber > 0) {

        fill(255);
        textSize(110);

        text(
            countdownNumber,
            DESIGN_WIDTH / 2,
            DESIGN_HEIGHT / 2
        );

    } else {

        fill(255, 240, 100);
        textSize(90);

        text(
            "GO!",
            DESIGN_WIDTH / 2,
            DESIGN_HEIGHT / 2
        );
    }

    // Countdown finished
    if (elapsed >= countdownDuration) {

        countdownActive = false;

        startTime = millis();

        createNewFlower();
        scheduleNextFlower();
    }

    textAlign(LEFT);
    textStyle(NORMAL);

    return;
}
    // Header

    fill(
        255,
        255,
        255,
        245
    );

    noStroke();


    rect(
        0,
        0,
        DESIGN_WIDTH,
        110
    );


    fill(
        220
    );


    rect(
        0,
        108,
        DESIGN_WIDTH,
        2
    );


    fill(
        45,
        105,
        60
    );

    textAlign(
        CENTER
    );

    textStyle(
        BOLD
    );

    textSize(
        34
    );


    text(
        "Tap the Flower",
        DESIGN_WIDTH / 2,
        42
    );


    fill(
        85
    );

    textStyle(
        NORMAL
    );

    textSize(
        15
    );


    text(
        "Wait for a full bloom, then tap before it wilts.",
        DESIGN_WIDTH / 2,
        72
    );


    // Back - left side
drawGrayButton(
    20,
    25,
    100,
    50,
    "← Back"
);

// Pause - left side
drawGrayButton(
    135,
    25,
    100,
    50,
    "Pause"
);

// Restart - left side
drawGrayButton(
    250,
    25,
    100,
    50,
    "Restart"
);

// Home - right side
drawGrayButton(
    935,
    25,
    100,
    50,
    "Home"
);

// Sound - right side
drawGrayButton(
    1050,
    25,
    125,
    50,
    soundEnabled ? "🔊 ON" : "🔇 OFF"
);


    // Timer

    let timePassed =
        (
            millis() -
            startTime
        ) / 1000;


    let timeLeft =
        gameLength -
        timePassed;


    if (
        timeLeft <= 0
    ) {

        pauseBackgroundMusic(true);

        screen =
            "results";

        return;
    }


    // Spawn flowers

    if (
        !gamePaused &&
        millis() >=
        nextFlowerTime &&
        flowers.length <
        maxFlowers
    ) {

        createNewFlower();

        scheduleNextFlower();
    }


    // Update flowers

    for (
        let i =
            flowers.length - 1;
        i >= 0;
        i--
    ) {

        let flower =
            flowers[i];


        if (
            !gamePaused
        ) {

            if (
                !flower.hasWilted &&
                flower.size <
                flower.maxSize
            ) {

                flower.size +=
                    flower.speed;

                flower.size =
                    min(
                        flower.size,
                        flower.maxSize
                    );
            }


            if (
                flower.size >=
                flower.maxSize &&
                !flower.hasBloomed
            ) {

                flower.size =
                    flower.maxSize;

                flower.hasBloomed =
                    true;

                flower.bloomTime =
                    millis();

                playBloomSound();
            }


            if (
                flower.hasBloomed &&
                !flower.hasWilted &&
                millis() -
                flower.bloomTime >=
                wiltTime
            ) {

                flower.hasWilted =
                    true;

                flower.wiltedAt =
                    millis();

                wiltedFlowers++;

                playWiltSound();

                message =
                    "A flower wilted! Keep watching.";

                // playWiltSound();
            }


            if (
                flower.hasWilted &&
                millis() -
                flower.wiltedAt >=
                wiltDisplayTime
            ) {

                flowers.splice(
                    i,
                    1
                );

                nextFlowerTime =
                    min(
                        nextFlowerTime,
                        millis() + 400
                    );

                continue;
            }
        }


        if (
            flower.hasWilted
        ) {

            drawWiltedFlower(
                flower
            );
        }

        else {

            drawFlower(
                flower
            );
        }


        // TAP label

        if (
            flower.hasBloomed &&
            !flower.hasWilted
        ) {

            let pulse =
                1 +
                sin(
                    frameCount *
                    0.12
                ) *
                0.08;


            push();

            translate(
                flower.x,
                flower.y -
                flower.size -
                38
            );

            scale(
                pulse
            );


            if (
                selectedTheme ==
                "Space"
            ) {

                fill(
                    130,
                    245,
                    255
                );
            }

            else {

                fill(
                    20
                );
            }


            noStroke();

            textAlign(
                CENTER
            );

            textStyle(
                BOLD
            );

            textSize(
                20
            );


            text(
                "TAP!",
                0,
                0
            );


            pop();
        }
    }


    drawGameHUD(
        timeLeft
    );


    // Message

    if (
        selectedTheme ==
        "Space"
    ) {

        fill(
            210,
            250,
            255
        );
    }

    else {

        fill(
            20
        );
    }


    textAlign(
        CENTER
    );

    textStyle(
        BOLD
    );

    textSize(
        17
    );


    text(
        message,
        480,
        670
    );


    if (
        gamePaused
    ) {

        drawPauseOverlay();
    }


    textStyle(
        NORMAL
    );

    textAlign(
        LEFT
    );
}

// ============================================================
// GAME HUD
// ============================================================

function drawGameHUD(
    timeLeft
) {

    drawStatusCard(
        950,
        135,
        220,
        510
    );


    fill(
        75
    );

    textAlign(
        CENTER
    );

    textStyle(
        BOLD
    );

    textSize(
        15
    );


    text(
        "FLOWERS TAPPED",
        1060,
        170
    );


    fill(
        50,
        140,
        70
    );

    textSize(
        46
    );


    text(
        score,
        1060,
        220
    );


    stroke(
        225
    );

    strokeWeight(
        2
    );


    line(
        980,
        245,
        1140,
        245
    );


    noStroke();


    fill(
        85
    );

    textStyle(
        NORMAL
    );

    textSize(
        14
    );


    text(
        "TIME REMAINING",
        1060,
        280
    );


    if (
        timeLeft <= 10
    ) {

        fill(
            190,
            70,
            60
        );
    }

    else {

        fill(
            50,
            130,
            65
        );
    }


    textStyle(
        BOLD
    );

    textSize(
        32
    );


    text(
        ceil(
            timeLeft
        ) +
        " sec",
        1060,
        320
    );


    // Progress bar

    fill(
        225
    );


    rect(
        985,
        340,
        150,
        12,
        8
    );


    let progress =
        map(
            timeLeft,
            0,
            gameLength,
            0,
            150
        );


    fill(
        65,
        155,
        80
    );


    rect(
        985,
        340,
        progress,
        12,
        8
    );


    fill(
        85
    );

    textStyle(
        NORMAL
    );

    textSize(
        14
    );


    text(
        "DIFFICULTY",
        1060,
        395
    );


    fill(
        50,
        130,
        65
    );

    textStyle(
        BOLD
    );

    textSize(
        20
    );


    text(
        difficulty,
        1060,
        425
    );


    stroke(
        225
    );


    line(
        980,
        450,
        1140,
        450
    );


    noStroke();


    fill(
        75
    );

    textStyle(
        NORMAL
    );

    textSize(
        14
    );


    text(
        "Early Taps",
        1020,
        490
    );


    text(
        earlyClicks,
        1110,
        490
    );


    text(
        "Wilted",
        1020,
        525
    );


    text(
        wiltedFlowers,
        1110,
        525
    );


    text(
        "Missed",
        1020,
        560
    );


    text(
        missedClicks,
        1110,
        560
    );


    if (
        reactionTime > 0
    ) {

        fill(
            50,
            130,
            65
        );

        textStyle(
            BOLD
        );

        textSize(
            13
        );


        text(
            "Last Reaction",
            1060,
            595
        );


        textSize(
            18
        );


        text(
            reactionTime.toFixed(
                2
            ) +
            " sec",
            1060,
            620
        );
    }
}

// ============================================================
// THEME BACKGROUND ROUTER
// ============================================================

function drawGameBackground() {

    if (
        selectedTheme ==
        "Space"
    ) {

        drawSpaceBackground();

        return;
    }


    if (
        selectedTheme ==
        "Winter"
    ) {

        drawWinterBackground();

        return;
    }


    if (
        selectedTheme ==
        "Cherry"
    ) {

        drawCherryBackground();

        return;
    }


    drawFallBackground();
}

// ============================================================
// FALL BACKGROUND
// ============================================================

function drawFallBackground() {

    noStroke();


    fill(
        245,
        205,
        145
    );


    rect(
        0,
        0,
        DESIGN_WIDTH,
        DESIGN_HEIGHT
    );


    fill(
        250,
        220,
        170
    );


    rect(
        0,
        110,
        DESIGN_WIDTH,
        370
    );


    // Sun

    fill(
        255,
        220,
        80
    );


    circle(
        800,
        200,
        110
    );


    // Hills

    fill(
        160,
        195,
        90
    );


    ellipse(
        280,
        590,
        900,
        330
    );


    fill(
        135,
        185,
        75
    );


    rect(
        0,
        480,
        DESIGN_WIDTH,
        220
    );


    drawFallTree(
        90,
        510,
        1.1
    );


    drawFallTree(
        830,
        510,
        1.2
    );


    // Falling leaves

    for (
        let leaf of leaves
    ) {

        if (
            !gamePaused
        ) {

            leaf.y +=
                leaf.speed;

            leaf.x +=
                sin(
                    frameCount *
                    0.02 +
                    leaf.phase
                ) *
                0.6;
        }


        if (
            leaf.y >
            DESIGN_HEIGHT
        ) {

            leaf.y =
                110;

            leaf.x =
                random(
                    900
                );
        }


        push();

        translate(
            leaf.x,
            leaf.y
        );

        rotate(
            frameCount *
            0.02 +
            leaf.phase
        );


        if (
            floor(
                leaf.phase *
                10
            ) %
            3 ==
            0
        ) {

            fill(
                217,
                121,
                50
            );
        }

        else if (
            floor(
                leaf.phase *
                10
            ) %
            3 ==
            1
        ) {

            fill(
                231,
                168,
                62
            );
        }

        else {

            fill(
                201,
                84,
                50
            );
        }


        noStroke();


        ellipse(
            0,
            0,
            leaf.size,
            leaf.size *
            0.55
        );


        pop();
    }
}

// ============================================================
// SPACE BACKGROUND
// ============================================================

function drawSpaceBackground() {

    noStroke();


    // Deep space

    fill(
        13,
        16,
        48
    );


    rect(
        0,
        0,
        DESIGN_WIDTH,
        DESIGN_HEIGHT
    );


    // Nebula glows

    fill(
        90,
        40,
        170,
        25
    );


    ellipse(
        230,
        300,
        500,
        260
    );


    fill(
        20,
        140,
        190,
        18
    );


    ellipse(
        720,
        330,
        600,
        260
    );


    // Stars

    for (
        let star of stars
    ) {

        let glow =
            160 +
            sin(
                frameCount *
                0.04 +
                star.phase
            ) *
            95;


        fill(
            255,
            255,
            255,
            glow
        );


        circle(
            star.x,
            star.y,
            star.size
        );
    }


    // Ringed planet

    push();

    translate(
        190,
        220
    );


    stroke(
        190,
        160,
        255,
        140
    );

    strokeWeight(
        8
    );

    noFill();


    ellipse(
        0,
        0,
        180,
        45
    );


    noStroke();


    fill(
        120,
        90,
        190
    );


    circle(
        0,
        0,
        90
    );


    fill(
        165,
        125,
        220,
        120
    );


    ellipse(
        -12,
        -12,
        45,
        20
    );


    pop();


    // Moon

    fill(
        235,
        238,
        220
    );


    circle(
        800,
        200,
        110
    );


    // Moon craters

    fill(
        190,
        195,
        185,
        120
    );


    circle(
        775,
        180,
        18
    );


    circle(
        820,
        220,
        25
    );


    circle(
        825,
        170,
        12
    );


    // Horizon glow

    fill(
        80,
        60,
        145,
        60
    );


    ellipse(
        480,
        500,
        1050,
        100
    );


    // Alien ground

    fill(
        58,
        54,
        91
    );


    rect(
        0,
        480,
        DESIGN_WIDTH,
        220
    );


    // Main lunar hill

    fill(
        82,
        76,
        116
    );


    ellipse(
        350,
        610,
        900,
        300
    );


    // Smaller distant hill

    fill(
        68,
        63,
        103
    );


    ellipse(
        850,
        630,
        650,
        240
    );


    // Ground craters

    drawCrater(
        180,
        575,
        90,
        30
    );


    drawCrater(
        430,
        625,
        115,
        35
    );


    drawCrater(
        690,
        550,
        65,
        22
    );


    drawCrater(
        835,
        630,
        100,
        30
    );


    // Tiny glowing crystals

    drawSpaceCrystal(
        110,
        570,
        0.8
    );


    drawSpaceCrystal(
        760,
        590,
        0.65
    );


    drawSpaceCrystal(
        880,
        540,
        0.5
    );
}

// ============================================================
// SPACE CRATER
// ============================================================

function drawCrater(
    x,
    y,
    w,
    h
) {

    noStroke();


    fill(
        42,
        40,
        72,
        160
    );


    ellipse(
        x,
        y,
        w,
        h
    );


    fill(
        105,
        95,
        135,
        100
    );


    ellipse(
        x,
        y - 3,
        w * 0.75,
        h * 0.55
    );
}

// ============================================================
// SPACE CRYSTAL
// ============================================================

function drawSpaceCrystal(
    x,
    y,
    s
) {

    noStroke();


    fill(
        40,
        220,
        255,
        35
    );


    ellipse(
        x,
        y - 20 * s,
        55 * s,
        70 * s
    );


    fill(
        70,
        225,
        255
    );


    triangle(
        x,
        y - 55 * s,
        x - 14 * s,
        y,
        x + 14 * s,
        y
    );


    fill(
        210,
        110,
        255
    );


    triangle(
        x + 18 * s,
        y - 38 * s,
        x + 7 * s,
        y,
        x + 29 * s,
        y
    );
}

// ============================================================
// WINTER BACKGROUND
// ============================================================

function drawWinterBackground() {

    noStroke();


    fill(
        190,
        220,
        242
    );


    rect(
        0,
        0,
        DESIGN_WIDTH,
        DESIGN_HEIGHT
    );


    fill(
        245,
        250,
        255
    );


    rect(
        0,
        480,
        DESIGN_WIDTH,
        220
    );


    fill(
        225,
        240,
        250
    );


    ellipse(
        350,
        610,
        900,
        300
    );


    for (
        let flake of snowflakes
    ) {

        if (
            !gamePaused
        ) {

            flake.y +=
                flake.speed;

            flake.x +=
                sin(
                    frameCount *
                    0.015 +
                    flake.phase
                ) *
                0.4;
        }


        if (
            flake.y >
            DESIGN_HEIGHT
        ) {

            flake.y =
                110;

            flake.x =
                random(
                    DESIGN_WIDTH
                );
        }


        fill(
            255,
            255,
            255,
            220
        );


        circle(
            flake.x,
            flake.y,
            flake.size
        );
    }
}

// ============================================================
// CHERRY BACKGROUND
// ============================================================

function drawCherryBackground() {

    noStroke();


    fill(
        245,
        220,
        232
    );


    rect(
        0,
        0,
        DESIGN_WIDTH,
        DESIGN_HEIGHT
    );


    fill(
        160,
        215,
        125
    );


    rect(
        0,
        480,
        DESIGN_WIDTH,
        220
    );


    fill(
        145,
        200,
        115
    );


    ellipse(
        350,
        610,
        900,
        300
    );


    drawCherryTree(
        90,
        510,
        1.1
    );


    drawCherryTree(
        830,
        510,
        1.2
    );


    for (
        let petal of petals
    ) {

        if (
            !gamePaused
        ) {

            petal.y +=
                petal.speed;

            petal.x +=
                sin(
                    frameCount *
                    0.02 +
                    petal.phase
                ) *
                0.5;
        }


        if (
            petal.y >
            DESIGN_HEIGHT
        ) {

            petal.y =
                110;

            petal.x =
                random(
                    900
                );
        }


        push();

        translate(
            petal.x,
            petal.y
        );

        rotate(
            frameCount *
            0.015 +
            petal.phase
        );


        fill(
            255,
            165,
            195,
            210
        );


        ellipse(
            0,
            0,
            petal.size,
            petal.size *
            0.55
        );


        pop();
    }
}

// ============================================================
// CREATE FLOWER
// ============================================================

function createNewFlower() {

    let flowerMaxSize;


    if (
        difficulty ==
        "Easy"
    ) {

        flowerMaxSize =
            90;
    }

    else if (
        difficulty ==
        "Medium"
    ) {

        flowerMaxSize =
            75;
    }

    else {

        flowerMaxSize =
            60;
    }


    let newX;
    let newY;

    let safe =
        false;

    let attempts =
        0;


    while (
        !safe &&
        attempts <
        150
    ) {

        newX =
            random(
                120,
                870
            );


        newY =
            random(
                520,
                620
            );


        safe =
            true;


        for (
            let i = 0;
            i <
            flowers.length;
            i++
        ) {

            if (
                dist(
                    newX,
                    newY,
                    flowers[i].x,
                    flowers[i].y
                ) <
                minimumFlowerDistance
            ) {

                safe =
                    false;

                break;
            }
        }


        attempts++;
    }


    if (
        !safe
    ) {

        return;
    }


    flowers.push({

        x:
            newX,

        y:
            newY,

        size:
            10,

        maxSize:
            flowerMaxSize,

        speed:
            growthSpeed,

        color:
            chooseFlowerColor(),

        variety:
            chooseFlowerVariety(),

        hasBloomed:
            false,

        bloomTime:
            0,

        hasWilted:
            false,

        wiltedAt:
            0,

        swayOffset:
            random(
                TWO_PI
            )
    });
}

// ============================================================
// FLOWER ROUTER
// ============================================================

function drawFlower(
    flower
) {

    if (
        selectedTheme ==
        "Space"
    ) {

        drawSpaceFlower(
            flower
        );

        return;
    }


    drawNormalFlower(
        flower
    );
}

// ============================================================
// NORMAL FLOWER
// ============================================================

function drawNormalFlower(
    flower
) {

    let x =
        flower.x;

    let y =
        flower.y;

    let size =
        flower.size;


    let sway =
        sin(
            frameCount *
            0.035 +
            flower.swayOffset
        ) *
        min(
            5,
            size *
            0.06
        );


    let flowerX =
        x +
        sway;


    // Stem

    stroke(
        45,
        125,
        55
    );

    strokeWeight(
        5
    );

    strokeCap(
        ROUND
    );


    line(
        x,
        y,
        flowerX,
        y - size
    );


    // Leaves

    if (
        size > 28
    ) {

        noStroke();


        fill(
            70,
            160,
            75
        );


        push();

        translate(
            x - 7,
            y -
            size *
            0.45
        );

        rotate(
            -0.35 +
            sin(
                frameCount *
                0.025
            ) *
            0.05
        );


        ellipse(
            -12,
            0,
            32,
            14
        );


        pop();


        push();

        translate(
            x + 7,
            y -
            size *
            0.62
        );

        rotate(
            0.35 +
            sin(
                frameCount *
                0.02
            ) *
            0.05
        );


        ellipse(
            12,
            0,
            32,
            14
        );


        pop();
    }


    // Bud

    if (
        !flower.hasBloomed
    ) {

        let pulse =
            1 +
            sin(
                frameCount *
                0.08 +
                flower.swayOffset
            ) *
            0.04;


        noStroke();


        fill(
            flower.color
        );


        circle(
            flowerX,
            y - size,
            size /
            3 *
            pulse
        );


        return;
    }


    // Bloom

    let bloomAge =
        millis() -
        flower.bloomTime;


    let progress =
        constrain(
            bloomAge /
            350,
            0,
            1
        );


    let ease =
        1 -
        pow(
            1 -
            progress,
            3
        );


    let bounce =
        1 +
        sin(
            progress *
            PI
        ) *
        0.18;


    let bloomSize =
        size *
        ease *
        bounce;


    push();

    translate(
        flowerX,
        y - size
    );


    rotate(
        sin(
            frameCount *
            0.025 +
            flower.swayOffset
        ) *
        0.04
    );


    noStroke();


    fill(
        flower.color
    );


    let d =
        bloomSize *
        0.27;


    let petalCount = 8;
    let petalWidth = bloomSize * 0.34;
    let petalHeight = bloomSize * 0.48;

    if (flower.variety == "daisy") petalCount = 12;
    if (flower.variety == "sunflower") petalCount = 16;
    if (flower.variety == "snowdrop") petalCount = 9;
    if (flower.variety == "tulip") {
        petalCount = 3;
        petalWidth = bloomSize * 0.38;
        petalHeight = bloomSize * 0.62;
    }
    if (flower.variety == "bell") {
        petalCount = 5;
        petalWidth = bloomSize * 0.22;
        petalHeight = bloomSize * 0.55;
    }


    for (
        let i = 0;
        i < petalCount;
        i++
    ) {

        let angle =
            TWO_PI * i / petalCount -
            HALF_PI;

        push();
        translate(
            cos(angle) * d,
            sin(angle) * d
        );
        rotate(angle - HALF_PI);

        ellipse(
            0,
            0,
            petalWidth,
            petalHeight
        );

        pop();
    }


    fill(
        255,
        215,
        50
    );


    circle(
        0,
        0,
        bloomSize *
        0.46
    );


    fill(
        255,
        245,
        175,
        190
    );


    circle(
        -bloomSize *
        0.07,

        -bloomSize *
        0.07,

        bloomSize *
        0.11
    );


    pop();
}

// ============================================================
// ALIEN SPACE FLOWER
// ============================================================

function drawSpaceFlower(
    flower
) {

    let x =
        flower.x;

    let y =
        flower.y;

    let size =
        flower.size;


    let sway =
        sin(
            frameCount *
            0.025 +
            flower.swayOffset
        ) *
        min(
            7,
            size *
            0.08
        );


    let flowerX =
        x +
        sway;


    let flowerY =
        y -
        size;


    // ========================================================
    // STEM GLOW
    // ========================================================

    stroke(
        20,
        220,
        255,
        25
    );

    strokeWeight(
        16
    );


    line(
        x,
        y,
        flowerX,
        flowerY
    );


    stroke(
        30,
        225,
        255,
        75
    );

    strokeWeight(
        9
    );


    line(
        x,
        y,
        flowerX,
        flowerY
    );


    stroke(
        90,
        245,
        255
    );

    strokeWeight(
        4
    );

    strokeCap(
        ROUND
    );


    line(
        x,
        y,
        flowerX,
        flowerY
    );


    // ========================================================
    // ALIEN LEAVES
    // ========================================================

    if (
        size > 25
    ) {

        noStroke();


        // Left aura

        fill(
            60,
            120,
            255,
            35
        );


        ellipse(
            x - 18,
            y -
            size *
            0.45,
            50,
            24
        );


        fill(
            90,
            130,
            255,
            210
        );


        ellipse(
            x - 18,
            y -
            size *
            0.45,
            34,
            11
        );


        // Right aura

        fill(
            200,
            70,
            255,
            35
        );


        ellipse(
            x + 18,
            y -
            size *
            0.62,
            50,
            24
        );


        fill(
            205,
            90,
            255,
            210
        );


        ellipse(
            x + 18,
            y -
            size *
            0.62,
            34,
            11
        );
    }


    // ========================================================
    // ALIEN BUD
    // ========================================================

    if (
        !flower.hasBloomed
    ) {

        let pulse =
            1 +
            sin(
                frameCount *
                0.10 +
                flower.swayOffset
            ) *
            0.10;


        noStroke();


        // Aura

        fill(
            20,
            220,
            255,
            18
        );


        circle(
            flowerX,
            flowerY,
            size *
            0.75 *
            pulse
        );


        fill(
            170,
            70,
            255,
            30
        );


        circle(
            flowerX,
            flowerY,
            size *
            0.55 *
            pulse
        );


        // Bud

        fill(
            flower.color
        );


        circle(
            flowerX,
            flowerY,
            size *
            0.30 *
            pulse
        );


        // Energy center

        fill(
            225,
            255,
            255
        );


        circle(
            flowerX,
            flowerY,
            size *
            0.10 *
            pulse
        );


        return;
    }


    // ========================================================
    // BLOOM ANIMATION
    // ========================================================

    let bloomAge =
        millis() -
        flower.bloomTime;


    let progress =
        constrain(
            bloomAge /
            450,
            0,
            1
        );


    let ease =
        1 -
        pow(
            1 -
            progress,
            3
        );


    let bounce =
        1 +
        sin(
            progress *
            PI
        ) *
        0.22;


    let bloomSize =
        size *
        ease *
        bounce;


    push();

    translate(
        flowerX,
        flowerY
    );


    // Slow alien rotation

    rotate(
        frameCount *
        0.003 +
        flower.swayOffset
    );


    noStroke();


    // ========================================================
    // ENERGY AURA
    // ========================================================

    fill(
        40,
        100,
        255,
        15
    );


    circle(
        0,
        0,
        bloomSize *
        1.65
    );


    fill(
        170,
        50,
        255,
        20
    );


    circle(
        0,
        0,
        bloomSize *
        1.35
    );


    fill(
        20,
        220,
        255,
        20
    );


    circle(
        0,
        0,
        bloomSize *
        1.1
    );


    // ========================================================
    // ALIEN PETALS
    // ========================================================

    let petalDistance =
        bloomSize *
        0.31;


    let petalCount = 6;
    let petalWidth = bloomSize * 0.52;
    let petalHeight = bloomSize * 0.21;

    if (flower.variety == "star") {
        petalCount = 10;
        petalWidth = bloomSize * 0.58;
        petalHeight = bloomSize * 0.14;
    } else if (flower.variety == "orb") {
        petalCount = 5;
        petalWidth = bloomSize * 0.48;
        petalHeight = bloomSize * 0.48;
    } else if (flower.variety == "cluster") {
        petalCount = 8;
        petalWidth = bloomSize * 0.38;
        petalHeight = bloomSize * 0.30;
    } else if (flower.variety == "spiral") {
        petalCount = 7;
        petalWidth = bloomSize * 0.62;
        petalHeight = bloomSize * 0.18;
    }


    for (
        let i = 0;
        i < petalCount;
        i++
    ) {

        let angle =
            TWO_PI *
            i /
            petalCount;


        push();

        rotate(
            angle
        );


        // Petal glow

        fill(
            100,
            60,
            255,
            40
        );


        ellipse(
            petalDistance,
            0,
            bloomSize *
            0.65,
            bloomSize *
            0.30
        );


        // Alternating neon petals

        if (
            i %
            2 ==
            0
        ) {

            fill(
                40,
                225,
                255
            );
        }

        else {

            fill(
                205,
                75,
                255
            );
        }


        ellipse(
            petalDistance,
            0,
            petalWidth,
            petalHeight
        );


        // Bright stripe

        fill(
            255,
            255,
            255,
            120
        );


        ellipse(
            petalDistance +
            bloomSize *
            0.05,
            0,
            bloomSize *
            0.20,
            bloomSize *
            0.045
        );


        pop();
    }


    // ========================================================
    // ENERGY CORE
    // ========================================================

    let corePulse =
        1 +
        sin(
            frameCount *
            0.12
        ) *
        0.08;


    fill(
        60,
        210,
        255,
        45
    );


    circle(
        0,
        0,
        bloomSize *
        0.68 *
        corePulse
    );


    fill(
        80,
        240,
        255
    );


    circle(
        0,
        0,
        bloomSize *
        0.42 *
        corePulse
    );


    fill(
        245,
        255,
        255
    );


    circle(
        0,
        0,
        bloomSize *
        0.19 *
        corePulse
    );


    // ========================================================
    // ORBITING ENERGY PARTICLES
    // ========================================================

    for (
        let i = 0;
        i < 3;
        i++
    ) {

        let orbitAngle =
            frameCount *
            0.025 +
            TWO_PI *
            i /
            3;


        let orbitRadius =
            bloomSize *
            0.62;


        let orbitX =
            cos(
                orbitAngle
            ) *
            orbitRadius;


        let orbitY =
            sin(
                orbitAngle
            ) *
            orbitRadius *
            0.45;


        fill(
            80,
            220,
            255,
            50
        );


        circle(
            orbitX,
            orbitY,
            bloomSize *
            0.17
        );


        fill(
            255
        );


        circle(
            orbitX,
            orbitY,
            bloomSize *
            0.065
        );
    }


    pop();
}

// ============================================================
// WILTED FLOWER
// ============================================================

function drawWiltedFlower(
    flower
) {

    let x =
        flower.x;

    let y =
        flower.y;

    let size =
        flower.size;


    if (
        selectedTheme ==
        "Space"
    ) {

        // Dead alien flower

        stroke(
            75,
            90,
            120
        );

        strokeWeight(
            5
        );


        line(
            x,
            y,
            x,
            y -
            size /
            2
        );


        line(
            x,
            y -
            size /
            2,
            x + 20,
            y -
            size +
            15
        );


        noStroke();


        fill(
            75,
            55,
            105
        );


        ellipse(
            x + 15,
            y -
            size +
            15,
            size /
            2,
            size /
            3
        );


        fill(
            100,
            90,
            150,
            70
        );


        circle(
            x + 20,
            y -
            size +
            18,
            size /
            2
        );


        return;
    }


    stroke(
        95,
        100,
        50
    );

    strokeWeight(
        5
    );


    line(
        x,
        y,
        x,
        y -
        size /
        2
    );


    line(
        x,
        y -
        size /
        2,
        x + 20,
        y -
        size +
        15
    );


    noStroke();


    fill(
        125,
        85,
        50
    );


    ellipse(
        x + 15,
        y -
        size +
        15,
        size /
        2,
        size /
        3
    );


    fill(
        85,
        60,
        35
    );


    circle(
        x + 20,
        y -
        size +
        18,
        size /
        3
    );
}

// ============================================================
// FLOWER COLORS
// ============================================================

function chooseFlowerColor() {

    if (
        selectedTheme ==
        "Fall"
    ) {

        return random([
            "orange",
            "red",
            "gold",
            "darkorange"
        ]);
    }


    if (
        selectedTheme ==
        "Space"
    ) {

        return random([
            "#31E8FF",
            "#B94CFF",
            "#FF4DE1",
            "#6F8CFF"
        ]);
    }


    if (
        selectedTheme ==
        "Winter"
    ) {

        return random([
            "white",
            "lightblue",
            "lavender",
            "skyblue"
        ]);
    }


    return random([
        "pink",
        "hotpink",
        "lightpink",
        "violet"
    ]);
}

// ============================================================
// FLOWER VARIETY
// ============================================================

function chooseFlowerVariety() {

    if (
        selectedTheme ==
        "Fall"
    ) {

        return random([
            "daisy",
            "sunflower",
            "rose"
        ]);
    }


    if (
        selectedTheme ==
        "Space"
    ) {

        return random([
            "star",
            "orb",
            "cluster",
            "spiral"
        ]);
    }


    if (
        selectedTheme ==
        "Winter"
    ) {

        return random([
            "daisy",
            "bell",
            "snowdrop"
        ]);
    }


    return random([
        "daisy",
        "rose",
        "bell",
        "tulip"
    ]);
}

function drawVariedNormalBloom(flower, bloomSize) {
    let variety = flower.variety || "daisy";

    if (variety == "rose") {
        for (let ring = 3; ring >= 1; ring--) {
            for (let i = 0; i < ring * 4; i++) {
                let angle = TWO_PI * i / (ring * 4) + ring * 0.25;
                let radius = bloomSize * 0.07 * ring;
                push();
                translate(cos(angle) * radius, sin(angle) * radius);
                ellipse(0, 0, bloomSize * (0.28 / ring), bloomSize * (0.22 / ring));
                pop();
            }
        }
    } else if (variety == "sunflower") {
        for (let i = 0; i < 16; i++) {
            let angle = TWO_PI * i / 16;
            ellipse(cos(angle) * bloomSize * 0.29, sin(angle) * bloomSize * 0.29,
                bloomSize * 0.30, bloomSize * 0.18);
        }
    } else if (variety == "bell") {
        fill(flower.color);
        ellipse(0, bloomSize * 0.10, bloomSize * 0.55, bloomSize * 0.68);
        for (let i = -2; i <= 2; i++) {
            ellipse(i * bloomSize * 0.10, bloomSize * 0.18, bloomSize * 0.18, bloomSize * 0.42);
        }
    } else if (variety == "tulip") {
        ellipse(-bloomSize * 0.18, 0, bloomSize * 0.40, bloomSize * 0.62);
        ellipse(0, -bloomSize * 0.10, bloomSize * 0.42, bloomSize * 0.68);
        ellipse(bloomSize * 0.18, 0, bloomSize * 0.40, bloomSize * 0.62);
    } else if (variety == "snowdrop") {
        for (let i = 0; i < 9; i++) {
            let angle = TWO_PI * i / 9;
            ellipse(cos(angle) * bloomSize * 0.25, sin(angle) * bloomSize * 0.25,
                bloomSize * 0.34, bloomSize * 0.22);
        }
    } else {
        let petalCount = variety == "daisy" ? 12 : 8;
        let d = bloomSize * 0.27;
        for (let i = 0; i < petalCount; i++) {
            let angle = TWO_PI * i / petalCount;
            ellipse(cos(angle) * d, sin(angle) * d,
                bloomSize * 0.48, bloomSize * 0.42);
        }
    }
}

// ============================================================
// TAP PARTICLES
// ============================================================

function createTapParticles(
    x,
    y,
    particleColor
) {

    for (
        let i = 0;
        i < 20;
        i++
    ) {

        let angle =
            random(
                TWO_PI
            );


        let speed =
            random(
                1.5,
                5
            );


        particles.push({

            x:
                x,

            y:
                y,

            vx:
                cos(
                    angle
                ) *
                speed,

            vy:
                sin(
                    angle
                ) *
                speed,

            gravity:
                selectedTheme ==
                "Space"
                    ? 0
                    : 0.05,

            size:
                random(
                    5,
                    11
                ),

            life:
                255,

            color:
                particleColor,

            space:
                selectedTheme ==
                "Space"
        });
    }
}

// ============================================================
// DRAW PARTICLES
// ============================================================

function drawParticles() {

    for (
        let i =
            particles.length -
            1;
        i >= 0;
        i--
    ) {

        let p =
            particles[i];


        p.x +=
            p.vx;

        p.y +=
            p.vy;

        p.vy +=
            p.gravity;

        p.vx *=
            0.98;

        p.vy *=
            0.98;

        p.life -=
            7;


        noStroke();


        if (
            p.space
        ) {

            fill(
                80,
                220,
                255,
                p.life *
                0.25
            );


            circle(
                p.x,
                p.y,
                p.size *
                2
            );
        }


        fill(
            p.color
        );


        circle(
            p.x,
            p.y,
            p.size *
            p.life /
            255
        );


        if (
            p.life <= 0
        ) {

            particles.splice(
                i,
                1
            );
        }
    }
}

function createTapFeedback(x, y, textMessage, feedbackColor) {

    tapFeedback.push({
        x: x,
        y: y,
        text: textMessage,
        color: feedbackColor,
        life: 255
    });
}

function drawTapFeedback() {

    for (let i = tapFeedback.length - 1; i >= 0; i--) {

        let feedback = tapFeedback[i];

        // Float upward
        feedback.y -= 0.7;

        // Fade away
        feedback.life -= 5;

        push();

        textAlign(CENTER);
        textStyle(BOLD);
        textSize(22);

        let c = color(feedback.color);

        fill(
            red(c),
            green(c),
            blue(c),
            feedback.life
        );

        noStroke();

        text(
            feedback.text,
            feedback.x,
            feedback.y
        );

        pop();

        if (feedback.life <= 0) {
            tapFeedback.splice(i, 1);
        }
    }
}

// ============================================================
// SCHEDULE FLOWER
// ============================================================

function scheduleNextFlower() {

    nextFlowerTime =
        millis() +
        random(
            minSpawnTime,
            maxSpawnTime
        );
}

// ============================================================
// DIFFICULTY
// ============================================================

function setDifficulty(
    newDifficulty
) {

    difficulty =
        newDifficulty;


    if (
        difficulty ==
        "Easy"
    ) {

        maxFlowers =
            2;

        growthSpeed =
            0.15;

        minSpawnTime =
            2500;

        maxSpawnTime =
            4000;

        gameLength =
            45;

        wiltTime =
            4000;

        minimumFlowerDistance =
            190;
    }

    else if (
        difficulty ==
        "Medium"
    ) {

        maxFlowers =
            3;

        growthSpeed =
            0.20;

        minSpawnTime =
            1500;

        maxSpawnTime =
            3000;

        gameLength =
            35;

        wiltTime =
            3000;

        minimumFlowerDistance =
            160;
    }

    else {

        maxFlowers =
            5;

        growthSpeed =
            0.30;

        minSpawnTime =
            700;

        maxSpawnTime =
            1800;

        gameLength =
            30;

        wiltTime =
            2000;

        minimumFlowerDistance =
            130;
    }
}

// ============================================================
// START GAME
// ============================================================

function startGame() {

    score =
        0;

    earlyClicks =
        0;

    missedClicks =
        0;

    wiltedFlowers =
        0;

    reactionTime =
        0;

    bestReactionTime =
        0;

    totalReactionTime =
        0;

    message =
        "Watch for a flower to bloom!";

    flowers = [];

particles = [];

tapFeedback = [];

gamePaused = false;


    setDifficulty(
        difficulty
    );


// Start countdown before gameplay begins
countdownActive = true;
countdownStartTime = millis();

startBackgroundMusic();

screen = "game";
}

// ============================================================
// PAUSE
// ============================================================

function pauseGame() {

    if (
        gamePaused
    ) {

        return;
    }


    gamePaused =
        true;

    pauseBackgroundMusic();

    pauseStartTime =
        millis();
}

function resumeGame() {

    if (
        !gamePaused
    ) {

        return;
    }


    let pauseLength =
        millis() -
        pauseStartTime;


    startTime +=
        pauseLength;


    nextFlowerTime +=
        pauseLength;


    for (
        let flower of flowers
    ) {

        if (
            flower.hasBloomed
        ) {

            flower.bloomTime +=
                pauseLength;
        }


        if (
            flower.hasWilted
        ) {

            flower.wiltedAt +=
                pauseLength;
        }
    }


    gamePaused =
        false;

    startBackgroundMusic();
}

// ============================================================
// PAUSE OVERLAY
// ============================================================

function drawPauseOverlay() {

    fill(
        0,
        0,
        0,
        135
    );

    noStroke();


    rect(
        0,
        110,
        DESIGN_WIDTH,
        DESIGN_HEIGHT -
        110
    );


    drawCard(
        415,
        200,
        370,
        340
    );


    fill(
        65,
        155,
        80
    );


    rect(
        555,
        240,
        25,
        55,
        5
    );


    rect(
        620,
        240,
        25,
        55,
        5
    );


    fill(
        45,
        105,
        60
    );

    textAlign(
        CENTER
    );

    textStyle(
        BOLD
    );

    textSize(
        34
    );


    text(
        "Game Paused",
        DESIGN_WIDTH / 2,
        340
    );


    fill(
        85
    );

    textStyle(
        NORMAL
    );

    textSize(
        16
    );


    text(
        "Your timer and flowers are frozen.",
        DESIGN_WIDTH / 2,
        375
    );


    drawGreenButton(
        485,
        405,
        230,
        60,
        "RESUME"
    );


    drawGrayButton(
        485,
        485,
        105,
        45,
        "← Back"
    );


    drawGrayButton(
        610,
        485,
        105,
        45,
        "Home"
    );


    textAlign(
        LEFT
    );
}

// ============================================================
// RESULTS
// ============================================================

function drawResultsScreen() {

    drawGrayButton(
        25,
        25,
        110,
        50,
        "← Back"
    );


    drawCard(
        320,
        45,
        560,
        600
    );


    fill(
        45,
        105,
        60
    );

    textAlign(
        CENTER
    );

    textStyle(
        BOLD
    );

    textSize(
        40
    );


    text(
        "Exercise Complete!",
        DESIGN_WIDTH / 2,
        110
    );


    fill(
        90
    );

    textStyle(
        NORMAL
    );

    textSize(
        18
    );


    text(
        selectedTheme +
        " Theme  •  " +
        difficulty +
        " Difficulty",
        DESIGN_WIDTH / 2,
        145
    );


    let attempts =
        score +
        earlyClicks +
        missedClicks +
        wiltedFlowers;


    let accuracy =
        0;


    if (
        attempts > 0
    ) {

        accuracy =
            score /
            attempts *
            100;
    }


    let average =
        0;


    if (
        score > 0
    ) {

        average =
            totalReactionTime /
            score;
    }


    fill(
        225,
        245,
        228
    );


    circle(
        DESIGN_WIDTH / 2,
        230,
        120
    );


    fill(
        50,
        130,
        65
    );

    textStyle(
        BOLD
    );

    textSize(
        45
    );


    text(
        score,
        DESIGN_WIDTH / 2,
        240
    );


    fill(
        80
    );

    textStyle(
        NORMAL
    );

    textSize(
        14
    );


    text(
        "FLOWERS",
        DESIGN_WIDTH / 2,
        275
    );


    fill(
        247,
        249,
        247
    );

    noStroke();


    rect(
        385,
        315,
        430,
        220,
        18
    );


    fill(
        65
    );

    textSize(
        18
    );


    text(
        "Early Taps: " +
        earlyClicks,
        DESIGN_WIDTH / 2,
        355
    );


    text(
        "Wilted Flowers: " +
        wiltedFlowers,
        DESIGN_WIDTH / 2,
        395
    );


    text(
        "Missed Taps: " +
        missedClicks,
        DESIGN_WIDTH / 2,
        435
    );


    text(
        "Accuracy: " +
        accuracy.toFixed(
            0
        ) +
        "%",
        DESIGN_WIDTH / 2,
        475
    );


    if (
        score > 0
    ) {

        textSize(
            15
        );


        text(
            "Average: " +
            average.toFixed(
                2
            ) +
            " sec   •   Best: " +
            bestReactionTime.toFixed(
                2
            ) +
            " sec",
            DESIGN_WIDTH / 2,
            515
        );
    }


    drawGreenButton(
        470,
        565,
        260,
        60,
        "PLAY AGAIN"
    );


    textAlign(
        LEFT
    );
}

// ============================================================
// HOVER CHECK
// ============================================================

function isHovering(
    x,
    y,
    w,
    h
) {

    let mx =
        getGameMouseX();

    let my =
        getGameMouseY();


    return (
        mx > x &&
        mx < x + w &&
        my > y &&
        my < y + h
    );
}

// ============================================================
// GREEN BUTTON
// ============================================================

function drawGreenButton(
    x,
    y,
    w,
    h,
    label
) {

    let hovering =
        isHovering(
            x,
            y,
            w,
            h
        );


    let lift =
        hovering
            ? -3
            : 0;


    noStroke();


    fill(
        0,
        0,
        0,
        hovering
            ? 40
            : 25
    );


    rect(
        x + 5,
        y + 8,
        w,
        h,
        14
    );


    if (
        hovering
    ) {

        fill(
            75,
            175,
            90
        );
    }

    else {

        fill(
            65,
            155,
            80
        );
    }


    rect(
        x,
        y + lift,
        w,
        h,
        14
    );


    fill(
        255,
        255,
        255,
        28
    );


    rect(
        x + 5,
        y +
        lift +
        4,
        w - 10,
        h *
        0.38,
        10
    );


    fill(
        255
    );

    textAlign(
        CENTER
    );

    textStyle(
        BOLD
    );

    textSize(
        hovering
            ? 18
            : 17
    );


    text(
        label,
        x + w / 2,
        y +
        lift +
        h / 2 +
        6
    );


    textStyle(
        NORMAL
    );
}

// ============================================================
// GRAY BUTTON
// ============================================================

function drawGrayButton(
    x,
    y,
    w,
    h,
    label
) {

    let hovering =
        isHovering(
            x,
            y,
            w,
            h
        );


    noStroke();


    fill(
        0,
        0,
        0,
        18
    );


    rect(
        x + 3,
        y + 4,
        w,
        h,
        10
    );


    if (
        hovering
    ) {

        fill(
            220,
            235,
            222
        );
    }

    else {

        fill(
            238
        );
    }


    rect(
        x,
        y,
        w,
        h,
        10
    );


    if (
        hovering
    ) {

        fill(
            45,
            115,
            60
        );
    }

    else {

        fill(
            65
        );
    }


    textAlign(
        CENTER
    );

    textStyle(
        BOLD
    );

    textSize(
        14
    );


    text(
        label,
        x + w / 2,
        y + h / 2 + 5
    );


    textStyle(
        NORMAL
    );
}

// ============================================================
// CHOICE BUTTON
// ============================================================

function drawChoiceButton(
    x,
    y,
    w,
    h,
    label,
    selected
) {

    let hovering =
        isHovering(
            x,
            y,
            w,
            h
        );


    noStroke();


    if (
        selected
    ) {

        fill(
            65,
            155,
            80
        );
    }

    else if (
        hovering
    ) {

        fill(
            220,
            238,
            223
        );
    }

    else {

        fill(
            235
        );
    }


    rect(
        x,
        y,
        w,
        h,
        10
    );


    if (
        selected
    ) {

        fill(
            255
        );


        circle(
            x + 17,
            y + h / 2,
            8
        );


        fill(
            255
        );
    }

    else {

        fill(
            65
        );
    }


    textAlign(
        CENTER
    );

    textStyle(
        BOLD
    );

    textSize(
        14
    );


    text(
        label,
        x + w / 2,
        y + h / 2 + 5
    );


    textStyle(
        NORMAL
    );
}

// ============================================================
// CARDS
// ============================================================

function drawCard(
    x,
    y,
    w,
    h
) {

    noStroke();


    fill(
        0,
        0,
        0,
        15
    );


    rect(
        x + 12,
        y + 15,
        w,
        h,
        25
    );


    fill(
        0,
        0,
        0,
        12
    );


    rect(
        x + 6,
        y + 8,
        w,
        h,
        25
    );


    fill(
        255,
        255,
        255,
        248
    );


    rect(
        x,
        y,
        w,
        h,
        25
    );
}

function drawStatusCard(
    x,
    y,
    w,
    h
) {

    noStroke();


    fill(
        0,
        0,
        0,
        20
    );





    rect(
        x + 6,
        y + 8,
        w,
        h,
        18
    );


    fill(
        255,
        255,
        255,
        245
    );


    rect(
        x,
        y,
        w,
        h,
        18
    );
}

// ============================================================
// MENU FLOWER
// ============================================================

function drawMenuFlower(
    x,
    y,
    size
) {

    stroke(
        50,
        130,
        60
    );

    strokeWeight(
        7
    );

    strokeCap(
        ROUND
    );


    line(
        x,
        y + 80,
        x,
        y
    );


    noStroke();


    fill(
        75,
        165,
        75
    );


    ellipse(
        x - 22,
        y + 45,
        50,
        20
    );


    ellipse(
        x + 22,
        y + 28,
        50,
        20
    );


    let pulse =
        1 +
        sin(
            frameCount *
            0.04
        ) *
        0.025;


    push();

    translate(
        x,
        y
    );

    scale(
        pulse
    );


    fill(
        240,
        95,
        145
    );


    for (
        let i = 0;
        i < 8;
        i++
    ) {

        let angle =
            TWO_PI *
            i /
            8;


        circle(
            cos(
                angle
            ) *
            size *
            0.27,

            sin(
                angle
            ) *
            size *
            0.27,

            size *
            0.48
        );
    }


    fill(
        255,
        215,
        50
    );


    circle(
        0,
        0,
        size *
        0.48
    );


    fill(
        255,
        245,
        170
    );


    circle(
        -8,
        -8,
        13
    );


    pop();
}

// ============================================================
// FALL TREE
// ============================================================

function drawFallTree(
    x,
    y,
    s
) {

    let sway =
        sin(
            frameCount *
            0.012 +
            x
        ) *
        2;


    noStroke();


    fill(
        105,
        70,
        40
    );


    rect(
        x - 10 * s,
        y - 110 * s,
        20 * s,
        110 * s
    );


    fill(
        220,
        120,
        45
    );


    circle(
        x + sway,
        y - 145 * s,
        110 * s
    );


    fill(
        235,
        165,
        55
    );


    circle(
        x + 42 * s + sway,
        y - 120 * s,
        75 * s
    );


    fill(
        205,
        85,
        40
    );


    circle(
        x - 40 * s + sway,
        y - 120 * s,
        75 * s
    );
}

// ============================================================
// CHERRY TREE
// ============================================================

function drawCherryTree(
    x,
    y,
    s
) {

    let sway =
        sin(
            frameCount *
            0.012 +
            x
        ) *
        2;


    noStroke();


    fill(
        105,
        70,
        60
    );


    rect(
        x - 10 * s,
        y - 110 * s,
        20 * s,
        110 * s
    );


    fill(
        245,
        165,
        195
    );


    circle(
        x + sway,
        y - 145 * s,
        110 * s
    );


    fill(
        255,
        190,
        215
    );


    circle(
        x + 42 * s + sway,
        y - 120 * s,
        75 * s
    );


    fill(
        235,
        145,
        185
    );


    circle(
        x - 40 * s + sway,
        y - 120 * s,
        75 * s
    );
}

// ============================================================
// MOUSE PRESSED
// ============================================================

function mousePressed() {

    ensureAudio();

    let mx = getGameMouseX();
    let my = getGameMouseY();

    // Ignore clicks outside the game area
    if (
        mx < 0 ||
        mx > DESIGN_WIDTH ||
        my < 0 ||
        my > DESIGN_HEIGHT
    ) {
        return;
    }


    // ========================================================
    // HOME SCREEN
    // ========================================================

    if (screen == "home") {

        if (
            mx > 455 &&
            mx < 745 &&
            my > 510 &&
            my < 580
        ) {
            playUiSound();
            screen = "setup";
        }

        return;
    }


    // ========================================================
    // SETUP SCREEN
    // ========================================================

    if (screen == "setup") {

        // Back
        if (
            mx > 25 &&
            mx < 135 &&
            my > 25 &&
            my < 75
        ) {
            playUiSound();
            screen = "home";
            return;
        }


        // Theme buttons
        if (
            my > 355 &&
            my < 403
        ) {

            if (
                mx > 310 &&
                mx < 440
            ) {
                selectedTheme = "Fall";
                playUiSound();
            }

            else if (
                mx > 460 &&
                mx < 590
            ) {
                selectedTheme = "Space";
                playUiSound();
            }

            else if (
                mx > 610 &&
                mx < 740
            ) {
                selectedTheme = "Winter";
                playUiSound();
            }

            else if (
                mx > 760 &&
                mx < 890
            ) {
                selectedTheme = "Cherry";
                playUiSound();
            }
        }


        // Difficulty buttons
        if (
            my > 490 &&
            my < 538
        ) {

            if (
                mx > 365 &&
                mx < 505
            ) {
                setDifficulty("Easy");
                playUiSound();
            }

            else if (
                mx > 530 &&
                mx < 670
            ) {
                setDifficulty("Medium");
                playUiSound();
            }

            else if (
                mx > 695 &&
                mx < 835
            ) {
                setDifficulty("Hard");
                playUiSound();
            }
        }


        // LET'S GROW!
        if (
            mx > 485 &&
            mx < 715 &&
            my > 590 &&
            my < 645
        ) {
            playUiSound();
            startGame();
            return;
        }

        return;
    }


    // ========================================================
    // RESULTS SCREEN
    // ========================================================

    if (screen == "results") {

        // Back
        if (
            mx > 25 &&
            mx < 135 &&
            my > 25 &&
            my < 75
        ) {
            playUiSound();
            screen = "setup";
            return;
        }


        // Play Again
        if (
            mx > 470 &&
            mx < 730 &&
            my > 565 &&
            my < 625
        ) {
            playUiSound();
            startGame();
            return;
        }

        return;
    }


    // ========================================================
    // GAME SCREEN
    // ========================================================

    if (screen == "game") {


        // ----------------------------------------------------
        // COUNTDOWN
        // Don't allow gameplay clicks during countdown
        // ----------------------------------------------------

        if (countdownActive) {
            return;
        }


        // ----------------------------------------------------
        // PAUSED
        // ----------------------------------------------------

        if (gamePaused) {

            // Resume
            if (
                mx > 485 &&
                mx < 715 &&
                my > 405 &&
                my < 465
            ) {
                playUiSound();
                resumeGame();
                return;
            }


            // Back
            if (
                mx > 485 &&
                mx < 590 &&
                my > 485 &&
                my < 530
            ) {
                gamePaused = false;

                flowers = [];
                particles = [];
                tapFeedback = [];

                pauseBackgroundMusic(true);

                playUiSound();

                screen = "setup";

                return;
            }


            // Home
            if (
                mx > 610 &&
                mx < 715 &&
                my > 485 &&
                my < 530
            ) {
                gamePaused = false;

                flowers = [];
                particles = [];
                tapFeedback = [];

                pauseBackgroundMusic(true);

                playUiSound();

                screen = "home";

                return;
            }

            return;
        }


        // ----------------------------------------------------
        // BACK
        // ----------------------------------------------------

        if (
            mx > 20 &&
            mx < 120 &&
            my > 25 &&
            my < 75
        ) {

            flowers = [];
            particles = [];
            tapFeedback = [];

            pauseBackgroundMusic(true);

            playUiSound();

            screen = "setup";

            return;
        }


        // ----------------------------------------------------
        // PAUSE
        // ----------------------------------------------------

        if (
            mx > 135 &&
            mx < 235 &&
            my > 25 &&
            my < 75
        ) {
            playUiSound();
            pauseGame();
            return;
        }


        // ----------------------------------------------------
        // RESTART
        // ----------------------------------------------------

        if (
            mx > 250 &&
            mx < 350 &&
            my > 25 &&
            my < 75
        ) {

            pauseBackgroundMusic(true);

            playUiSound();

            startGame();

            return;
        }


        // ----------------------------------------------------
        // HOME
        // ----------------------------------------------------

        if (
            mx > 935 &&
            mx < 1035 &&
            my > 25 &&
            my < 75
        ) {

            flowers = [];
            particles = [];
            tapFeedback = [];

            pauseBackgroundMusic(true);

            playUiSound();

            screen = "home";

            return;
        }


        // ----------------------------------------------------
        // SOUND
        // ----------------------------------------------------

        if (
            mx > 1050 &&
            mx < 1175 &&
            my > 25 &&
            my < 75
        ) {

            soundEnabled = !soundEnabled;

            if (!soundEnabled) {

                pauseBackgroundMusic();

            } else {

                ensureAudio();
                startBackgroundMusic();
                playUiSound();
            }

            return;
        }


        // ====================================================
        // FLOWER CLICK
        // ====================================================

        let clicked = false;

        for (
            let i = flowers.length - 1;
            i >= 0;
            i--
        ) {

            let flower = flowers[i];

            if (flower.hasWilted) {
                continue;
            }


            let centerY =
                flower.y -
                flower.size;


            let swayAmount =
                selectedTheme == "Space"
                    ? min(
                        7,
                        flower.size * 0.08
                    )
                    : min(
                        5,
                        flower.size * 0.06
                    );


            let swaySpeed =
                selectedTheme == "Space"
                    ? 0.025
                    : 0.035;


            let sway =
                sin(
                    frameCount *
                    swaySpeed +
                    flower.swayOffset
                ) *
                swayAmount;


            let centerX =
                flower.x +
                sway;


            let d =
                dist(
                    mx,
                    my,
                    centerX,
                    centerY
                );


            if (
                d <
                flower.maxSize / 2
            ) {

                clicked = true;


                // ============================================
                // CORRECT TAP
                // ============================================

                if (flower.hasBloomed) {

                    createTapParticles(
                        centerX,
                        centerY,
                        flower.color
                    );

                    score++;

                    playTapSound();

                    createTapFeedback(
                        centerX,
                        centerY - 60,
                        "PERFECT!",
                        "#2E9B4B"
                    );


                    reactionTime =
                        (
                            millis() -
                            flower.bloomTime
                        ) /
                        1000;


                    totalReactionTime +=
                        reactionTime;


                    if (
                        bestReactionTime == 0 ||
                        reactionTime <
                        bestReactionTime
                    ) {

                        bestReactionTime =
                            reactionTime;
                    }


                    if (
                        selectedTheme ==
                        "Space"
                    ) {

                        message =
                            random([
                                "Cosmic hit!",
                                "Stellar reaction!",
                                "Perfect orbit!",
                                "Alien bloom captured!",
                                "Light-speed reflexes!"
                            ]);

                    } else {

                        message =
                            random([
                                "Great job!",
                                "Nice reaction!",
                                "Perfect timing!",
                                "Excellent!",
                                "Great focus!"
                            ]);
                    }


                    flowers.splice(
                        i,
                        1
                    );


                    nextFlowerTime =
                        min(
                            nextFlowerTime,
                            millis() + 450
                        );
                }


                // ============================================
                // EARLY TAP
                // ============================================

                else {

                    earlyClicks++;

                    playEarlySound();

                    createTapFeedback(
                        centerX,
                        centerY - 60,
                        "TOO EARLY!",
                        "#E05A3F"
                    );

                    message =
                        "Too early — wait for TAP!";
                }


                break;
            }
        }


        // ====================================================
        // MISSED TAP
        // ====================================================

        if (!clicked) {

            missedClicks++;

            createTapFeedback(
                mx,
                my,
                "MISSED!",
                "#D64545"
            );

            message =
                "Try tapping directly on a flower.";
        }

        return;
    }
}