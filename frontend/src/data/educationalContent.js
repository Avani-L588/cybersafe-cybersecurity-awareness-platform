export const PHISHING_GUIDE_TOPICS = [
  {
    id: 'what-is-phishing',
    title: 'What Phishing Means',
    summary:
      'Phishing is a social engineering attack where scammers pretend to be a trusted bank, college, courier, or government office to trick you into revealing passwords, OTPs, or card details.',
    takeaway: 'Trust is verified by checking the official source—never by trusting an unexpected message.',
  },
  {
    id: 'common-techniques',
    title: 'Common Phishing Channels',
    summary:
      'Phishing arrives not only by email, but also via SMS ("smishing"), WhatsApp messages, fake customer-care phone calls ("vishing"), and lookalike search ads.',
    takeaway: 'Treat unexpected urgent messages on any platform with equal caution.',
  },
  {
    id: 'suspicious-senders',
    title: 'Suspicious Sender Addresses',
    summary:
      'Scammers register domains that look almost real—such as "hdfc-verify-login.example" or "acc0unt-alerts" using zero instead of "o"—or send bank warnings from personal 10-digit mobile numbers.',
    takeaway: 'Always inspect the full sender email domain or official SMS header before trusting it.',
  },
  {
    id: 'urgency-and-fear',
    title: 'Urgency & Fear Tactics',
    summary:
      'Phrases like "Account blocked in 2 hours", "Legal notice issued", or "Claim prize before midnight" are deliberately crafted to make you panic and skip careful checking.',
    takeaway: 'Legitimate institutions give clear channels and time; panic is the attacker’s strongest tool.',
  },
  {
    id: 'fake-login-pages',
    title: 'Fake Login Pages',
    summary:
      'Clicking a phishing link often opens an exact visual copy of a bank or email login page designed solely to capture whatever username, password, and OTP you type.',
    takeaway: 'Even if a page has a padlock icon (HTTPS), always check the exact website domain in the address bar.',
  },
  {
    id: 'suspicious-links',
    title: 'Suspicious & Masked Links',
    summary:
      'Shortened URLs (bit.ly-style links) or HTML links whose visible text says one website while pointing somewhere else hide the true destination.',
    takeaway: 'Hover on desktop or long-press on mobile to preview the real URL—or open the official app directly instead.',
  },
  {
    id: 'attachments',
    title: 'Dangerous Attachments',
    summary:
      'Attackers send fake courier receipts, invoices, or wedding invitations as .apk, .zip, or double-extension files like "Invoice.pdf.html" that install spyware or open offline login traps.',
    takeaway: 'Never install an APK received over chat and verify unexpected attachments before opening.',
  },
  {
    id: 'otp-theft',
    title: 'OTP & UPI PIN Theft',
    summary:
      'Fraudsters call posing as support agents claiming they need your OTP to "cancel" a charge, or send a UPI request claiming you must enter your PIN to "receive" cashback.',
    takeaway: 'Never share an OTP with anyone. A UPI PIN is ONLY for sending money—never for receiving money.',
  },
  {
    id: 'prevention',
    title: 'Practical Prevention Habits',
    summary:
      'Bookmark official banking and government portals, enable Two-Factor Authentication (2FA), keep browser/phone updates active, and verify requests independently.',
    takeaway: 'Think before you click: open your official app manually rather than tapping message links.',
  },
];

