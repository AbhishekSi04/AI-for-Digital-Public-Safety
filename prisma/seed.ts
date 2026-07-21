// ═══════════════════════════════════════════════════════════════
// SentinelAI — Database Seed Script
// Creates 40-60 realistic mock rows with 3-5 fraud ring clusters
// across 8-10 Indian cities
// ═══════════════════════════════════════════════════════════════

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// ─── Indian Cities with Coordinates ─────────────────────────

const CITIES = [
  { city: "Mumbai", state: "Maharashtra", lat: 19.076, lng: 72.8777 },
  { city: "Delhi", state: "Delhi", lat: 28.6139, lng: 77.209 },
  { city: "Bengaluru", state: "Karnataka", lat: 12.9716, lng: 77.5946 },
  { city: "Chennai", state: "Tamil Nadu", lat: 13.0827, lng: 80.2707 },
  { city: "Hyderabad", state: "Telangana", lat: 17.385, lng: 78.4867 },
  { city: "Kolkata", state: "West Bengal", lat: 22.5726, lng: 88.3639 },
  { city: "Pune", state: "Maharashtra", lat: 18.5204, lng: 73.8567 },
  { city: "Jaipur", state: "Rajasthan", lat: 26.9124, lng: 75.7873 },
  { city: "Lucknow", state: "Uttar Pradesh", lat: 26.8467, lng: 80.9462 },
  { city: "Ahmedabad", state: "Gujarat", lat: 23.0225, lng: 72.5714 },
  { city: "Surat", state: "Gujarat", lat: 21.1702, lng: 72.8311 },
  { city: "Kanpur", state: "Uttar Pradesh", lat: 26.4499, lng: 80.3319 },
  { city: "Nagpur", state: "Maharashtra", lat: 21.1458, lng: 79.0882 },
  { city: "Indore", state: "Madhya Pradesh", lat: 22.7196, lng: 75.8577 },
  { city: "Bhopal", state: "Madhya Pradesh", lat: 23.2599, lng: 77.4126 },
];

const SCAM_TYPES = [
  "Digital Arrest Scam",
  "UPI Fraud",
  "Phishing",
  "Impersonation Scam",
  "Loan Fraud",
];

// ─── Fraud Ring Data ────────────────────────────────────────

// Ring 1: Digital Arrest Scam Network (Mumbai-Delhi-Jaipur)
const ring1Entities = [
  { type: "phone", value: "+91-98765-43210", flagged: true },
  { type: "phone", value: "+91-87654-32109", flagged: true },
  { type: "phone", value: "+91-76543-21098", flagged: false },
  { type: "upi_id", value: "fakeofficer@ybl", flagged: true },
  { type: "upi_id", value: "cbi.dept.verify@paytm", flagged: true },
  { type: "bank_account", value: "SBI-XXXX-4521", flagged: true },
  { type: "device_id", value: "DEV-A1B2C3D4E5", flagged: true },
  { type: "person", value: "Vikram Sharma (alias)", flagged: true },
  { type: "person", value: "Rajesh Kumar (alias)", flagged: true },
  { type: "email", value: "cbi.verification@proton.me", flagged: true },
];

// Ring 2: UPI Fraud Network (Bengaluru-Chennai-Hyderabad)
const ring2Entities = [
  { type: "phone", value: "+91-99887-76655", flagged: true },
  { type: "phone", value: "+91-88776-65544", flagged: false },
  { type: "upi_id", value: "refund.process@axl", flagged: true },
  { type: "upi_id", value: "cashback.offer@ybl", flagged: true },
  { type: "bank_account", value: "HDFC-XXXX-8834", flagged: true },
  { type: "bank_account", value: "ICICI-XXXX-2291", flagged: true },
  { type: "device_id", value: "DEV-F6G7H8I9J0", flagged: true },
  { type: "person", value: "Suresh Reddy (alias)", flagged: true },
  { type: "email", value: "support.refunds@gmail.com", flagged: true },
];

// Ring 3: Phishing Network (Kolkata-Lucknow)
const ring3Entities = [
  { type: "phone", value: "+91-77665-54433", flagged: true },
  { type: "phone", value: "+91-66554-43322", flagged: false },
  { type: "upi_id", value: "kyc.update.now@oksbi", flagged: true },
  { type: "bank_account", value: "BOB-XXXX-6677", flagged: true },
  { type: "device_id", value: "DEV-K1L2M3N4O5", flagged: true },
  { type: "email", value: "bank.kyc.update@outlook.com", flagged: true },
  { type: "person", value: "Amit Verma (alias)", flagged: true },
];

