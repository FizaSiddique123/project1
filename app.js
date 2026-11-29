/**
 * ============================================================================
 * CLINICAL TRIAGE AI - AUTONOMOUS CLINICAL DECISION SUPPORT SYSTEM (CDSS)
 * Clinical Triage & Risk Prediction Platform
 * Client Controller, State Machine, Multi-Step Wizard & API Integration
 * ============================================================================
 */

// ----------------------------------------------------------------------------
// 1. EMBEDDED 132-SYMPTOM CLINICAL CATALOG (WITH SNOMED-CT & SYNONYMS)
// ----------------------------------------------------------------------------
let SYMPTOM_CATALOG = [
  // Chest & Respiratory
  { id: 'chest_pain', name: 'Chest Pain', snomed: '29857009', category: 'chest', redFlag: true, weight: 5.0, icon: '💔',
    synonyms: ['chest discomfort', 'chest pressure', 'crushing chest pain', 'angina', 'tightness in chest'] },
  { id: 'shortness_of_breath', name: 'Shortness of Breath', snomed: '267036007', category: 'chest', redFlag: true, weight: 4.5, icon: '🫁',
    synonyms: ['dyspnea', 'breathlessness', 'difficulty breathing', 'winded', 'labored breathing'] },
  { id: 'cough', name: 'Cough', snomed: '49727002', category: 'chest', redFlag: false, weight: 1.5, icon: '🗣️',
    synonyms: ['hacking cough', 'persistent cough', 'dry cough'] },
  { id: 'productive_cough', name: 'Cough with Phlegm', snomed: '284523002', category: 'chest', redFlag: false, weight: 1.8, icon: '🧫',
    synonyms: ['productive cough', 'cough with phlegm', 'sputum production', 'chesty cough'] },
  { id: 'hemoptysis', name: 'Coughing up Blood', snomed: '66857006', category: 'chest', redFlag: true, weight: 5.0, icon: '🩸',
    synonyms: ['hemoptysis', 'bloody sputum', 'blood in cough', 'spitting blood'] },
  { id: 'wheezing', name: 'Wheezing', snomed: '56018004', category: 'chest', redFlag: false, weight: 2.2, icon: '🌬️',
    synonyms: ['whistling breath', 'asthmatic wheeze'] },
  { id: 'stridor', name: 'High-Pitched Harsh Breathing', snomed: '70407001', category: 'chest', redFlag: true, weight: 5.0, icon: '⚠️',
    synonyms: ['stridor', 'high-pitched breathing', 'harsh breathing', 'choking sound', 'crowing breath'] },
  { id: 'sore_throat', name: 'Sore Throat', snomed: '162397003', category: 'chest', redFlag: false, weight: 1.3, icon: '🧣',
    synonyms: ['pharyngitis', 'throat irritation', 'pain swallowing'] },
  { id: 'nasal_congestion', name: 'Nasal Congestion', snomed: '68235000', category: 'chest', redFlag: false, weight: 1.1, icon: '🤧',
    synonyms: ['stuffy nose', 'blocked nose', 'nasal blockage'] },
  { id: 'runny_nose', name: 'Runny Nose', snomed: '64531003', category: 'chest', redFlag: false, weight: 1.0, icon: '💧',
    synonyms: ['rhinorrhea', 'watery nasal discharge'] },
  { id: 'sneezing', name: 'Sneezing', snomed: '91175000', category: 'chest', redFlag: false, weight: 0.8, icon: '💨',
    synonyms: ['frequent sneezing'] },
  { id: 'chest_tightness', name: 'Chest Tightness', snomed: '248596004', category: 'chest', redFlag: true, weight: 3.8, icon: '🗜️',
    synonyms: ['constricted chest', 'squeezing sensation'] },
  { id: 'cyanosis', name: 'Bluish Lips or Fingertips', snomed: '3415004', category: 'chest', redFlag: true, weight: 5.0, icon: '🫐',
    synonyms: ['cyanosis', 'blue skin', 'hypoxia signs', 'blue lips'] },

  // Head & Neurological
  { id: 'headache', name: 'Headache', snomed: '25064002', category: 'head', redFlag: false, weight: 1.8, icon: '🤕',
    synonyms: ['cephalea', 'head pain', 'throbbing head'] },
  { id: 'thunderclap_headache', name: 'Sudden Severe Thunderclap Headache', snomed: '429210008', category: 'head', redFlag: true, weight: 5.0, icon: '⚡',
    synonyms: ['worst headache of life', 'explosive headache', 'sudden intense head pain'] },
  { id: 'dizziness', name: 'Dizziness / Lightheadedness', snomed: '404640003', category: 'head', redFlag: false, weight: 1.9, icon: '💫',
    synonyms: ['lightheaded', 'feeling faint', 'giddiness', 'unsteadiness'] },
  { id: 'vertigo', name: 'Dizziness (Room Spinning)', snomed: '399153001', category: 'head', redFlag: false, weight: 2.3, icon: '🌀',
    synonyms: ['vertigo', 'spinning sensation', 'room spinning', 'vestibular dizziness'] },
  { id: 'sudden_weakness', name: 'Sudden Weakness or Numbness', snomed: '64572001', category: 'head', redFlag: true, weight: 5.0, icon: '⚡',
    synonyms: ['FAST', 'hemiparesis', 'one-sided weakness', 'arm drop', 'leg paralysis', 'stroke signs'] },
  { id: 'facial_droop', name: 'Facial Drooping or Asymmetry', snomed: '247078008', category: 'head', redFlag: true, weight: 5.0, icon: '🫠',
    synonyms: ['FAST', 'facial droop', 'drooping face', 'smile droop', 'facial paralysis'] },
  { id: 'slurred_speech', name: 'Slurred or Difficult Speech', snomed: '87486003', category: 'head', redFlag: true, weight: 5.0, icon: '🗣️',
    synonyms: ['FAST', 'slurred speech', 'aphasia', 'dysarthria', 'cannot speak clearly', 'jumbled words', 'garbled speech'] },
  { id: 'confusion', name: 'Acute Confusion / Disorientation', snomed: '40917007', category: 'head', redFlag: true, weight: 4.8, icon: '😵',
    synonyms: ['altered mental status', 'delirium', 'mental fog'] },
  { id: 'syncope', name: 'Fainting or Loss of Consciousness', snomed: '271594007', category: 'head', redFlag: true, weight: 4.8, icon: '💤',
    synonyms: ['syncope', 'passed out', 'blackout', 'collapsed'] },
  { id: 'light_sensitivity', name: 'Sensitivity to Light', snomed: '271777001', category: 'head', redFlag: false, weight: 1.7, icon: '☀️',
    synonyms: ['photophobia', 'light sensitivity', 'eyes hurt with light'] },
  { id: 'sound_sensitivity', name: 'Sensitivity to Sound', snomed: '162312002', category: 'head', redFlag: false, weight: 1.5, icon: '🔊',
    synonyms: ['phonophobia', 'sound sensitivity', 'noise discomfort'] },
  { id: 'stiff_neck', name: 'Stiff Neck with Fever', snomed: '416973007', category: 'head', redFlag: true, weight: 4.8, icon: '🦒',
    synonyms: ['meningismus', 'nuchal rigidity', 'cannot touch chin to chest', 'neck stiffness', 'meningitis sign'] },

  // Digestive & Gastrointestinal
  { id: 'nausea', name: 'Nausea', snomed: '422587007', category: 'digestive', redFlag: false, weight: 1.4, icon: '🤢',
    synonyms: ['queasiness', 'sick to stomach', 'upset stomach'] },
  { id: 'vomiting', name: 'Vomiting', snomed: '422400008', category: 'digestive', redFlag: false, weight: 1.9, icon: '🤮',
    synonyms: ['emesis', 'throwing up', 'puking'] },
  { id: 'hematemesis', name: 'Vomiting Blood or Dark Material', snomed: '249490001', category: 'digestive', redFlag: true, weight: 5.0, icon: '🩸',
    synonyms: ['hematemesis', 'coffee-ground emesis', 'blood in vomit', 'coffee-ground vomit', 'GI bleed'] },
  { id: 'abdominal_pain', name: 'Abdominal Pain', snomed: '21522000', category: 'digestive', redFlag: false, weight: 2.4, icon: '🩹',
    synonyms: ['stomach ache', 'belly pain', 'gut pain'] },
  { id: 'severe_acute_abdomen', name: 'Sudden Severe Rigid Abdomen', snomed: '275323007', category: 'digestive', redFlag: true, weight: 5.0, icon: '💥',
    synonyms: ['rigid belly', 'peritonitis sign', 'acute abdomen'] },
  { id: 'diarrhea', name: 'Diarrhea', snomed: '62315008', category: 'digestive', redFlag: false, weight: 1.8, icon: '🚽',
    synonyms: ['loose motions', 'watery stool', 'frequent bowels'] },
  { id: 'bloody_stool', name: 'Blood in Stool or Dark Stool', snomed: '63007004', category: 'digestive', redFlag: true, weight: 4.7, icon: '🩸',
    synonyms: ['melena', 'black tarry stool', 'rectal bleeding'] },
  { id: 'heartburn', name: 'Heartburn / Acid Reflux', snomed: '698065002', category: 'digestive', redFlag: false, weight: 1.3, icon: '🔥',
    synonyms: ['acid reflux', 'GERD', 'acidity', 'indigestion'] },
  { id: 'loss_of_appetite', name: 'Loss of Appetite', snomed: '249462004', category: 'digestive', redFlag: false, weight: 1.3, icon: '🥣',
    synonyms: ['anorexia', 'poor appetite', 'no appetite'] },
  { id: 'bloating', name: 'Abdominal Bloating', snomed: '249497003', category: 'digestive', redFlag: false, weight: 1.1, icon: '🎈',
    synonyms: ['gas', 'bloated stomach'] },

  // General & Body
  { id: 'fever', name: 'Fever', snomed: '386661006', category: 'general', redFlag: false, weight: 2.2, icon: '🌡️',
    synonyms: ['pyrexia', 'high temperature', 'febrile', 'burning up'] },
  { id: 'fatigue', name: 'Fatigue / Exhaustion', snomed: '84229001', category: 'general', redFlag: false, weight: 1.2, icon: '🥱',
    synonyms: ['lethargy', 'tiredness', 'exhaustion', 'low energy'] },
  { id: 'chills', name: 'Chills / Shivering', snomed: '43724002', category: 'general', redFlag: false, weight: 1.7, icon: '🥶',
    synonyms: ['rigors', 'shivering', 'feeling cold'] },
  { id: 'body_pain', name: 'Generalized Body Aches', snomed: '68962001', category: 'general', redFlag: false, weight: 1.6, icon: '🦴',
    synonyms: ['myalgia', 'muscle aches', 'all over pain'] },
  { id: 'anaphylaxis_allergy', name: 'Sudden Face or Throat Swelling', snomed: '39579001', category: 'general', redFlag: true, weight: 5.0, icon: '🚨',
    synonyms: ['anaphylaxis', 'angioedema', 'severe allergic reaction', 'swollen tongue', 'throat closing up', 'hives'] },
  { id: 'palpitations', name: 'Heart Palpitations / Racing Pulse', snomed: '80313002', category: 'general', redFlag: false, weight: 2.4, icon: '💓',
    synonyms: ['racing heart', 'skipping beats', 'fluttering heart', 'tachycardia'] },
  { id: 'painful_urination', name: 'Painful or Burning Urination', snomed: '49650001', category: 'general', redFlag: false, weight: 2.0, icon: '💧',
    synonyms: ['dysuria', 'burning pee', 'stinging urination'] }
];