export const DIGITAL_ARREST_GUIDE = {
  definition:
    'A "Digital Arrest" scam is a high-pressure fraud in which criminals impersonate police, CBI, customs, narcotics, or cybercrime officers over phone or video calls. They falsely accuse the victim of an illegal parcel, money laundering, or SIM misuse, order the victim to remain visible on camera ("under digital arrest"), and coerce them into transferring money to "clear verification" or "avoid immediate arrest".',
  legalReality:
    'There is NO legal provision for "digital arrest" in India. Legitimate law enforcement agencies never conduct arrests, interrogations in custody, or bail/fine collections over WhatsApp, Skype, or Zoom video calls, and never ask citizens to transfer savings to "RBI" or "court verification" accounts.',
  impersonationTactics: [
    'Starting with an automated IVR call claiming a courier parcel or mobile number is about to be blocked.',
    'Transferring the call to a fake "cybercrime officer" wearing a uniform in front of a staged police studio backdrop.',
    'Sending forged PDFs with fake government emblems, case numbers, or "arrest warrants" via WhatsApp.',
    'Claiming your Aadhaar or bank account was linked to a serious crime to trigger extreme fear and shame.',
  ],
  intimidationAndManipulation: [
    'Continuous camera surveillance: Keeping you on a video call for hours so you cannot think calmly.',
    'Enforced secrecy: Warning "do not tell your family or bank manager because this case is under national security."',
    'Manufactured urgency: Threatening local police will arrive within 30 minutes unless you prove innocence immediately.',
    'Financial pretext: Claiming your money must be moved to a "government safe custody / RBI verification account" and will be refunded later.',
  ],
  warningSigns: [
    'Unsolicited call or video call from someone claiming to be police, CBI, Customs, TRAI, or Income Tax.',
    'Demand to stay on video call without disconnecting or speaking to family members.',
    'Request for Aadhaar/PAN details, live bank balances, or screen sharing on camera.',
    'Demand for immediate UPI, NEFT, or RTGS money transfer to settle a case or verify funds.',
  ],
  stepsDuringCall: [
    'Stay calm and remember: legitimate police do not arrest anyone over video calls.',
    'Do NOT share Aadhaar, bank details, OTPs, or transfer a single rupee.',
    'Disconnect the call immediately—do not argue or stay on camera.',
    'Talk immediately to a trusted family member, friend, or your local police station to verify.',
    'Block and report the caller number; call 1930 or report at cybercrime.gov.in if threatened or defrauded.',
  ],
  helpSteps: [
    'If money was transferred, call the National Cyber Crime Helpline 1930 immediately (the first 1–2 hours are critical for freezing funds).',
    'File an official complaint on https://cybercrime.gov.in/ with transaction IDs (UTR), screenshots, and caller phone numbers.',
    'Inform your bank immediately to secure or temporarily freeze compromised accounts.',
    'Visit your nearest local police station or cybercrime police station if you need in-person assistance.',
  ],
};

