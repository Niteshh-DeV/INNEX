/**
 * INNEX 2026 – Shortlisted Team Confirmation Form
 * ------------------------------------------------
 * How to use:
 *   1. Go to https://script.google.com → New project.
 *   2. Delete the sample code, paste this whole file, and save.
 *   3. Fill in the CONFIG block below (anything left in [brackets] shows up in the form as-is).
 *   4. Select the function `createConfirmationForm` and click ▶ Run. Allow the permissions.
 *   5. Open View → Logs (or Execution log) to get the form's edit link, live link and response sheet.
 *   6. Add the 5 file-upload questions by hand (Apps Script cannot create them) — see the log
 *      for exactly where they go.
 */

// ============================== CONFIG ==============================
const CONFIG = {
  FORM_TITLE: 'INNEX 2026 – Team Confirmation and Registration',
  DEADLINE: '[deadline date and time]',            // e.g. '19 November 2026 (3 Mangsir 2083), 11:59 PM'
  FEE: 'NPR 2,000',

  // Bank / wallet details shown in the payment section
  ACCOUNT_HOLDER: '[Account holder name]',
  BANK_NAME: '[Bank name & branch]',
  ACCOUNT_NUMBER: '[Account number]',
  // Upload the bank QR image to Google Drive, open "Share → Copy link", and paste only the ID part
  // (the long text between /d/ and /view). Leave '' to skip the image.
  QR_DRIVE_FILE_ID: '',

  REFUND_POLICY: 'The registration fee is non-refundable once paid.', // edit if your policy differs
  ROSTER_RULE: 'The final team roster cannot be changed after confirmation.',
  ACCOMMODATION_NOTE: 'The organisers will provide accommodation and food during the event [state exact dates, meals and whether they are included for all members].',
  TSHIRTS_PROVIDED: true,                          // false → removes the T-shirt size question
  VERIFY_HOURS: '48',                              // '24' or '48'
  REPORTING_TIME: '[time]',
  REPORTING_PLACE: '[venue / room]',
  CONTACT_PHONE: '[phone]',
  CONTACT_EMAIL: 'icecfwu@gmail.com',

  // The PDF says "nine INNEX tracks"; the website lists eight. Add the ninth here if you have one.
  TRACKS: [
    'HealthTech & Accessibility',
    'EdTech & Learning',
    'Climate & Disaster Resilience',
    'AgriTech & Rural Economy',
    'Cybersecurity',
    'FinTech & Financial Inclusion',
    'AI / Machine Learning',
    'Open Innovation',
  ],

  CREATE_RESPONSE_SHEET: true,                     // links a Google Sheet for responses
};
// ====================================================================

// Nepali mobile number: 98XXXXXXXX / 97XXXXXXXX, optionally with +977
const PHONE_REGEX = '^(\\+?977[- ]?)?9[678]\\d{8}$';
const PHONE_HELP = '10-digit mobile number, e.g. 98XXXXXXXX (+977 optional).';

