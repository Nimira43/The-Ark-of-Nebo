import { Game } from './game.js'

const canvas = document.getElementById('game')
const game = new Game(canvas)
// Automated tests drive the game frame by frame instead of running the loop.
if (!window.__ARK_TEST__) game.start()

// Handy for debugging in the browser console.
window.ark = game
