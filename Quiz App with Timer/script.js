const questions = [
  {
    question: "What does HTML stand for?",
    options: [
      "Hyper Text Preprocessor",
      "Hyper Text Markup Language",
      "Hyper Tool Multi Language",
      "Hyper Text Managing Links"
    ],
    correct: 1
  },
  {
    question: "Which language is used for styling web pages?",
    options: ["HTML", "JQuery", "CSS", "XML"],
    correct: 2
  },
  {
    question: "Which is not a JavaScript framework?",
    options: ["React", "Angular", "Laravel", "Vue"],
    correct: 2
  },
  {
    question: "Which company developed Java?",
    options: ["Microsoft", "Sun Microsystems", "Google", "IBM"],
    correct: 1
  }
];

let currentQuestionIndex = 0;
let score = 0;
let timer;
const QUESTION_TIME = 15;
let timeLeft = QUESTION_TIME;

const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");

const questionText = document.getElementById("question-text");
const optionsContainer = document.getElementById("options-container");
const questionNumber = document.getElementById("question-number");
const timerDisplay = document.getElementById("timer");
const scoreText = document.getElementById("score-text");
const nextBtn = document.getElementById("next-btn");

function startQuiz() {
  currentQuestionIndex = 0;
  score = 0;
  startScreen.classList.add("hide");
  quizScreen.classList.remove("hide");
  showQuestion();
}

function showQuestion() {
  resetState();
  startTimer();

  let questionObj = questions[currentQuestionIndex];
  questionText.innerText = questionObj.question;
  questionNumber.innerText = `Question ${currentQuestionIndex + 1} of ${questions.length}`;

  questionObj.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.innerText = option;
    button.classList.add("option-btn");
    button.setAttribute('data-index', index);
    button.addEventListener("click", () => selectAnswer(index));
    button.tabIndex = 0;
    optionsContainer.appendChild(button);
  });

  // focus first option for keyboard users
  setTimeout(() => {
    const first = optionsContainer.querySelector('.option-btn');
    if (first) first.focus();
  }, 50);
}

function resetState() {
  nextBtn.classList.add("hide");
  optionsContainer.innerHTML = "";
  clearInterval(timer);
  timeLeft = QUESTION_TIME;
  timerDisplay.innerText = `Time Left: ${timeLeft}s`;
  setTimeBar(100);
}

function startTimer() {
  const start = Date.now();
  timer = setInterval(() => {
    const elapsed = Math.floor((Date.now() - start) / 1000);
    timeLeft = Math.max(QUESTION_TIME - elapsed, 0);
    timerDisplay.innerText = `Time Left: ${timeLeft}s`;
    const pct = Math.round((timeLeft / QUESTION_TIME) * 100);
    setTimeBar(pct);

    if (timeLeft === 0) {
      clearInterval(timer);
      autoSelectCorrect();
    }
  }, 200);
}

function setTimeBar(percent) {
  const bar = document.getElementById('time-bar');
  if (!bar) return;
  const inner = bar;
  inner.style.setProperty('--pct', percent + '%');
  // fallback: update a CSS variable that ::after could use (but simpler: change width via style)
  inner.style.setProperty('width', '100%');
  if (inner.style) {
    inner.style.setProperty('--w', percent + '%');
  }
  // directly adjust the pseudo-element equivalent by setting a CSS custom property on element
  inner.style.setProperty('--progress', percent + '%');
  // also set the computed width on the element's dataset to be read by stylesheet via inline style on ::after is not possible; instead change an inline child
  if (!inner.firstElementChild) {
    const fill = document.createElement('div');
    fill.className = 'time-fill';
    fill.style.width = percent + '%';
    inner.appendChild(fill);
  } else {
    inner.firstElementChild.style.width = percent + '%';
  }

  if (percent <= 20) inner.classList.add('low'); else inner.classList.remove('low');
}

function selectAnswer(selectedIndex) {
  clearInterval(timer);
  const correctIndex = questions[currentQuestionIndex].correct;
  const buttons = optionsContainer.children;

  for (let i = 0; i < buttons.length; i++) {
    buttons[i].disabled = true;
    buttons[i].setAttribute('aria-disabled','true');
    if (i === correctIndex) {
      buttons[i].classList.add("correct");
    }
    if (i === selectedIndex && i !== correctIndex) {
      buttons[i].classList.add("wrong");
    }
  }

  if (selectedIndex === correctIndex) {
    score++;
  }

  nextBtn.classList.remove("hide");
  nextBtn.focus();
}

function autoSelectCorrect() {
  const correctIndex = questions[currentQuestionIndex].correct;
  const buttons = optionsContainer.children;

  for (let i = 0; i < buttons.length; i++) {
    buttons[i].disabled = true;
    buttons[i].setAttribute('aria-disabled','true');
    if (i === correctIndex) {
      buttons[i].classList.add("correct");
    }
  }

  nextBtn.classList.remove("hide");
  nextBtn.focus();
}

function nextQuestion() {
  currentQuestionIndex++;
  if (currentQuestionIndex < questions.length) {
    showQuestion();
  } else {
    showResult();
  }
}

function showResult() {
  quizScreen.classList.add("hide");
  resultScreen.classList.remove("hide");
  let emoji = '🎉';
  const pct = (score / questions.length) * 100;
  if (pct < 50) emoji = '😕';
  else if (pct < 80) emoji = '🙂';
  scoreText.innerText = `${emoji} You scored ${score} out of ${questions.length}`;
}

function restartQuiz() {
  currentQuestionIndex = 0;
  score = 0;
  resultScreen.classList.add("hide");
  startScreen.classList.remove("hide");
}

// keyboard accessibility: choose option with 1-4, Next with Enter
document.addEventListener('keydown', (e) => {
  if (quizScreen.classList.contains('hide')) return;
  const options = optionsContainer.querySelectorAll('.option-btn');
  if (options.length) {
    if (/^[1-9]$/.test(e.key)) {
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < options.length) {
        options[idx].click();
      }
    }
    if (e.key === 'Enter') {
      if (!nextBtn.classList.contains('hide')) nextBtn.click();
    }
  }
});