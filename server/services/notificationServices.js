// services/notificationService.js

const sendEmail = require("./emailService");


// ======================================
// Notify Family - Case Update
// ======================================
const notifyFamilyCaseUpdate = async (familyEmail, caseData) => {
  try {
    const subject = "People Finder - Case Status Update";

    const text = `
Hello,

Your missing person case has been updated.

Name: ${caseData.fullName}
Status: ${caseData.verificationStatus}

Please login to check full details.

- People Finder Team
`;

    await sendEmail({
      to: familyEmail,
      subject,
      text,
    });

    console.log("📢 Family notified successfully");
  } catch (error) {
    console.error("Notification Error:", error.message);
  }
};



// ======================================
// Notify Match Found
// ======================================
const notifyMatchFound = async (familyEmail, caseData) => {
  try {
    const subject = "⚠️ Possible Match Found - People Finder";

    const text = `
Hello,

A possible match has been found.

Name: ${caseData.fullName}
AI Match Score: ${caseData.aiMatchScore}%

Police verification is in progress.

- People Finder Team
`;

    await sendEmail({
      to: familyEmail,
      subject,
      text,
    });

    console.log("📢 Match notification sent");
  } catch (error) {
    console.error("Notification Error:", error.message);
  }
};



// ======================================
// Notify Case Verified
// ======================================
const notifyCaseVerified = async (familyEmail, caseData) => {
  try {
    const subject = "✅ Case Verified - People Finder";

    const text = `
Hello,

Good news! Your case has been verified by police.

Name: ${caseData.fullName}
Status: Verified

Please contact authorities for next steps.

- People Finder Team
`;

    await sendEmail({
      to: familyEmail,
      subject,
      text,
    });

    console.log("📢 Verification notification sent");
  } catch (error) {
    console.error("Notification Error:", error.message);
  }
};


module.exports = {
  notifyFamilyCaseUpdate,
  notifyMatchFound,
  notifyCaseVerified,
};