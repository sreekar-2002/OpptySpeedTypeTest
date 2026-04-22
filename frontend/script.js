console.log("Script loaded");

document.addEventListener("DOMContentLoaded", () => {
  const textDisplay = document.getElementById("text");
  const input = document.getElementById("input");
  const timerDisplay = document.getElementById("timer");

  const wpmDisplay = document.getElementById("wpm");
  const accuracyDisplay = document.getElementById("accuracy");
  const errorDisplay = document.getElementById("errors");

  const levelSelect = document.getElementById("level");

  const sound = new Audio("type.mp3");

  let time = 60;
  let timer = null;
  let isSubmitted = false;
  let sampleText = "";

  // 🔥 TEXT DATA
  const texts = {
    easy: [
      "Typing is fun and easy to learn.",
      "Practice daily to improve speed.",
      "Keep typing and stay focused."
    ],
    medium: [
      "JavaScript is widely used for building web applications.",
      "Frontend development requires creativity and logical thinking.",
      "Coding improves problem solving skills."
    ],
    hard: [
      "Programming is not just about writing code but solving complex problems efficiently.",
      "Optimizing performance and designing scalable systems is crucial in software engineering.",
      "Advanced algorithms and data structures improve system efficiency."
    ]
  };

  // 🔥 LOAD TEXT
  function loadText() {
    const level = levelSelect.value;
    const randomIndex = Math.floor(Math.random() * texts[level].length);
    sampleText = texts[level][randomIndex];

    textDisplay.innerHTML = sampleText
      .split("")
      .map(char => `<span>${char}</span>`)
      .join("");
  }

  // 🔥 TIMER
  function startTimer() {
    timer = setInterval(() => {
      time--;
      timerDisplay.innerText = time;

      if (time === 0) {
        clearInterval(timer);
        input.disabled = true;
        window.submitTest(); // ✅ FIXED
      }
    }, 1000);
  }

  // 🔥 SOUND
  input.addEventListener("keydown", () => {
    sound.currentTime = 0;
    sound.play();
  });

  // 🔥 TYPING LOGIC
  input.addEventListener("input", () => {
    const textChars = textDisplay.querySelectorAll("span");
    const inputChars = input.value.split("");

    let correct = 0;
    let errors = 0;

    // remove cursor
    textChars.forEach(span => span.classList.remove("current"));

    // add cursor
    if (textChars[inputChars.length]) {
      textChars[inputChars.length].classList.add("current");
    }

    textChars.forEach((charSpan, index) => {
      const char = inputChars[index];

      if (char == null) {
        charSpan.classList.remove("correct", "wrong");
      } 
      else if (char === charSpan.innerText) {
        charSpan.classList.add("correct");
        charSpan.classList.remove("wrong");
        correct++;
      } 
      else {
        charSpan.classList.add("wrong");
        charSpan.classList.remove("correct");
        errors++;
      }
    });

    // 🔥 LIVE STATS
    errorDisplay.innerText = errors;

    const accuracy = ((correct / textChars.length) * 100).toFixed(0);
    accuracyDisplay.innerText = accuracy;

    const timeSpent = 60 - time || 1;
    const wpm = (correct / 5 / (timeSpent / 60)).toFixed(0);
    wpmDisplay.innerText = wpm;
  });

  // 🔥 SUBMIT TEST
  window.submitTest = function () {

    if (isSubmitted) return;

    // ❗ prevent empty submit
    if (input.value.trim() === "") {
      alert("Start typing first!");
      return;
    }

    isSubmitted = true;

    clearInterval(timer);
    input.disabled = true;

    const inputText = input.value;
    const totalChars = sampleText.length;
    const typedChars = inputText.length;

    let correct = 0;

    for (let i = 0; i < typedChars; i++) {
      if (inputText[i] === sampleText[i]) correct++;
    }

    const mistakes = typedChars - correct;
    const accuracy = ((correct / totalChars) * 100).toFixed(2);

    const timeTaken = 60 - time || 1;
    const wpm = (correct / 5 / (timeTaken / 60)).toFixed(2);

    // 🔥 HIDE MAIN UI
    document.querySelector(".app").style.display = "none";

    // 🔥 SHOW RESULT
    const resultScreen = document.getElementById("resultScreen");
    resultScreen.classList.remove("hidden");

    document.getElementById("finalWPM").innerText = `${wpm} WPM`;

    // 🔥 MESSAGE
    let msg = "Keep practicing!";
    if (wpm > 60) msg = "🔥 Excellent typing speed!";
    else if (wpm > 40) msg = "💪 Good job!";
    else msg = "🚀 Keep going!";

    document.getElementById("message").innerText = msg;

    // 🎉 CONFETTI
    confetti({
      particleCount: 150,
      spread: 120,
      origin: { y: 0.6 }
    });

    // 🔥 SAVE TO BACKEND
    const user = JSON.parse(localStorage.getItem("user"));

    fetch("http://localhost:3001/save-result", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: user.email,
        wpm: Number(wpm),
        accuracy: Number(accuracy),
        mistakes: Number(mistakes)
      })
    })
    .then(res => res.text())
    .then(data => console.log("Saved:", data))
    .catch(err => console.error(err));
  };

  // 🔥 RESTART
  window.restartTest = function () {
    clearInterval(timer);
    time = 60;
    isSubmitted = false;

    input.disabled = false;
    input.value = "";

    wpmDisplay.innerText = "0";
    accuracyDisplay.innerText = "100";
    errorDisplay.innerText = "0";
    timerDisplay.innerText = "60";

    document.querySelector(".app").style.display = "block";
    document.getElementById("resultScreen").classList.add("hidden");

    loadText();
    startTimer();
    input.focus();
  };

  // 🔥 LEVEL CHANGE
  levelSelect.addEventListener("change", () => {
    restartTest();
  });

  // 🔥 INIT
  loadText();
  startTimer();
  input.focus();
});

// 🔥 NAVIGATION
function goLeaderboard() {
  window.location.href = "leaderboard.html";
}