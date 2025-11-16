/* User Dashboard Functionality */

let currentUser = null;
let userPolicy = null;

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    currentUser = checkAuth('user');
    if (!currentUser) return;

    // Display user name
    document.getElementById('userName').textContent = currentUser.name;

    // Load user data
    loadUserData();
    loadPolicyData();
});

// Load user data
function loadUserData() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.id === currentUser.id);

    if (!user) {
        console.error('User data not found');
        return;
    }

    const personalInfo = document.getElementById('personalInfo');
    personalInfo.innerHTML = `
        <div class="info-item">
            <label>Full Name</label>
            <p>${user.name}</p>
        </div>
        <div class="info-item">
            <label>Email Address</label>
            <p>${user.email}</p>
        </div>
        <div class="info-item">
            <label>Mobile Number</label>
            <p>${user.mobile}</p>
        </div>
        <div class="info-item">
            <label>Current Standard</label>
            <p>${user.standard}th Standard</p>
        </div>
        <div class="info-item">
            <label>Study Goals</label>
            <p>${user.studyGoal}</p>
        </div>
        <div class="info-item">
            <label>Parent/Guardian</label>
            <p>${user.parentName}</p>
        </div>
        <div class="info-item">
            <label>Parent Mobile</label>
            <p>${user.parentMobile}</p>
        </div>
        <div class="info-item">
            <label>Address</label>
            <p>${user.address}</p>
        </div>
    `;
}

// Load policy data
function loadPolicyData() {
    const policies = JSON.parse(localStorage.getItem('policies')) || [];
    userPolicy = policies.find(p => p.userId === currentUser.id);

    const policyDetails = document.getElementById('policyDetails');

    if (!userPolicy) {
        policyDetails.innerHTML = '<p class="no-data">No active policy found. Please contact your agent to create a policy.</p>';
        return;
    }

    // Show policy sections
    document.getElementById('benefitsCard').style.display = 'block';
    document.getElementById('paymentCard').style.display = 'block';
    document.getElementById('downloadCard').style.display = 'block';

    const policyTypeNames = {
        'basic': 'Basic Education Fund',
        'standard': 'Standard Education Fund',
        'premium': 'Premium Education Fund',
        'elite': 'Elite Education Fund'
    };

    const startDate = new Date(userPolicy.startDate);
    const endDate = new Date(userPolicy.endDate);

    policyDetails.innerHTML = `
        <div class="policy-overview">
            <div class="policy-header-info">
                <div class="policy-number">
                    <label>Policy Number</label>
                    <h3>${userPolicy.policyNumber}</h3>
                </div>
                <div class="policy-status">
                    <span class="badge badge-success">Active</span>
                </div>
            </div>

            <div class="policy-grid">
                <div class="policy-item">
                    <label>Policy Type</label>
                    <p>${policyTypeNames[userPolicy.policyType]}</p>
                </div>
                <div class="policy-item">
                    <label>Coverage Amount</label>
                    <p class="highlight">₹${parseInt(userPolicy.coverage).toLocaleString('en-IN')}</p>
                </div>
                <div class="policy-item">
                    <label>Monthly Premium</label>
                    <p class="highlight">₹${parseInt(userPolicy.monthlyPremium).toLocaleString('en-IN')}</p>
                </div>
                <div class="policy-item">
                    <label>Policy Duration</label>
                    <p>${userPolicy.duration} Years</p>
                </div>
                <div class="policy-item">
                    <label>Start Date</label>
                    <p>${startDate.toLocaleDateString('en-IN')}</p>
                </div>
                <div class="policy-item">
                    <label>End Date</label>
                    <p>${endDate.toLocaleDateString('en-IN')}</p>
                </div>
                <div class="policy-item">
                    <label>Total Premium Paid</label>
                    <p>₹${calculateTotalPaid().toLocaleString('en-IN')}</p>
                </div>
                <div class="policy-item">
                    <label>Remaining Amount</label>
                    <p>₹${calculateRemaining().toLocaleString('en-IN')}</p>
                </div>
            </div>
        </div>
    `;

    // Generate payment schedule
    generatePaymentSchedule();
}

// Calculate total paid (simulated)
function calculateTotalPaid() {
    if (!userPolicy) return 0;
    
    const startDate = new Date(userPolicy.startDate);
    const now = new Date();
    const monthsPassed = Math.floor((now - startDate) / (1000 * 60 * 60 * 24 * 30));
    
    return Math.min(monthsPassed, userPolicy.duration * 12) * parseInt(userPolicy.monthlyPremium);
}

// Calculate remaining amount
function calculateRemaining() {
    if (!userPolicy) return 0;
    
    const totalAmount = userPolicy.duration * 12 * parseInt(userPolicy.monthlyPremium);
    return totalAmount - calculateTotalPaid();
}

// Generate payment schedule
function generatePaymentSchedule() {
    if (!userPolicy) return;

    const paymentSchedule = document.getElementById('paymentSchedule');
    const startDate = new Date(userPolicy.startDate);
    const monthlyPremium = parseInt(userPolicy.monthlyPremium);
    const totalMonths = userPolicy.duration * 12;

    let html = '<div class="payment-table">';
    html += '<div class="payment-header">';
    html += '<div>Month</div><div>Due Date</div><div>Amount</div><div>Status</div>';
    html += '</div>';

    for (let i = 0; i < Math.min(totalMonths, 12); i++) {
        const dueDate = new Date(startDate);
        dueDate.setMonth(dueDate.getMonth() + i);
        
        const isPaid = i < Math.floor((new Date() - startDate) / (1000 * 60 * 60 * 24 * 30));
        
        html += '<div class="payment-row">';
        html += `<div>Month ${i + 1}</div>`;
        html += `<div>${dueDate.toLocaleDateString('en-IN')}</div>`;
        html += `<div>₹${monthlyPremium.toLocaleString('en-IN')}</div>`;
        html += `<div><span class="badge ${isPaid ? 'badge-success' : 'badge-warning'}">${isPaid ? 'Paid' : 'Pending'}</span></div>`;
        html += '</div>';
    }

    if (totalMonths > 12) {
        html += '<div class="payment-row">';
        html += `<div colspan="4" class="text-center">... and ${totalMonths - 12} more months</div>`;
        html += '</div>';
    }

    html += '</div>';
    paymentSchedule.innerHTML = html;
}

// Download policy
function downloadMyPolicy() {
    if (userPolicy) {
        generatePolicyPDF(userPolicy);
    }
}