// Ring 4: Impersonation Network (Pune-Ahmedabad)
const ring4Entities = [
  { type: "phone", value: "+91-55443-32211", flagged: true },
  { type: "phone", value: "+91-44332-21100", flagged: false },
  { type: "upi_id", value: "insurance.claim@paytm", flagged: true },
  { type: "upi_id", value: "govt.scheme.apply@ybl", flagged: true },
  { type: "bank_account", value: "PNB-XXXX-3344", flagged: true },
  { type: "device_id", value: "DEV-P6Q7R8S9T0", flagged: false },
  { type: "person", value: "Deepak Patel (alias)", flagged: true },
  { type: "email", value: "pm.scheme.registration@proton.me", flagged: true },
];

// Ring 5: Loan Fraud Network (Delhi-Jaipur-Lucknow)
const ring5Entities = [
  { type: "phone", value: "+91-33221-10099", flagged: true },
  { type: "phone", value: "+91-22110-09988", flagged: true },
  { type: "upi_id", value: "instant.loan@axl", flagged: true },
  { type: "bank_account", value: "AXIS-XXXX-5566", flagged: true },
  { type: "device_id", value: "DEV-U1V2W3X4Y5", flagged: true },
  { type: "person", value: "Manoj Tiwari (alias)", flagged: true },
  { type: "email", value: "fastloan.approval@gmail.com", flagged: true },
];

// ─── Report Templates ───────────────────────────────────────

