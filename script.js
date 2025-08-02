const gameBoard = document.getElementById('game-board');
const moveCounter = document.getElementById('move-counter');
const timerDisplay = document.getElementById('timer');
const restartBtn = document.getElementById('restart-btn');
const winMessage = document.getElementById('win-message');
const flipSound = document.getElementById('flip-sound');
const matchSound = document.getElementById('match-sound');

const player1Display = document.getElementById('player1');
const player2Display = document.getElementById('player2');

const winModal = document.getElementById('win-modal');
const winStats = document.getElementById('win-stats');
const playAgainBtn = document.getElementById('play-again-btn');

const TOTAL_PAIRS = 8;

let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let time = 0;
let timer = null;

let currentPlayer = 1;
let playerPairs = { 1: 0, 2: 0 };

function getRandomPokemonIds(n) {
  const ids = new Set();
  while (ids.size < n) {
    ids.add(Math.floor(Math.random() * 898) + 1);
  }
  return [...ids];
}

async function getPokemon(id) {
  const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
  const data = await res.json();
  return {
    name: data.name,
    img: data.sprites.other['official-artwork'].front_default
  };
}

function shuffle(array) {
  return array.sort(() => 0.5 - Math.random());
}

function createCard(pokemon) {
  const card = document.createElement('div');
  card.classList.add('card');
  card.dataset.name = pokemon.name;

  const inner = document.createElement('div');
  inner.classList.add('card-inner');

  const front = document.createElement('div');
  front.classList.add('card-front');
  const img = document.createElement('img');
  img.src = pokemon.img;
  img.alt = pokemon.name;
  front.appendChild(img);

  const back = document.createElement('div');
  back.classList.add('card-back');

  inner.appendChild(back);
  inner.appendChild(front);
  card.appendChild(inner);

  card.addEventListener('click', () => handleCardClick(card));
  return card;
}

function updatePlayerDisplays() {
  player1Display.textContent = `Player 1: ${playerPairs[1]} pairs`;
  player2Display.textContent = `Player 2: ${playerPairs[2]} pairs`;
  if (currentPlayer === 1) {
    player1Display.classList.add('active');
    player2Display.classList.remove('active');
  } else {
    player2Display.classList.add('active');
    player1Display.classList.remove('active');
  }
}

function handleCardClick(card) {
  if (lockBoard || card.classList.contains('flipped') || card.classList.contains('matched')) return;

  if (moves === 0 && !timer) {
    startTimer();
  }

  flipSound.currentTime = 0;
  flipSound.play();

  card.classList.add('flipped');

  if (!firstCard) {
    firstCard = card;
    return;
  }

  secondCard = card;
  lockBoard = true;

  moves++;
  moveCounter.textContent = `Moves: ${moves}`;

  if (firstCard.dataset.name === secondCard.dataset.name) {
    matchSound.currentTime = 0;
    matchSound.play();
    disableMatchedCards();
  } else {
    unflipCards();
  }
}

function disableMatchedCards() {
  firstCard.classList.add('matched');
  secondCard.classList.add('matched');
  firstCard.removeEventListener('click', handleCardClick);
  secondCard.removeEventListener('click', handleCardClick);

  playerPairs[currentPlayer]++;
  updatePlayerDisplays();

  resetBoard();

  if (document.querySelectorAll('.matched').length === TOTAL_PAIRS * 2) {
    stopTimer();
    setTimeout(() => {
      showWinModal();
    }, 300);
  }
}

function unflipCards() {
  setTimeout(() => {
    firstCard.classList.remove('flipped');
    secondCard.classList.remove('flipped');
    resetBoard();
    currentPlayer = currentPlayer === 1 ? 2 : 1;
    updatePlayerDisplays();
  }, 1000);
}

function resetBoard() {
  [firstCard, secondCard] = [null, null];
  lockBoard = false;
}

function startTimer() {
  time = 0;
  timerDisplay.textContent = `Time: 0s`;
  clearInterval(timer);
  timer = setInterval(() => {
    time++;
    timerDisplay.textContent = `Time: ${time}s`;
  }, 1000);
}

function stopTimer() {
  clearInterval(timer);
  timer = null;
}

function showWinModal() {
  let message;
  if (playerPairs[1] > playerPairs[2]) {
    message = `Player 1 wins with ${playerPairs[1]} pairs! 🎉`;
  } else if (playerPairs[2] > playerPairs[1]) {
    message = `Player 2 wins with ${playerPairs[2]} pairs! 🎉`;
  } else {
    message = `It's a tie! Both have ${playerPairs[1]} pairs! 🤝`;
  }
  winStats.textContent = `${message} You finished in ${moves} moves and ${time} seconds!`;
  winModal.classList.remove('hidden');
}

async function initGame() {
  winMessage.textContent = '';
  moves = 0;
  moveCounter.textContent = `Moves: 0`;
  firstCard = null;
  secondCard = null;
  lockBoard = false;
  time = 0;
  timerDisplay.textContent = `Time: 0s`;
  clearInterval(timer);
  timer = null;
  currentPlayer = 1;
  playerPairs = { 1: 0, 2: 0 };
  updatePlayerDisplays();

  gameBoard.innerHTML = '';

  const ids = getRandomPokemonIds(TOTAL_PAIRS);
  const pokemons = await Promise.all(ids.map(getPokemon));
  const cardData = shuffle([...pokemons, ...pokemons]);
  cardData.forEach(pokemon => {
    const card = createCard(pokemon);
    gameBoard.appendChild(card);
  });
}

restartBtn.addEventListener('click', () => {
  winModal.classList.add('hidden');
  initGame();
});

playAgainBtn.addEventListener('click', () => {
  winModal.classList.add('hidden');
  initGame();
});

initGame();
