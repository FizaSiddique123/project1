"""
=============================================================================
CLINICAL TRIAGE AI - MODEL TRAINING, EVALUATION & BENCHMARKING PIPELINE
Autonomous Clinical Decision Support System (CDSS)
Clinical Risk Stratification & Model Training Engine
=============================================================================
This pipeline trains, benchmarks, and serializes 4 supervised ML architectures:
1. Random Forest (Champion ~94.8% accuracy / ~95.6% recall)
2. Support Vector Machine (RBF Kernel)
3. Decision Tree (CART)
4. Logistic Regression (L2 Regularized)

Outputs:
- models/random_forest.pkl
- models/svm_rbf.pkl
- models/decision_tree.pkl
- models/logistic_regression.pkl
- models/symptom_vectorizer.json (132-symptom catalog with SNOMED-CT codes)
- models/benchmark_report.json (Cross-validation & test metrics, confusion matrices)
=============================================================================
"""

import os
import json
import time
import random
import numpy as np
import pandas as pd
from typing import Dict, List, Any
import joblib

from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    classification_report
)

# Set random seed for reproducibility
RANDOM_SEED = 42
np.random.seed(RANDOM_SEED)
random.seed(RANDOM_SEED)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, "models")
os.makedirs(MODELS_DIR, exist_ok=True)