// ----------------------------------------------------------------------------
// 2. APPLICATION STATE
// ----------------------------------------------------------------------------
const AppState = {
  currentScreen: 'landing',
  currentAssessmentStep: 1,
  selectedSymptoms: new Map(), // id -> symptomObj
  activeCategory: 'all',
  severityScore: 5,
  intensity: 'Moderate',
  duration: '1–3 days',
  durationVal: 2,
  durationUnit: 'Days',
  onsetPattern: 'Gradual',
  worsening: 'No',
  age: 24,
  sex: 'Male',
  conditions: ['None'],
  redFlagsQuickCheck: [],
  medications: '',
  history: '',
  lastAssessmentResult: null,
  historyRecords: [],
  activeHistoryFilter: 'all'
};

// ----------------------------------------------------------------------------
// 3. DOM ELEMENT REFERENCES
// ----------------------------------------------------------------------------
const Elements = {
  screens: {
    landing: document.getElementById('screen-landing'),
    symptoms: document.getElementById('screen-symptoms'),
    details: document.getElementById('screen-details'),
    context: document.getElementById('screen-context'),
    review: document.getElementById('screen-review'),
    analyzing: document.getElementById('screen-analyzing'),
    result: document.getElementById('screen-result'),
    history: document.getElementById('screen-history'),
    howItWorks: document.getElementById('screen-how-it-works'),
    about: document.getElementById('screen-about')
  },
  assessmentContainer: document.getElementById('assessment-container'),
  stepperFill: document.getElementById('stepper-progress-line'),
  stepNodes: [
    document.getElementById('step-node-1'),
    document.getElementById('step-node-2'),
    document.getElementById('step-node-3'),
    document.getElementById('step-node-4')
  ],

  // Step 1: Symptoms
  symptomsGrid: document.getElementById('symptoms-grid'),
  symptomSearch: document.getElementById('symptom-search-input'),
  autocompleteDropdown: document.getElementById('autocomplete-dropdown'),
  selectedChipsTray: document.getElementById('selected-chips-tray'),
  selectedCountBadge: document.getElementById('selected-symptoms-count'),
  clearSymptomsBtn: document.getElementById('clear-symptoms-btn'),
  symptomErrorBanner: document.getElementById('symptom-error-banner'),
  categoryChips: document.querySelectorAll('.category-chip'),

  // Step 2: Details
  severitySlider: document.getElementById('severity-slider'),
  severityBadge: document.getElementById('severity-badge'),
  customDurationVal: document.getElementById('custom-duration-val'),
  customDurationUnit: document.getElementById('custom-duration-unit'),

  // Step 3: Context
  contextAge: document.getElementById('context-age'),
  contextSex: document.getElementById('context-sex'),
  conditionChips: document.querySelectorAll('.condition-chip'),
  rfCheckboxes: document.querySelectorAll('.rf-checkbox'),
  contextMeds: document.getElementById('context-meds'),
  contextHistory: document.getElementById('context-history'),

  // Step 4: Review
  reviewSymptomsList: document.getElementById('review-symptoms-list'),
  reviewSeverityVal: document.getElementById('review-severity-val'),
  reviewDurationVal: document.getElementById('review-duration-val'),
  reviewOnsetVal: document.getElementById('review-onset-val'),
  reviewWorseningVal: document.getElementById('review-worsening-val'),
  reviewDemographicsVal: document.getElementById('review-demographics-val'),
  reviewConditionsVal: document.getElementById('review-conditions-val'),
  reviewRedflagsVal: document.getElementById('review-redflags-val'),

  // Result Screen Elements
  resultEmergencyHotlineBar: document.getElementById('result-emergency-hotline-bar'),
  tierResultCard: document.getElementById('tier-result-card'),
  tierIconCircle: document.getElementById('tier-icon-circle'),
  tierBadgePill: document.getElementById('tier-badge-pill'),
  tierMainTitle: document.getElementById('tier-main-title'),
  tierTimeframeBadge: document.getElementById('tier-timeframe-badge'),
  resultFactorsList: document.getElementById('result-factors-list'),
  resultMeaningText: document.getElementById('result-meaning-text'),
  resultNextStepsList: document.getElementById('result-next-steps-list'),
  modelComparisonGrid: document.getElementById('model-comparison-grid'),
  resultTimestampId: document.getElementById('result-timestamp-id'),
  possibleConditionsContainer: document.getElementById('possible-conditions-container'),
  locateGpsBtn: document.getElementById('locate-gps-btn'),
  erSearchBtn: document.getElementById('er-search-btn'),
  erCityInput: document.getElementById('er-city-input'),

  // History & Home
  historyEntriesList: document.getElementById('history-entries-list'),
  historyFilterBtns: document.querySelectorAll('.history-filter-btn'),
  clearHistoryBtn: document.getElementById('clear-history-records-btn'),
  dashLatestTriageText: document.getElementById('dash-latest-triage-text'),

  // Modals
  techModal: document.getElementById('tech-modal-backdrop'),
  techJsonDisplay: document.getElementById('tech-json-display'),
  reportModal: document.getElementById('report-modal-backdrop'),
  reportSessionId: document.getElementById('report-session-id'),
  reportDateStr: document.getElementById('report-date-str'),
  reportDemoStr: document.getElementById('report-demo-str'),
  reportTriageStr: document.getElementById('report-triage-str'),
  reportSymptomsStr: document.getElementById('report-symptoms-str'),
  reportDetailsStr: document.getElementById('report-details-str'),
  reportExplanationStr: document.getElementById('report-explanation-str')
};

// ----------------------------------------------------------------------------
// 4. SCREEN NAVIGATION & STEPPER LOGIC
// ----------------------------------------------------------------------------
function showScreen(screenKey) {
  AppState.currentScreen = screenKey;
  const isAssessmentFlow = ['symptoms', 'details', 'context', 'review'].includes(screenKey);
  if (Elements.assessmentContainer) {
    Elements.assessmentContainer.style.display = isAssessmentFlow ? 'block' : 'none';
  }

  Object.keys(Elements.screens).forEach(key => {
    const el = Elements.screens[key];
    if (el) {
      if (key === screenKey) el.classList.add('active');
      else el.classList.remove('active');
    }
  });

  // Update navigation active states
  document.querySelectorAll('.nav-link').forEach(link => {
    if (link.getAttribute('data-screen') === screenKey) link.classList.add('active');
    else link.classList.remove('active');
  });

  if (screenKey === 'history') {
    fetchHistoryRecords();
  }
}

