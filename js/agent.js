/* Agent Dashboard Functionality */

let currentAgent = null;
let currentPolicyData = null;

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    currentAgent = checkAuth('agent');
    if (!currentAgent) return;

    // Display agent name
    document.getElementById('agentName').textContent = currentAgent.name;

    // Load students
    loadStudents();
    updateStudentDropdown();

    // Add student form
    document.getElementById('addStudentForm').addEventListener('submit', handleAddStudent);

    // Generate policy form
    document.getElementById('generatePolicyForm').addEventListener('submit', handleGeneratePolicy);

    // Policy type change listener
    document.getElementById('policyType').addEventListener('change', calculatePremium);
    document.getElementById('policyDuration').addEventListener('change', calculatePremium);
});

// Handle add student
function handleAddStudent(e) {
    e.preventDefault();

    const formData = {
        id: 'user_' + Date.now(),
        name: document.getElementById('studentName').value.trim(),
        email: document.getElementById('studentEmail').value.trim(),
        mobile: document.getElementById('studentMobile').value.trim(),
        standard: document.getElementById('studentStandard').value,
        parentName: document.getElementById('parentName').value.trim(),
        parentMobile: document.getElementById('parentMobile').value.trim(),
        studyGoal: document.getElementById('studyGoal').value.trim(),
        address: document.getElementById('address').value.trim(),
        createdBy: currentAgent.id,
        createdAt: new Date().toISOString(),
        hasPolicy: false
    };

    // Validate
    if (!formData.name || !formData.email || !formData.mobile || !formData.standard) {
        showNotification('Please fill all required fields', 'error');
        return;
    }

    // Check if email already exists
    const users = JSON.parse(localStorage.getItem('users')) || [];
    if (users.find(u => u.email === formData.email)) {
        showNotification('Student with this email already exists', 'error');
        return;
    }

    // Add to users
    users.push(formData);
    localStorage.setItem('users', JSON.stringify(users));

    // Reset form
    document.getElementById('addStudentForm').reset();

    // Reload students
    loadStudents();
    updateStudentDropdown();

    showNotification('Student added successfully!', 'success');
}

// Load students list
function loadStudents() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const studentsList = document.getElementById('studentsList');

    if (users.length === 0) {
        studentsList.innerHTML = '<p class="no-data">No students registered yet</p>';
        return;
    }

    let html = '<div class="students-grid">';
    users.forEach(user => {
        const policies = JSON.parse(localStorage.getItem('policies')) || [];
        const userPolicy = policies.find(p => p.userId === user.id);
        
        html += `
            <div class="student-card glass-panel">
                <div class="student-header">
                    <h3>${user.name}</h3>
                    <span class="badge ${userPolicy ? 'badge-success' : 'badge-warning'}">
                        ${userPolicy ? 'Policy Active' : 'No Policy'}
                    </span>
                </div>
                <div class="student-info">
                    <p><strong>Standard:</strong> ${user.standard}th</p>
                    <p><strong>Email:</strong> ${user.email}</p>
                    <p><strong>Mobile:</strong> ${user.mobile}</p>
                    <p><strong>Study Goal:</strong> ${user.studyGoal}</p>
                    <p><strong>Parent:</strong> ${user.parentName} (${user.parentMobile})</p>
                    ${userPolicy ? `<p><strong>Policy No:</strong> ${userPolicy.policyNumber}</p>` : ''}
                </div>
            </div>
        `;
    });
    html += '</div>';

    studentsList.innerHTML = html;
}

// Update student dropdown
function updateStudentDropdown() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const select = document.getElementById('selectStudent');

    select.innerHTML = '<option value="">Choose a student</option>';
    users.forEach(user => {
        const option = document.createElement('option');
        option.value = user.id;
        option.textContent = `${user.name} - ${user.standard}th Standard`;
        select.appendChild(option);
    });
}

// Calculate premium
function calculatePremium() {
    const policyType = document.getElementById('policyType').value;
    const duration = parseInt(document.getElementById('policyDuration').value);

    if (!policyType || !duration) return;

    const coverageMap = {
        'basic': 50000,
        'standard': 100000,
        'premium': 200000,
        'elite': 500000
    };

    const coverage = coverageMap[policyType];
    const monthlyPremium = Math.round((coverage * 0.15) / (duration * 12));

    document.getElementById('premiumAmount').value = monthlyPremium;
    document.getElementById('coverageAmount').value = coverage;
}