export const DIGITAL_ARREST_SCENARIOS = [
  {
    id: 'da-1',
    title: 'The Seized Courier Parcel Call',
    callerPersona: 'Automated IVR → "Customs & Narcotics Officer"',
    situation:
      'You receive an automated call claiming a parcel sent in your name contains illegal passports and drugs. You are transferred to a video call where a man in a khaki uniform sits in front of a police banner and tells you not to hang up or you will be arrested within 1 hour.',
    promptQuestion: 'What is the safest immediate response?',
    options: [
      {
        id: 'a',
        text: 'Stay on the video call and show your Aadhaar card on camera to prove you did not send the parcel.',
        isSafe: false,
        explanation:
          'Staying on camera allows the scammer to escalate psychological pressure, and showing your Aadhaar gives them sensitive identity details.',
      },
      {
        id: 'b',
        text: 'Disconnect the video call immediately, do not share any documents or money, and tell a trusted family member.',
        isSafe: true,
        explanation:
          'Legitimate customs or police officers never conduct interrogations or threaten arrest over video calls. Disconnecting breaks the scammer’s control immediately.',
      },
      {
        id: 'c',
        text: 'Ask how much money is needed to close the complaint quietly.',
        isSafe: false,
        explanation:
          'Offering or asking about payment signals compliance and leads directly into financial extortion.',
      },
    ],
    whyItMatters:
      'Scammers rely on keeping victims on the call continuously so panic replaces rational checking. Hanging up ends the intimidation instantly.',
    recommendedAction:
      'Hang up, block the number, and report suspicious impersonation calls via Chakshu (sancharsaathi.gov.in) or cybercrime.gov.in.',
  },
  {
    id: 'da-2',
    title: 'The "Secret National Security" Isolation Order',
    callerPersona: 'Caller posing as "Cyber Investigation Chief"',
    situation:
      'A video caller claims your bank account is linked to money laundering and sends a PDF labeled "Supreme Court Non-Bailable Warrant". They warn you: "Under the Official Secrets Act, do not tell your spouse, parents, or bank staff, or they will also be arrested."',
    promptQuestion: 'How should you respond to this secrecy order?',
    options: [
      {
        id: 'a',
        text: 'Obey the secrecy order and lock yourself in a room while keeping the video call active.',
        isSafe: false,
        explanation:
          'Isolating yourself from family is the exact goal of the scammer—it prevents anyone from helping you recognize the fraud.',
      },
      {
        id: 'b',
        text: 'End the call right away and immediately speak with your family, a trusted friend, or visit your local police station.',
        isSafe: true,
        explanation:
          'Real court warrants are never served as secret WhatsApp PDFs with orders banning you from consulting family or legal counsel.',
      },
      {
        id: 'c',
        text: 'Send a photo of your bank passbook so they can check your innocence faster.',
        isSafe: false,
        explanation:
          'Sharing bank details reveals how much money the scammer can try to extort from you.',
      },
    ],
    whyItMatters:
      'Enforced secrecy prevents reality-checks. Involving a family member or bank official almost always stops digital arrest scams before money is lost.',
    recommendedAction:
      'Never follow an order to isolate yourself. End the call and verify any legal claim with family and local authorities.',
  },
  {
    id: 'da-3',
    title: 'The "RBI Safe Custody Verification" Transfer',
    callerPersona: 'Fake "Financial Crime Inspector"',
    situation:
      'After 40 minutes of questioning on a video call, the impersonator says: "To prove your savings are legitimate, transfer Rs. 75,000 to this RBI Verification Account. Once our software verifies the money in 20 minutes, it will be refunded automatically."',
    promptQuestion: 'What should you do when asked to transfer money for "verification"?',
    options: [
      {
        id: 'a',
        text: 'Transfer a small amount first, like Rs. 10,000, to test if they refund it.',
        isSafe: false,
        explanation:
          'Even a partial transfer goes directly into fraudster-controlled mule accounts and will not be refunded.',
      },
      {
        id: 'b',
        text: 'Refuse completely, end the call, do not transfer any money, and report the scam attempt on cybercrime.gov.in or 1930.',
        isSafe: true,
        explanation:
          'Neither the RBI, courts, nor police ever ask citizens to transfer personal money for "verification" or "safe custody".',
      },
      {
        id: 'c',
        text: 'Install the remote-screen app they suggest so they can verify your bank app without a transfer.',
        isSafe: false,
        explanation:
          'Remote screen-sharing apps let scammers watch OTPs, steal credentials, or trick you into approving transactions.',
      },
    ],
    whyItMatters:
      'The "refundable verification account" lie is how digital arrest scams convert fear into financial theft.',
    recommendedAction:
      'Never transfer funds to "prove innocence". Report the bank account or UPI ID shared by the scammer to 1930 or cybercrime.gov.in.',
  },
  {
    id: 'da-4',
    title: 'Helping an Elderly Parent on a Suspicious Video Call',
    callerPersona: 'Impersonator targeting a senior citizen',
    situation:
      'You walk into the living room and see your elderly parent visibly shaken on a WhatsApp video call with a stranger wearing a uniform who shouts "Do not move from the camera!" Your parent is opening their banking app.',
    promptQuestion: 'What is the best action to take right now?',
    options: [
      {
        id: 'a',
        text: 'Politely wait outside until the officer finishes the call.',
        isSafe: false,
        explanation:
          'Waiting risks losing life savings within minutes if your parent authorizes a transfer.',
      },
      {
        id: 'b',
        text: 'Calmly reassure your parent, disconnect the call immediately, ensure no transaction or OTP was shared, and contact your bank/1930 if any money left.',
        isSafe: true,
        explanation:
          'Immediate calm intervention stops the financial transfer and breaks the scammer’s intimidation loop.',
      },
      {
        id: 'c',
        text: 'Argue with the caller on camera and demand their badge number for 15 minutes.',
        isSafe: false,
        explanation:
          'Engaging or confronting scammers on camera wastes time and invites further harassment. Disconnecting is safer.',
      },
    ],
    whyItMatters:
      'Elderly users are frequent targets of authority impersonation. Family awareness and calm intervention protect hard-earned savings.',
    recommendedAction:
      'Disconnect without confronting, check recent bank alerts, and educate family members that "digital arrest" does not exist.',
  },
];