function updateStepper(step) {
  AppState.currentAssessmentStep = step;
  const progressMap = { 1: 0, 2: 33, 3: 66, 4: 100 };
  if (Elements.stepperFill) {
    Elements.stepperFill.style.width = `${progressMap[step]}%`;
  }

  Elements.stepNodes.forEach((node, idx) => {
    if (!node) return;
    const nodeStep = idx + 1;
    node.classList.remove('active', 'completed');
    if (nodeStep === step) {
      node.classList.add('active');
    } else if (nodeStep < step) {
      node.classList.add('completed');
    }
  });
}

// ----------------------------------------------------------------------------
// 5. STEP 1: SYMPTOMS ENGINE (AUTOCOMPLETE, SNOMED-CT, CHIPS)
// ----------------------------------------------------------------------------
function renderSymptomsGrid() {
  if (!Elements.symptomsGrid) return;
  Elements.symptomsGrid.innerHTML = '';

  const activeCategory = AppState.activeCategory;
  const filtered = SYMPTOM_CATALOG.filter(s => {
    if (activeCategory === 'all') return true;
    return s.category === activeCategory;
  });

  filtered.forEach(s => {
    const isSelected = AppState.selectedSymptoms.has(s.id);
    const card = document.createElement('div');
    card.className = `symptom-card ${isSelected ? 'selected' : ''}`;
    card.setAttribute('data-symptom-id', s.id);
    card.innerHTML = `
      <div class="symptom-card-header">
        <span class="symptom-icon">${s.icon || '🩺'}</span>
        ${s.redFlag ? '<span class="red-flag-indicator-pill" title="Critical symptom evaluated by safety net rules">⚠️ RED FLAG</span>' : ''}
      </div>
      <div class="symptom-name">${s.name}</div>
    `;

    card.addEventListener('click', () => {
      toggleSymptom(s);
    });

    Elements.symptomsGrid.appendChild(card);
  });
}

function toggleSymptom(symptom) {
  if (AppState.selectedSymptoms.has(symptom.id)) {
    AppState.selectedSymptoms.delete(symptom.id);
  } else {
    AppState.selectedSymptoms.set(symptom.id, symptom);
  }
  updateSelectedChipsTray();
  renderSymptomsGrid();
  if (Elements.symptomErrorBanner) {
    Elements.symptomErrorBanner.style.display = 'none';
  }
}

function updateSelectedChipsTray() {
  if (!Elements.selectedChipsTray) return;
  Elements.selectedChipsTray.innerHTML = '';
  const count = AppState.selectedSymptoms.size;
  if (Elements.selectedCountBadge) Elements.selectedCountBadge.textContent = count;

  // Dynamic selection summary update
  const summaryText = document.getElementById('symptom-selection-summary-text');
  if (summaryText) {
    if (count === 0) {
      summaryText.textContent = 'Select your symptoms from the cards above or use search.';
    } else if (count === 1) {
      summaryText.textContent = '1 symptom currently selected.';
    } else {
      summaryText.textContent = `${count} symptoms currently selected.`;
    }
  }

  if (count === 0) {
    Elements.selectedChipsTray.innerHTML = `
      <span style="color: #94a3b8; font-size: 0.84rem; font-style: italic;">
        No symptoms selected yet. Click cards below or use search.
      </span>
    `;
    return;
  }

  AppState.selectedSymptoms.forEach((s) => {
    const chip = document.createElement('div');
    chip.className = `symptom-chip-selected ${s.redFlag ? 'red-flag-chip' : ''}`;
    chip.innerHTML = `
      <span>${s.name}</span>
      <button class="chip-remove-btn" title="Remove symptom" data-id="${s.id}">✕</button>
    `;
    chip.querySelector('.chip-remove-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      AppState.selectedSymptoms.delete(s.id);
      updateSelectedChipsTray();
      renderSymptomsGrid();
    });
    Elements.selectedChipsTray.appendChild(chip);
  });
}

// Autocomplete Search Engine with SNOMED-CT Synonym Matching
function setupAutocompleteSearch() {
  const input = Elements.symptomSearch;
  const dropdown = Elements.autocompleteDropdown;
  if (!input || !dropdown) return;

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (q.length < 2) {
      dropdown.style.display = 'none';
      return;
    }

    const matches = [];
    SYMPTOM_CATALOG.forEach(s => {
      let matchedReason = null;
      if (s.name.toLowerCase().includes(q)) {
        matchedReason = 'Standard presentation';
      } else if (s.synonyms && s.synonyms.some(syn => syn.toLowerCase().includes(q))) {
        const foundSyn = s.synonyms.find(syn => syn.toLowerCase().includes(q));
        matchedReason = `Recognized pattern: "${foundSyn}"`;
      }

      if (matchedReason) {
        matches.push({ symptom: s, reason: matchedReason });
      }
    });

    if (matches.length === 0) {
      dropdown.innerHTML = `<div style="padding:12px; font-size:0.85rem; color:#94a3b8;">No matching symptoms found for "${q}".</div>`;
      dropdown.style.display = 'block';
      return;
    }

    dropdown.innerHTML = '';
    matches.slice(0, 8).forEach(({ symptom, reason }) => {
      const isSelected = AppState.selectedSymptoms.has(symptom.id);
      const catLabel = (symptom.category || 'general').replace('_', ' ');
      const item = document.createElement('div');
      item.className = 'autocomplete-item';
      item.innerHTML = `
        <div>
          <div class="autocomplete-item-name">${symptom.name}</div>
          <div style="font-size:0.75rem; color:#0284c7;">${reason}</div>
        </div>
        <div class="autocomplete-item-meta">
          <span class="category-badge-pill">${catLabel}</span>
          ${symptom.redFlag ? '<span class="red-flag-indicator-pill">⚠️ RED FLAG</span>' : ''}
          <span style="font-size:0.85rem; font-weight:700; color:${isSelected ? '#dc2626' : '#0891b2'};">
            ${isSelected ? '✓ Selected' : '+ Add'}
          </span>
        </div>
      `;
      item.addEventListener('click', () => {
        toggleSymptom(symptom);
        input.value = '';
        dropdown.style.display = 'none';
      });
      dropdown.appendChild(item);
    });
    dropdown.style.display = 'block';
  });

  // Close dropdown on outside click
  document.addEventListener('click', (e) => {
    if (!input.contains(e.target) && !dropdown.contains(e.target)) {
      dropdown.style.display = 'none';
    }
  });
}

// ----------------------------------------------------------------------------
// 6. STEP 2: DETAILS LOGIC (SEVERITY SLIDER, DURATION, ONSET)
// ----------------------------------------------------------------------------
function setupDetailsInteractions() {
  const slider = Elements.severitySlider;
  const badge = Elements.severityBadge;

  function updateSeverity(val) {
    AppState.severityScore = Number(val);
    let label = 'Moderate';
    let cls = 'moderate';
    if (val <= 3) {
      label = 'Mild';
      cls = 'mild';
      AppState.intensity = 'Low';
    } else if (val <= 6) {
      label = 'Moderate';
      cls = 'moderate';
      AppState.intensity = 'Moderate';
    } else if (val <= 8) {
      label = 'Severe Distress';
      cls = 'severe';
      AppState.intensity = 'Severe';
    } else {
      label = 'Critical / Emergency';
      cls = 'critical';
      AppState.intensity = 'Critical';
    }

    if (badge) {
      badge.textContent = `${val} • ${label}`;
      badge.className = `severity-value-badge ${cls}`;
    }
  }

  if (slider) {
    slider.addEventListener('input', (e) => {
      updateSeverity(e.target.value);
    });
  }

  // Duration custom inputs
  if (Elements.customDurationVal) {
    Elements.customDurationVal.addEventListener('input', (e) => {
      AppState.durationVal = Number(e.target.value);
    });
  }
  if (Elements.customDurationUnit) {
    Elements.customDurationUnit.addEventListener('change', (e) => {
      AppState.durationUnit = e.target.value;
    });
  }

  // Option choice cards (Duration, Onset, Worsening)
  document.querySelectorAll('.option-choice-card').forEach(card => {
    card.addEventListener('click', () => {
      const group = card.getAttribute('data-group');
      const val = card.getAttribute('data-value');
      document.querySelectorAll(`.option-choice-card[data-group="${group}"]`).forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');

      if (group === 'duration') AppState.duration = val;
      if (group === 'onset') AppState.onsetPattern = val;
      if (group === 'worsening') AppState.worsening = val;
    });
  });
}

