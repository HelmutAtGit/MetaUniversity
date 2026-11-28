const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#main-nav');

if (menuButton && navigation) {
  const closeMenu = () => {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
    navigation.classList.remove('is-open');
  };

  menuButton.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    navigation.classList.toggle('is-open', !isOpen);
  });

  navigation.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
}

const dialog = document.querySelector('#intake-dialog');
const form = document.querySelector('#intake-form');
const questionSlot = document.querySelector('#question-slot');
const wizardView = document.querySelector('#wizard-view');
const assistantView = document.querySelector('#assistant-view');
const count = document.querySelector('#wizard-count');
const progress = document.querySelector('#wizard-progress-fill');
const help = document.querySelector('#wizard-help');
const errorMessage = document.querySelector('#form-error');
const backButton = document.querySelector('#wizard-back');
const nextButton = document.querySelector('#wizard-next');
const transcript = document.querySelector('#chat-transcript');
const chatForm = document.querySelector('#chat-form');
const chatInput = document.querySelector('#chat-input');

const steps = [
  {
    key: 'age', title: 'What is your age range?', help: 'A range is enough. Do not enter your date of birth.', type: 'radio',
    options: ['Under 18', '18–24', '25–34', '35–44', '45–54', '55+', 'Prefer not to say']
  },
  {
    key: 'education', title: 'What is your current level of education?', help: 'Choose the closest match.', type: 'radio',
    options: ['Secondary school', 'Technical or vocational training', 'Some college or university', 'Bachelor’s degree', 'Postgraduate degree', 'Other']
  },
  {
    key: 'interests', title: 'Which fields interest you?', help: 'Choose one or more.', type: 'checkbox',
    options: ['Technology & data', 'Business & entrepreneurship', 'Health', 'Creative arts & design', 'Trades & engineering', 'Education & social impact']
  },
  { key: 'budget', title: 'What is your monthly budget for education?', help: 'Enter an amount and the currency you use.', type: 'budget' },
  {
    key: 'goal', title: 'What would you like to achieve?', help: 'Pick the goal that best fits right now.', type: 'radio',
    options: ['Move into a new profession', 'Learn for personal interest']
  },
  {
    key: 'connectivity', title: 'How do you access learning?', help: 'Choose every option you can use. Select “Offline only” by itself if you have no internet access.', type: 'checkbox',
    options: ['PC', 'Mobile phone', 'Offline only']
  }
];

let currentStep = 0;
let answers = {};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function openIntake() {
  if (!dialog) return;
  document.body.classList.add('dialog-open');
  if (navigation && menuButton) {
    navigation.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
  }
  currentStep = 0;
  answers = {};
  wizardView.hidden = false;
  assistantView.hidden = true;
  dialog.setAttribute('aria-labelledby', 'intake-title');
  dialog.showModal();
  renderStep();
  requestAnimationFrame(() => questionSlot.querySelector('input')?.focus());
}

document.querySelectorAll('[data-open-intake]').forEach((button) => button.addEventListener('click', openIntake));
document.querySelector('.dialog-close')?.addEventListener('click', () => dialog.close());
dialog?.addEventListener('close', () => document.body.classList.remove('dialog-open'));
dialog?.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});

const hero = document.querySelector('.hero');
const floatingStartButton = document.querySelector('.floating-get-started');
if (hero && floatingStartButton && 'IntersectionObserver' in window) {
  const heroObserver = new IntersectionObserver(([entry]) => {
    floatingStartButton.classList.toggle('is-visible', entry.intersectionRatio < 0.06);
  }, { threshold: [0, 0.06, 0.1] });
  heroObserver.observe(hero);
}

