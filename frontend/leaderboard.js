document.addEventListener("DOMContentLoaded", () => {
  fetch("http://localhost:3001/leaderboard")
    .then((res) => res.json())
    .then((data) => {
      const table = document.getElementById("leaderboardData");

      table.innerHTML = data
        .map(
          (user, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${user.email}</td>
          <td>${user.wpm}</td>
          <td>${user.accuracy}%</td>
        </tr>
      `,
        )
        .join("");
    })
    .catch((err) => console.error(err));
});

function goBack() {
  window.location.href = "index.html";
}