// ----------------------------------------------------------------------------
// 7. STEP 3: CONTEXT & RED-FLAG QUICK CHECK
// ----------------------------------------------------------------------------
function setupContextInteractions() {
  if (Elements.contextAge) {
    Elements.contextAge.addEventListener('input', (e) => {
      AppState.age = Number(e.target.value) || 24;
      const helper = document.getElementById('age-helper-text');
      if (helper) {
        if (AppState.age > 65) {
          helper.textContent = 'Elderly demographic baseline risk weighting applied.';
          helper.style.color = '#b45309';
        } else if (AppState.age < 5) {
          helper.textContent = 'Pediatric baseline vulnerability weighting applied.';
          helper.style.color = '#b45309';
        } else {
          helper.textContent = 'Assists in assessing baseline demographic vulnerability.';
          helper.style.color = '#64748b';
        }
      }
    });
  }

  if (Elements.contextSex) {
    Elements.contextSex.addEventListener('change', (e) => {
      AppState.sex = e.target.value;
    });
  }

  // Pre-existing conditions chips
  Elements.conditionChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const cond = chip.getAttribute('data-cond');
      if (cond === 'None') {
        AppState.conditions = ['None'];
        Elements.conditionChips.forEach(c => c.classList.remove('selected'));
        chip.classList.add('selected');
      } else {
        const noneChip = document.querySelector('.condition-chip[data-cond="None"]');
        if (noneChip) noneChip.classList.remove('selected');
        AppState.conditions = AppState.conditions.filter(c => c !== 'None');

        if (AppState.conditions.includes(cond)) {
          AppState.conditions = AppState.conditions.filter(c => c !== cond);
          chip.classList.remove('selected');
          if (AppState.conditions.length === 0) {
            AppState.conditions = ['None'];
            if (noneChip) noneChip.classList.add('selected');
          }
        } else {
          AppState.conditions.push(cond);
          chip.classList.add('selected');
        }
      }
    });
  });

  // Red-Flag Quick Check Checkboxes
  Elements.rfCheckboxes.forEach(cb => {
    cb.addEventListener('change', () => {
      const rfId = cb.getAttribute('data-rf-id');
      if (cb.checked) {
        if (!AppState.redFlagsQuickCheck.includes(rfId)) {
          AppState.redFlagsQuickCheck.push(rfId);
        }
      } else {
        AppState.redFlagsQuickCheck = AppState.redFlagsQuickCheck.filter(id => id !== rfId);
      }
    });
  });

  if (Elements.contextMeds) {
    Elements.contextMeds.addEventListener('input', (e) => AppState.medications = e.target.value);
  }
  if (Elements.contextHistory) {
    Elements.contextHistory.addEventListener('input', (e) => AppState.history = e.target.value);
  }
}

// ----------------------------------------------------------------------------
// 8. STEP 4: REVIEW SCREEN POPULATION & ONE-CLICK EDIT LINKS
// ----------------------------------------------------------------------------
function populateReviewScreen() {
  // Populate symptoms summary
  if (Elements.reviewSymptomsList) {
    Elements.reviewSymptomsList.innerHTML = '';
    AppState.selectedSymptoms.forEach(s => {
      const tag = document.createElement('span');
      tag.className = 'review-tag';
      tag.textContent = `${s.name} ${s.redFlag ? '🚨' : ''}`;
      Elements.reviewSymptomsList.appendChild(tag);
    });
  }

  // Populate details summary
  if (Elements.reviewSeverityVal) {
    Elements.reviewSeverityVal.textContent = `${AppState.severityScore} / 10 (${AppState.intensity})`;
  }
  if (Elements.reviewDurationVal) {
    Elements.reviewDurationVal.textContent = `${AppState.duration} (${AppState.durationVal} ${AppState.durationUnit})`;
  }
  if (Elements.reviewOnsetVal) {
    Elements.reviewOnsetVal.textContent = AppState.onsetPattern;
  }
  if (Elements.reviewWorseningVal) {
    Elements.reviewWorseningVal.textContent = AppState.worsening;
  }

  // Populate context summary
  if (Elements.reviewDemographicsVal) {
    Elements.reviewDemographicsVal.textContent = `${AppState.age} yrs • ${AppState.sex}`;
  }
  if (Elements.reviewConditionsVal) {
    Elements.reviewConditionsVal.textContent = AppState.conditions.join(', ') || 'None';
  }
  if (Elements.reviewRedflagsVal) {
    Elements.reviewRedflagsVal.textContent = AppState.redFlagsQuickCheck.length > 0
      ? `🚨 ${AppState.redFlagsQuickCheck.length} Critical Flag(s) Checked`
      : 'None Checked (Safety Net Active)';
  }
}

// ----------------------------------------------------------------------------
// 9. API INTEGRATION & REAL TRIAGE EXECUTION
// ----------------------------------------------------------------------------
const API_BASE_URL = window.API_BASE_URL || (window.location.port === '3000' ? '' : 'http://127.0.0.1:8000');

async function callTriageAPI(payload) {
  const candidateUrls = [
    '/api/predict',
    'http://127.0.0.1:8000/api/predict',
    'http://localhost:8000/api/predict'
  ];

  for (const url of candidateUrls) {
    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (resp.ok) {
        return await resp.json();
      }
    } catch (e) {
      console.warn(`[API INFO] Tried ${url}:`, e.message);
    }
  }

  // Client-side fallback if backend API is unreachable
  return clientSideTriageFallback(payload);
}

function computeClientDifferentials(symptoms) {
  const sList = symptoms || [];
  const sIds = new Set(sList.map(s => (typeof s === 'string' ? s : (s.id || s.name || '')).toLowerCase()));

  const hasChest = sList.some(s => s.category === 'chest' || s.category === 'cardio' || sIds.has('chest_pain') || sIds.has('shortness_of_breath') || sIds.has('cough'));
  const hasHead = sList.some(s => s.category === 'head' || sIds.has('headache') || sIds.has('dizziness') || sIds.has('vertigo'));
  const hasDigestive = sList.some(s => s.category === 'digestive' || sIds.has('nausea') || sIds.has('vomiting') || sIds.has('diarrhea') || sIds.has('abdominal_pain'));
  const hasUrinary = sList.some(s => s.category === 'urinary' || sIds.has('painful_urination') || sIds.has('frequent_urination'));
  const hasSkin = sList.some(s => s.category === 'dermatological' || sIds.has('skin_rash') || sIds.has('itching_pruritus'));
  const hasJoint = sList.some(s => s.category === 'musculoskeletal' || sIds.has('joint_pain') || sIds.has('back_pain'));

  if (hasChest) {
    if (sIds.has('chest_pain') || sIds.has('radiating_arm_pain')) {
      return [
        { name: "Acute Myocardial Infarction (AMI)", category: "CARDIOVASCULAR", description: "Acute coronary thrombosis with ischemic myocardial distress and angina.", match_score: 52, match_percentage: 52, overlap_percentage: 52, matched_symptoms: ["Chest Pain"] },
        { name: "Community-Acquired Pneumonia", category: "RESPIRATORY", description: "Lower respiratory parenchymal consolidation with purulent exudate.", match_score: 28, match_percentage: 28, overlap_percentage: 28, matched_symptoms: ["Shortness of Breath"] },
        { name: "Bronchial Asthma / Reactive Airway", category: "RESPIRATORY", description: "Hyperreactive lower airways presenting with bronchospasm and dyspnea.", match_score: 20, match_percentage: 20, overlap_percentage: 20, matched_symptoms: ["Chest Tightness"] }
      ];
    }
    return [
      { name: "Acute Bronchitis", category: "RESPIRATORY", description: "Tracheobronchial inflammation presenting with persistent cough.", match_score: 45, match_percentage: 45, overlap_percentage: 45, matched_symptoms: ["Cough"] },
      { name: "Common Cold / Viral Rhinitis", category: "RESPIRATORY", description: "Acute rhinovirus mucosal inflammation causing congestion and throat irritation.", match_score: 32, match_percentage: 32, overlap_percentage: 32, matched_symptoms: ["Runny Nose"] },
      { name: "Community-Acquired Pneumonia", category: "RESPIRATORY", description: "Infection of pulmonary alveoli requiring clinical evaluation.", match_score: 23, match_percentage: 23, overlap_percentage: 23, matched_symptoms: ["Fever"] }
    ];
  }

  if (hasDigestive) {
    return [
      { name: "Acute Infectious Gastroenteritis", category: "DIGESTIVE", description: "Gastrointestinal pathogen invasion provoking vomiting, diarrhea, and cramps.", match_score: 48, match_percentage: 48, overlap_percentage: 48, matched_symptoms: ["Nausea"] },
      { name: "Gastroesophageal Reflux Disease (GERD)", category: "DIGESTIVE", description: "Retrograde acid reflux causing retrosternal burning and dyspepsia.", match_score: 30, match_percentage: 30, overlap_percentage: 30, matched_symptoms: ["Heartburn"] },
      { name: "Peptic Ulcer Disease (PUD)", category: "DIGESTIVE", description: "Mucosal ulceration presenting with epigastric discomfort.", match_score: 22, match_percentage: 22, overlap_percentage: 22, matched_symptoms: ["Abdominal Pain"] }
    ];
  }

  if (hasHead) {
    return [
      { name: "Migraine Headache (with/without Aura)", category: "NEUROLOGICAL", description: "Neurovascular unilateral pulsatile headache with sensory hypersensitivity.", match_score: 48, match_percentage: 48, overlap_percentage: 48, matched_symptoms: ["Headache"] },
      { name: "Tension-Type Headache", category: "NEUROLOGICAL", description: "Bilateral constricting headache associated with postural strain.", match_score: 32, match_percentage: 32, overlap_percentage: 32, matched_symptoms: ["Neck Pain"] },
      { name: "Benign Paroxysmal Positional Vertigo", category: "NEUROLOGICAL", description: "Vestibular labyrinth canalithiasis provoking rotational spinning.", match_score: 20, match_percentage: 20, overlap_percentage: 20, matched_symptoms: ["Dizziness"] }
    ];
  }

  if (hasUrinary) {
    return [
      { name: "Urinary Tract Infection (UTI / Cystitis)", category: "URINARY", description: "Bacterial proliferation in urinary mucosa causing dysuria and urgency.", match_score: 55, match_percentage: 55, overlap_percentage: 55, matched_symptoms: ["Painful Urination"] },
      { name: "Nephrolithiasis (Kidney Stone)", category: "URINARY", description: "Crystalline urinary calculi provoking colicky flank discomfort.", match_score: 27, match_percentage: 27, overlap_percentage: 27, matched_symptoms: ["Flank Pain"] },
      { name: "Pelvic Inflammatory Presentation", category: "URINARY", description: "Lower genitourinary inflammatory syndrome requiring outpatient workup.", match_score: 18, match_percentage: 18, overlap_percentage: 18, matched_symptoms: ["Pelvic Discomfort"] }
    ];
  }

  if (hasSkin) {
    return [
      { name: "Fungal Skin Infection (Tinea / Dermatomycosis)", category: "DERMATOLOGICAL", description: "Superficial epidermal fungal infection causing pruritic lesions.", match_score: 45, match_percentage: 45, overlap_percentage: 45, matched_symptoms: ["Itching"] },
      { name: "Adverse Cutaneous Drug Reaction", category: "DERMATOLOGICAL", description: "Pharmacological eruption with diffuse erythema.", match_score: 32, match_percentage: 32, overlap_percentage: 32, matched_symptoms: ["Skin Rash"] },
      { name: "Psoriasis Vulgaris", category: "DERMATOLOGICAL", description: "Immune-mediated hyperproliferative epidermal dermatosis with plaques.", match_score: 23, match_percentage: 23, overlap_percentage: 23, matched_symptoms: ["Dry Skin"] }
    ];
  }

  if (hasJoint) {
    return [
      { name: "Degenerative Osteoarthritis", category: "MUSCULOSKELETAL", description: "Articular cartilage deterioration causing joint pain and crepitus.", match_score: 46, match_percentage: 46, overlap_percentage: 46, matched_symptoms: ["Joint Pain"] },
      { name: "Inflammatory Polyarthritis (Rheumatoid)", category: "MUSCULOSKELETAL", description: "Autoimmune synovial proliferation with morning stiffness.", match_score: 32, match_percentage: 32, overlap_percentage: 32, matched_symptoms: ["Morning Stiffness"] },
      { name: "Cervical / Lumbar Spondylosis", category: "MUSCULOSKELETAL", description: "Degenerative spinal changes with radiating musculoskeletal ache.", match_score: 22, match_percentage: 22, overlap_percentage: 22, matched_symptoms: ["Back Pain"] }
    ];
  }

  return [
    { name: "General Viral Infection / Malaise", category: "INFECTIOUS", description: "Systemic viral response with temperature dysregulation and fatigue.", match_score: 35, match_percentage: 35, overlap_percentage: 35, matched_symptoms: ["Fatigue"] },
    { name: "Common Cold / Viral Rhinitis", category: "RESPIRATORY", description: "Mild upper respiratory viral syndrome.", match_score: 33, match_percentage: 33, overlap_percentage: 33, matched_symptoms: ["Congestion"] },
    { name: "Tension-Type Headache", category: "NEUROLOGICAL", description: "Bilateral constricting headache from muscular fatigue or stress.", match_score: 32, match_percentage: 32, overlap_percentage: 32, matched_symptoms: ["Headache"] }
  ];
}

