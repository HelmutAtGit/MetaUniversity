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

function categoryForInterest(interest) {
  const map = {
    'Technology & data': 'technology and data skills',
    'Business & entrepreneurship': 'business and entrepreneurship',
    Health: 'health and wellbeing',
    'Creative arts & design': 'creative arts and design',
    'Trades & engineering': 'trades and engineering',
    'Education & social impact': 'education and social impact'
  };
  return map[interest] || 'career and personal development';
}

function queryLink(query, site) {
  const params = new URLSearchParams({ q: `site:${site} ${query}` });
  return `https://www.google.com/search?${params.toString()}`;
}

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
  const categories = interests.map(categoryForInterest);
  const chosen = categories.length ? categories.join(' and ') : 'a new area';
  const goalText = answers.goal === 'Move into a new profession' ? 'a possible career change' : 'learning for personal interest';
  const access = (answers.connectivity || []).join(' and ').toLowerCase();
  const budget = `${answers.budget.currency} ${new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(answers.budget.amount)}`;
  const ageNote = answers.age === 'Under 18' ? 'Because you are under 18, involve a parent, guardian or trusted adviser before enrolling or sharing personal details.' : '';
  const levelNote = `You’re currently at ${answers.education.toLowerCase()}`;
  const accessNote = answers.connectivity.includes('Offline only') ? ' You selected offline-only access, so check that materials can be downloaded or used without a connection.' : ` You can study using ${access}.`;
  const budgetNote = answers.budget.amount === 0 ? ' You entered a zero monthly budget, so begin by checking free learning materials and scholarships.' : ` Your stated monthly budget is ${budget}; compare the full price, including certificates and exam fees.`;
  const searchTerm = `${categories.length ? categories.join(' ') : 'beginner skills'} beginner course`.trim();
  const safeTerm = escapeHtml(searchTerm);
  const resourceCards = [
    { label: 'Search edX learning resources', domain: 'edx.org', detail: 'Open current search results on edX.' },
    { label: 'Search Coursera learning resources', domain: 'coursera.org', detail: 'Compare course topics and formats on Coursera.' },
    { label: 'Search OpenLearn materials', domain: 'open.edu/openlearn', detail: 'Look for open learning materials from The Open University.' }
  ];
  const cardsHtml = resourceCards.map((resource) => `<article class="resource-card"><strong>${resource.label}</strong><p>${resource.detail}</p><a href="${queryLink(searchTerm, resource.domain)}" target="_blank" rel="noopener noreferrer">Open live search</a></article>`).join('');
  const heading = answers.goal === 'Move into a new profession' ? 'A career change can start with small, connected steps.' : 'Curiosity is a good place to begin.';
  appendAssistantMessage(`<p><strong>${heading}</strong></p><p>${levelNote}. Your interests point toward ${escapeHtml(chosen)} and your goal is ${goalText}.${accessNote}${budgetNote}</p>${ageNote ? `<p>${escapeHtml(ageNote)}</p>` : ''}<p>Here are live web searches you can use to explore current course options. They open in a new tab; results, fees and availability are set by each provider. The search links include your selected topic only.</p><div class="resource-list">${cardsHtml}</div>`);
}

chatForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const message = chatInput.value.trim();
  if (!message) return;
  appendUserMessage(message);
  chatInput.value = '';
  const lower = message.toLowerCase();
  let response = 'This preview can use your answers to shape a search phrase. Open one of the provider searches above to see current resources.';
  if (lower.includes('budget') || lower.includes('cost') || lower.includes('price')) {
    response = `Your stated monthly budget is ${answers.budget.currency} ${new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(answers.budget.amount)}. Check tuition, certificate fees and any exam costs on the provider’s current page before you commit.`;
  } else if (lower.includes('offline') || lower.includes('download')) {
    response = answers.connectivity.includes('Offline only') ? 'You selected offline-only access. Look for downloadable lessons and confirm whether activities or assessments also work without a connection.' : 'You selected connected access. If offline study would help, include “downloadable” in your search and confirm availability with the provider.';
  } else if (lower.includes('career') || lower.includes('job') || lower.includes('profession')) {
    response = 'For a new profession, compare beginner courses by prerequisites, practical projects, time commitment and whether employers in your target field recognize the qualification.';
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
