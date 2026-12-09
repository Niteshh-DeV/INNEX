/**
 * INNEX 2026 — FINAL Project Submission Form (end of the 48 hours)
 * ---------------------------------------------------------------------
 * HOW TO USE
 * 1. Go to https://script.google.com → New project → paste this whole file.
 * 2. (Optional) Edit the CONFIG block below (tracks, teams, deadline text).
 * 3. Select `createInnexSubmissionForm` in the toolbar → Run → allow permissions.
 * 4. Open View → Logs (or Execution log): you'll see the form's EDIT link,
 *    the PUBLIC link to share with teams, and the RESPONSES sheet link.
 * 5. (Optional) Run `installConfirmationEmails` once to email each team a receipt.
 * 6. When submissions close, run `closeSubmissions` (or set a time trigger).
 */

const CONFIG = {
  title: 'INNEX 2026 — Project Submission',
  description:
    'Sudurpaschim’s First National-Level Hackathon · 5–7 Mangsir 2083 · School of Engineering, FWU\n\n' +
    'Submit ONE response per team (team leader submits). You can edit your response until the deadline ' +
    'using the link in your confirmation.\n\n' +
    'Deadline: 7 Mangsir 2083, 1:00 PM (15 minutes after the 12:45 PM code freeze). Late submissions will not be judged.\n' +
    'Make sure your GitHub repository is PUBLIC (or judges are added as collaborators) before you submit.',

  teams: [
    '01 · CivicPulse', '02 · The Merge Conflicts', '03 · Brixton IT squad', '04 · Code Breakers', '05 · Sabda Ghar',
    '06 · Freshers', '07 · Pixelsquad', '08 · CSITABMC', '09 · Hustlers', '10 · PASS4impact',
  ],

  // Same tracks as the registration form
  tracks: [
    'AI / Machine Learning',
    'Agriculture & Rural Economy',
    'Cybersecurity',
    'Education & Learning',
    'Environment & Disaster Resilience',
    'Healthcare & Accessibility',
    'Open Innovation (IoT, AR/VR, Web3, etc.)',
    'Smart Governance & CivicTech',
  ],

  // Special awards teams can put themselves forward for (judges decide)
  specialAwards: [
    'Best Regional Impact',
    'Best Hardware / IoT Prototype',
    'Best UI/UX and Presentation',
    'Best Women-Led Team',
    'Best Git Commit',
  ],

  techStack: [
    'JavaScript / TypeScript', 'React / Next.js', 'Node.js / Express', 'Python',
    'Django / Flask / FastAPI', 'Flutter / Dart', 'Kotlin / Android', 'Java',
    'C / C++', 'PHP / Laravel', 'Firebase', 'PostgreSQL / MySQL', 'MongoDB',
    'TensorFlow / PyTorch', 'OpenAI / LLM APIs', 'IoT / Arduino / Raspberry Pi',
  ],

  confirmationMessage:
    'Thanks! Your INNEX 2026 project has been submitted. 🎉\n' +
    'You can edit your response until the deadline. Keep building — and get some chiya.',
};

