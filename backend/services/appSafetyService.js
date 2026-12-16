/**
 * Rule-based educational permission analyzer.
 * Strictly educational: does NOT scan installed apps or device files.
 */

export const PERMISSION_DEFINITIONS = {
  camera: {
    key: 'camera',
    label: 'Camera',
    baseWeight: 2,
    sensitivity: 'moderate',
    summary: 'Allows taking photos or recording video.',
    privacyImpact: 'Can capture surroundings, documents, or faces if accessed unexpectedly.',
    saferAlternative: 'Set to "Ask every time" or "While using the app" if only needed occasionally.',
  },
  microphone: {
    key: 'microphone',
    label: 'Microphone',
    baseWeight: 3,
    sensitivity: 'high',
    summary: 'Allows recording audio and listening through the device microphone.',
    privacyImpact: 'Excessive microphone access in unrelated apps can risk unwanted audio capture.',
    saferAlternative: 'Allow only while using voice/video features, or keep denied until required.',
  },
  location: {
    key: 'location',
    label: 'Location',
    baseWeight: 3,
    sensitivity: 'high',
    summary: 'Reveals approximate or precise physical GPS location.',
    privacyImpact: 'Tracks movement patterns, home/work addresses, and daily routines.',
    saferAlternative: 'Prefer "Approximate" and "Only while using the app" instead of "Allow all the time".',
  },
  contacts: {
    key: 'contacts',
    label: 'Contacts',
    baseWeight: 4,
    sensitivity: 'high',
    summary: 'Reads saved names, phone numbers, and email addresses.',
    privacyImpact: 'Frequently abused by predatory loan apps to harass or contact family members.',
    saferAlternative: 'Deny Contacts access unless the app is a trusted messaging or dialer app.',
  },
  sms: {
    key: 'sms',
    label: 'SMS',
    baseWeight: 5,
    sensitivity: 'critical',
    summary: 'Reads incoming and outgoing text messages, including banking OTPs.',
    privacyImpact: 'Unnecessary SMS access exposes one-time passwords (OTPs) and financial alerts.',
    saferAlternative: 'Almost no non-SMS utility needs SMS access; deny and enter OTPs manually.',
  },
  phone_access: {
    key: 'phone_access',
    label: 'Phone Access',
    baseWeight: 3,
    sensitivity: 'moderate',
    summary: 'Reads phone state, call status, or device identifiers and initiates calls.',
    privacyImpact: 'Can expose call activity or device identifiers for unwanted tracking.',
    saferAlternative: 'Deny unless required for calling or carrier verification features.',
  },
  storage_photos: {
    key: 'storage_photos',
    label: 'Storage & Photos',
    baseWeight: 3,
    sensitivity: 'high',
    summary: 'Accesses saved photos, screenshots, downloaded documents, and files.',
    privacyImpact: 'Screenshots often contain bank details, ID cards, or personal photos.',
    saferAlternative: 'Use your OS photo picker ("Select limited photos") instead of full storage access.',
  },
  accessibility_services: {
    key: 'accessibility_services',
    label: 'Accessibility Services',
    baseWeight: 7,
    sensitivity: 'critical',
    summary: 'Observes screen content across apps and can simulate taps or gestures.',
    privacyImpact: 'One of the highest-risk permissions if abused: can read passwords, OTPs, and approve actions silently.',
    saferAlternative: 'Only grant to verified assistive tools; never enable for random utilities, games, or loan apps.',
  },
  notification_access: {
    key: 'notification_access',
    label: 'Notification Access',
    baseWeight: 5,
    sensitivity: 'critical',
    summary: 'Reads incoming notifications from banking, chat, and email apps.',
    privacyImpact: 'Can intercept OTP previews, private messages, and transaction alerts.',
    saferAlternative: 'Reserve strictly for official smartwatch/wearable companion apps.',
  },
  background_activity: {
    key: 'background_activity',
    label: 'Background Activity',
    baseWeight: 2,
    sensitivity: 'moderate',
    summary: 'Allows the app to run tasks or network connections even when minimized.',
    privacyImpact: 'Increases data/battery usage and enables continuous background data collection when combined with sensitive permissions.',
    saferAlternative: 'Restrict background battery/data usage for apps that do not need real-time alerts.',
  },
};