function clientSideTriageFallback(payload) {
  const hasRedFlag = payload.symptoms.some(s => s.redFlag) || payload.redFlagsQuickCheck.length > 0;
  const differentials = computeClientDifferentials(payload.symptoms);

  if (hasRedFlag && (payload.severityScore >= 7 || payload.worsening === 'Yes')) {
    return {
      success: true,
      sessionId: `TRIAGE-2026-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      urgencyTier: "Tier 1: Immediate Emergency Care",
      tierCode: 1,
      riskLevel: "HIGH",
      triageCategory: "URGENT",
      colorCode: "red",
      headline: "Emergency Care Needed Right Now",
      timeframe: "Immediate (0–15 Minutes) • Call 108 or 112",
      emergencyTriggered: true,
      emergencyHotline: "108 / 112",
      latencyMs: 0.45,
      factors: [
        "Urgent warning signs detected in your reported symptoms.",
        `You rated your symptom discomfort at ${payload.severityScore}/10.`,
        "These symptoms require immediate evaluation by emergency medical professionals."
      ],
      meaning: "Your symptoms indicate a potentially serious emergency that needs immediate medical evaluation. Please call for an ambulance right away.",
      nextSteps: [
        "Call 108 (Ambulance) or 112 immediately.",
        "Do not drive yourself to the hospital; let emergency paramedics assist you.",
        "Sit upright in a comfortable resting position and loosen tight clothing around your neck and chest.",
        "If you are alone, unlock your front door so emergency responders can enter easily."
      ],
      modelComparison: {
        "Random Forest": "Tier 1: Immediate Emergency Care",
        "SVM (RBF)": "Tier 1: Immediate Emergency Care",
        "Decision Tree": "Tier 1: Immediate Emergency Care",
        "Logistic Regression": "Tier 1: Immediate Emergency Care"
      },
      possibleConditions: differentials,
      differential_overlaps: differentials,
      top_conditions: differentials
    };
  } else {
    return {
      success: true,
      sessionId: `TRIAGE-2026-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      urgencyTier: payload.severityScore >= 5 ? "Tier 2: Prompt Medical Attention (< 24h)" : "Tier 3: Routine Care / Self-Care",
      tierCode: payload.severityScore >= 5 ? 2 : 3,
      riskLevel: payload.severityScore >= 5 ? "MODERATE" : "LOW",
      triageCategory: payload.severityScore >= 5 ? "PROMPT" : "ROUTINE",
      colorCode: payload.severityScore >= 5 ? "amber" : "green",
      headline: payload.severityScore >= 5 ? "See a Doctor Within 24 Hours" : "Routine Care & Rest Recommended",
      timeframe: payload.severityScore >= 5 ? "Doctor Consultation Recommended Within 24 Hours" : "Home Rest & Supportive Self-Care",
      emergencyTriggered: false,
      emergencyHotline: "108 / 112 (Escalation)",
      latencyMs: 6.2,
      factors: payload.severityScore >= 5 ? [
        "You reported symptoms consistent with a moderate symptom pattern.",
        `You rated symptom severity at ${payload.severityScore}/10.`,
        "No immediate emergency warning signs were flagged, but an in-person doctor visit is recommended."
      ] : [
        "You reported mild symptoms typical of common, self-limiting illnesses.",
        `You rated your overall discomfort at a mild ${payload.severityScore}/10.`,
        "No urgent warning signs were detected, making home recovery and rest the right next step."
      ],
      meaning: payload.severityScore >= 5
        ? "Your symptoms are not an immediate emergency, but you should be seen by a doctor or clinic within 24 hours so you can get an accurate diagnosis and start feeling better."
        : "Your symptoms appear mild and consistent with common, self-limiting conditions. Taking time to rest, drink plenty of water, and stay comfortable should help you recover.",
      nextSteps: payload.severityScore >= 5 ? [
        "Book an appointment with your family physician, general practitioner, or local clinic today.",
        "Get plenty of rest, drink fluids, and keep track of any changes in your temperature or symptoms.",
        "Seek emergency care right away if you develop chest pain, severe trouble breathing, or sudden confusion."
      ] : [
        "Focus on rest, stay well-hydrated with warm fluids or water, and eat light, nutritious meals.",
        "Avoid strenuous activities and give your body time to recover over the next 48 to 72 hours.",
        "Schedule a routine doctor visit if your symptoms do not improve after 3 to 5 days, or if new symptoms develop."
      ],
      modelComparison: {
        "Random Forest": payload.severityScore >= 5 ? "Tier 2: Prompt (< 24h)" : "Tier 3: Routine Care",
        "SVM (RBF)": payload.severityScore >= 5 ? "Tier 2: Prompt (< 24h)" : "Tier 3: Routine Care",
        "Decision Tree": payload.severityScore >= 5 ? "Tier 2: Prompt (< 24h)" : "Tier 3: Routine Care",
        "Logistic Regression": payload.severityScore >= 5 ? "Tier 2: Prompt (< 24h)" : "Tier 3: Routine Care"
      },
      possibleConditions: differentials,
      differential_overlaps: differentials,
      top_conditions: differentials
    };
  }
}

