let votingChart;
let pendingCandidate = null;

// ── Modal Controls ──
function openModal(name, party, emoji) {
    if (!auth.currentUser) return;
    pendingCandidate = name;
    document.getElementById('modalName').innerText = name;
    document.getElementById('modalParty').innerText = party;
    document.getElementById('modalEmoji').innerText = emoji;
    document.getElementById('voteModal').classList.add('open');
}

function closeModal() {
    pendingCandidate = null;
    document.getElementById('voteModal').classList.remove('open');
}

async function confirmVote() {
    if (!pendingCandidate) return;
    const btn = document.getElementById('modalConfirmBtn');
    btn.disabled = true;
    btn.innerText = 'Recording...';
    await handleVote(pendingCandidate);
    closeModal();
}

// ── Chart ──
function updateChart(votes) {
    const ctx = document.getElementById('votingChart').getContext('2d');
    const labels = Object.keys(votes);
    const data   = Object.values(votes);

    if (votingChart) {
        votingChart.data.datasets[0].data = data;
        votingChart.update();
    } else {
        votingChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels,
                datasets: [{
                    label: 'Votes',
                    data,
                    backgroundColor: ['rgba(1,65,28,0.85)', 'rgba(13,148,136,0.85)', 'rgba(180,83,9,0.85)'],
                    borderColor:     ['#04a33f', '#0d9488', '#d97706'],
                    borderWidth: 1,
                    borderRadius: 8,
                    barThickness: 60
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(6,13,10,0.95)',
                        titleColor: '#f0fdf4',
                        bodyColor: 'rgba(240,253,244,0.7)',
                        borderColor: 'rgba(255,255,255,0.12)',
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 10
                    }
                },
                scales: {
                    x: {
                        ticks: { color: 'rgba(240,253,244,0.6)', font: { size: 13, family: 'Outfit' } },
                        grid: { display: false },
                        border: { color: 'rgba(255,255,255,0.1)' }
                    },
                    y: {
                        beginAtZero: true,
                        ticks: { color: 'rgba(240,253,244,0.4)', stepSize: 1, precision: 0, font: { size: 12 } },
                        grid: { color: 'rgba(255,255,255,0.05)' },
                        border: { color: 'rgba(255,255,255,0.1)' }
                    }
                }
            }
        });
    }
}

// ── Live Results ──
function loadLiveResults() {
    const TOTAL_VOTERS = 100; // adjust to real registered voter count
    db.collection("votes").onSnapshot((snapshot) => {
        const votes = { 'Bushra Jamal': 0, 'Hammd Sheikh': 0, 'Laiba Khan': 0 };

        snapshot.forEach(doc => {
            const c = doc.data().candidate;
            if (votes[c] !== undefined) votes[c]++;
        });

        const total = Object.values(votes).reduce((a, b) => a + b, 0);
        const leading = total > 0
            ? Object.entries(votes).sort((a,b) => b[1]-a[1])[0][0].split(' ')[0]
            : '—';
        const participation = total > 0
            ? Math.min(100, Math.round((total / TOTAL_VOTERS) * 100)) + '%'
            : '0%';

        // Update stats
        document.getElementById('statTotal').innerText = total;
        document.getElementById('statLeading').innerText = leading;
        document.getElementById('statParticipation').innerText = participation;

        // Update meta chip
        const meta = document.getElementById('totalVotesMeta');
        if (meta) meta.innerText = `${total} vote${total !== 1 ? 's' : ''} cast`;

        updateChart(votes);
    });
}

// ── Auth State ──
auth.onAuthStateChanged(async (user) => {
    if (user) {
        const userDoc = await db.collection("users").doc(user.uid).get();
        if (userDoc.exists) {
            document.getElementById("welcomeUser").innerText = `Welcome, ${userDoc.data().name}`;
            document.getElementById("displayCnic").innerText = userDoc.data().cnic;
            if (userDoc.data().voted) disableVoting();
        }
        loadLiveResults();
    } else {
        window.location.href = "index.html";
    }
});

// ── Disable after voting ──
function disableVoting() {
    document.querySelectorAll('.c-card').forEach(card => card.classList.add('voted'));
}

// ── Cast Vote ──
async function handleVote(candidate) {
    const user = auth.currentUser;
    try {
        await db.collection("votes").add({
            voterId: user.uid,
            candidate,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });
        await db.collection("users").doc(user.uid).update({ voted: true });
        disableVoting();
        // Reset modal button
        const btn = document.getElementById('modalConfirmBtn');
        if (btn) { btn.disabled = false; btn.innerText = '✓ Confirm Vote'; }
        alert("✅ Your vote has been cast securely. Thank you for participating!");
    } catch (e) {
        alert("Error: " + e.message);
        const btn = document.getElementById('modalConfirmBtn');
        if (btn) { btn.disabled = false; btn.innerText = '✓ Confirm Vote'; }
    }
}

// Close modal on overlay click
document.getElementById('voteModal').addEventListener('click', function(e) {
    if (e.target === this) closeModal();
});