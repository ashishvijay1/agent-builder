/* Policy PDF Generator */

function generatePolicyPDF(policyData) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const policyTypeNames = {
        'basic': 'Basic Education Fund',
        'standard': 'Standard Education Fund',
        'premium': 'Premium Education Fund',
        'elite': 'Elite Education Fund'
    };

    // Colors
    const primaryColor = [0, 194, 255]; // Neon blue
    const secondaryColor = [157, 0, 255]; // Electric purple
    const textColor = [50, 50, 50];

    // Header
    doc.setFillColor(...primaryColor);
    doc.rect(0, 0, 210, 40, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont(undefined, 'bold');
    doc.text('AIHUB STATION', 105, 15, { align: 'center' });

    doc.setFontSize(16);
    doc.text('Student Education Insurance Policy', 105, 25, { align: 'center' });

    doc.setFontSize(12);
    doc.setFont(undefined, 'normal');
    doc.text('Securing Your Educational Future', 105, 33, { align: 'center' });

    // Policy Number
    doc.setTextColor(...textColor);
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text(`Policy Number: ${policyData.policyNumber}`, 20, 55);

    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(`Issue Date: ${new Date(policyData.createdAt).toLocaleDateString('en-IN')}`, 20, 62);

    // Divider
    doc.setDrawColor(...primaryColor);
    doc.setLineWidth(0.5);
    doc.line(20, 68, 190, 68);

    // Student Information
    let yPos = 78;
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(...secondaryColor);
    doc.text('Student Information', 20, yPos);

    yPos += 8;
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(...textColor);

    const studentInfo = [
        ['Name:', policyData.studentName],
        ['Email:', policyData.studentEmail],
        ['Mobile:', policyData.studentMobile],
        ['Current Standard:', `${policyData.standard}th Standard`],
        ['Study Goals:', policyData.studyGoal],
        ['Address:', policyData.address]
    ];

    studentInfo.forEach(([label, value]) => {
        doc.setFont(undefined, 'bold');
        doc.text(label, 20, yPos);
        doc.setFont(undefined, 'normal');
        doc.text(value, 60, yPos);
        yPos += 6;
    });

    // Parent Information
    yPos += 5;
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(...secondaryColor);
    doc.text('Parent/Guardian Information', 20, yPos);

    yPos += 8;
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(...textColor);

    const parentInfo = [
        ['Name:', policyData.parentName],
        ['Mobile:', policyData.parentMobile]
    ];

    parentInfo.forEach(([label, value]) => {
        doc.setFont(undefined, 'bold');
        doc.text(label, 20, yPos);
        doc.setFont(undefined, 'normal');
        doc.text(value, 60, yPos);
        yPos += 6;
    });

    // Policy Details
    yPos += 5;
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(...secondaryColor);
    doc.text('Policy Details', 20, yPos);

    yPos += 8;
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(...textColor);

    const startDate = new Date(policyData.startDate);
    const endDate = new Date(policyData.endDate);

    const policyDetails = [
        ['Policy Type:', policyTypeNames[policyData.policyType]],
        ['Coverage Amount:', `₹${parseInt(policyData.coverage).toLocaleString('en-IN')}`],
        ['Monthly Premium:', `₹${parseInt(policyData.monthlyPremium).toLocaleString('en-IN')}`],
        ['Policy Duration:', `${policyData.duration} Years`],
        ['Start Date:', startDate.toLocaleDateString('en-IN')],
        ['End Date:', endDate.toLocaleDateString('en-IN')],
        ['Status:', 'Active']
    ];

    policyDetails.forEach(([label, value]) => {
        doc.setFont(undefined, 'bold');
        doc.text(label, 20, yPos);
        doc.setFont(undefined, 'normal');
        doc.text(value, 60, yPos);
        yPos += 6;
    });

    // Policy Benefits
    yPos += 5;
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(...secondaryColor);
    doc.text('Policy Benefits', 20, yPos);

    yPos += 8;
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(...textColor);

    const benefits = [
        'Education fund protection for higher studies',
        'Complete tuition fee coverage',
        'Competitive exam fee support',
        'Study material and books allowance',
        'Access to exclusive scholarship programs',
        'Free career counseling and guidance sessions',
        'Emergency education loan facility',
        'Hostel and accommodation support'
    ];

    benefits.forEach(benefit => {
        doc.text(`• ${benefit}`, 25, yPos);
        yPos += 6;
    });

    // New page for terms
    doc.addPage();

    // Terms and Conditions
    yPos = 20;
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(...secondaryColor);
    doc.text('Terms and Conditions', 20, yPos);

    yPos += 10;
    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(...textColor);

    const terms = [
        '1. Premium Payment: Monthly premiums must be paid on or before the due date to keep the policy active.',
        '2. Grace Period: A grace period of 15 days is provided for premium payment without policy lapse.',
        '3. Coverage: The policy covers educational expenses including tuition fees, exam fees, and study materials.',
        '4. Claim Process: Claims can be submitted with proper documentation and will be processed within 30 days.',
        '5. Cancellation: Policy can be cancelled with 30 days notice. Refund will be processed as per terms.',
        '6. Renewal: Policy can be renewed at the end of the term with revised premium rates.',
        '7. Beneficiary: The student is the primary beneficiary of this education insurance policy.',
        '8. Documentation: All claims must be supported by valid educational institution receipts and invoices.',
        '9. Exclusions: Policy does not cover expenses incurred before policy start date.',
        '10. Dispute Resolution: Any disputes will be resolved through arbitration as per Indian laws.'
    ];

    terms.forEach(term => {
        const lines = doc.splitTextToSize(term, 170);
        lines.forEach(line => {
            if (yPos > 270) {
                doc.addPage();
                yPos = 20;
            }
            doc.text(line, 20, yPos);
            yPos += 5;
        });
        yPos += 3;
    });

    // Important Notes
    yPos += 5;
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(...secondaryColor);
    doc.text('Important Notes', 20, yPos);

    yPos += 8;
    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(...textColor);

    const notes = [
        '• Keep this policy document safe for future reference.',
        '• Contact our support team for any queries or assistance.',
        '• Premium payment reminders will be sent via SMS and email.',
        '• Policy details can be accessed anytime through your online portal.',
        '• Ensure all contact information is kept up to date.'
    ];

    notes.forEach(note => {
        doc.text(note, 20, yPos);
        yPos += 6;
    });

    // Footer
    yPos = 270;
    doc.setDrawColor(...primaryColor);
    doc.setLineWidth(0.5);
    doc.line(20, yPos, 190, yPos);

    yPos += 8;
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(...primaryColor);
    doc.text('AIHUB STATION', 105, yPos, { align: 'center' });

    yPos += 5;
    doc.setFontSize(8);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(...textColor);
    doc.text('Student Education Insurance Portal', 105, yPos, { align: 'center' });

    yPos += 4;
    doc.text('Email: support@aihubstation.com | Phone: 1800-123-4567', 105, yPos, { align: 'center' });

    yPos += 4;
    doc.text('www.aihubstation.com', 105, yPos, { align: 'center' });

    // Save PDF
    doc.save(`Policy_${policyData.policyNumber}.pdf`);
}