function renderStep() {
  const step = steps[currentStep];
  count.textContent = `${String(currentStep + 1).padStart(2, '0')} / ${String(steps.length).padStart(2, '0')}`;
  progress.style.width = `${((currentStep + 1) / steps.length) * 100}%`;
  help.textContent = step.help;
  backButton.hidden = currentStep === 0;
  nextButton.innerHTML = currentStep === steps.length - 1 ? 'See my starting points <span aria-hidden="true">↗</span>' : 'Continue <span aria-hidden="true">↗</span>';
  errorMessage.hidden = true;

  if (step.type === 'budget') {
    const existing = answers.budget || {};
    questionSlot.innerHTML = `<h3 class="question-title" id="question-label">${step.title}</h3><div class="budget-fields"><input name="amount" type="number" min="0" step="1" inputmode="decimal" placeholder="Monthly amount" aria-labelledby="question-label" value="${escapeHtml(existing.amount || '')}"><select name="currency" aria-label="Budget currency"><option value="" ${!existing.currency ? 'selected' : ''}>Currency</option>${['KES','NGN','GHS','ZAR','UGX','TZS','RWF','USD','EUR','GBP','Other'].map((currency) => `<option value="${currency}" ${existing.currency === currency ? 'selected' : ''}>${currency}</option>`).join('')}</select></div>`;
    return;
  }

  const prior = answers[step.key] || (step.type === 'checkbox' ? [] : '');
  questionSlot.innerHTML = `<h3 class="question-title" id="question-label">${step.title}</h3><div class="choice-grid">${step.options.map((option, index) => {
    const value = escapeHtml(option);
    const checked = step.type === 'checkbox' ? prior.includes(option) : prior === option;
    return `<label class="choice"><input type="${step.type}" name="${step.key}" value="${value}" ${checked ? 'checked' : ''}><span class="choice-mark" aria-hidden="true">${step.type === 'checkbox' ? '✓' : '•'}</span><span>${value}</span></label>`;
  }).join('')}</div>`;

  if (step.key === 'connectivity') {
    questionSlot.addEventListener('change', (event) => {
      if (event.target.name !== 'connectivity') return;
      const offline = questionSlot.querySelector('input[value="Offline only"]');
      const connected = [...questionSlot.querySelectorAll('input[type="checkbox"]:not([value="Offline only"])')];
      if (event.target.value === 'Offline only' && event.target.checked) connected.forEach((input) => { input.checked = false; });
      else if (event.target.checked && event.target.value !== 'Offline only') offline.checked = false;
    }, { once: true });
  }
}

function saveAndValidateStep() {
  const step = steps[currentStep];
  errorMessage.hidden = true;
  if (step.type === 'budget') {
    const amount = questionSlot.querySelector('[name="amount"]').value.trim();
    const currency = questionSlot.querySelector('[name="currency"]').value;
    if (amount === '' || Number(amount) < 0 || !currency) {
      errorMessage.textContent = 'Enter your monthly amount and choose a currency.';
      errorMessage.hidden = false;
      questionSlot.querySelector('[name="amount"]').focus();
      return false;
    }
    answers.budget = { amount: Number(amount), currency };
    return true;
  }
  const selected = [...questionSlot.querySelectorAll(`input[name="${step.key}"]:checked`)].map((input) => input.value);
  if (!selected.length) {
    errorMessage.textContent = 'Choose an option to continue.';
    errorMessage.hidden = false;
    questionSlot.querySelector('input')?.focus();
    return false;
  }
  answers[step.key] = step.type === 'checkbox' ? selected : selected[0];
  return true;
}

nextButton?.addEventListener('click', () => {
  if (!saveAndValidateStep()) return;
  if (currentStep < steps.length - 1) {
    currentStep += 1;
    renderStep();
    questionSlot.querySelector('input')?.focus();
  } else {
    showAssistant();
  }
});

form?.addEventListener('submit', (event) => {
  event.preventDefault();
  nextButton?.click();
});

backButton?.addEventListener('click', () => {
  if (!saveAndValidateStep()) return;
  currentStep = Math.max(0, currentStep - 1);
  renderStep();
  questionSlot.querySelector('input')?.focus();
});