function createConfirmationForm() {
  const C = CONFIG;
  const form = FormApp.create(C.FORM_TITLE);
  form.setDescription(
    'Congratulations on being shortlisted for INNEX 2026 (5–7 Mangsir 2083, School of Engineering, ' +
    'Far Western University, Mahendranagar, Kanchanpur).\n\n' +
    'Please complete this form by ' + C.DEADLINE + ' to confirm your place. Confirmation is complete only ' +
    'after the registration fee of ' + C.FEE + ' per team is paid and this form is submitted.\n\n' +
    'Please read each section carefully.'
  );
  form.setProgressBar(true);
  form.setAllowResponseEdits(true);
  form.setCollectEmail(true);
  form.setConfirmationMessage(
    'Thank you. We will verify your payment and send a confirmation email within ' + C.VERIFY_HOURS +
    ' hours. Please keep the payment receipt with you.\n\n' +
    'Reporting time on 5 Mangsir 2083: ' + C.REPORTING_TIME + ' at ' + C.REPORTING_PLACE + '.\n' +
    'For questions: ' + C.CONTACT_EMAIL + ' or ' + C.CONTACT_PHONE + '.'
  );

  const uploadSpots = [];

  // ---------------- Section 1 – Team details ----------------
  form.addSectionHeaderItem().setTitle('Section 1 – Team details');
  text(form, 'Team ID', true, 'As given in your shortlist email.');
  text(form, 'Team name', true);
  text(form, 'Project / idea title', true);
  form.addListItem().setTitle('Track').setChoiceValues(C.TRACKS).setRequired(true);
  text(form, 'Team leader full name', true);
  email(form, 'Team leader email', true);
  phone(form, 'Team leader phone / WhatsApp number', true);
  form.addMultipleChoiceItem().setTitle('Team size').setChoiceValues(['3', '4']).setRequired(true);
  text(form, 'College / university', true);

  // ---------------- Section 2 – Registration fee payment ----------------
  const payPage = form.addPageBreakItem().setTitle('Section 2 – Registration fee payment').setHelpText(
    'Registration fee: ' + C.FEE + ' per team (not per member). ' + C.REFUND_POLICY + '\n\n' +
    'Account holder: ' + C.ACCOUNT_HOLDER + '\n' +
    'Bank: ' + C.BANK_NAME + '\n' +
    'Account number: ' + C.ACCOUNT_NUMBER
  );
  if (C.QR_DRIVE_FILE_ID) {
    try {
      const blob = DriveApp.getFileById(C.QR_DRIVE_FILE_ID).getBlob();
      form.addImageItem().setTitle('Scan to pay').setImage(blob).setAlignment(FormApp.Alignment.CENTER).setWidth(320);
    } catch (e) {
      Logger.log('⚠ Could not load the QR image from Drive (' + e.message + '). Add it by hand.');
    }
  }
  form.addMultipleChoiceItem().setTitle('Have you paid the registration fee of ' + C.FEE + '?')
    .setChoiceValues(['Yes, paid', 'No']).setRequired(true)
    .setHelpText('Your place is confirmed only after payment is verified.');
  text(form, 'Name of the person who paid', true);
  form.addMultipleChoiceItem().setTitle('Payment method')
    .setChoiceValues(['Mobile banking', 'eSewa', 'Khalti', 'Bank deposit']).showOtherOption(true).setRequired(true);
  text(form, 'Transaction ID / reference number', true);
  form.addDateTimeItem().setTitle('Date and time of payment').setRequired(true);
  uploadSpots.push('Section 2 (after "Date and time of payment"): "Upload the payment screenshot or receipt" — required, 1 file, images/PDF, max 10 MB.');

  // ---------------- Section 3 – Members ----------------
  const memberPages = [];
  for (let m = 1; m <= 4; m++) {
    const page = form.addPageBreakItem()
      .setTitle('Section 3 – Member ' + m + ' details' + (m === 1 ? ' (team leader)' : ''))
      .setHelpText(C.ROSTER_RULE + ' Please enter every member exactly as on their student ID card.');
    memberPages.push(page);
    const req = true; // members 1–3 always; member 4 page is only shown if they choose it
    text(form, 'Member ' + m + ' – Full name', req);
    form.addMultipleChoiceItem().setTitle('Member ' + m + ' – Gender')
      .setChoiceValues(['Female', 'Male', 'Other', 'Prefer not to say']).setRequired(req)
      .setHelpText('Used only for room allocation and award eligibility.');
    email(form, 'Member ' + m + ' – Email', req);
    phone(form, 'Member ' + m + ' – Phone / WhatsApp number', req);
    text(form, 'Member ' + m + ' – College, program and semester/year', req, 'e.g. FWU School of Engineering, BE Computer, 6th semester');
    uploadSpots.push('Member ' + m + ' page (after "College, program and semester/year"): "Member ' + m + ' – Photo of student ID card" — required, 1 image.');
    if (C.TSHIRTS_PROVIDED) {
      form.addMultipleChoiceItem().setTitle('Member ' + m + ' – T-shirt size')
        .setChoiceValues(['S', 'M', 'L', 'XL', 'XXL']).setRequired(req);
    }
    form.addMultipleChoiceItem().setTitle('Member ' + m + ' – Food preference')
      .setChoiceValues(['Vegetarian', 'Non-vegetarian']).showOtherOption(true).setRequired(req);
    text(form, 'Member ' + m + ' – Any food allergy or dietary restriction', false, 'Leave blank if none.');
    text(form, 'Member ' + m + ' – Any accessibility or medical need we should know about', false, 'Leave blank if none. Kept confidential.');
    text(form, 'Member ' + m + ' – Emergency contact name and phone number', req, 'e.g. Ram Bahadur (father) – 98XXXXXXXX');

    if (m === 3) {
      // ask about a 4th member at the end of Member 3's page
      var fourthQ = form.addMultipleChoiceItem().setTitle('Does your team have a 4th member?').setRequired(true);
    }
  }

  // ---------------- Section 4 – Travel & accommodation ----------------
  const travelPage = form.addPageBreakItem().setTitle('Section 4 – Travel and accommodation').setHelpText(
    'Teams must arrange and pay for their own travel to and from Mahendranagar. ' + C.ACCOMMODATION_NOTE
  );
  text(form, 'Where will your team travel from?', true, 'City / district');
  form.addDateTimeItem().setTitle('Expected arrival date and time in Mahendranagar').setRequired(true);
  form.addMultipleChoiceItem().setTitle('Mode of travel')
    .setChoiceValues(['Bus', 'Flight', 'Private vehicle']).showOtherOption(true).setRequired(true);
  form.addMultipleChoiceItem().setTitle('Do you need accommodation provided by the organisers?')
    .setChoiceValues(['Yes, all members', 'Yes, some members', 'No']).setRequired(true);
  count(form, 'Number of FEMALE members who need accommodation', 0, 4, 'Enter 0 if none. Needed for room allocation.');
  count(form, 'Number of MALE members who need accommodation', 0, 4, 'Enter 0 if none. Needed for room allocation.');
  form.addMultipleChoiceItem().setTitle('Do you need help finding the venue or a local contact on arrival?')
    .setChoiceValues(['Yes', 'No']).setRequired(false);

  // ---------------- Section 5 – Equipment ----------------
  form.addPageBreakItem().setTitle('Section 5 – Equipment and requirements');
  count(form, 'How many laptops will your team bring?', 0, 8, null, true);
  form.addMultipleChoiceItem().setTitle('Will you bring any hardware, sensors or boards?')
    .setChoiceValues(['Yes', 'No']).setRequired(true);
  form.addParagraphTextItem().setTitle('If yes, list the hardware').setRequired(false);
  form.addParagraphTextItem().setTitle('Do you need any extra support from the organisers?')
    .setHelpText('e.g. extension cords, extra monitor, internet access').setRequired(false);
  form.addParagraphTextItem().setTitle('Any tool, API key or cloud account your team needs to set up beforehand?').setRequired(false);

  // ---------------- Section 6 – Declarations ----------------
  form.addPageBreakItem().setTitle('Section 6 – Declarations').setHelpText('All declarations are required.');
  const decls = [
    'We confirm that all members will be present at the venue for the full 3 days (5–7 Mangsir 2083).',
    'We confirm that all members are currently undergraduate students and the information given is true.',
    'We agree to follow the INNEX rules and code of conduct, including respectful conduct and original work.',
    'We agree that photos and videos taken at the event may be used by the organisers for publicity and reports.',
    'We agree that our contact details may be used by the organisers for event communication, and shared with sponsors only with our consent.',
    'We understand the registration fee terms (' + C.REFUND_POLICY + ') and that our place is confirmed only after payment is verified.',
  ];
  decls.forEach(function (d, i) {
    form.addCheckboxItem().setTitle('Declaration ' + (i + 1)).setHelpText(d)
      .setChoiceValues(['I agree']).setRequired(true);
  });
  text(form, 'Typed name of team leader as signature', true);

  // ---------------- Branching for the 4th member ----------------
  fourthQ.setChoices([
    fourthQ.createChoice('Yes', memberPages[3]),
    fourthQ.createChoice('No', travelPage),
  ]);
  // After Member 4's page, continue to travel (default flow already does this)

  // ---------------- Response sheet ----------------
  let sheetUrl = '(not created)';
  if (C.CREATE_RESPONSE_SHEET) {
    const ss = SpreadsheetApp.create(C.FORM_TITLE + ' (Responses)');
    form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
    sheetUrl = ss.getUrl();
  }

  Logger.log('✅ Form created');
  Logger.log('Edit link:  ' + form.getEditUrl());
  Logger.log('Share link: ' + form.getPublishedUrl());
  Logger.log('Responses:  ' + sheetUrl);
  Logger.log('');
  Logger.log('➕ Add these FILE UPLOAD questions by hand in the form editor (Apps Script cannot create them):');
  uploadSpots.forEach(function (s, i) { Logger.log('  ' + (i + 1) + '. ' + s); });
}

// ---------------- helpers ----------------
function text(form, title, required, help) {
  const it = form.addTextItem().setTitle(title).setRequired(!!required);
  if (help) it.setHelpText(help);
  return it;
}
function email(form, title, required) {
  return form.addTextItem().setTitle(title).setRequired(!!required)
    .setValidation(FormApp.createTextValidation().requireTextIsEmail()
      .setHelpText('Please enter a valid email address.').build());
}
function phone(form, title, required) {
  return form.addTextItem().setTitle(title).setRequired(!!required).setHelpText(PHONE_HELP)
    .setValidation(FormApp.createTextValidation().requireTextMatchesPattern(PHONE_REGEX)
      .setHelpText('Enter a valid 10-digit Nepali mobile number, e.g. 98XXXXXXXX.').build());
}
function count(form, title, min, max, help, required) {
  const it = form.addTextItem().setTitle(title).setRequired(required !== false)
    .setValidation(FormApp.createTextValidation().requireNumberBetween(min, max)
      .setHelpText('Enter a number from ' + min + ' to ' + max + '.').build());
  if (help) it.setHelpText(help);
  return it;
}