export const CYBER_SAFETY_TIPS = [
  {
    id: 'password-safety',
    category: 'Password safety',
    title: 'Use Long, Unique Passwords & 2FA',
    summary: 'Never reuse your banking or email password across shopping or social apps.',
    example: 'Instead of "Rahul@1998", use a memorable 3–4 word passphrase like "BlueRiver!Mango74Track".',
    actions: [
      'Enable Two-Factor Authentication (2FA) on email, banking, and social accounts.',
      'Never save banking passwords on shared or public computers.',
      'Use a reputable password manager or browser lock to avoid reusing weak passwords.',
    ],
  },
  {
    id: 'email-safety',
    category: 'Email safety',
    title: 'Verify Sender Domains & Links Before Clicking',
    summary: 'Urgent account lockouts, tax refunds, or unknown attachments are top email traps.',
    example: 'An email saying "accounts@bank-verify-help.example" is not an official bank address.',
    actions: [
      'Check the full sender domain after the "@" symbol.',
      'Never open unexpected .zip, .html, or .apk attachments.',
      'Visit your bank or university portal by typing the official address yourself.',
    ],
  },
  {
    id: 'mobile-security',
    category: 'Mobile security',
    title: 'Install Apps Only From Official Stores',
    summary: 'Avoid APK files shared over WhatsApp, Telegram, or SMS links.',
    example: 'Messages offering "Wedding Invitation.apk" or "Traffic Challan.apk" are often malware.',
    actions: [
      'Keep "Install unknown apps" disabled in Android settings.',
      'Keep Google Play Protect and OS security updates turned on.',
      'Use a strong screen lock PIN or biometric lock.',
    ],
  },
  {
    id: 'social-media-safety',
    category: 'Social media safety',
    title: 'Guard Personal Information & Impersonation Traps',
    summary: 'Scammers clone friend profiles to ask for urgent UPI money or send giveaway links.',
    example: 'A new account with your friend’s photo messaging "Urgent medical help, send Rs. 5,000 now" is often an impersonation.',
    actions: [
      'Call your friend on their real phone number before sending money requested over chat.',
      'Keep your phone number, birth date, and family details private.',
      'Report and block suspicious impersonator accounts immediately.',
    ],
  },
  {
    id: 'online-banking',
    category: 'Online banking',
    title: 'Protect OTPs, CVVs & Official Banking Channels',
    summary: 'No bank representative ever needs your OTP, PIN, CVV, or screen-sharing access.',
    example: 'Caller says: "Share the OTP to block a Rs. 9,999 charge." Sharing it actually approves the debit.',
    actions: [
      'Bookmark your bank’s official URL instead of searching customer care numbers on random websites.',
      'Enable SMS and email transaction alerts for every debit.',
      'Set reasonable daily transaction limits in your banking app.',
    ],
  },
  {
    id: 'upi-safety',
    category: 'UPI safety',
    title: 'UPI PIN Is Only For Sending Money',
    summary: 'You never need to enter a UPI PIN or scan a QR code to receive money or cashback.',
    example: 'A buyer on an online marketplace sends a QR code asking you to scan and enter your PIN to "receive payment"—this steals money from your account.',
    actions: [
      'Always read UPI collect prompts carefully before entering your PIN.',
      'Reject unknown "Pay/Collect" requests immediately.',
      'Verify the recipient name on the UPI screen before confirming.',
    ],
  },
  {
    id: 'application-permissions',
    category: 'Application permissions',
    title: 'Grant Only Necessary App Permissions',
    summary: 'Check why an app wants Contacts, SMS, Location, or Accessibility access.',
    example: 'A flashlight or calculator app asking for Contacts and SMS access violates basic privacy.',
    actions: [
      'Choose "While using the app" for Location, Camera, and Microphone.',
      'Never grant Accessibility Services to unverified utilities or loan apps.',
      'Audit and uninstall unused apps every month.',
    ],
  },
  {
    id: 'privacy-protection',
    category: 'Privacy protection',
    title: 'Limit Oversharing of ID Documents & Photos',
    summary: 'Avoid uploading Aadhaar, PAN, or bank passbook photos to unverified websites or chat groups.',
    example: 'Fake job forms often ask for Aadhaar, PAN, and selfie photos right at the registration step.',
    actions: [
      'Use masked Aadhaar when sharing ID proof for routine verification where accepted.',
      'Review app privacy settings and disable unnecessary ad personalization.',
      'Shred or delete old ID photos from shared messaging folders.',
    ],
  },
  {
    id: 'public-wifi',
    category: 'Public Wi-Fi',
    title: 'Avoid Banking on Unsecured Public Wi-Fi',
    summary: 'Free open Wi-Fi at cafes, stations, or airports can expose unencrypted sessions or host fake login portals.',
    example: 'An open hotspot named "Free_Airport_WiFi_5G" asking for your bank card for "Rs. 1 verification" is unsafe.',
    actions: [
      'Switch to mobile data when accessing banking, UPI, or sensitive accounts.',
      'Turn off "Auto-connect to open Wi-Fi" in phone settings.',
      'Ensure websites show HTTPS and the exact official domain name.',
    ],
  },
  {
    id: 'digital-arrest-prevention',
    category: 'Digital arrest prevention',
    title: 'Remember: Digital Arrest Does Not Exist',
    summary: 'Police and government agencies never arrest citizens or demand bail money over video calls.',
    example: 'If a video caller threatens arrest over a courier parcel and tells you not to tell your family, hang up immediately.',
    actions: [
      'Disconnect threatening video calls immediately without paying.',
      'Verify with family members or your local police station.',
      'Report cyber extortion and financial fraud via 1930 and cybercrime.gov.in.',
    ],
  },
];