/** Builds the form + linked response spreadsheet. Run this once. */
function createInnexSubmissionForm() {
  const form = FormApp.create(CONFIG.title);
  form
    .setDescription(CONFIG.description)
    .setCollectEmail(true)              // records the submitter's email
    .setAllowResponseEdits(true)        // teams can fix mistakes before the deadline
    .setProgressBar(true)
    .setShowLinkToRespondAgain(false)
    .setConfirmationMessage(CONFIG.confirmationMessage);

  // ---------- Section 1: Team ----------
  form.addSectionHeaderItem()
    .setTitle('1 · Team')
    .setHelpText('Who is submitting?');

  form.addListItem()
    .setTitle('Team name')
    .setChoiceValues(CONFIG.teams)
    .setRequired(true);

  form.addTextItem()
    .setTitle('Team leader — full name')
    .setRequired(true);

  form.addTextItem()
    .setTitle('Team leader — phone / WhatsApp')
    .setHelpText('10-digit Nepali mobile number, e.g. 98XXXXXXXX')
    .setValidation(
      FormApp.createTextValidation()
        .requireTextMatchesPattern('^9[78][0-9]{8}$')
        .setHelpText('Enter a 10-digit number starting with 97 or 98.')
        .build())
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('Team members (one per line)')
    .setHelpText('Full names of everyone who built this project, including the leader.')
    .setRequired(true);

  // ---------- Section 2: Project ----------
  form.addPageBreakItem().setTitle('2 · Project');

  form.addTextItem()
    .setTitle('Project name')
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('Track')
    .setChoiceValues(CONFIG.tracks)
    .setRequired(true);

  form.addTextItem()
    .setTitle('One-line pitch')
    .setHelpText('Max 120 characters — what does it do, for whom?')
    .setValidation(
      FormApp.createTextValidation()
        .requireTextLengthLessThanOrEqualTo(120)
        .setHelpText('Keep it under 120 characters.')
        .build())
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('Problem statement')
    .setHelpText('What problem are you solving and who faces it? (Local / Sudurpaschim context is a plus.)')
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('Your solution — how it works')
    .setHelpText('Key features and how a user would use it.')
    .setRequired(true);

  form.addCheckboxItem()
    .setTitle('Tech stack')
    .setChoiceValues(CONFIG.techStack)
    .showOtherOption(true)
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('Impact & next steps')
    .setHelpText('Who benefits, and what would you build next with more time?');

  // ---------- Section 3: Links ----------
  form.addPageBreakItem()
    .setTitle('3 · Code & links')
    .setHelpText('Judges will open these links during evaluation — double-check them.');

  form.addTextItem()
    .setTitle('GitHub repository URL')
    .setHelpText('Format: https://github.com/<user-or-org>/<repo>')
    .setValidation(
      FormApp.createTextValidation()
        .requireTextMatchesPattern('^https://(www\\.)?github\\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+/?$')
        .setHelpText('Paste the full repo link, e.g. https://github.com/team/innex-project')
        .build())
    .setRequired(true);

  form.addTextItem()
    .setTitle('Branch / commit to judge')
    .setHelpText('Leave blank to use the default branch (main). Commits after the deadline are ignored.');

  form.addCheckboxItem()
    .setTitle('Repository checklist')
    .setChoiceValues([
      'The repository is PUBLIC (or judges have access)',
      'README explains what the project is and how to run it',
    ])
    .setValidation(
      FormApp.createCheckboxValidation()
        .requireSelectExactly(2)
        .setHelpText('Please make sure both are true before submitting.')
        .build())
    .setRequired(true);

  form.addTextItem()
    .setTitle('Live demo / deployed URL (optional)')
    .setValidation(FormApp.createTextValidation().requireTextIsUrl().build());

  form.addTextItem()
    .setTitle('Demo video link (optional)')
    .setHelpText('YouTube (unlisted is fine) or Google Drive — max 3 minutes. Make sure sharing is "Anyone with the link".')
    .setValidation(FormApp.createTextValidation().requireTextIsUrl().build());

  form.addTextItem()
    .setTitle('Pitch deck / slides link (optional)')
    .setValidation(FormApp.createTextValidation().requireTextIsUrl().build());

  // ---------- Section 4: Declaration ----------
  form.addCheckboxItem()
    .setTitle('Special awards you want to be considered for (optional)')
    .setHelpText('Tick any that fit. The judges decide; ticking nothing does not rule you out.')
    .setChoiceValues(CONFIG.specialAwards);

  form.addTextItem()
    .setTitle('Your best commit (for Best Git Commit, optional)')
    .setHelpText('Paste the link to the one commit you are proudest of, e.g. https://github.com/team/repo/commit/abc123')
    .setValidation(FormApp.createTextValidation()
      .requireTextMatchesPattern('^https://github\\.com/[^/]+/[^/]+/commit/[0-9a-fA-F]{7,40}/?$')
      .setHelpText('Use a full GitHub commit link.')
      .build());

  form.addPageBreakItem().setTitle('4 · Declaration');

  form.addParagraphTextItem()
    .setTitle('Third-party code, APIs & AI tools used')
    .setHelpText('List any templates, libraries, APIs or AI assistants you used. Being transparent never costs points.');

  form.addCheckboxItem()
    .setTitle('We confirm that')
    .setChoiceValues([
      'This project was built by our team during INNEX 2026',
      'All third-party code, assets and APIs are credited',
      'We accept the INNEX rules and the judges’ decision',
    ])
    .setValidation(
      FormApp.createCheckboxValidation()
        .requireSelectExactly(3)
        .setHelpText('All three must be ticked to submit.')
        .build())
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('Anything else the judges should know? (optional)');

  // ---------- Response sheet ----------
  const ss = SpreadsheetApp.create('INNEX 2026 — Project Submissions (Responses)');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());

  PropertiesService.getScriptProperties().setProperty('FORM_ID', form.getId());

  Logger.log('EDIT form:     ' + form.getEditUrl());
  Logger.log('SHARE (teams): ' + form.getPublishedUrl());
  Logger.log('SHORT link:    ' + form.shortenFormUrl(form.getPublishedUrl()));
  Logger.log('RESPONSES:     ' + ss.getUrl());
}

/** Optional: emails the submitter a receipt with their repo link. Run once. */
function installConfirmationEmails() {
  const formId = PropertiesService.getScriptProperties().getProperty('FORM_ID');
  if (!formId) throw new Error('Run createInnexSubmissionForm first.');
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'onInnexSubmit')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('onInnexSubmit').forForm(FormApp.openById(formId)).onFormSubmit().create();
  Logger.log('Confirmation emails enabled.');
}

function onInnexSubmit(e) {
  const r = e.response;
  const email = r.getRespondentEmail();
  if (!email) return;
  const get = title => {
    const it = r.getItemResponses().find(x => x.getItem().getTitle() === title);
    return it ? it.getResponse() : '';
  };
  const body =
    'Hi ' + get('Team leader — full name') + ',\n\n' +
    'We received your INNEX 2026 submission.\n\n' +
    'Team:    ' + get('Team name') + '\n' +
    'Project: ' + get('Project name') + '\n' +
    'Track:   ' + get('Track') + '\n' +
    'Repo:    ' + get('GitHub repository URL') + '\n\n' +
    'Need to fix something? Edit your response here (until the deadline):\n' + r.getEditResponseUrl() + '\n\n' +
    'Good luck!\n— Team INNEX · ICEC-FWU';
  MailApp.sendEmail(email, 'INNEX 2026 — submission received: ' + get('Project name'), body);
}

/** Run this (or schedule it) when the submission window ends. */
function closeSubmissions() {
  const formId = PropertiesService.getScriptProperties().getProperty('FORM_ID');
  FormApp.openById(formId)
    .setAcceptingResponses(false)
    .setCustomClosedFormMessage('Submissions for INNEX 2026 are closed. Thank you for building with us!');
  Logger.log('Form closed.');
}

/**
 * Optional: auto-close at a set time. Edit the date (local time of the script's
 * timezone — set it to Asia/Kathmandu in Project Settings) and run once.
 */
function scheduleClose() {
  const closeAt = new Date('2026-11-23T13:00:00'); // 7 Mangsir 2083, 1:00 PM — EDIT if your deadline changes
  ScriptApp.newTrigger('closeSubmissions').timeBased().at(closeAt).create();
  Logger.log('Form will close at ' + closeAt);
}
