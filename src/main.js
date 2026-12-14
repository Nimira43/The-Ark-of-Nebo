import { Game } from './game.js'

// ?playtest opens the room the editor last sent over.
let playtest = null
if (new URLSearchParams(location.search).has('playtest')) {
  try {
    playtest = JSON.parse(localStorage.getItem('ark-editor-playtest'))
  } catch {
    playtest = null
  }
}

const canvas = document.getElementById('game')
const game = new Game(canvas, { playtest })
// Automated tests drive the game frame by frame instead of running the loop.
if (!window.__ARK_TEST__) game.start()

// Handy for debugging in the browser console.
window.ark = game