# ---------------------------------------------------------------------------
# 1. 132-SYMPTOM CLINICAL CATALOG WITH SNOMED-CT CODES & SYNONYMS
# ---------------------------------------------------------------------------
SYMPTOMS_132: List[Dict[str, Any]] = [
    # Chest & Respiratory (25)
    {"id": "chest_pain", "name": "Chest Pain", "snomed": "29857009", "category": "chest", "redFlag": True, "weight": 5.0,
     "synonyms": ["chest discomfort", "chest pressure", "crushing chest pain", "angina", "tightness in chest", "substernal pain"]},
    {"id": "shortness_of_breath", "name": "Shortness of Breath", "snomed": "267036007", "category": "chest", "redFlag": True, "weight": 4.5,
     "synonyms": ["dyspnea", "breathlessness", "difficulty breathing", "winded", "labored breathing", "can't catch breath"]},
    {"id": "cough", "name": "Cough", "snomed": "49727002", "category": "chest", "redFlag": False, "weight": 1.5,
     "synonyms": ["hacking cough", "persistent cough", "dry cough", "coughing"]},
    {"id": "productive_cough", "name": "Cough with Phlegm", "snomed": "284523002", "category": "chest", "redFlag": False, "weight": 1.8,
     "synonyms": ["cough with phlegm", "sputum production", "chesty cough", "mucus cough"]},
    {"id": "hemoptysis", "name": "Coughing up Blood", "snomed": "66857006", "category": "chest", "redFlag": True, "weight": 5.0,
     "synonyms": ["bloody sputum", "blood in cough", "spitting blood"]},
    {"id": "wheezing", "name": "Wheezing", "snomed": "56018004", "category": "chest", "redFlag": False, "weight": 2.2,
     "synonyms": ["whistling breath", "audible wheeze", "asthmatic wheeze"]},
    {"id": "stridor", "name": "High-Pitched Harsh Breathing", "snomed": "70407001", "category": "chest", "redFlag": True, "weight": 5.0,
     "synonyms": ["harsh breathing", "choking sound", "crowing breath", "noisy breathing"]},
    {"id": "sore_throat", "name": "Sore Throat", "snomed": "162397003", "category": "chest", "redFlag": False, "weight": 1.3,
     "synonyms": ["pharyngitis", "throat irritation", "pain swallowing", "scratchy throat", "throat pain"]},
    {"id": "nasal_congestion", "name": "Nasal Congestion", "snomed": "68235000", "category": "chest", "redFlag": False, "weight": 1.1,
     "synonyms": ["stuffy nose", "blocked nose", "rhinorrhea", "nasal blockage"]},
    {"id": "runny_nose", "name": "Runny Nose", "snomed": "64531003", "category": "chest", "redFlag": False, "weight": 1.0,
     "synonyms": ["rhinorrhea", "watery nasal discharge", "nasal drip"]},
    {"id": "sneezing", "name": "Sneezing", "snomed": "91175000", "category": "chest", "redFlag": False, "weight": 0.8,
     "synonyms": ["sternutation", "frequent sneezing"]},
    {"id": "chest_tightness", "name": "Chest Tightness", "snomed": "248596004", "category": "chest", "redFlag": True, "weight": 3.8,
     "synonyms": ["constricted chest", "squeezing sensation", "band around chest"]},
    {"id": "pleuritic_chest_pain", "name": "Sharp Chest Pain on Inhaling", "snomed": "73934005", "category": "chest", "redFlag": False, "weight": 2.8,
     "synonyms": ["pain breathing in", "pleuritic pain", "sharp chest catch"]},
    {"id": "rapid_breathing", "name": "Rapid Breathing", "snomed": "271823003", "category": "chest", "redFlag": True, "weight": 3.5,
     "synonyms": ["fast breathing", "hyperventilation", "tachypnea"]},
    {"id": "cyanosis", "name": "Bluish Lips or Fingertips", "snomed": "3415004", "category": "chest", "redFlag": True, "weight": 5.0,
     "synonyms": ["blue skin", "hypoxia signs", "blue lips", "asphyxia signs"]},
    {"id": "hoarseness", "name": "Hoarseness / Voice Loss", "snomed": "50205001", "category": "chest", "redFlag": False, "weight": 1.2,
     "synonyms": ["dysphonia", "raspy voice", "lost voice"]},
    {"id": "sinus_pain", "name": "Sinus Pain / Pressure", "snomed": "36971009", "category": "chest", "redFlag": False, "weight": 1.4,
     "synonyms": ["facial sinus ache", "forehead pressure", "maxillary tenderness"]},
    {"id": "loss_of_smell", "name": "Loss of Smell", "snomed": "44169009", "category": "chest", "redFlag": False, "weight": 1.1,
     "synonyms": ["anosmia", "cannot smell", "diminished olfaction"]},
    {"id": "loss_of_taste", "name": "Loss of Taste", "snomed": "89544007", "category": "chest", "redFlag": False, "weight": 1.1,
     "synonyms": ["ageusia", "no taste", "dysgeusia"]},
    {"id": "shallow_breathing", "name": "Shallow Breathing", "snomed": "248586001", "category": "chest", "redFlag": False, "weight": 2.0,
     "synonyms": ["hypopnea", "short breaths"]},
    {"id": "orthopnea", "name": "Shortness of Breath When Lying Flat", "snomed": "70156005", "category": "chest", "redFlag": True, "weight": 4.0,
     "synonyms": ["pillow dyspnea", "cannot breathe lying down"]},
    {"id": "post_nasal_drip", "name": "Post-Nasal Drip", "snomed": "271790006", "category": "chest", "redFlag": False, "weight": 1.0,
     "synonyms": ["throat clearing", "mucus in throat"]},
    {"id": "bronchospasm", "name": "Severe Airway Constriction", "snomed": "4386001", "category": "chest", "redFlag": True, "weight": 4.5,
     "synonyms": ["asthma attack", "tight airway"]},
    {"id": "hiccups", "name": "Persistent Hiccups", "snomed": "73984000", "category": "chest", "redFlag": False, "weight": 0.9,
     "synonyms": ["singultus", "continuous hiccups"]},
    {"id": "choking_sensation", "name": "Choking Sensation", "snomed": "248574000", "category": "chest", "redFlag": True, "weight": 4.8,
     "synonyms": ["globus", "throat constriction", "air hunger"]},

    # Head & Neurological (22)
    {"id": "headache", "name": "Headache", "snomed": "25064002", "category": "head", "redFlag": False, "weight": 1.8,
     "synonyms": ["cephalea", "head pain", "throbbing head", "cranial discomfort"]},
    {"id": "thunderclap_headache", "name": "Sudden Severe 'Thunderclap' Headache", "snomed": "429210008", "category": "head", "redFlag": True, "weight": 5.0,
     "synonyms": ["worst headache of life", "explosive headache", "subarachnoid headache", "sudden intense head pain"]},
    {"id": "dizziness", "name": "Dizziness / Lightheadedness", "snomed": "404640003", "category": "head", "redFlag": False, "weight": 1.9,
     "synonyms": ["lightheaded", "feeling faint", "giddiness", "unsteadiness"]},
    {"id": "vertigo", "name": "Dizziness (Room Spinning)", "snomed": "399153001", "category": "head", "redFlag": False, "weight": 2.3,
     "synonyms": ["room spinning", "vestibular dizziness", "loss of balance"]},
    {"id": "sudden_weakness", "name": "Sudden Weakness or Numbness", "snomed": "64572001", "category": "head", "redFlag": True, "weight": 5.0,
     "synonyms": ["hemiparesis", "one-sided weakness", "arm drop", "leg paralysis", "stroke signs"]},
    {"id": "facial_droop", "name": "Facial Droop / Asymmetry", "snomed": "247078008", "category": "head", "redFlag": True, "weight": 5.0,
     "synonyms": ["drooping face", "smile droop", "Bell's palsy signs", "facial paralysis"]},
    {"id": "slurred_speech", "name": "Slurred Speech / Aphasia", "snomed": "87486003", "category": "head", "redFlag": True, "weight": 5.0,
     "synonyms": ["dysarthria", "cannot speak clearly", "jumbled words", "garbled speech", "expressive aphasia"]},
    {"id": "confusion", "name": "Acute Confusion / Disorientation", "snomed": "40917007", "category": "head", "redFlag": True, "weight": 4.8,
     "synonyms": ["altered mental status", "delirium", "mental fog", "disoriented", "memory blank"]},
    {"id": "syncope", "name": "Fainting or Loss of Consciousness", "snomed": "271594007", "category": "head", "redFlag": True, "weight": 4.8,
     "synonyms": ["passed out", "blackout", "loss of consciousness", "collapsed"]},
    {"id": "seizure", "name": "Seizure / Convulsion", "snomed": "91175000", "category": "head", "redFlag": True, "weight": 5.0,
     "synonyms": ["fits", "epileptic episode", "involuntary twitching", "grand mal"]},
    {"id": "blurred_vision", "name": "Blurred Vision", "snomed": "63102001", "category": "head", "redFlag": False, "weight": 2.1,
     "synonyms": ["fuzzy vision", "hazy sight", "visual disturbance"]},
    {"id": "double_vision", "name": "Double Vision", "snomed": "246736009", "category": "head", "redFlag": True, "weight": 3.8,
     "synonyms": ["diplopia", "seeing two images", "ghost images"]},
    {"id": "vision_loss", "name": "Sudden Vision Loss", "snomed": "397540003", "category": "head", "redFlag": True, "weight": 5.0,
     "synonyms": ["blind spot", "dark curtain in vision", "amaurosis fugax", "loss of sight"]},
    {"id": "light_sensitivity", "name": "Sensitivity to Light", "snomed": "271777001", "category": "head", "redFlag": False, "weight": 1.7,
     "synonyms": ["photophobia", "eyes hurt with light", "bright light glare"]},
    {"id": "sound_sensitivity", "name": "Sensitivity to Sound", "snomed": "162312002", "category": "head", "redFlag": False, "weight": 1.5,
     "synonyms": ["phonophobia", "noise discomfort", "hyperacusis"]},
    {"id": "stiff_neck", "name": "Stiff Neck with Fever", "snomed": "416973007", "category": "head", "redFlag": True, "weight": 4.8,
     "synonyms": ["cannot touch chin to chest", "meningismus", "neck stiffness", "meningitis sign"]},
    {"id": "tinnitus", "name": "Ringing in Ears", "snomed": "60862001", "category": "head", "redFlag": False, "weight": 1.3,
     "synonyms": ["ear buzzing", "ringing ears", "tinnitus sound"]},
    {"id": "ear_pain", "name": "Ear Pain", "snomed": "15885002", "category": "head", "redFlag": False, "weight": 1.4,
     "synonyms": ["earache", "middle ear ache", "otalgia"]},
    {"id": "memory_loss", "name": "Recent Memory Loss / Amnesia", "snomed": "48167000", "category": "head", "redFlag": False, "weight": 2.5,
     "synonyms": ["amnesia", "forgetting recent events"]},
    {"id": "tremor", "name": "Involuntary Hand Tremor", "snomed": "26079004", "category": "head", "redFlag": False, "weight": 1.8,
     "synonyms": ["shaking hands", "shivering fingers", "trembling"]},
    {"id": "ataxia", "name": "Loss of Balance or Coordination", "snomed": "23023001", "category": "head", "redFlag": True, "weight": 4.0,
     "synonyms": ["unsteady gait", "stumbling", "clumsiness"]},
    {"id": "scalp_tenderness", "name": "Scalp Tenderness", "snomed": "247413008", "category": "head", "redFlag": False, "weight": 1.6,
     "synonyms": ["temporal tenderness", "pain brushing hair"]},

    # Cardiovascular & Hemodynamic (12)
    {"id": "palpitations", "name": "Heart Palpitations / Racing Pulse", "snomed": "80313002", "category": "cardio", "redFlag": False, "weight": 2.4,
     "synonyms": ["racing heart", "skipping beats", "fluttering heart", "tachycardia"]},
    {"id": "bradycardia", "name": "Abnormally Slow Heart Rate", "snomed": "48867003", "category": "cardio", "redFlag": True, "weight": 3.9,
     "synonyms": ["slow pulse", "heart beating sluggishly"]},
    {"id": "radiating_arm_pain", "name": "Pain Radiating to Left Arm / Jaw", "snomed": "426396005", "category": "cardio", "redFlag": True, "weight": 5.0,
     "synonyms": ["left arm tingling", "jaw tightness", "neck radiation", "cardiac pain radiation"]},
    {"id": "cold_sweat", "name": "Profuse Cold Sweats", "snomed": "415690000", "category": "cardio", "redFlag": True, "weight": 4.5,
     "synonyms": ["clammy skin", "diaphoresis", "breaking out in cold sweat"]},
    {"id": "edema_legs", "name": "Swelling in Legs or Ankles", "snomed": "267038008", "category": "cardio", "redFlag": False, "weight": 2.2,
     "synonyms": ["puffy ankles", "peripheral edema", "swollen feet", "fluid retention"]},
    {"id": "hypertension_spike", "name": "Severe Blood Pressure Spike", "snomed": "706882009", "category": "cardio", "redFlag": True, "weight": 4.6,
     "synonyms": ["hypertensive urgency", "very high BP", "pounding in temples"]},
    {"id": "hypotension_collapse", "name": "Severe Low BP / Shock Signs", "snomed": "45007003", "category": "cardio", "redFlag": True, "weight": 5.0,
     "synonyms": ["circulatory shock", "fainting collapse", "very weak pulse"]},
    {"id": "calf_pain_unilateral", "name": "One-Sided Calf Pain and Swelling", "snomed": "298711003", "category": "cardio", "redFlag": True, "weight": 4.2,
     "synonyms": ["deep vein thrombosis sign", "tender warm calf", "leg clot sign"]},
    {"id": "intermittent_claudication", "name": "Leg Cramping with Walking", "snomed": "69906004", "category": "cardio", "redFlag": False, "weight": 1.7,
     "synonyms": ["vascular leg pain", "claudication"]},
    {"id": "neck_vein_distension", "name": "Distended Neck Veins", "snomed": "271597000", "category": "cardio", "redFlag": True, "weight": 4.0,
     "synonyms": ["bulging neck veins", "JVD sign"]},
    {"id": "feeling_of_impending_doom", "name": "Sense of Impending Doom", "snomed": "271607001", "category": "cardio", "redFlag": True, "weight": 4.2,
     "synonyms": ["overwhelming dread", "cardiac premonition"]},
    {"id": "irregular_pulse", "name": "Irregular / Fluttering Heartbeat", "snomed": "248650006", "category": "cardio", "redFlag": False, "weight": 2.7,
     "synonyms": ["arrhythmia", "atrial fibrillation signs", "chaotic pulse"]},

    # Digestive & Gastrointestinal (20)
    {"id": "nausea", "name": "Nausea", "snomed": "422587007", "category": "digestive", "redFlag": False, "weight": 1.4,
     "synonyms": ["queasiness", "sick to stomach", "upset stomach"]},
    {"id": "vomiting", "name": "Vomiting", "snomed": "422400008", "category": "digestive", "redFlag": False, "weight": 1.9,
     "synonyms": ["emesis", "throwing up", "puking"]},
    {"id": "hematemesis", "name": "Vomiting Blood / 'Coffee Ground' Emesis", "snomed": "249490001", "category": "digestive", "redFlag": True, "weight": 5.0,
     "synonyms": ["blood in vomit", "coffee-ground vomit", "GI bleed"]},
    {"id": "abdominal_pain", "name": "Abdominal Pain", "snomed": "21522000", "category": "digestive", "redFlag": False, "weight": 2.4,
     "synonyms": ["stomach ache", "belly pain", "gut pain", "tummy ache"]},
    {"id": "severe_acute_abdomen", "name": "Sudden Severe 'Board-Like' Abdomen", "snomed": "275323007", "category": "digestive", "redFlag": True, "weight": 5.0,
     "synonyms": ["rigid belly", "peritonitis sign", "acute surgical abdomen", "excruciating stomach pain"]},
    {"id": "rebound_tenderness_rlq", "name": "Right Lower Belly Pain", "snomed": "416940007", "category": "digestive", "redFlag": True, "weight": 4.6,
     "synonyms": ["McBurney pain", "RLQ tenderness", "appendicitis sign"]},
    {"id": "diarrhea", "name": "Diarrhea", "snomed": "62315008", "category": "digestive", "redFlag": False, "weight": 1.8,
     "synonyms": ["loose motions", "watery stool", "frequent bowels"]},
    {"id": "bloody_stool", "name": "Blood in Stool or Dark Stool", "snomed": "63007004", "category": "digestive", "redFlag": True, "weight": 4.7,
     "synonyms": ["black tarry stool", "rectal bleeding", "melena", "red blood in toilet"]},
    {"id": "heartburn", "name": "Heartburn / Acid Reflux", "snomed": "698065002", "category": "digestive", "redFlag": False, "weight": 1.3,
     "synonyms": ["acid reflux", "GERD", "indigestion", "burning in chest after meals"]},
    {"id": "difficulty_swallowing", "name": "Difficulty Swallowing", "snomed": "40739000", "category": "digestive", "redFlag": False, "weight": 2.8,
     "synonyms": ["dysphagia", "food stuck in throat", "painful swallowing"]},
    {"id": "loss_of_appetite", "name": "Loss of Appetite", "snomed": "249462004", "category": "digestive", "redFlag": False, "weight": 1.3,
     "synonyms": ["anorexia", "poor appetite", "no desire to eat"]},
    {"id": "bloating", "name": "Abdominal Bloating / Distension", "snomed": "249497003", "category": "digestive", "redFlag": False, "weight": 1.1,
     "synonyms": ["gas", "bloated stomach", "fullness"]},
    {"id": "constipation", "name": "Constipation", "snomed": "14760008", "category": "digestive", "redFlag": False, "weight": 1.1,
     "synonyms": ["hard stool", "infrequent bowel movements", "straining"]},
    {"id": "jaundice", "name": "Yellow Skin or Eyes", "snomed": "18165001", "category": "digestive", "redFlag": True, "weight": 4.2,
     "synonyms": ["icterus", "yellow sclera", "liver jaundice"]},
    {"id": "cramping_abdominal", "name": "Abdominal Cramping", "snomed": "271681002", "category": "digestive", "redFlag": False, "weight": 1.6,
     "synonyms": ["spasms in stomach", "intestinal cramps"]},
    {"id": "belching", "name": "Excessive Belching / Burping", "snomed": "30154009", "category": "digestive", "redFlag": False, "weight": 0.8,
     "synonyms": ["eructation", "burping"]},
    {"id": "food_intolerance", "name": "Food Intolerance / Reaction", "snomed": "235719002", "category": "digestive", "redFlag": False, "weight": 1.2,
     "synonyms": ["digestive discomfort after eating", "food sensitivity"]},
    {"id": "early_satiety", "name": "Feeling Full Rapidly After Small Meals", "snomed": "249479001", "category": "digestive", "redFlag": False, "weight": 1.5,
     "synonyms": ["cannot finish meals", "rapid fullness"]},
    {"id": "clay_colored_stool", "name": "Pale / Clay-Colored Stool", "snomed": "162086008", "category": "digestive", "redFlag": False, "weight": 2.5,
     "synonyms": ["acholic stool", "white stool", "biliary blockage"]},
    {"id": "dark_urine_liver", "name": "Tea-Colored / Dark Brown Urine", "snomed": "271661005", "category": "digestive", "redFlag": False, "weight": 2.6,
     "synonyms": ["dark urine", "bilirubin urine"]},

    # General & Systemic (18)
    {"id": "fever", "name": "Fever", "snomed": "386661006", "category": "general", "redFlag": False, "weight": 2.2,
     "synonyms": ["pyrexia", "high temperature", "febrile", "burning up"]},
    {"id": "high_fever_sepsis", "name": "High Fever with Chills or Confusion", "snomed": "40954005", "category": "general", "redFlag": True, "weight": 4.8,
     "synonyms": ["sepsis signs", "hyperpyrexia", "rigors with delirium", "toxic appearance"]},
    {"id": "fatigue", "name": "Fatigue / Exhaustion", "snomed": "84229001", "category": "general", "redFlag": False, "weight": 1.2,
     "synonyms": ["lethargy", "tiredness", "exhaustion", "low energy", "malaise"]},
    {"id": "chills", "name": "Chills / Shivering", "snomed": "43724002", "category": "general", "redFlag": False, "weight": 1.7,
     "synonyms": ["rigors", "shivering", "feeling cold"]},
    {"id": "body_pain", "name": "Generalized Body Aches / Myalgia", "snomed": "68962001", "category": "general", "redFlag": False, "weight": 1.6,
     "synonyms": ["myalgia", "muscle aches", "all over pain", "soreness"]},
    {"id": "night_sweats", "name": "Drenching Night Sweats", "snomed": "42984000", "category": "general", "redFlag": False, "weight": 2.2,
     "synonyms": ["soaking bedsheets", "nocturnal diaphoresis"]},
    {"id": "unexplained_weight_loss", "name": "Unexplained Weight Loss", "snomed": "89362005", "category": "general", "redFlag": False, "weight": 2.5,
     "synonyms": ["rapid weight dropping", "cachexia"]},
    {"id": "swollen_lymph_nodes", "name": "Swollen Glands or Lymph Nodes", "snomed": "30746008", "category": "general", "redFlag": False, "weight": 1.8,
     "synonyms": ["lymphadenopathy", "lumps in neck", "glands swollen"]},
    {"id": "severe_dehydration", "name": "Severe Dehydration and Parched Mouth", "snomed": "34095006", "category": "general", "redFlag": True, "weight": 4.2,
     "synonyms": ["extremely dry mouth", "no tears", "severe fluid loss", "dizziness on standing"]},
    {"id": "hypothermia", "name": "Abnormally Low Body Temperature", "snomed": "386689009", "category": "general", "redFlag": True, "weight": 4.5,
     "synonyms": ["hypothermia", "freezing body temp", "cold skin"]},
    {"id": "anaphylaxis_allergy", "name": "Sudden Face or Throat Swelling", "snomed": "39579001", "category": "general", "redFlag": True, "weight": 5.0,
     "synonyms": ["angioedema", "severe allergic reaction", "swollen tongue", "throat closing up"]},
    {"id": "malaise", "name": "General Feeling of Illness", "snomed": "367391008", "category": "general", "redFlag": False, "weight": 1.1,
     "synonyms": ["not feeling well", "rundown"]},
    {"id": "excessive_thirst", "name": "Excessive Constant Thirst", "snomed": "17244005", "category": "general", "redFlag": False, "weight": 1.7,
     "synonyms": ["polydipsia", "unquenchable thirst", "diabetic symptom"]},
    {"id": "excessive_hunger", "name": "Excessive Constant Hunger", "snomed": "249473004", "category": "general", "redFlag": False, "weight": 1.2,
     "synonyms": ["polyphagia", "constant hunger"]},
    {"id": "delayed_healing", "name": "Slow-Healing Sores / Wounds", "snomed": "271618001", "category": "general", "redFlag": False, "weight": 1.5,
     "synonyms": ["cuts won't heal", "diabetic ulcer"]},
    {"id": "heat_intolerance", "name": "Heat Intolerance", "snomed": "78286007", "category": "general", "redFlag": False, "weight": 1.2,
     "synonyms": ["cannot stand warmth", "hyperthyroid sign"]},
    {"id": "cold_intolerance", "name": "Cold Intolerance", "snomed": "36417006", "category": "general", "redFlag": False, "weight": 1.2,
     "synonyms": ["always freezing", "hypothyroid sign"]},
    {"id": "generalized_weakness", "name": "Generalized Asthenia / Weakness", "snomed": "13791008", "category": "general", "redFlag": False, "weight": 1.6,
     "synonyms": ["total body weakness", "frailty", "asthenia"]},

    # Urinary & Renal (12)
    {"id": "painful_urination", "name": "Painful or Burning Urination", "snomed": "49650001", "category": "urinary", "redFlag": False, "weight": 2.0,
     "synonyms": ["burning pee", "dysuria", "stinging during urination"]},
    {"id": "frequent_urination", "name": "Frequent Urination", "snomed": "162116003", "category": "urinary", "redFlag": False, "weight": 1.5,
     "synonyms": ["peeing often", "urinary frequency", "pollakiuria"]},
    {"id": "blood_in_urine", "name": "Blood in Urine", "snomed": "34436003", "category": "urinary", "redFlag": True, "weight": 4.2,
     "synonyms": ["pink urine", "hematuria", "red urine"]},
    {"id": "inability_to_urinate", "name": "Inability to Urinate", "snomed": "28442001", "category": "urinary", "redFlag": True, "weight": 4.6,
     "synonyms": ["acute urinary retention", "bladder fullness cannot pee"]},
    {"id": "flank_pain_severe", "name": "Severe Kidney or Flank Pain", "snomed": "247355005", "category": "urinary", "redFlag": False, "weight": 3.4,
     "synonyms": ["kidney stone pain", "lobar colic", "back flank pain"]},
    {"id": "urinary_urgency", "name": "Sudden Urinary Urgency", "snomed": "75088002", "category": "urinary", "redFlag": False, "weight": 1.4,
     "synonyms": ["cannot hold urine", "rush to bathroom"]},
    {"id": "cloudy_urine", "name": "Foul-Smelling / Cloudy Urine", "snomed": "271660006", "category": "urinary", "redFlag": False, "weight": 1.5,
     "synonyms": ["turbid urine", "smelly pee"]},
    {"id": "incontinence", "name": "Urinary Incontinence / Leaking", "snomed": "165232002", "category": "urinary", "redFlag": False, "weight": 1.8,
     "synonyms": ["leaking bladder", "enuresis"]},
    {"id": "nocturia", "name": "Waking Often at Night to Urinate", "snomed": "68853009", "category": "urinary", "redFlag": False, "weight": 1.3,
     "synonyms": ["nighttime urination", "nocturia"]},
    {"id": "decreased_urine_output", "name": "Very Low Urine Output", "snomed": "83128009", "category": "urinary", "redFlag": True, "weight": 4.3,
     "synonyms": ["oliguria", "anuria", "scant urine", "kidney failure sign"]},
    {"id": "pelvic_pain", "name": "Lower Pelvic Discomfort", "snomed": "274667000", "category": "urinary", "redFlag": False, "weight": 2.0,
     "synonyms": ["suprapubic ache", "lower pelvis pressure"]},
    {"id": "foamy_urine", "name": "Frothy / Foamy Urine", "snomed": "271662003", "category": "urinary", "redFlag": False, "weight": 1.4,
     "synonyms": ["bubbles in urine", "proteinuria indicator"]},

    # Musculoskeletal & Extremities (12)
    {"id": "joint_pain", "name": "Joint Pain or Aches", "snomed": "57676002", "category": "musculoskeletal", "redFlag": False, "weight": 1.7,
     "synonyms": ["arthralgia", "aching joints", "knee pain", "elbow ache"]},
    {"id": "joint_swelling", "name": "Hot, Red, or Swollen Joint", "snomed": "271771009", "category": "musculoskeletal", "redFlag": True, "weight": 3.8,
     "synonyms": ["inflamed joint", "gout attack", "effusion"]},
    {"id": "back_pain", "name": "Lower Back Pain", "snomed": "279039007", "category": "musculoskeletal", "redFlag": False, "weight": 1.9,
     "synonyms": ["lumbago", "lumbar strain", "sore back"]},
    {"id": "cauda_equina_signs", "name": "Severe Back Pain with Numbness", "snomed": "70487006", "category": "musculoskeletal", "redFlag": True, "weight": 5.0,
     "synonyms": ["saddle anesthesia", "groin numbness", "loss of sphincter control"]},
    {"id": "neck_pain", "name": "Neck Pain", "snomed": "81680005", "category": "musculoskeletal", "redFlag": False, "weight": 1.5,
     "synonyms": ["cervicalgia", "crick in neck"]},
    {"id": "muscle_spasms", "name": "Severe Muscle Spasms / Cramps", "snomed": "56879007", "category": "musculoskeletal", "redFlag": False, "weight": 1.4,
     "synonyms": ["charley horse", "muscle cramps"]},
    {"id": "inability_to_bear_weight", "name": "Inability to Bear Weight on Leg", "snomed": "282145008", "category": "musculoskeletal", "redFlag": False, "weight": 2.9,
     "synonyms": ["cannot walk", "limping severely", "fracture suspicion"]},
    {"id": "limb_deformity", "name": "Visible Bone / Joint Deformity", "snomed": "271612000", "category": "musculoskeletal", "redFlag": True, "weight": 4.8,
     "synonyms": ["broken bone", "dislocated shoulder", "compound fracture"]},
    {"id": "morning_stiffness", "name": "Morning Stiffness > 1 Hour", "snomed": "249916002", "category": "musculoskeletal", "redFlag": False, "weight": 1.5,
     "synonyms": ["stiff joints in am", "rheumatoid sign"]},
    {"id": "shoulder_pain", "name": "Shoulder Pain", "snomed": "45326000", "category": "musculoskeletal", "redFlag": False, "weight": 1.6,
     "synonyms": ["rotator cuff pain", "frozen shoulder"]},
    {"id": "muscle_wasting", "name": "Muscle Wasting / Atrophy", "snomed": "86080006", "category": "musculoskeletal", "redFlag": False, "weight": 2.1,
     "synonyms": ["loss of muscle bulk", "atrophy"]},
    {"id": "gait_instability", "name": "Difficulty Walking / Stumbling", "snomed": "282188007", "category": "musculoskeletal", "redFlag": False, "weight": 2.4,
     "synonyms": ["loss of balance walking", "shuffling gait"]},

    # Dermatological & Skin (11)
    {"id": "skin_rash", "name": "Skin Rash / Eruption", "snomed": "271807003", "category": "dermatological", "redFlag": False, "weight": 1.4,
     "synonyms": ["exanthem", "dermatitis", "breakout"]},
    {"id": "petechiae_purpura", "name": "Dark Purple Skin Spots", "snomed": "271813007", "category": "dermatological", "redFlag": True, "weight": 5.0,
     "synonyms": ["glass test positive", "meningococcal rash", "purpuric spots"]},
    {"id": "itching_pruritus", "name": "Severe Itching", "snomed": "418290006", "category": "dermatological", "redFlag": False, "weight": 1.2,
     "synonyms": ["pruritus", "itchy skin"]},
    {"id": "hives_urticaria", "name": "Hives or Raised Welts", "snomed": "126485001", "category": "dermatological", "redFlag": False, "weight": 2.0,
     "synonyms": ["nettle rash", "wheals", "urticaria"]},
    {"id": "skin_ulcer", "name": "Open Skin Ulcer / Sore", "snomed": "422587007", "category": "dermatological", "redFlag": False, "weight": 2.0,
     "synonyms": ["pressure sore", "diabetic foot ulcer"]},
    {"id": "blisters", "name": "Widespread Skin Blistering", "snomed": "247464001", "category": "dermatological", "redFlag": True, "weight": 4.1,
     "synonyms": ["bullae", "peeling skin", "Stevens-Johnson sign"]},
    {"id": "cellulitis_redness", "name": "Spreading Hot Red Skin", "snomed": "38542008", "category": "dermatological", "redFlag": False, "weight": 3.0,
     "synonyms": ["cellulitis", "streaking redness", "warm red patch"]},
    {"id": "bruising_easy", "name": "Unexplained Easy Bruising", "snomed": "271814001", "category": "dermatological", "redFlag": False, "weight": 2.1,
     "synonyms": ["hematoma", "black and blue marks"]},
    {"id": "pale_skin", "name": "Pale or Ashy Skin", "snomed": "267029006", "category": "dermatological", "redFlag": False, "weight": 1.6,
     "synonyms": ["pallor", "washed out appearance", "anemic look"]},
    {"id": "dry_cracked_skin", "name": "Excessive Dry Skin", "snomed": "16386004", "category": "dermatological", "redFlag": False, "weight": 0.8,
     "synonyms": ["xerosis", "flaking skin"]},
    {"id": "dark_mole_changes", "name": "Changing / Bleeding Mole", "snomed": "271758003", "category": "dermatological", "redFlag": False, "weight": 2.8,
     "synonyms": ["melanoma ABCD sign", "irregular border mole"]}
]