const courseCatalog = [
  {
    title: 'Digital skills: succeeding in a digital world', provider: 'The Open University · OpenLearn',
    url: 'https://www.open.edu/openlearn/digital-computing/digital-skills-succeeding-digital-world',
    fields: ['Technology & data'], level: 'Introductory', time: '24 hours · flexible pace', cost: 'Free; free statement and digital badge available',
    format: 'Downloadable PDF for offline study', offline: true, career: false,
    detail: 'Build confidence with online identity, digital wellbeing and using digital tools for study and work.'
  },
  {
    title: 'Google Data Analytics Professional Certificate', provider: 'Google · Coursera',
    url: 'https://www.coursera.org/professional-certificates/google-data-analytics',
    fields: ['Technology & data'], level: 'Beginner · no degree or prior experience required', time: 'About 6 months at 10 hours a week',
    cost: 'Paid certificate pathway; current price and any aid depend on country and enrollment option',
    format: 'Online; PC or mobile with internet', offline: false, career: true,
    detail: 'A nine-course program covering data analysis skills, with a career credential on completion.'
  },
  {
    title: 'Entrepreneurship – from ideas to reality', provider: 'The Open University · OpenLearn',
    url: 'https://www.open.edu/openlearn/money-business/entrepreneurship-ideas-reality',
    fields: ['Business & entrepreneurship'], level: 'Intermediate', time: '24 hours · 8 sessions',
    cost: 'Free; optional Open University badge (not an accredited qualification)', format: 'Downloadable course materials for offline study', offline: true, career: true,
    detail: 'Work through business ideas, business models, funding, location and the skills and risks involved in starting a business.'
  },
  {
    title: 'The Primary Health Care Approach: A Short Course', provider: 'WHO Academy',
    url: 'https://whoacademy.org/learning/course-v1:WHOA+0137_PHC_EN+2026',
    fields: ['Health'], level: 'Introductory · for a broad audience', time: 'About 1.5 hours · 5 modules',
    cost: 'Free; WHO Academy Award of Completion available', format: 'Self-paced online course', offline: false, career: false,
    detail: 'Learn the core components of primary health care and how health systems can put the approach into practice.'
  },
  {
    title: 'Design thinking', provider: 'The Open University · OpenLearn',
    url: 'https://www.open.edu/openlearn/science-maths-technology/design-innovation/design-thinking',
    fields: ['Creative arts & design'], level: 'Introductory', time: 'About 10 hours',
    cost: 'Free; free statement of participation available', format: 'Downloadable PDF for offline study', offline: true, career: false,
    detail: 'Use structured creative methods to investigate design problems and develop possible solutions.'
  },
  {
    title: 'Engineering: The nature of problems', provider: 'The Open University · OpenLearn',
    url: 'https://www.open.edu/openlearn/science-maths-technology/engineering-technology/engineering-the-nature-problems',
    fields: ['Trades & engineering'], level: 'Intermediate · Level 2', time: 'About 40 hours',
    cost: 'Free; free statement of participation and a digital badge may be available',
    format: 'Downloadable PDF and other formats for offline study', offline: true, career: false,
    detail: 'Explore how engineers frame problems and use evidence to develop solutions. This is theory, not a hands-on trade qualification.'
  },
  {
    title: 'Learning to Teach Online', provider: 'UNSW Sydney · Coursera',
    url: 'https://www.coursera.org/learn/teach-online',
    fields: ['Education & social impact'], level: 'Beginner', time: 'About 1–3 months · flexible pace',
    cost: 'Course access and certificate options vary; check current terms on Coursera',
    format: 'Online; internet required', offline: false, career: true,
    detail: 'Develop practical strategies for teaching online, including learner engagement and digital lesson design.'
  },
  {
    title: 'Take your teaching online', provider: 'The Open University · OpenLearn',
    url: 'https://www.open.edu/openlearn/education-development/education/take-your-teaching-online/content-section-overview',
    fields: ['Education & social impact'], level: 'Introductory', time: '8 weeks · about 4 hours a week',
    cost: 'Free; free statement of participation and digital badge available',
    format: 'Downloadable PDF and other formats for offline study', offline: true, career: true,
    detail: 'Plan digital learning materials, choose teaching technologies and use accessible approaches to online teaching.'
  },
  {
    title: 'Introduction to making political and social change', provider: 'The Open University · OpenLearn',
    url: 'https://www.open.edu/openlearn/society-politics-law/introduction-making-political-and-social-change',
    fields: ['Education & social impact'], level: 'Introductory', time: 'Self-paced', cost: 'Free',
    format: 'Online learning materials', offline: false, career: false,
    detail: 'An introduction to civic participation, community action and ways to create social change.'
  }
];