export const APP_CATEGORY_RULES = {
  calculator: {
    key: 'calculator',
    label: 'Calculator / Basic Utility',
    expected: [],
    optional: [],
    note: 'A standard calculator performs local math operations and normally needs zero personal permissions.',
  },
  social_media: {
    key: 'social_media',
    label: 'Social Media',
    expected: ['camera', 'microphone', 'storage_photos'],
    optional: ['location', 'contacts', 'notification_access', 'background_activity'],
    note: 'Media sharing uses Camera, Microphone, and Photos, while Contacts and Location should remain optional.',
  },
  navigation: {
    key: 'navigation',
    label: 'Navigation & Maps',
    expected: ['location', 'background_activity'],
    optional: ['microphone', 'storage_photos'],
    note: 'Navigation legitimately requires Location (ideally while using the app) and optional voice search via Microphone.',
  },
  messaging: {
    key: 'messaging',
    label: 'Messaging & Calls',
    expected: ['contacts', 'microphone', 'camera', 'storage_photos', 'background_activity'],
    optional: ['location', 'phone_access', 'notification_access'],
    note: 'Messaging apps need Contacts, Microphone, Camera, and Photos to send media and connect calls.',
  },
  shopping: {
    key: 'shopping',
    label: 'Online Shopping',
    expected: ['location'],
    optional: ['camera', 'storage_photos', 'background_activity'],
    note: 'Shopping apps may use Location for delivery address lookup or Camera for barcode/visual search, but rarely need SMS or Contacts.',
  },
  education: {
    key: 'education',
    label: 'Education & Learning',
    expected: ['storage_photos'],
    optional: ['camera', 'microphone', 'background_activity'],
    note: 'Learning apps may use Storage for offline study PDFs or Camera/Mic for live classes, but do not need SMS or Contacts.',
  },
  entertainment: {
    key: 'entertainment',
    label: 'Entertainment & Media',
    expected: ['storage_photos'],
    optional: ['microphone', 'background_activity', 'location'],
    note: 'Streaming or media apps typically only need Storage or optional Microphone for voice search.',
  },
};

const COMBINATION_RULES = [
  {
    id: 'otp_interception_risk',
    required: ['sms', 'notification_access'],
    weight: 6,
    title: 'High OTP & Alert Interception Combination (SMS + Notification Access)',
    explanation:
      'Having both SMS and Notification Access gives an app two separate ways to read banking OTPs, UPI alerts, and private messages.',
  },
  {
    id: 'silent_screen_control',
    required: ['accessibility_services', 'background_activity'],
    weight: 7,
    title: 'Silent Screen Observation & Background Execution (Accessibility + Background Activity)',
    explanation:
      'Accessibility Services combined with unrestricted Background Activity is a common pattern in banking trojans that read screens and automate unauthorized actions.',
  },
  {
    id: 'predatory_harassment_profile',
    required: ['contacts', 'storage_photos'],
    excludeCategories: ['messaging', 'social_media'],
    weight: 5,
    title: 'Contact & Photo Harvesting Combination (Contacts + Storage & Photos)',
    explanation:
      'Outside of messaging or social apps, requesting both Contacts and Photos is frequently associated with predatory loan or extortion apps.',
  },
  {
    id: 'continuous_surveillance_profile',
    required: ['location', 'microphone', 'background_activity'],
    excludeCategories: ['navigation', 'messaging'],
    weight: 5,
    title: 'Continuous Location & Audio Exposure (Location + Microphone + Background Activity)',
    explanation:
      'Running Location and Microphone access alongside Background Activity outside navigation or calling apps increases passive tracking risk.',
  },
];

/**
 * Evaluates selected permissions against the chosen application category using transparent rules.
 */
