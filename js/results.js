let chart;

// ✅ Keep auth check + Logout
auth.onAuthStateChanged((user) => {
  if (!user) window.location.href = "index.html";
});

document.addEventListener("DOMContentLoaded", () => {
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      auth.signOut().then(() => (window.location.href = "index.html"));
    });
  }
});

// 🔥 Demo election end time (2 hours from page load)
// Later we can store election end time in Firestore (admin-controlled)
const endTime = new Date(Date.now() + 2 * 60 * 60 * 1000);

function startCountdown() {
  const el = document.getElementById("countdown");

  const tick = () => {
    const diff = endTime - new Date();
    if (diff <= 0) {
      el.innerText = "00:00:00";
      return;
    }
    const h = String(Math.floor(diff / (1000 * 60 * 60))).padStart(2, "0");
    const m = String(
      Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
    ).padStart(2, "0");
    const s = String(Math.floor((diff % (1000 * 60)) / 1000)).padStart(2, "0");
    el.innerText = `${h}:${m}:${s}`;
  };

  tick();
  setInterval(tick, 1000);
}
startCountdown();

// ✅ Real-time listener
db.collection("candidates").onSnapshot((snap) => {
  const labels = [];
  const data = [];

  snap.forEach((doc) => {
    const c = doc.data();
    labels.push(c.name || "Candidate");
    data.push(Number(c.votes || 0));
  });

  renderChart(labels, data);
});
function renderChart(labels, data) {
  const ctx = document.getElementById("resultsChart").getContext("2d");

  if (chart) chart.destroy();

  // Find top 3 votes
  const sortedIndexes = data
    .map((v, i) => [v, i])
    .sort((a, b) => b[0] - a[0])
    .map(([_, i]) => i);

  const colors = data.map((_, i) => {
    if (i === sortedIndexes[0]) return "blue";     // highest
    if (i === sortedIndexes[1]) return "orange";   // 2nd
    if (i === sortedIndexes[2]) return "green";    // 3rd
    return "gray";                                 // rest
  });

  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "# of Votes",
          data,
          backgroundColor: colors,   // Use our dynamic colors
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          labels: { color: "white" },
        },
      },
      scales: {
        x: { ticks: { color: "white" }, grid: { color: "rgba(255,255,255,.1)" } },
        y: { ticks: { color: "white" }, grid: { color: "rgba(255,255,255,.1)" }, beginAtZero: true },
      },
    },
  });
}