function appendAssistantMessage(html) {
  const row = document.createElement('div');
  row.className = 'chat-message';
  const avatar = document.createElement('span');
  avatar.className = 'chat-avatar';
  avatar.setAttribute('aria-hidden', 'true');
  avatar.textContent = 'M';
  const bubble = document.createElement('div');
  bubble.className = 'chat-bubble';
  bubble.innerHTML = html;
  row.append(avatar, bubble);
  transcript.append(row);
  transcript.scrollTop = transcript.scrollHeight;
}

function appendUserMessage(message) {
  const row = document.createElement('div');
  row.className = 'chat-message chat-user';
  const bubble = document.createElement('div');
  bubble.className = 'chat-bubble';
  bubble.textContent = message;
  row.append(bubble);
  transcript.append(row);
  transcript.scrollTop = transcript.scrollHeight;
}

function showAssistant() {
  wizardView.hidden = true;
  assistantView.hidden = false;
  dialog.setAttribute('aria-labelledby', 'intake-title-results');
  transcript.replaceChildren();
  const interests = answers.interests || [];
  const chosen = interests.length ? interests.join(' and ') : 'a new area';
  const goalText = answers.goal === 'Move into a new profession' ? 'a possible career change' : 'learning for personal interest';
  const access = (answers.connectivity || []).join(' and ').toLowerCase();
  const budget = `${answers.budget.currency} ${new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(answers.budget.amount)}`;
  const ageNote = answers.age === 'Under 18' ? 'Because you are under 18, involve a parent, guardian or trusted adviser before enrolling or sharing personal details.' : '';
  const levelNote = `You’re currently at ${answers.education.toLowerCase()}`;
  const offlineOnly = answers.connectivity.includes('Offline only');
  const zeroBudget = answers.budget.amount === 0;
  const careerGoal = answers.goal === 'Move into a new profession';
  const accessNote = offlineOnly ? ' You selected offline-only access; the options below are limited to materials the provider says can be downloaded. Download them before going offline.' : ` You can study using ${access}.`;
  const budgetNote = zeroBudget ? ' You entered a zero monthly budget, so I have filtered out paid programs.' : ` Your stated monthly budget is ${budget}; confirm the current total price in your country, including certificates and exam fees.`;
  recommendedCourses = courseCatalog
    .filter((course) => !interests.length || course.fields.some((field) => interests.includes(field)))
    .filter((course) => !offlineOnly || course.offline)
    .filter((course) => !zeroBudget || course.cost.startsWith('Free'))
    .map((course) => ({
      ...course,
      score: (course.fields.some((field) => interests.includes(field)) ? 5 : 0) +
        (offlineOnly && course.offline ? 4 : 0) + (careerGoal && course.career ? 3 : 0) +
        (!careerGoal && !course.career ? 1 : 0) +
        (answers.education === 'Secondary school' && (course.level.startsWith('Introductory') || course.level.startsWith('Beginner')) ? 2 : 0) +
        (answers.education === 'Technical or vocational training' && (course.fields.includes('Trades & engineering') || course.career) ? 2 : 0) +
        (['Some college or university', 'Bachelor’s degree', 'Postgraduate degree'].includes(answers.education) && (course.level.includes('Intermediate') || course.career) ? 2 : 0)
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
  const cardsHtml = recommendedCourses.map((course, index) => `<article class="resource-card"><span class="resource-index">0${index + 1} · ${escapeHtml(course.provider)}</span><strong>${escapeHtml(course.title)}</strong><p>${escapeHtml(course.detail)}</p><p class="course-meta"><b>${escapeHtml(course.level)}</b> · ${escapeHtml(course.time)}<br><b>${escapeHtml(course.cost)}</b><br>${escapeHtml(course.format)}</p><a href="${escapeHtml(course.url)}" target="_blank" rel="noopener noreferrer">View this course</a></article>`).join('');
  const heading = answers.goal === 'Move into a new profession' ? 'A career change can start with small, connected steps.' : 'Curiosity is a good place to begin.';
  const listIntro = offlineOnly ? 'Here are specific downloadable options based on your interests.' : 'Here are specific courses and learning programs matched to your interests.';
  const noMatch = offlineOnly ? '<p>I do not have a verified downloadable option for that field in this small sample yet. If you can connect briefly, I can show online courses too.</p>' : '<p>I do not have a specific course for that combination in this sample catalogue yet. Try another interest to see a matched option.</p>';
  appendAssistantMessage(`<p><strong>${heading}</strong></p><p>${levelNote}. Your interests point toward ${escapeHtml(chosen)} and your goal is ${goalText}.${accessNote}${budgetNote}</p>${ageNote ? `<p>${escapeHtml(ageNote)}</p>` : ''}<p>${listIntro}</p>${cardsHtml ? `<div class="resource-list">${cardsHtml}</div>` : noMatch}<p class="catalog-note">This prototype uses a small hand-picked catalogue, not live AI search. Prices, availability and recognition can change; check the provider page before enrolling. Free introductory courses do not by themselves qualify you for a regulated profession.</p>`);
}

let recommendedCourses = [];

chatForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const message = chatInput.value.trim();
  if (!message) return;
  appendUserMessage(message);
  chatInput.value = '';
  const lower = message.toLowerCase();
  let response = recommendedCourses.length ? `I have shortlisted ${recommendedCourses[0].title} from ${recommendedCourses[0].provider}. ${recommendedCourses[0].detail}` : 'I do not have a matched course in the current sample catalogue yet. Try a different interest or connectivity option.';
  if (lower.includes('budget') || lower.includes('cost') || lower.includes('price')) {
    response = `Your stated monthly budget is ${answers.budget.currency} ${new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(answers.budget.amount)}. Check tuition, certificate fees and any exam costs on the provider’s current page before you commit.`;
  } else if (lower.includes('offline') || lower.includes('download')) {
    response = answers.connectivity.includes('Offline only') ? (recommendedCourses.length ? `${recommendedCourses[0].title} has downloadable materials. Download them before going offline; interactive activities may still need internet.` : 'I have no verified downloadable match for these answers yet. If you can connect briefly, I can show online resources too.') : 'Your selected courses are online. Check the provider page for downloads before relying on offline access.';
  } else if (lower.includes('career') || lower.includes('job') || lower.includes('profession')) {
    response = recommendedCourses.find((course) => course.career) ? `For a career path, start with ${recommendedCourses.find((course) => course.career).title}. Check prerequisites, practical projects, total fees and whether employers in your target country recognize the credential.` : 'The current matches are introductory learning, not job qualifications. For a new profession, check local entry requirements and whether employers recognize a course before paying for a certificate.';
  }
  window.setTimeout(() => appendAssistantMessage(`<p>${escapeHtml(response)}</p>`), 180);
});

document.querySelector('#start-over')?.addEventListener('click', () => {
  currentStep = 0;
  answers = {};
  assistantView.hidden = true;
  wizardView.hidden = false;
  dialog.setAttribute('aria-labelledby', 'intake-title');
  renderStep();
  questionSlot.querySelector('input')?.focus();
});