const reportTemplates = [
  // Digital Arrest Scam reports
  {
    inputType: "call",
    rawInput: "Received a call from someone claiming to be from CBI. They said my Aadhaar is linked to money laundering and I'll be arrested. They asked me to stay on video call and transfer ₹2,50,000 to clear my name.",
    riskLevel: "HIGH",
    riskScore: 92,
    scamType: "Digital Arrest Scam",
    matchedPatterns: ["CBI impersonation", "fake arrest threat", "video call coercion", "money demand"],
    explanation: "This is a classic digital arrest scam. No law enforcement agency demands money over video calls or threatens immediate arrest. The caller is impersonating CBI officers to extort money.",
    recommendedAction: "Disconnect immediately. Do not transfer any money. Call CBI helpline to verify. Report to cybercrime.gov.in.",
  },
  {
    inputType: "call",
    rawInput: "Someone called saying they are from ED (Enforcement Directorate). They showed a fake arrest warrant on video call with my name and said my bank account was used for hawala transactions. Demanded ₹5 lakh bail amount via UPI.",
    riskLevel: "HIGH",
    riskScore: 95,
    scamType: "Digital Arrest Scam",
    matchedPatterns: ["ED impersonation", "fake warrant", "hawala accusation", "UPI payment demand", "video call intimidation"],
    explanation: "This is a severe digital arrest scam. The Enforcement Directorate never issues arrest warrants over video calls or demands bail money via UPI. This is an organized fraud operation.",
    recommendedAction: "End the call immediately. Block the number. Report to 1930 cyber helpline. File FIR at nearest police station.",
  },
  {
    inputType: "message",
    rawInput: "Got a WhatsApp message: 'CUSTOMS ALERT: Your parcel from China contains illegal drugs. Case no. CR-2024-8834. Contact Officer Sharma immediately at this number to avoid arrest.' ",
    riskLevel: "HIGH",
    riskScore: 88,
    scamType: "Digital Arrest Scam",
    matchedPatterns: ["customs impersonation", "drug accusation", "arrest threat", "urgency pressure"],
    explanation: "This is a known scam pattern. Indian Customs never sends WhatsApp messages about drug seizures or threatens arrest via messaging apps. The case number is fabricated.",
    recommendedAction: "Do not call the number. Block and report the WhatsApp number. Report to cybercrime.gov.in.",
  },
  {
    inputType: "call",
    rawInput: "A person called claiming to be from RBI saying my bank account will be frozen due to suspicious activity. Asked me to download AnyDesk app and share the access code for 'verification'. Also asked for my debit card number.",
    riskLevel: "HIGH",
    riskScore: 90,
    scamType: "Digital Arrest Scam",
    matchedPatterns: ["RBI impersonation", "remote access demand", "card details request", "account freeze threat"],
    explanation: "This is a dangerous scam combining impersonation with remote access fraud. RBI never calls individuals, asks for remote access to devices, or requests card details. Sharing AnyDesk access could empty your bank account.",
    recommendedAction: "Disconnect immediately. Do NOT install AnyDesk or share any codes. Contact your bank directly. Report to 1930.",
  },
  // UPI Fraud reports
  {
    inputType: "message",
    rawInput: "Received a UPI collect request of ₹15,000 from 'refund.process@axl' with message 'Amazon refund - accept to receive'. I didn't order anything recently.",
    riskLevel: "HIGH",
    riskScore: 82,
    scamType: "UPI Fraud",
    matchedPatterns: ["fake refund", "UPI collect request scam", "impersonating e-commerce"],
    explanation: "This is a UPI fraud. You NEVER need to accept a collect request to receive a refund. Accepting this will debit money from your account, not credit it. Amazon never sends refunds via collect requests.",
    recommendedAction: "Decline the UPI collect request immediately. Block the UPI ID. Report to your UPI app's fraud reporting feature.",
  },
  {
    inputType: "message",
    rawInput: "Someone on OLX agreed to buy my sofa. They sent a QR code saying 'scan to receive ₹8,000 advance payment'. Should I scan it?",
    riskLevel: "HIGH",
    riskScore: 85,
    scamType: "UPI Fraud",
    matchedPatterns: ["QR code scam", "fake payment via QR", "OLX buyer scam"],
    explanation: "This is a well-known QR code scam. Scanning a QR code is for SENDING money, not receiving. If you scan this, money will be debited from your account. Legitimate buyers never ask you to scan QR codes.",
    recommendedAction: "Do not scan the QR code. Block the buyer. Report the account on OLX. Only accept direct bank transfers or cash for sales.",
  },
  {
    inputType: "message",
    rawInput: "Got SMS: 'Your Google Pay cashback of ₹1,500 is pending. Click here to claim: bit.ly/gpay-cashback'. Looks like it's from Google.",
    riskLevel: "MEDIUM",
    riskScore: 65,
    scamType: "UPI Fraud",
    matchedPatterns: ["fake cashback", "suspicious short URL", "brand impersonation"],
    explanation: "This appears to be a phishing attempt disguised as a Google Pay cashback offer. Google Pay never sends cashback claims via SMS with shortened URLs. The link likely leads to a fake page designed to steal your UPI PIN.",
    recommendedAction: "Do not click the link. Delete the SMS. Verify any offers directly in the Google Pay app. Report the number as spam.",
  },
  // Phishing reports
  {
    inputType: "email",
    rawInput: "Email from 'security@sbi-netbanking.co' asking me to update my KYC by clicking a link or my account will be blocked in 24 hours. The link goes to sbi-verify-kyc.com",
    riskLevel: "HIGH",
    riskScore: 80,
    scamType: "Phishing",
    matchedPatterns: ["fake bank email", "KYC update scam", "suspicious domain", "urgency deadline"],
    explanation: "This is a phishing email. SBI's official domain is sbi.co.in — both 'sbi-netbanking.co' and 'sbi-verify-kyc.com' are fake domains. Banks never send KYC update links via email with deadline threats.",
    recommendedAction: "Do not click any links. Delete the email. If concerned about KYC, visit your nearest SBI branch or call official SBI helpline 1800-11-2211.",
  },
  {
    inputType: "message",
    rawInput: "SMS: 'Dear Customer, your PAN card is linked to 3 bank accounts with suspicious activity. Update PAN immediately: pancard-update.in/verify or face ₹10,000 penalty.' ",
    riskLevel: "MEDIUM",
    riskScore: 72,
    scamType: "Phishing",
    matchedPatterns: ["PAN card scam", "fake penalty threat", "suspicious URL", "urgency"],
    explanation: "This is a phishing scam. The Income Tax Department never sends SMS about PAN cards with threats of penalties or directs you to unofficial websites. The URL is not a government domain (.gov.in).",
    recommendedAction: "Do not visit the URL. Report the SMS as spam. Verify PAN status only at incometaxindiaefiling.gov.in.",
  },
  // Impersonation reports
  {
    inputType: "call",
    rawInput: "Call from someone claiming to be from Airtel saying my number will be deactivated in 2 hours due to Aadhaar mismatch. They asked me to press 1 and provide my Aadhaar number for re-verification.",
    riskLevel: "MEDIUM",
    riskScore: 68,
    scamType: "Impersonation Scam",
    matchedPatterns: ["telecom impersonation", "Aadhaar request", "deactivation threat", "IVR scam"],
    explanation: "This appears to be a telecom impersonation scam. Airtel does not call customers threatening immediate deactivation or ask for Aadhaar details over phone. This is a social engineering attempt to steal your identity information.",
    recommendedAction: "Disconnect the call. Do not press any buttons or share Aadhaar. Call Airtel directly at 121 to verify. Report the number.",
  },
  {
    inputType: "call",
    rawInput: "Someone from 'electricity department' called saying my bill is overdue by ₹12,000 and power will be cut in 30 minutes unless I pay immediately via UPI.",
    riskLevel: "MEDIUM",
    riskScore: 60,
    scamType: "Impersonation Scam",
    matchedPatterns: ["utility impersonation", "urgent payment demand", "disconnection threat"],
    explanation: "This is likely a utility impersonation scam. Electricity departments provide written notices before disconnection and do not demand UPI payments over phone calls. The urgency is designed to prevent you from verifying.",
    recommendedAction: "Disconnect. Check your electricity bill status through official app or website. Visit local office if concerned. Do not make UPI payments to unknown persons.",
  },
  // Loan Fraud
  {
    inputType: "message",
    rawInput: "WhatsApp: 'CONGRATULATIONS! You are pre-approved for ₹5,00,000 personal loan at 0% interest for 12 months. No documents needed! Click to apply: fastloan.biz/apply. Processing fee of ₹2,999 only.'",
    riskLevel: "HIGH",
    riskScore: 78,
    scamType: "Loan Fraud",
    matchedPatterns: ["too good to be true", "zero interest claim", "advance fee", "no documentation", "suspicious URL"],
    explanation: "This is a loan fraud scam. No legitimate bank offers 0% interest with no documentation. The 'processing fee' is the scam — once paid, the loan never materializes. The website is not associated with any registered financial institution.",
    recommendedAction: "Do not click the link or pay any processing fee. Block the number. Apply for loans only through verified bank websites or branches.",
  },
  // Benign / Low risk
  {
    inputType: "message",
    rawInput: "Got a message from my bank HDFC about a credit card bill payment reminder. It says to pay ₹15,000 before July 25 to avoid late fee. The message came from HDFCBK sender ID.",
    riskLevel: "LOW",
    riskScore: 15,
    scamType: null,
    matchedPatterns: ["legitimate sender ID"],
    explanation: "This appears to be a legitimate bank communication. HDFCBK is the official sender ID for HDFC Bank. However, always verify by logging into your HDFC Bank app directly rather than clicking any links in the message.",
    recommendedAction: "Verify the amount in your HDFC Bank app. Pay through official channels only. Do not click any links in the SMS.",
  },
  {
    inputType: "message",
    rawInput: "My friend sent me a link to split our dinner bill on Google Pay. The amount is ₹750 and I can see his name on the GPay request.",
    riskLevel: "LOW",
    riskScore: 10,
    scamType: null,
    matchedPatterns: [],
    explanation: "This appears to be a normal peer-to-peer payment request between friends. The amount and context seem reasonable. Just verify the recipient name matches your friend before paying.",
    recommendedAction: "Verify the recipient name and amount before paying. Only pay if you recognize the person.",
  },
  {
    inputType: "call",
    rawInput: "Amazon delivery person called saying they're at my gate and need me to come down. I do have an Amazon order expected today.",
    riskLevel: "LOW",
    riskScore: 8,
    scamType: null,
    matchedPatterns: [],
    explanation: "This appears to be a legitimate delivery call. Since you have an expected order, this is normal delivery behavior. Just verify through the Amazon app tracking.",
    recommendedAction: "Check your Amazon app for delivery status. Verify the delivery person has proper Amazon identification.",
  },
  // More reports for volume
  {
    inputType: "call",
    rawInput: "Someone from 'National Cyber Crime Branch' called on video saying my SIM card is being used for international crime and I need to transfer all my savings to a 'safe RBI account' they provided.",
    riskLevel: "HIGH",
    riskScore: 96,
    scamType: "Digital Arrest Scam",
    matchedPatterns: ["cyber crime branch impersonation", "SIM fraud accusation", "safe account scam", "video call coercion"],
    explanation: "This is an extremely dangerous digital arrest scam. There is no concept of a 'safe RBI account'. No law enforcement agency asks citizens to transfer savings. This is a coordinated extortion operation.",
    recommendedAction: "Disconnect immediately. Do NOT transfer any money. Call 1930 to report. File an online complaint at cybercrime.gov.in. Alert your bank.",
  },
  {
    inputType: "message",
    rawInput: "SMS: 'You have won ₹25,00,000 in Jio Lucky Draw! Send ₹5,000 registration fee to claim. Reply YES to this number.' I didn't enter any contest.",
    riskLevel: "HIGH",
    riskScore: 75,
    scamType: "Impersonation Scam",
    matchedPatterns: ["lottery scam", "advance fee fraud", "brand impersonation"],
    explanation: "This is a classic lottery/prize scam. Jio does not conduct lucky draws via SMS. The 'registration fee' is the scam — there is no prize. You cannot win a contest you never entered.",
    recommendedAction: "Ignore and delete the message. Block the number. Never pay fees to 'claim' prizes. Report to Jio's official fraud helpline.",
  },
  {
    inputType: "message",
    rawInput: "I received a WhatsApp message with a link to download a modified version of a popular game that gives unlimited coins. My friend forwarded it.",
    riskLevel: "MEDIUM",
    riskScore: 45,
    scamType: "Phishing",
    matchedPatterns: ["suspicious app download", "modified app"],
    explanation: "Modified/cracked apps are a common vector for malware. While your friend may have forwarded it innocently, the app could contain spyware, keyloggers, or banking trojans designed to steal your financial information.",
    recommendedAction: "Do not download the app. Only install apps from Google Play Store or Apple App Store. Warn your friend about the risks. Run a security scan on your phone.",
  },
];