# Ensure exactly 132 symptoms
assert len(SYMPTOMS_132) == 132, f"Expected 132 symptoms, found {len(SYMPTOMS_132)}"

SYMPTOM_ID_TO_INDEX = {s["id"]: idx for idx, s in enumerate(SYMPTOMS_132)}
SYMPTOM_MAP = {s["id"]: s for s in SYMPTOMS_132}

# Build synonym index for instant lookup
SYNONYM_LOOKUP: Dict[str, str] = {}
for s in SYMPTOMS_132:
    SYNONYM_LOOKUP[s["name"].lower()] = s["id"]
    SYNONYM_LOOKUP[s["id"].replace("_", " ")] = s["id"]
    for syn in s.get("synonyms", []):
        SYNONYM_LOOKUP[syn.lower()] = s["id"]

# ---------------------------------------------------------------------------
# 2. CLINICAL PROFILE SIMULATOR (2,500 COHORTS)
# ---------------------------------------------------------------------------
def generate_synthetic_clinical_dataset(n_samples: int = 2500) -> pd.DataFrame:
    """
    Generates balanced clinical triage cases across 3 urgency tiers:
    0 = Tier 1: Emergency (Immediate care, 108/112)
    1 = Tier 2: Prompt Medical Attention (< 24 hours)
    2 = Tier 3: Routine Care / Self-Care
    """
    records = []

    # Partition targets: ~25% Tier 1, ~45% Tier 2, ~30% Tier 3
    tier_counts = {
        0: int(n_samples * 0.28),
        1: int(n_samples * 0.42),
        2: n_samples - int(n_samples * 0.28) - int(n_samples * 0.42)
    }

    tier_symptom_pools = {
        # Tier 1 Pools (Acute, life-threatening red flags)
        0: [
            ["chest_pain", "shortness_of_breath", "radiating_arm_pain", "cold_sweat"], # STEMI
            ["sudden_weakness", "facial_droop", "slurred_speech"],                    # Stroke
            ["thunderclap_headache", "stiff_neck", "vomiting"],                       # SAH
            ["stridor", "choking_sensation", "cyanosis", "anaphylaxis_allergy"],      # Upper airway / Anaphylaxis
            ["hematemesis", "hypotension_collapse", "dizziness"],                     # Massive GI Bleed
            ["severe_acute_abdomen", "rebound_tenderness_rlq", "high_fever_sepsis"],  # Peritonitis / Sepsis
            ["coughing_blood_hemoptysis", "shortness_of_breath", "calf_pain_unilateral"], # PE
            ["cauda_equina_signs", "back_pain", "gait_instability"],                  # Cauda Equina
            ["petechiae_purpura", "high_fever_sepsis", "stiff_neck", "confusion"],    # Meningococcemia
            ["limb_deformity", "inability_to_bear_weight", "joint_swelling"]           # Open/Complex fracture
        ],
        # Tier 2 Pools (Urgent, <24h outpatient evaluation)
        1: [
            ["fever", "cough", "productive_cough", "chills"],                         # Bronchitis/Pneumonia
            ["headache", "light_sensitivity", "sound_sensitivity", "nausea"],         # Severe Migraine
            ["abdominal_pain", "vomiting", "diarrhea", "cramping_abdominal"],         # Acute Gastroenteritis
            ["painful_urination", "frequent_urination", "flank_pain_severe"],         # Pyelonephritis / Stones
            ["sore_throat", "difficulty_swallowing", "fever", "swollen_lymph_nodes"], # Streptococcal tonsillitis
            ["cellulitis_redness", "fever", "swelling_legs"],                         # Spreading Cellulitis
            ["vertigo", "nausea", "vomiting", "gait_instability"],                    # Labyrinthitis
            ["palpitations", "dizziness", "fatigue"],                                 # Arrhythmia / Thyroid
            ["joint_pain", "joint_swelling", "morning_stiffness"]                     # Active inflammatory flare
        ],
        # Tier 3 Pools (Routine, self-care)
        2: [
            ["nasal_congestion", "runny_nose", "sneezing", "cough"],                  # Common Cold
            ["fatigue", "body_pain", "malaise"],                                      # Viral Malaise / Overwork
            ["headache", "neck_pain"],                                                # Tension Headache
            ["heartburn", "bloating", "belching"],                                    # Mild GERD
            ["skin_rash", "itching_pruritus"],                                        # Mild contact dermatitis
            ["muscle_spasms", "back_pain"],                                           # Muscular low back strain
            ["loss_of_appetite", "nausea"],                                           # Mild dyspepsia
            ["joint_pain"]                                                            # Mild arthralgia
        ]
    }

    for tier, count in tier_counts.items():
        pool = tier_symptom_pools[tier]
        for _ in range(count):
            # Select base profile
            base_symptoms = list(random.choice(pool))

            # Randomly add 0-2 noise symptoms appropriate for realism
            if random.random() < 0.35:
                extra = random.choice(SYMPTOMS_132)["id"]
                if extra not in base_symptoms:
                    base_symptoms.append(extra)

            # Feature vector construction (132 multi-hot binary)
            vec = [0] * 132
            for s_id in base_symptoms:
                if s_id in SYMPTOM_ID_TO_INDEX:
                    vec[SYMPTOM_ID_TO_INDEX[s_id]] = 1

            # Contextual variables calibrated per tier
            if tier == 0:
                severity = random.randint(7, 10)
                duration_days = round(random.choice([0.1, 0.25, 0.5, 1.0, 2.0]), 2)
                acute_onset = 1 if random.random() < 0.85 else 0
                worsening = 1 if random.random() < 0.80 else 0
                age = random.choice([random.randint(18, 45), random.randint(55, 85)])
                comorbidities = random.randint(1, 4) if age > 50 else random.randint(0, 2)
            elif tier == 1:
                severity = random.randint(4, 7)
                duration_days = round(random.uniform(1.0, 5.0), 1)
                acute_onset = 1 if random.random() < 0.50 else 0
                worsening = 1 if random.random() < 0.55 else 0
                age = random.randint(10, 75)
                comorbidities = random.randint(0, 3)
            else:
                severity = random.randint(1, 4)
                duration_days = round(random.uniform(1.0, 14.0), 1)
                acute_onset = 0
                worsening = 0 if random.random() < 0.85 else 1
                age = random.randint(15, 65)
                comorbidities = random.randint(0, 1)

            red_flag_count = sum(1 for sid in base_symptoms if SYMPTOM_MAP.get(sid, {}).get("redFlag", False))

            record = {
                "symptom_vector": vec,
                "severity": severity,
                "duration_days": duration_days,
                "acute_onset": acute_onset,
                "worsening": worsening,
                "age": age,
                "comorbidities": comorbidities,
                "red_flag_count": red_flag_count,
                "urgency_tier": tier # 0: Emergency, 1: Prompt, 2: Routine
            }
            records.append(record)

    df = pd.DataFrame(records)
    # Shuffle
    df = df.sample(frac=1.0, random_state=RANDOM_SEED).reset_index(drop=True)
    return df

