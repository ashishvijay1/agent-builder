/* Authentication System */

// Initialize demo data
function initializeDemoData() {
    if (!localStorage.getItem('agents')) {
        const demoAgent = {
            id: 'agent001',
            email: 'agent@aihub.com',
            password: 'agent123',
            name: 'Demo Agent',
            role: 'agent'
        };
        localStorage.setItem('agents', JSON.stringify([demoAgent]));
    }

    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([]));
    }

    if (!localStorage.getItem('policies')) {
        localStorage.setItem('policies', JSON.stringify([]));
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeDemoData();

    // Check if already logged in
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (currentUser && window.location.pathname.includes('login.html')) {
        if (currentUser.role === 'agent') {
            window.location.href = 'agent-dashboard.html';
        } else {
            window.location.href = 'user-dashboard.html';
        }
    }

    // Role selector functionality
    const roleButtons = document.querySelectorAll('.role-btn');
    const mobileGroup = document.getElementById('mobileGroup');
    let selectedRole = 'user';

    roleButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            roleButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            selectedRole = this.dataset.role;

            // Show mobile field for user login
            if (selectedRole === 'user') {
                mobileGroup.style.display = 'block';
                document.getElementById('mobile').required = true;
            } else {
                mobileGroup.style.display = 'none';
                document.getElementById('mobile').required = false;
            }
        });
    });

    // Login form submission
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleLogin(selectedRole);
        });
    }
});

// Handle login
function handleLogin(role) {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const mobile = document.getElementById('mobile').value.trim();

    clearMessages();

    if (role === 'agent') {
        // Agent login
        const agents = JSON.parse(localStorage.getItem('agents')) || [];
        const agent = agents.find(a => a.email === email && a.password === password);

        if (agent) {
            const sessionData = {
                id: agent.id,
                email: agent.email,
                name: agent.name,
                role: 'agent'
            };
            localStorage.setItem('currentUser', JSON.stringify(sessionData));
            showSuccess('Login successful! Redirecting...');
            setTimeout(() => {
                window.location.href = 'agent-dashboard.html';
            }, 1000);
        } else {
            showError('Invalid agent credentials');
        }
    } else {
        // User login
        if (!mobile) {
            showError('Mobile number is required for student login');
            return;
        }

        const users = JSON.parse(localStorage.getItem('users')) || [];
        const user = users.find(u => u.email === email && u.mobile === mobile);

        if (user) {
            const sessionData = {
                id: user.id,
                email: user.email,
                name: user.name,
                mobile: user.mobile,
                role: 'user'
            };
            localStorage.setItem('currentUser', JSON.stringify(sessionData));
            showSuccess('Login successful! Redirecting...');
            setTimeout(() => {
                window.location.href = 'user-dashboard.html';
            }, 1000);
        } else {
            showError('Invalid credentials or account not found. Please contact your agent.');
        }
    }
}

// Logout function
function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}

// Check authentication
function checkAuth(requiredRole) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (!currentUser) {
        window.location.href = 'login.html';
        return null;
    }

    if (requiredRole && currentUser.role !== requiredRole) {
        window.location.href = 'login.html';
        return null;
    }

    return currentUser;
}

// Message functions
function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
        setTimeout(() => {
            errorDiv.style.display = 'none';
        }, 5000);
    }
}

function showSuccess(message) {
    const successDiv = document.getElementById('successMessage');
    if (successDiv) {
        successDiv.textContent = message;
        successDiv.style.display = 'block';
        setTimeout(() => {
            successDiv.style.display = 'none';
        }, 5000);
    }
}

function clearMessages() {
    const errorDiv = document.getElementById('errorMessage');
    const successDiv = document.getElementById('successMessage');
    if (errorDiv) errorDiv.style.display = 'none';
    if (successDiv) successDiv.style.display = 'none';
}