// ─── Main Seed Function ─────────────────────────────────────

async function main() {
  console.log("🌱 Starting SentinelAI database seed...\n");

  // Clear existing data
  await prisma.entityEdge.deleteMany();
  await prisma.geoPoint.deleteMany();
  await prisma.report.deleteMany();
  await prisma.entity.deleteMany();

  console.log("🗑️  Cleared existing data\n");

  // ── Create Entities for each ring ──

  const allRingEntities = [ring1Entities, ring2Entities, ring3Entities, ring4Entities, ring5Entities];
  const ringNames = ["Digital Arrest Ring", "UPI Fraud Ring", "Phishing Ring", "Impersonation Ring", "Loan Fraud Ring"];
  const createdRings: Array<Array<{ id: string; type: string; value: string }>> = [];

  for (let i = 0; i < allRingEntities.length; i++) {
    const ringEntities = allRingEntities[i];
    const created = [];
    for (const entity of ringEntities) {
      const e = await prisma.entity.create({
        data: entity,
      });
      created.push(e);
    }
    createdRings.push(created);
    console.log(`✅ Created ${created.length} entities for ${ringNames[i]}`);
  }

  // ── Create Edges within rings ──

  const edgeRelations = [
    "called_by", "received_payment_from", "shares_device_with",
    "linked_to", "same_network", "transferred_to", "associated_with",
  ];

  let totalEdges = 0;

  for (let ringIdx = 0; ringIdx < createdRings.length; ringIdx++) {
    const ring = createdRings[ringIdx];
    // Connect entities within each ring
    for (let i = 0; i < ring.length - 1; i++) {
      for (let j = i + 1; j < ring.length; j++) {
        // Only connect ~60% of pairs to avoid over-connection
        if (Math.random() < 0.6) {
          const relation = edgeRelations[Math.floor(Math.random() * edgeRelations.length)];
          await prisma.entityEdge.create({
            data: {
              fromId: ring[i].id,
              toId: ring[j].id,
              relation,
            },
          });
          totalEdges++;
        }
      }
    }
  }

  // Add a few cross-ring edges (shared entities between rings)
  // Ring 1 and Ring 5 share a phone (Delhi connection)
  if (createdRings[0].length > 2 && createdRings[4].length > 1) {
    await prisma.entityEdge.create({
      data: {
        fromId: createdRings[0][2].id,
        toId: createdRings[4][0].id,
        relation: "cross_network_contact",
      },
    });
    totalEdges++;
  }

  console.log(`✅ Created ${totalEdges} entity edges\n`);

  // ── Create Reports with GeoPoints ──

  let totalReports = 0;
  let totalGeoPoints = 0;

  for (const template of reportTemplates) {
    const cityData = CITIES[Math.floor(Math.random() * CITIES.length)];
    // Random date within last 30 days
    const daysAgo = Math.floor(Math.random() * 30);
    const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

    // Pick 1-3 random entities to associate with this report
    const ringIdx = Math.floor(Math.random() * createdRings.length);
    const ring = createdRings[ringIdx];
    const entityCount = Math.min(ring.length, Math.floor(Math.random() * 3) + 1);
    const shuffled = [...ring].sort(() => Math.random() - 0.5);
    const selectedEntities = shuffled.slice(0, entityCount);

    const report = await prisma.report.create({
      data: {
        createdAt,
        inputType: template.inputType,
        rawInput: template.rawInput,
        riskLevel: template.riskLevel,
        riskScore: template.riskScore,
        scamType: template.scamType,
        matchedPatterns: template.matchedPatterns,
        explanation: template.explanation,
        recommendedAction: template.recommendedAction,
        reportedToNCRB: Math.random() < 0.3,
        entities: {
          connect: selectedEntities.map((e) => ({ id: e.id })),
        },
      },
    });
    totalReports++;

    // Create GeoPoint for each report
    // Add some randomness to coordinates (within ~10km radius)
    const latJitter = (Math.random() - 0.5) * 0.1;
    const lngJitter = (Math.random() - 0.5) * 0.1;

    await prisma.geoPoint.create({
      data: {
        reportId: report.id,
        city: cityData.city,
        state: cityData.state,
        lat: cityData.lat + latJitter,
        lng: cityData.lng + lngJitter,
        crimeType: template.scamType || "Unknown",
      },
    });
    totalGeoPoints++;
  }

  // Create additional reports to reach 100+ total
  const extraReportCount = 90;
  for (let i = 0; i < extraReportCount; i++) {
    const cityData = CITIES[Math.floor(Math.random() * CITIES.length)];
    const template = reportTemplates[Math.floor(Math.random() * reportTemplates.length)];
    const daysAgo = Math.floor(Math.random() * 30);
    const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

    // Slightly vary the risk score
    const scoreVariation = Math.floor(Math.random() * 10) - 5;
    const riskScore = Math.max(0, Math.min(100, template.riskScore + scoreVariation));

    const ringIdx = Math.floor(Math.random() * createdRings.length);
    const ring = createdRings[ringIdx];
    const selectedEntity = ring[Math.floor(Math.random() * ring.length)];

    const report = await prisma.report.create({
      data: {
        createdAt,
        inputType: template.inputType,
        rawInput: template.rawInput + ` [Variant ${i + 1}]`,
        riskLevel: template.riskLevel,
        riskScore,
        scamType: template.scamType,
        matchedPatterns: template.matchedPatterns,
        explanation: template.explanation,
        recommendedAction: template.recommendedAction,
        reportedToNCRB: Math.random() < 0.25,
        entities: {
          connect: [{ id: selectedEntity.id }],
        },
      },
    });
    totalReports++;

    const latJitter = (Math.random() - 0.5) * 0.1;
    const lngJitter = (Math.random() - 0.5) * 0.1;

    await prisma.geoPoint.create({
      data: {
        reportId: report.id,
        city: cityData.city,
        state: cityData.state,
        lat: cityData.lat + latJitter,
        lng: cityData.lng + lngJitter,
        crimeType: template.scamType || "Unknown",
      },
    });
    totalGeoPoints++;
  }

  // ── Final Verification ──

  console.log("\n═══════════════════════════════════════");
  console.log("📊 SEED VERIFICATION");
  console.log("═══════════════════════════════════════");

  const counts = {
    reports: await prisma.report.count(),
    entities: await prisma.entity.count(),
    edges: await prisma.entityEdge.count(),
    geoPoints: await prisma.geoPoint.count(),
  };

  console.log(`Reports:    ${counts.reports}`);
  console.log(`Entities:   ${counts.entities}`);
  console.log(`Edges:      ${counts.edges}`);
  console.log(`GeoPoints:  ${counts.geoPoints}`);
  console.log("═══════════════════════════════════════\n");

  // Verify minimum counts
  if (counts.reports < 100) {
    console.error("❌ FAIL: Less than 100 reports!");
  } else {
    console.log("✅ Reports count OK (≥100)");
  }
  if (counts.entities < 20) {
    console.error("❌ FAIL: Less than 20 entities!");
  } else {
    console.log("✅ Entities count OK (≥20)");
  }
  if (counts.edges < 15) {
    console.error("❌ FAIL: Less than 15 edges!");
  } else {
    console.log("✅ Edges count OK (≥15)");
  }

  console.log("\n🎉 Seed complete!\n");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