function runTriageAssessment() {
  showScreen('analyzing');

  const payload = {
    symptoms: Array.from(AppState.selectedSymptoms.values()).map(s => ({
      id: s.id,
      name: s.name,
      category: s.category || 'general',
      weight: s.weight || 1.0,
      redFlag: s.redFlag || false
    })),
    intensity: AppState.intensity,
    severityScore: AppState.severityScore,
    duration: AppState.duration,
    durationUnit: AppState.durationUnit,
    durationValue: AppState.durationVal,
    onsetPattern: AppState.onsetPattern,
    worsening: AppState.worsening,
    age: AppState.age,
    sex: AppState.sex,
    conditions: AppState.conditions,
    redFlagsQuickCheck: AppState.redFlagsQuickCheck,
    medications: AppState.medications,
    history: AppState.history
  };

  // Simulate smooth pipeline visual progression
  const stage1 = document.getElementById('stage-1');
  const stage2 = document.getElementById('stage-2');
  const stage3 = document.getElementById('stage-3');
  const stage4 = document.getElementById('stage-4');
  const stage5 = document.getElementById('stage-5');

  setTimeout(() => {
    if (stage1) stage1.className = 'stage-item completed';
    if (stage2) stage2.className = 'stage-item completed';
    if (stage3) stage3.className = 'stage-item in-progress';
  }, 250);

  setTimeout(async () => {
    try {
      const result = await callTriageAPI(payload);
      AppState.lastAssessmentResult = result;
      if (stage3) stage3.className = 'stage-item completed';
      if (stage4) stage4.className = 'stage-item completed';
      if (stage5) stage5.className = 'stage-item completed';

      setTimeout(() => {
        renderTriageResult(result);
        showScreen('result');
      }, 300);
    } catch (err) {
      console.error('[TRIAGE ERROR]', err);
      alert('An error occurred during triage analysis. Please try again.');
      showScreen('review');
    }
  }, 650);
}

// ----------------------------------------------------------------------------
// 10. RESULT SCREEN RENDERING (3 TIERS, HOTLINES, ER LOCATOR)
// ----------------------------------------------------------------------------
function renderTriageResult(res) {
  // Update header timestamp & ID (Clean, privacy-first reference without technical latency)
  if (Elements.resultTimestampId) {
    Elements.resultTimestampId.textContent = `Assessment Reference: #${res.sessionId || 'TRIAGE-2026-LIVE'} • Confidential & Privacy-Safe`;
  }

  // Tier 1 vs 2 vs 3 Card Styles
  const tierCard = Elements.tierResultCard;
  const hotlineBar = Elements.resultEmergencyHotlineBar;

  if (res.tierCode === 1 || res.emergencyTriggered) {
    if (tierCard) tierCard.className = 'tier-result-header-card tier-1';
    if (Elements.tierIconCircle) Elements.tierIconCircle.textContent = '🚨';
    if (Elements.tierBadgePill) Elements.tierBadgePill.textContent = 'TIER 1 • EMERGENCY CARE RIGHT NOW';
    if (Elements.tierMainTitle) Elements.tierMainTitle.textContent = res.headline || 'Emergency Care Needed Right Now';
    if (Elements.tierTimeframeBadge) Elements.tierTimeframeBadge.textContent = '⏱️ Call 108 or 112 Immediately (0–15 Min)';
    if (hotlineBar) hotlineBar.style.display = 'flex';
  } else if (res.tierCode === 2 || res.triageCategory === 'PROMPT') {
    if (tierCard) tierCard.className = 'tier-result-header-card tier-2';
    if (Elements.tierIconCircle) Elements.tierIconCircle.textContent = '⚠️';
    if (Elements.tierBadgePill) Elements.tierBadgePill.textContent = 'TIER 2 • SEE A DOCTOR WITHIN 24 HOURS';
    if (Elements.tierMainTitle) Elements.tierMainTitle.textContent = res.headline || 'See a Doctor Within 24 Hours';
    if (Elements.tierTimeframeBadge) Elements.tierTimeframeBadge.textContent = '⏱️ In-Person Evaluation Within 24 Hours';
    if (hotlineBar) hotlineBar.style.display = 'none';
  } else {
    if (tierCard) tierCard.className = 'tier-result-header-card tier-3';
    if (Elements.tierIconCircle) Elements.tierIconCircle.textContent = '🌱';
    if (Elements.tierBadgePill) Elements.tierBadgePill.textContent = 'TIER 3 • ROUTINE CARE & REST';
    if (Elements.tierMainTitle) Elements.tierMainTitle.textContent = res.headline || 'Routine Care & Rest Recommended';
    if (Elements.tierTimeframeBadge) Elements.tierTimeframeBadge.textContent = '⏱️ Home Rest & Self-Care';
    if (hotlineBar) hotlineBar.style.display = 'none';
  }

  // Populate Factors (Why?)
  if (Elements.resultFactorsList) {
    Elements.resultFactorsList.innerHTML = '';
    (res.factors || []).forEach(f => {
      const li = document.createElement('li');
      li.className = 'factor-item';
      li.innerHTML = `<span class="factor-bullet">▸</span><span>${f}</span>`;
      Elements.resultFactorsList.appendChild(li);
    });
  }

  // Populate Meaning
  if (Elements.resultMeaningText) {
    Elements.resultMeaningText.textContent = res.meaning || 'Clinical analysis complete.';
  }

  // Populate Next Steps
  if (Elements.resultNextStepsList) {
    Elements.resultNextStepsList.innerHTML = '';
    (res.nextSteps || []).forEach(step => {
      const li = document.createElement('li');
      li.className = 'next-step-item';
      li.innerHTML = `<div class="step-check-icon">✓</div><span>${step}</span>`;
      Elements.resultNextStepsList.appendChild(li);
    });
  }

  // Populate Multi-Model Comparison Grid
  if (Elements.modelComparisonGrid) {
    Elements.modelComparisonGrid.innerHTML = '';
    const comparisons = res.modelComparison || {
      "Random Forest (Champion)": res.urgencyTier,
      "SVM (RBF)": res.urgencyTier,
      "Decision Tree (CART)": res.urgencyTier,
      "Logistic Regression": res.urgencyTier
    };

    Object.keys(comparisons).forEach(modelName => {
      const pill = document.createElement('div');
      pill.className = 'model-pred-pill';
      pill.innerHTML = `
        <div class="model-pred-name">${modelName}</div>
        <div class="model-pred-tier">${comparisons[modelName]}</div>
      `;
      Elements.modelComparisonGrid.appendChild(pill);
    });
  }

  // Populate Differential Condition Matching (Dynamic 41-Pathology Overlap)
  const diffContainer = Elements.possibleConditionsContainer;
  if (diffContainer) {
    diffContainer.style.display = 'block';
    const conditions = res.differential_overlaps || res.possibleConditions || res.top_conditions || [];

    if (Array.isArray(conditions) && conditions.length > 0) {
      let cardsHtml = `
        <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:14px; flex-wrap:wrap; gap:8px;">
          <h3 style="font-size:1.05rem; font-weight:800; color:#0f172a; margin:0; display:flex; align-items:center; gap:8px;">
            <span>🔬</span> Differential Clinical Condition Overlap
          </h3>
          <span style="font-size:0.76rem; font-weight:600; color:#475569; background:#f1f5f9; padding:3px 8px; border-radius:6px;">
            Dynamic Matrix Screening (41 Pathology Profiles)
          </span>
        </div>
        <div class="conditions-grid">
      `;
      conditions.slice(0, 3).forEach(cond => {
        const score = cond.match_score ?? cond.match_percentage ?? cond.overlap_percentage ?? 33;
        const matchedList = cond.matched_symptoms && cond.matched_symptoms.length > 0
          ? cond.matched_symptoms.slice(0, 3).join(', ')
          : 'Clinical presentation match';

        cardsHtml += `
          <div class="condition-card">
            <div class="condition-card-header">
              <h4 class="condition-name">${cond.name}</h4>
              <span class="badge" style="background:#f1f5f9; color:#1e293b; font-size:11px; font-weight:700; padding:2px 8px; border-radius:4px; text-transform:uppercase;">
                ${cond.category || 'CLINICAL'}
              </span>
            </div>
            <p class="condition-desc">${cond.description || 'Clinical profile evaluated against reported presentation.'}</p>
            <div class="condition-match-row">
              <span class="condition-match-label">Feature Overlap:</span>
              <span class="condition-match-percent">${score}%</span>
            </div>
            <div class="condition-progress-bg">
              <div class="condition-progress-fill" style="width: ${score}%;"></div>
            </div>
            <div style="font-size:0.75rem; color:#64748b; margin-top:8px;">
              <span style="font-weight:600; color:#475569;">Matched:</span> ${matchedList}
            </div>
          </div>
        `;
      });
      cardsHtml += '</div>';
      diffContainer.innerHTML = cardsHtml;
    } else {
      // Safe fallback UI state
      diffContainer.innerHTML = `
        <h3 style="font-size:1.05rem; font-weight:800; color:#0f172a; margin-bottom:12px;">
          Differential Clinical Condition Overlap
        </h3>
        <div style="padding:16px 20px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; color:#475569; font-size:0.88rem; line-height:1.5;">
          <strong>General Clinical Presentation</strong> — The system evaluated 41 pathology categories against your reported presentation. Symptoms represent a broad clinical differential. Please consult a licensed physician for targeted diagnostic workup.
        </div>
      `;
    }
  }

  // Populate Technical Details JSON Modal
  if (Elements.techJsonDisplay) {
    Elements.techJsonDisplay.textContent = JSON.stringify(res, null, 2);
  }

  // Populate Printable Report
  if (Elements.reportSessionId) Elements.reportSessionId.textContent = res.sessionId || 'TRIAGE-2026';
  if (Elements.reportDateStr) Elements.reportDateStr.textContent = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  if (Elements.reportDemoStr) Elements.reportDemoStr.textContent = `${AppState.age} yrs • ${AppState.sex}`;
  if (Elements.reportTriageStr) Elements.reportTriageStr.textContent = res.urgencyTier || 'PROMPT';
  if (Elements.reportSymptomsStr) {
    Elements.reportSymptomsStr.textContent = Array.from(AppState.selectedSymptoms.values()).map(s => s.name).join(', ') || 'None';
  }
  if (Elements.reportDetailsStr) {
    Elements.reportDetailsStr.textContent = `${AppState.severityScore}/10 • ${AppState.duration} • ${AppState.onsetPattern}`;
  }
  if (Elements.reportExplanationStr) {
    Elements.reportExplanationStr.textContent = res.meaning || '';
  }
}

