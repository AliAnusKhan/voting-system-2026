// Function to turn CNIC into a virtual email
const cnicToEmail = (cnic) => `${cnic.trim().replace(/-/g, "")}@election.com`;

// --- REGISTRATION LOGIC ---
const signupForm = document.getElementById('signupForm');
if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('signupName').value;
        const cnic = document.getElementById('signupCnic').value;
        const password = document.getElementById('signupPassword').value;

        try {
            const virtualEmail = cnicToEmail(cnic);
            const cred = await auth.createUserWithEmailAndPassword(virtualEmail, password);
            
            await db.collection('users').doc(cred.user.uid).set({
                name: name,
                cnic: cnic,
                voted: false
            });

            alert("Voter registered successfully!");
            window.location.href = 'dashboard.html';
        } catch (error) {
            alert("Error: " + error.message);
        }
    });
}

// --- LOGIN LOGIC ---
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const cnic = document.getElementById('loginCnic').value;
        const password = document.getElementById('loginPassword').value;

        try {
            const virtualEmail = cnicToEmail(cnic);
            await auth.signInWithEmailAndPassword(virtualEmail, password);
            window.location.href = 'dashboard.html';
        } catch (error) {
            alert("Login Failed: Check your CNIC or Password");
        }
    });
}