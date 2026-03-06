let adminChart;

function initAdminChart(bushra, hammd, laiba) {
    const ctx = document.getElementById('adminChart').getContext('2d');
    if (adminChart) {
        adminChart.data.datasets[0].data = [bushra, hammd, laiba];
        adminChart.update();
    } else {
        adminChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Bushra Jamal', 'Hammd Sheikh', 'Laiba Khan'],
                datasets: [{
                    label: 'Votes',
                    data: [bushra, hammd, laiba],
                    backgroundColor: ['#16a34a', '#1d6fe8', '#f59e0b'],
                    borderRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: { y: { beginAtZero: true } }
            }
        });
    }
}

// Real-time listener for Admin Stats
function watchElectionStats() {
    // Watch Total Users
    db.collection("users").onSnapshot((snap) => {
        const totalUsers = snap.size;
        document.getElementById('totalVoters').innerText = totalUsers;
        
        // Watch Total Votes
        db.collection("votes").onSnapshot((voteSnap) => {
            const totalVotes = voteSnap.size;
            document.getElementById('totalVotesAdmin').innerText = totalVotes;
            
            // Calculate Turnout
            const turnout = totalUsers > 0 ? ((totalVotes / totalUsers) * 100).toFixed(1) : 0;
            document.getElementById('turnout').innerText = turnout + "%";

            // Tally Candidate Votes
            let b = 0, h = 0, l = 0;
            voteSnap.forEach(doc => {
                const cand = doc.data().candidate;
                if (cand === "Bushra Jamal") b++;
                if (cand === "Hammd Sheikh") h++;
                if (cand === "Laiba Khan") l++;
            });
            initAdminChart(b, h, l);
        });
    });
}

// Check if Admin is logged in
auth.onAuthStateChanged((user) => {
    if (user) {
        watchElectionStats();
    } else {
        window.location.href = "index.html";
    }
});