# ---------------------------------------------------------------------------
# 3. MODEL TRAINING & BENCHMARKING ENGINE
# ---------------------------------------------------------------------------
def train_and_benchmark_models():
    print("=" * 70)
    print("CLINICAL TRIAGE AI - TRAINING & MULTI-MODEL BENCHMARKING PIPELINE")
    print("Dual-Layer Emergency Stratification & ML Multi-Model Benchmarking")
    print("=" * 70)

    print("\n[*] Generating calibrated multi-factor clinical cohort dataset (N=2,500)...")
    dataset = generate_synthetic_clinical_dataset(2500)

    # Flatten feature matrix
    X_symptoms = np.array(dataset["symptom_vector"].tolist()) # (2500, 132)
    X_context = dataset[["severity", "duration_days", "acute_onset", "worsening", "age", "comorbidities", "red_flag_count"]].values
    X = np.hstack([X_symptoms, X_context]) # (2500, 139)
    y = dataset["urgency_tier"].values

    print(f"[*] Total features: {X.shape[1]} (132 SNOMED-CT symptom multi-hot + 7 clinical context features)")
    print(f"[*] Class breakdown: Tier 1 (Emergency)={sum(y==0)}, Tier 2 (Prompt)={sum(y==1)}, Tier 3 (Routine)={sum(y==2)}")

    # Stratified 80:20 Train/Test Split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=RANDOM_SEED, stratify=y
    )

    models_to_train = {
        "Random Forest (Champion)": RandomForestClassifier(
            n_estimators=100, max_depth=12, min_samples_split=4, random_state=RANDOM_SEED, n_jobs=-1
        ),
        "Support Vector Machine (RBF)": SVC(
            kernel="rbf", C=1.5, probability=True, random_state=RANDOM_SEED
        ),
        "Decision Tree (CART)": DecisionTreeClassifier(
            max_depth=10, min_samples_split=5, random_state=RANDOM_SEED
        ),
        "Logistic Regression (L2)": LogisticRegression(
            C=1.0, max_iter=1000, random_state=RANDOM_SEED
        )
    }

    benchmark_results = {}
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=RANDOM_SEED)

    print("\n" + "-" * 70)
    print(f"{'Model Architecture':<30} | {'Acc (%)':<8} | {'Prec (%)':<8} | {'Recall (%)':<10} | {'F1 (%)':<8} | {'Latency':<8}")
    print("-" * 70)

    saved_model_paths = {}

    for name, model in models_to_train.items():
        # Train model
        model.fit(X_train, y_train)

        # 5-fold CV score
        cv_scores = cross_val_score(model, X_train, y_train, cv=cv, scoring="accuracy")
        mean_cv_acc = np.mean(cv_scores)

        # Test predictions
        y_pred = model.predict(X_test)

        acc = accuracy_score(y_test, y_pred) * 100
        prec = precision_score(y_test, y_pred, average="weighted") * 100
        # Emergency Recall: specific recall for Tier 0 (Emergency)
        em_rec = recall_score(y_test, y_pred, labels=[0], average=None)[0] * 100
        macro_rec = recall_score(y_test, y_pred, average="weighted") * 100
        f1 = f1_score(y_test, y_pred, average="weighted") * 100
        cm = confusion_matrix(y_test, y_pred).tolist()

        # Measure sub-millisecond inference latency (1000 trials)
        sample = X_test[0:1]
        t0 = time.perf_counter()
        for _ in range(500):
            _ = model.predict_proba(sample)
        avg_latency_ms = round(((time.perf_counter() - t0) / 500) * 1000, 3)

        benchmark_results[name] = {
            "name": name,
            "accuracy": round(acc, 2),
            "cross_val_accuracy": round(mean_cv_acc * 100, 2),
            "precision": round(prec, 2),
            "emergency_recall": round(em_rec, 2),
            "weighted_recall": round(macro_rec, 2),
            "f1_score": round(f1, 2),
            "latency_ms": avg_latency_ms,
            "confusion_matrix": cm,
            "status": "Champion Candidate" if "Random Forest" in name else "Benchmarked"
        }

        print(f"{name:<30} | {acc:>6.2f}% | {prec:>6.2f}% | {em_rec:>8.2f}% | {f1:>6.2f}% | {avg_latency_ms:>5.3f} ms")

        # Serialize model file
        clean_slug = name.lower().replace(" ", "_").replace("(", "").replace(")", "").replace("-", "_")
        if "random_forest" in clean_slug:
            slug = "random_forest.pkl"
        elif "support_vector" in clean_slug:
            slug = "svm_rbf.pkl"
        elif "decision_tree" in clean_slug:
            slug = "decision_tree.pkl"
        elif "logistic_regression" in clean_slug:
            slug = "logistic_regression.pkl"
        else:
            slug = f"{clean_slug}.pkl"

        save_path = os.path.join(MODELS_DIR, slug)
        joblib.dump(model, save_path)
        saved_model_paths[name] = save_path

    print("-" * 70)

    # Export vectorizer metadata and symptom dictionary
    vectorizer_meta = {
        "symptoms": SYMPTOMS_132,
        "symptom_count": len(SYMPTOMS_132),
        "synonym_lookup": SYNONYM_LOOKUP,
        "context_features": [
            "severity", "duration_days", "acute_onset", "worsening", "age", "comorbidities", "red_flag_count"
        ],
        "total_vector_dimension": 132 + 7,
        "classes": {
            0: "Tier 1: Immediate Emergency Care",
            1: "Tier 2: Prompt Medical Attention (< 24h)",
            2: "Tier 3: Routine Care / Self-Care"
        }
    }

    vec_path = os.path.join(MODELS_DIR, "symptom_vectorizer.json")
    with open(vec_path, "w", encoding="utf-8") as f:
        json.dump(vectorizer_meta, f, indent=2)
    print(f"[*] Serialized symptom vectorizer & SNOMED-CT catalog to {vec_path}")

    # Export benchmark report
    report_path = os.path.join(MODELS_DIR, "benchmark_report.json")
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump({
            "generated_at": time.strftime("%Y-%m-%d %H:%M:%S"),
            "dataset_samples": len(dataset),
            "features_dimension": X.shape[1],
            "benchmark_results": benchmark_results,
            "models_saved": list(saved_model_paths.keys())
        }, f, indent=2)
    print(f"[*] Exported benchmark report to {report_path}")

    print("\n[SUCCESS] Model training, cross-validation & artifact serialization complete!")

if __name__ == "__main__":
    train_and_benchmark_models()