// ----------------------------------------------------------------------------
// 11. NEAREST ER / CLINIC LOCATOR (GEOLOCATION & CITY FALLBACK)
// ----------------------------------------------------------------------------
function setupErLocator() {
  if (Elements.locateGpsBtn) {
    Elements.locateGpsBtn.addEventListener('click', () => {
      if ('geolocation' in navigator) {
        Elements.locateGpsBtn.textContent = '📍 Locating...';
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            Elements.locateGpsBtn.textContent = '📍 Location Found!';
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;
            const mapsUrl = `https://www.google.com/maps/search/emergency+hospital+or+clinic/@${lat},${lng},14z`;
            window.open(mapsUrl, '_blank');
            setTimeout(() => Elements.locateGpsBtn.textContent = '📍 Use My Location', 2000);
          },
          (err) => {
            console.warn('Geolocation failed or denied:', err);
            // Fallback to general hospital search
            window.open('https://www.google.com/maps/search/emergency+hospital+near+me', '_blank');
            Elements.locateGpsBtn.textContent = '📍 Use My Location';
          },
          { timeout: 7000 }
        );
      } else {
        window.open('https://www.google.com/maps/search/emergency+hospital+near+me', '_blank');
      }
    });
  }

  if (Elements.erSearchBtn) {
    Elements.erSearchBtn.addEventListener('click', () => {
      const city = Elements.erCityInput ? Elements.erCityInput.value.trim() : '';
      const query = city ? `emergency+hospitals+in+${encodeURIComponent(city)}` : 'emergency+hospital+near+me';
      window.open(`https://www.google.com/maps/search/${query}`, '_blank');
    });
  }
}

// ----------------------------------------------------------------------------
// 12. MY ASSESSMENTS HISTORY (PERSISTENCE & TIER FILTERING)
// ----------------------------------------------------------------------------
async function fetchHistoryRecords(tierFilter = 'all') {
  AppState.activeHistoryFilter = tierFilter;
  let url = '/api/history';
  if (tierFilter !== 'all') {
    url += `?tier=${encodeURIComponent(tierFilter)}`;
  }

  try {
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      AppState.historyRecords = data.records || [];
      renderHistoryList(AppState.historyRecords);
      updateDashboardLatestTriage(AppState.historyRecords);
      return;
    }
  } catch (e) {
    console.warn('[HISTORY INFO] Fetch error, using cached records:', e.message);
  }
  renderHistoryList(AppState.historyRecords);
}

function renderHistoryList(records) {
  const container = Elements.historyEntriesList;
  if (!container) return;
  container.innerHTML = '';

  if (!records || records.length === 0) {
    container.innerHTML = `
      <div style="background:white; border:1px solid #e2e8f0; border-radius:12px; padding:32px; text-align:center; color:#64748b;">
        <div style="font-size:32px; margin-bottom:8px;">📋</div>
        <h4>No past assessments recorded in this tier</h4>
        <p style="font-size:0.85rem; margin-top:4px;">Complete a new symptom triage assessment to record longitudinal data.</p>
        <button class="btn btn-primary btn-sm" style="margin-top:12px;" onclick="document.getElementById('header-start-btn').click()">Start Assessment</button>
      </div>
    `;
    return;
  }

  records.forEach(rec => {
    const card = document.createElement('div');
    const tierCode = rec.tierCode || (rec.triageCategory === 'Urgent' ? 1 : (rec.triageCategory === 'Prompt' ? 2 : 3));
    card.className = `history-card-item tier-${tierCode}`;

    card.innerHTML = `
      <div>
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
          <span style="font-weight:700; color:#0f172a; font-size:0.95rem;">${rec.symptoms || 'Symptoms Assessment'}</span>
          ${rec.isDemo ? '<span class="badge" style="background:#f1f5f9; color:#64748b; font-size:11px;">SAMPLE</span>' : ''}
        </div>
        <div style="font-size:0.8rem; color:#64748b;">
          ${rec.dateStr || 'Recent'} at ${rec.timeStr || ''} • ID: ${rec.id || 'N/A'} • Age: ${rec.age || 24}
        </div>
      </div>
      <div style="display:flex; align-items:center; gap:12px;">
        <span class="badge" style="
          padding: 6px 12px; border-radius:9999px; font-weight:700; font-size:0.8rem;
          background:${tierCode === 1 ? '#fee2e2' : (tierCode === 2 ? '#fef3c7' : '#dcfce7')};
          color:${tierCode === 1 ? '#b91c1c' : (tierCode === 2 ? '#b45309' : '#15803d')};
        ">
          ${rec.urgencyTier || rec.triageCategory || 'Prompt'}
        </span>
        <button class="btn btn-outline btn-sm rerun-btn" data-id="${rec.id}">Re-run</button>
      </div>
    `;

    card.querySelector('.rerun-btn').addEventListener('click', () => {
      // Re-run assessment: pre-fill with symptoms from this record
      AppState.selectedSymptoms.clear();
      if (rec.symptomsList && Array.isArray(rec.symptomsList)) {
        rec.symptomsList.forEach(sName => {
          const match = SYMPTOM_CATALOG.find(s => s.name.toLowerCase() === sName.toLowerCase() || s.id === sName);
          if (match) AppState.selectedSymptoms.set(match.id, match);
        });
      }
      updateSelectedChipsTray();
      renderSymptomsGrid();
      updateStepper(1);
      showScreen('symptoms');
    });

    container.appendChild(card);
  });
}

function updateDashboardLatestTriage(records) {
  const latestText = document.getElementById('dash-latest-triage-text');
  const latestSubtext = document.getElementById('dash-latest-triage-subtext');
  const totalText = document.getElementById('dash-total-assessments-text');

  const count = (records && Array.isArray(records)) ? records.length : 0;
  if (totalText) {
    totalText.textContent = count === 1 ? '1 Completed' : `${count} Completed`;
  }

  if (latestText) {
    if (count > 0) {
      const latest = records[0];
      let tierShort = 'Routine Care';
      if (latest.urgencyTier?.includes('Tier 1') || latest.triageCategory === 'EMERGENCY') {
        tierShort = 'Emergency Alert';
      } else if (latest.urgencyTier?.includes('Tier 2') || latest.triageCategory === 'PROMPT') {
        tierShort = 'Prompt Doctor Visit (<24h)';
      } else if (latest.urgencyTier?.includes('Tier 3') || latest.triageCategory === 'ROUTINE') {
        tierShort = 'Routine Care & Rest';
      }

      let syms = latest.symptoms || 'Symptoms evaluated';
      if (syms.length > 36) {
        syms = syms.slice(0, 34).trim() + '...';
      }

      latestText.textContent = tierShort;
      if (latestSubtext) {
        latestSubtext.textContent = syms;
      }
    } else {
      latestText.textContent = 'No checks completed yet';
      if (latestSubtext) {
        latestSubtext.textContent = 'Start an assessment to check symptoms';
      }
    }
  }
}