// Handle generate policy
function handleGeneratePolicy(e) {
    e.preventDefault();

    const studentId = document.getElementById('selectStudent').value;
    const policyType = document.getElementById('policyType').value;
    const duration = document.getElementById('policyDuration').value;
    const premium = document.getElementById('premiumAmount').value;
    const coverage = document.getElementById('coverageAmount').value;

    if (!studentId || !policyType || !duration) {
        showNotification('Please fill all required fields', 'error');
        return;
    }

    // Get student data
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const student = users.find(u => u.id === studentId);

    if (!student) {
        showNotification('Student not found', 'error');
        return;
    }

    // Create policy
    const policyNumber = 'POL' + Date.now();
    const policyData = {
        id: 'policy_' + Date.now(),
        policyNumber: policyNumber,
        userId: student.id,
        studentName: student.name,
        studentEmail: student.email,
        studentMobile: student.mobile,
        standard: student.standard,
        parentName: student.parentName,
        parentMobile: student.parentMobile,
        studyGoal: student.studyGoal,
        address: student.address,
        policyType: policyType,
        duration: duration,
        monthlyPremium: premium,
        coverage: coverage,
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + (duration * 365 * 24 * 60 * 60 * 1000)).toISOString(),
        status: 'active',
        createdBy: currentAgent.id,
        createdAt: new Date().toISOString()
    };

    // Save policy
    const policies = JSON.parse(localStorage.getItem('policies')) || [];
    policies.push(policyData);
    localStorage.setItem('policies', JSON.stringify(policies));

    // Update user
    student.hasPolicy = true;
    localStorage.setItem('users', JSON.stringify(users));

    // Store current policy for PDF generation
    currentPolicyData = policyData;

    // Generate PDF
    generatePolicyPDF(policyData);

    // Send notifications (simulated)
    sendNotifications(policyData);

    // Show preview
    showPolicyPreview(policyData);

    // Reset form
    document.getElementById('generatePolicyForm').reset();

    // Reload students
    loadStudents();

    showNotification('Policy generated and notifications sent!', 'success');
}

// Show policy preview
function showPolicyPreview(policy) {
    const preview = document.getElementById('policyPreview');
    const details = document.getElementById('policyDetails');

    const policyTypeNames = {
        'basic': 'Basic Education Fund',
        'standard': 'Standard Education Fund',
        'premium': 'Premium Education Fund',
        'elite': 'Elite Education Fund'
    };

    details.innerHTML = `
        <div class="policy-info">
            <p><strong>Policy Number:</strong> ${policy.policyNumber}</p>
            <p><strong>Student:</strong> ${policy.studentName}</p>
            <p><strong>Policy Type:</strong> ${policyTypeNames[policy.policyType]}</p>
            <p><strong>Coverage:</strong> ₹${parseInt(policy.coverage).toLocaleString('en-IN')}</p>
            <p><strong>Monthly Premium:</strong> ₹${parseInt(policy.monthlyPremium).toLocaleString('en-IN')}</p>
            <p><strong>Duration:</strong> ${policy.duration} Years</p>
            <p><strong>Status:</strong> Active</p>
        </div>
    `;

    preview.style.display = 'block';
}

// Download policy
function downloadPolicy() {
    if (currentPolicyData) {
        generatePolicyPDF(currentPolicyData);
        showNotification('Policy PDF downloaded!', 'success');
    }
}

// Send notifications (simulated)
function sendNotifications(policy) {
    console.log('=== NOTIFICATION SENT ===');
    console.log('Email sent to:', policy.studentEmail);
    console.log('SMS sent to:', policy.studentMobile);
    console.log('Parent SMS sent to:', policy.parentMobile);
    console.log('Policy Number:', policy.policyNumber);
    console.log('========================');

    // Simulate email content
    const emailContent = `
Dear ${policy.studentName},

Your Education Insurance Policy has been successfully generated!

Policy Details:
- Policy Number: ${policy.policyNumber}
- Coverage Amount: ₹${parseInt(policy.coverage).toLocaleString('en-IN')}
- Monthly Premium: ₹${parseInt(policy.monthlyPremium).toLocaleString('en-IN')}
- Duration: ${policy.duration} Years

Please login to your account to view complete policy details and download your policy document.

Login at: ${window.location.origin}/login.html

Best regards,
AIHUB STATION Insurance Team
    `;

    console.log('Email Content:', emailContent);
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification notification-${type} show`;

    setTimeout(() => {
        notification.classList.remove('show');
    }, 5000);
}