export const DAILY_SAFETY_TIPS = [
  'Never enter your UPI PIN or scan a QR code to receive money—UPI PINs are strictly for sending payments.',
  'There is no such thing as a "Digital Arrest" in Indian law. Hang up immediately on threatening video calls.',
  'Before trusting a bank SMS, close the message and open your bank’s official app manually.',
  'A basic calculator, wallpaper, or torch app should never ask for Contacts, SMS, or Accessibility permissions.',
  'An HTTPS padlock icon only means traffic is encrypted—it does not prove a lookalike domain is genuine.',
  'If money is lost to cyber fraud, call 1930 immediately within the golden hour to help freeze fraudulent transfers.',
];

export const REPORTING_INFO = {
  portalUrl: 'https://cybercrime.gov.in/',
  helplineNumber: '1930',
  sancharSaathiUrl: 'https://sancharsaathi.gov.in/',
  certInUrl: 'https://www.cert-in.org.in/',
  immediateActions: [
    {
      step: '1. Call 1930 Immediately (Financial Fraud)',
      detail:
        'If money has been debited through UPI, net banking, credit/debit card, or a scam call, dial 1930 right away. Rapid reporting increases the chance of putting a hold on the transferred funds.',
    },
    {
      step: '2. File a Report at cybercrime.gov.in',
      detail:
        'Visit the official National Cyber Crime Reporting Portal (https://cybercrime.gov.in/) to submit a formal complaint under financial fraud or other cybercrime categories.',
    },
    {
      step: '3. Alert Your Bank & Block Compromised Cards/UPI',
      detail:
        'Call your bank’s official toll-free number (from the back of your card or official app) to freeze compromised cards, net banking, or UPI IDs and obtain a complaint reference.',
    },
    {
      step: '4. Stop Communication & Protect Other Accounts',
      detail:
        'Do not pay a second installment to "recover" lost money. Change passwords and enable 2FA if you entered credentials on a phishing site.',
    },
  ],
  evidenceChecklist: [
    'Transaction Reference Number / UTR number, date, time, and exact amount.',
    'Beneficiary bank account number, IFSC, or UPI ID where money was sent.',
    'Screenshots of SMS alerts, bank statements, chat messages, and fake documents.',
    'Scammer phone numbers, email addresses, website URLs, and social media handles.',
    'Call logs or screenshots of video calls (without deleting chat history).',
  ],
};

export const UI_LABELS = {
  en: {
    tagline: 'Think Before You Click. Stay CyberSafe.',
    emergencyBanner: 'Financial Cyber Fraud Helpline: 1930 | Official Portal: cybercrime.gov.in',
    dashboardTitle: 'Your CyberSafe Learning Dashboard',
  },
  kn: {
    tagline: 'ಕ್ಲಿಕ್ ಮಾಡುವ ಮೊದಲು ಯೋಚಿಸಿ. ಸೈಬರ್ ಸುರಕ್ಷಿತವಾಗಿರಿ.',
    emergencyBanner: 'ಹಣಕಾಸು ಸೈಬರ್ ವಂಚನೆ ಸಹಾಯವಾಣಿ: 1930 | ಅಧಿಕೃತ ಪೋರ್ಟಲ್: cybercrime.gov.in',
    dashboardTitle: 'ನಿಮ್ಮ ಸೈಬರ್‌ಸೇಫ್ ಕಲಿಕಾ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
  },
};