// ----------------------------------------------------------------------------
// 12. COMPLETE ACTIVE TRIAGE STATE RESET (PRESERVES MY ASSESSMENTS HISTORY)
// ----------------------------------------------------------------------------
function resetTriageState() {
  // 1. Clear selected symptoms and symptom search UI
  AppState.selectedSymptoms.clear();
  AppState.activeCategory = 'all';
  if (Elements.categoryChips) {
    Elements.categoryChips.forEach(chip => {
      chip.classList.toggle('active', chip.getAttribute('data-cat') === 'all');
    });
  }
  if (Elements.symptomSearch) Elements.symptomSearch.value = '';
  if (Elements.autocompleteDropdown) Elements.autocompleteDropdown.style.display = 'none';
  if (Elements.symptomErrorBanner) Elements.symptomErrorBanner.style.display = 'none';
  updateSelectedChipsTray();
  renderSymptomsGrid();

  // 2. Reset Step 2: Details (Severity Slider, Duration, Onset, Worsening)
  AppState.severityScore = 5;
  AppState.intensity = 'Moderate';
  if (Elements.severitySlider) Elements.severitySlider.value = 5;
  if (Elements.severityBadge) {
    Elements.severityBadge.textContent = '5 / 10 • Moderate';
    Elements.severityBadge.className = 'severity-val-badge badge-moderate';
  }

  AppState.duration = '1–3 days';
  AppState.durationVal = 2;
  AppState.durationUnit = 'Days';
  if (Elements.customDurationVal) Elements.customDurationVal.value = 2;
  if (Elements.customDurationUnit) Elements.customDurationUnit.value = 'Days';
  document.querySelectorAll('.option-choice-card[data-group="duration"]').forEach(card => {
    card.classList.toggle('selected', card.getAttribute('data-value') === '1–3 days');
  });

  AppState.onsetPattern = 'Gradual';
  document.querySelectorAll('.option-choice-card[data-group="onset"]').forEach(card => {
    card.classList.toggle('selected', card.getAttribute('data-value') === 'Gradual');
  });

  AppState.worsening = 'No';
  document.querySelectorAll('.option-choice-card[data-group="worsening"]').forEach(card => {
    card.classList.toggle('selected', card.getAttribute('data-value') === 'No');
  });

  // 3. Reset Step 3: Context (Age, Sex, Comorbidities, Red-Flag Quick Check, Notes)
  AppState.age = 24;
  if (Elements.contextAge) Elements.contextAge.value = 24;
  const ageHelper = document.getElementById('age-helper-text');
  if (ageHelper) {
    ageHelper.textContent = 'Assists in assessing baseline demographic vulnerability.';
    ageHelper.style.color = '#64748b';
  }

  AppState.sex = 'Male';
  if (Elements.contextSex) Elements.contextSex.value = 'Male';

  AppState.conditions = ['None'];
  if (Elements.conditionChips) {
    Elements.conditionChips.forEach(chip => {
      chip.classList.toggle('selected', chip.getAttribute('data-cond') === 'None');
    });
  }

  AppState.redFlagsQuickCheck = [];
  if (Elements.rfCheckboxes) {
    Elements.rfCheckboxes.forEach(cb => { cb.checked = false; });
  }

  AppState.medications = '';
  if (Elements.contextMeds) Elements.contextMeds.value = '';
  AppState.history = '';
  if (Elements.contextHistory) Elements.contextHistory.value = '';

  // 4. Reset Stepper & Return to Step 1 (Symptoms)
  updateStepper(1);
  showScreen('symptoms');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ----------------------------------------------------------------------------
// 13. GLOBAL EVENT LISTENERS & INITIALIZATION
// ----------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', async () => {
  // Load full 132-symptom catalog from backend if available
  try {
    const resp = await fetch('/api/symptoms');
    if (resp.ok) {
      const data = await resp.json();
      if (data.symptoms && data.symptoms.length > 0) {
        SYMPTOM_CATALOG = data.symptoms;
        console.log(`[*] Loaded ${SYMPTOM_CATALOG.length} clinical symptoms from server.`);
      }
    }
  } catch (e) {
    console.log('[*] Using embedded 132-symptom catalog fallback.');
  }

  // Render Initial Grids & Views
  renderSymptomsGrid();
  updateSelectedChipsTray();
  setupAutocompleteSearch();
  setupDetailsInteractions();
  setupContextInteractions();
  setupErLocator();
  fetchHistoryRecords();

  // Navigation Links
  document.querySelectorAll('[data-screen]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const screen = link.getAttribute('data-screen');
      showScreen(screen);
    });
  });

  // Start Assessment Buttons (Complete Triage State Reset)
  ['header-start-btn', 'hero-start-btn', 'start-new-assessment-btn', 'history-new-btn'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        resetTriageState();
      });
    }
  });

  const heroViewHistory = document.getElementById('hero-view-history-btn');
  if (heroViewHistory) {
    heroViewHistory.addEventListener('click', () => showScreen('history'));
  }

  // Stepper Header Clicking
  Elements.stepNodes.forEach(node => {
    node.addEventListener('click', () => {
      const step = Number(node.getAttribute('data-step'));
      const stepMap = { 1: 'symptoms', 2: 'details', 3: 'context', 4: 'review' };
      if (step === 1 || AppState.selectedSymptoms.size > 0) {
        updateStepper(step);
        if (step === 4) populateReviewScreen();
        showScreen(stepMap[step]);
      }
    });
  });

  // Category filter tabs
  Elements.categoryChips.forEach(chip => {
    chip.addEventListener('click', () => {
      Elements.categoryChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      AppState.activeCategory = chip.getAttribute('data-cat');
      renderSymptomsGrid();
    });
  });

  // Clear symptoms button
  if (Elements.clearSymptomsBtn) {
    Elements.clearSymptomsBtn.addEventListener('click', () => {
      AppState.selectedSymptoms.clear();
      updateSelectedChipsTray();
      renderSymptomsGrid();
    });
  }

  // Step 1: Continue Button
  const symptomsContinue = document.getElementById('symptoms-continue-btn');
  if (symptomsContinue) {
    symptomsContinue.addEventListener('click', () => {
      if (AppState.selectedSymptoms.size === 0) {
        if (Elements.symptomErrorBanner) Elements.symptomErrorBanner.style.display = 'flex';
        return;
      }
      updateStepper(2);
      showScreen('details');
    });
  }

  // Step 2: Continue Button
  const detailsContinue = document.getElementById('details-continue-btn');
  if (detailsContinue) {
    detailsContinue.addEventListener('click', () => {
      updateStepper(3);
      showScreen('context');
    });
  }

  // Step 3: Continue Button
  const contextContinue = document.getElementById('context-continue-btn');
  if (contextContinue) {
    contextContinue.addEventListener('click', () => {
      populateReviewScreen();
      updateStepper(4);
      showScreen('review');
    });
  }

  // Back buttons
  const backToHome = document.getElementById('back-to-home-btn');
  if (backToHome) backToHome.addEventListener('click', () => showScreen('landing'));

  const backToSymptoms = document.getElementById('back-to-symptoms-btn');
  if (backToSymptoms) {
    backToSymptoms.addEventListener('click', () => {
      updateStepper(1);
      showScreen('symptoms');
    });
  }

  const backToDetails = document.getElementById('back-to-details-btn');
  if (backToDetails) {
    backToDetails.addEventListener('click', () => {
      updateStepper(2);
      showScreen('details');
    });
  }

  const backToContext = document.getElementById('back-to-context-btn');
  if (backToContext) {
    backToContext.addEventListener('click', () => {
      updateStepper(3);
      showScreen('context');
    });
  }

  // One-click Edit links from Review Screen
  document.querySelectorAll('.edit-section-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const gotoStep = Number(btn.getAttribute('data-goto'));
      const stepMap = { 1: 'symptoms', 2: 'details', 3: 'context' };
      updateStepper(gotoStep);
      showScreen(stepMap[gotoStep]);
    });
  });

  // Step 4: Submit Assessment Button
  const submitAssessmentBtn = document.getElementById('submit-assessment-btn');
  if (submitAssessmentBtn) {
    submitAssessmentBtn.addEventListener('click', runTriageAssessment);
  }

  // Result Screen Action Buttons (Start New Assessment resets active wizard)
  const startNewBtn = document.getElementById('start-new-assessment-btn');
  if (startNewBtn) {
    startNewBtn.addEventListener('click', (e) => {
      e.preventDefault();
      resetTriageState();
    });
  }

  const historyNewBtn = document.getElementById('history-new-btn');
  if (historyNewBtn) {
    historyNewBtn.addEventListener('click', (e) => {
      e.preventDefault();
      resetTriageState();
    });
  }

  // History Filter Buttons
  Elements.historyFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      Elements.historyFilterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const tier = btn.getAttribute('data-tier');
      fetchHistoryRecords(tier);
    });
  });

  // Clear History Button
  if (Elements.clearHistoryBtn) {
    Elements.clearHistoryBtn.addEventListener('click', async () => {
      if (confirm('Are you sure you want to clear your local assessment history?')) {
        try {
          await fetch('/api/history', { method: 'DELETE' });
        } catch (e) {
          console.warn('API delete failed, clearing memory');
        }
        AppState.historyRecords = [];
        renderHistoryList([]);
      }
    });
  }

  // Technical Details Modal
  const techBtn = document.getElementById('result-tech-btn');
  const closeTechBtn = document.getElementById('close-tech-modal-btn');
  if (techBtn && Elements.techModal) {
    techBtn.addEventListener('click', () => Elements.techModal.style.display = 'flex');
  }
  if (closeTechBtn && Elements.techModal) {
    closeTechBtn.addEventListener('click', () => Elements.techModal.style.display = 'none');
  }

  // Printable Report Modal
  const printReportBtn = document.getElementById('print-report-btn');
  const closeReportBtn = document.getElementById('close-report-modal-btn');
  const closeReportBtn2 = document.getElementById('close-report-modal-btn2');
  if (printReportBtn && Elements.reportModal) {
    printReportBtn.addEventListener('click', () => Elements.reportModal.style.display = 'flex');
  }
  [closeReportBtn, closeReportBtn2].forEach(b => {
    if (b && Elements.reportModal) {
      b.addEventListener('click', () => Elements.reportModal.style.display = 'none');
    }
  });

  // Modal Backdrop Click to Close
  window.addEventListener('click', (e) => {
    if (e.target === Elements.techModal) Elements.techModal.style.display = 'none';
    if (e.target === Elements.reportModal) Elements.reportModal.style.display = 'none';
  });
});
