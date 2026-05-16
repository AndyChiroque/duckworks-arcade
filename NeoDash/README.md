# Neon Dash

**Neon Dash** is a fast-paced, browser-based arcade game featuring a vibrant dark neon aesthetic. It's a one-button endless runner where players must time their jumps to avoid incoming obstacles. The game features an increasing difficulty curve, dynamic visual effects, and synthesized audio.

## Features

- **Addictive Gameplay:** Simple one-button mechanics (Spacebar or Click) to jump.
- **Dynamic Difficulty:** Game speed and obstacle spawn rates increase as your score goes up.
- **Neon Aesthetic:** A sleek dark theme with cyan, magenta, and red glowing accents.
- **Visual Effects:** 
  - Particle systems for jumps, milestones, and death explosions.
  - Screen shake and red flash effects on game over.
  - Speed lines and player motion trails.
- **Synthesized Audio:** Built-in Web Audio API sounds for jumping, scoring, milestones, and game over (no external audio files required).
- **Persistent High Scores:** Your best score is saved locally using the browser's `localStorage`.

## Tech Stack

- **HTML5:** For the game canvas and UI overlays (Start / Game Over screens).
- **CSS3:** For styling, glowing box-shadows, and CSS animations (`pulse`, `shake`).
- **JavaScript (Vanilla):** Core game logic, physics loop (gravity/velocity), collision detection, and procedural Web Audio synthesis.
- **Zero Dependencies:** Built entirely with standard web APIs.

## Installation & Running Locally

1. Clone or download the repository.
2. Open the project folder in your terminal.
3. You can run the game using a local development server. If you have Node.js installed, you can use the provided npm script:

```bash
npm install
npm run dev
```

*(Alternatively, you can use any local web server to serve the `index.html` file, such as VS Code's "Live Server" extension, or Python's `python -m http.server`)*.

4. Open your browser and navigate to the provided local URL (usually `http://localhost:3000` or similar).

## Controls

- **Jump:** Press the `Spacebar` or `Click` anywhere on the game canvas.
- **Start / Restart:** Press the `Spacebar` or click the corresponding buttons on the UI.
- **Toggle Sound:** Click the sound icon in the top right corner.

## Game Mechanics

- **Scoring:** You earn +1 point every frame while alive, and a +10 bonus point for every obstacle successfully passed.
- **Milestones:** Every 100 points triggers a visual celebration and a special milestone sound.
- **Obstacles:** There are three types of obstacles (small, tall, and floating). Their spawn mix changes as you progress to keep you on your toes!

## File Structure

```text
01-game/
├── index.html      # Game structure and UI screens
├── style.css       # Visual styling with neon aesthetic
├── game.js         # Game logic, rendering loop, and audio synthesis
├── package.json    # Project configuration and dev scripts
├── spec.md         # Detailed technical specification
└── README.md       # This file
```

## License

This project is licensed under the MIT License.