export function analyzeAppPermissions({ category, permissions }) {
  const categoryRule = APP_CATEGORY_RULES[category];
  if (!categoryRule) {
    throw new Error(`Unsupported category: ${category}`);
  }

  const uniquePermissions = [...new Set(permissions)];
  let totalScore = 0;
  const permissionBreakdown = [];
  const recommendations = new Set();

  for (const permKey of uniquePermissions) {
    const perm = PERMISSION_DEFINITIONS[permKey];
    if (!perm) continue;

    let contextFit = 'unexpected';
    let contextMultiplier = 1.8;
    let contextReason = `Unexpected for a ${categoryRule.label} app; not required for core functionality.`;

    if (categoryRule.expected.includes(permKey)) {
      contextFit = 'expected';
      contextMultiplier = 0.4;
      contextReason = `Contextually expected for core ${categoryRule.label} features, though still worth restricting to "While using the app" where possible.`;
    } else if (categoryRule.optional.includes(permKey)) {
      contextFit = 'optional';
      contextMultiplier = 0.9;
      contextReason = `Occasionally used for optional features in ${categoryRule.label} apps; grant only if you actively use that feature.`;
    }

    // Accessibility services is critical across all standard consumer categories
    if (permKey === 'accessibility_services') {
      contextFit = 'unexpected';
      contextMultiplier = 2.0;
      contextReason = `Accessibility Services is rarely needed by ${categoryRule.label} apps and grants deep control over screen content and taps.`;
    }

    const computedPoints = Math.round(perm.baseWeight * contextMultiplier * 10) / 10;
    totalScore += computedPoints;

    if (contextFit === 'unexpected' || perm.sensitivity === 'critical') {
      recommendations.add(perm.saferAlternative);
    }

    permissionBreakdown.push({
      key: perm.key,
      label: perm.label,
      sensitivity: perm.sensitivity,
      contextFit,
      points: computedPoints,
      summary: perm.summary,
      privacyImpact: perm.privacyImpact,
      contextReason,
      saferAlternative: perm.saferAlternative,
    });
  }

  // Evaluate dangerous permission combinations
  const combinationWarnings = [];
  for (const combo of COMBINATION_RULES) {
    const hasAll = combo.required.every((reqPerm) => uniquePermissions.includes(reqPerm));
    const categoryExcluded = combo.excludeCategories?.includes(category) ?? false;
    if (hasAll && !categoryExcluded) {
      totalScore += combo.weight;
      combinationWarnings.push({
        id: combo.id,
        title: combo.title,
        explanation: combo.explanation,
        addedPoints: combo.weight,
      });
    }
  }

  const roundedScore = Math.round(totalScore * 10) / 10;

  let concernLevel = 'Lower concern';
  let concernSummary =
    'The selected permissions largely align with this app category and carry lower privacy exposure if granted thoughtfully.';

  if (roundedScore >= 16 || uniquePermissions.includes('accessibility_services') || combinationWarnings.length > 0) {
    concernLevel = 'Higher concern';
    concernSummary =
      'One or more critical or unexpected permissions—or sensitive permission combinations—significantly increase privacy and financial exposure for this app type.';
  } else if (roundedScore >= 7) {
    concernLevel = 'Moderate concern';
    concernSummary =
      'Some selected permissions go beyond core needs for this category or access sensitive personal data. Restrict optional permissions where possible.';
  }

  if (uniquePermissions.length === 0) {
    concernLevel = 'Lower concern';
    concernSummary = 'No sensitive permissions selected. Apps that operate with minimal permissions uphold the principle of least privilege.';
  }

  if (recommendations.size === 0) {
    recommendations.add('Always install apps from official app stores and check the verified developer name before installing.');
  }
  recommendations.add('Review permissions periodically in Device Settings and revoke access you do not actively use.');

  return {
    category: {
      key: categoryRule.key,
      label: categoryRule.label,
      note: categoryRule.note,
    },
    selectedCount: uniquePermissions.length,
    riskScore: roundedScore,
    concernLevel,
    concernSummary,
    permissionBreakdown,
    combinationWarnings,
    recommendations: Array.from(recommendations),
    disclaimer:
      'Educational Assessment Only: Permissions alone cannot prove whether an application is safe or malicious. CyberSafe does not scan installed apps, inspect device files, or detect live malware.',
  };
}
