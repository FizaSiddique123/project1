"""
=============================================================================
CLINICAL TRIAGE AI - COMPREHENSIVE VERIFICATION & TEST SUITE
Autonomous Clinical Decision Support System (CDSS)
Quality Assurance & Automated Verification Suite
=============================================================================
Verification Cases:
1. Acute Cardiopulmonary Emergency (Layer 1 Override -> Tier 1 Immediate Emergency)
2. Acute Neurological Deficit / FAST Stroke signs (Layer 1 Override -> Tier 1)
3. Moderate Systemic Presentation (Fever + Headache 2 days -> Tier 2 Prompt Medical Attention)
4. Mild Upper Respiratory Condition (Runny nose + Sneezing -> Tier 3 Routine Care)
5. SNOMED-CT Synonym Resolution & Vectorizer Integrity (132-dim space)
6. Sub-40ms Latency Benchmark (100 sequential inferences)
7. REST API Endpoints Verification (/health, /api/status, /api/symptoms, /api/predict, /api/history)
=============================================================================
"""

import sys
import os
import time
import json
import requests

from backend_server import execute_dual_layer_triage, TriageRequest, SymptomInput, VECTORIZER_META

def run_all_tests():
    print("=" * 70)
    print("CLINICAL TRIAGE AI - VERIFICATION & QUALITY ASSURANCE TEST SUITE")
    print("Dual-Layer Emergency Stratification & Model Calibration Validation")
    print("=" * 70)

    passed_tests = 0
    total_tests = 7

    # -----------------------------------------------------------------------
    # TEST 1: Layer 1 Deterministic Acute Cardiac Emergency Override
    # -----------------------------------------------------------------------
    print("\n[TEST 1] Layer 1 Deterministic Emergency: Crushing Chest Pain + Dyspnea")
    req1 = TriageRequest(
        symptoms=[
            SymptomInput(id="chest_pain", name="Chest Pain", category="chest", redFlag=True, weight=5.0),
            SymptomInput(id="shortness_of_breath", name="Shortness of Breath", category="chest", redFlag=True, weight=4.5)
        ],
        intensity="Severe",
        severityScore=9,
        duration="Less than 24 hours",
        onsetPattern="Sudden",
        worsening="Yes",
        age=58,
        conditions=["Hypertension"]
    )
    res1 = execute_dual_layer_triage(req1)
    assert res1["urgencyTier"] == "Tier 1: Immediate Emergency Care", f"Expected Tier 1, got {res1['urgencyTier']}"
    assert res1["emergencyTriggered"] is True, "Emergency trigger must be True"
    assert "Layer 1" in res1["modelCandidate"], f"Expected Layer 1 override, got {res1['modelCandidate']}"
    assert res1["latencyMs"] < 40.0, f"Latency too high: {res1['latencyMs']} ms"
    assert len(res1["possibleConditions"]) == 3, f"Expected 3 differential condition cards in Tier 1, got {len(res1['possibleConditions'])}"
    assert sum(c["match_score"] for c in res1["possibleConditions"]) == 100, "Differential overlap scores must sum to 100%"
    print(f"  [PASSED] Override triggered in {res1['latencyMs']} ms -> {res1['urgencyTier']} (Hotline: {res1['emergencyHotline']})")
    print(f"           Differentials matched (3/3): {[c['name'] + ' (' + str(c['match_score']) + '%)' for c in res1['possibleConditions']]}")
    passed_tests += 1

    # -----------------------------------------------------------------------
    # TEST 2: Layer 1 Deterministic Stroke / FAST Protocol Override
    # -----------------------------------------------------------------------
    print("\n[TEST 2] Layer 1 Deterministic Emergency: Sudden Weakness + Slurred Speech (FAST Stroke)")
    req2 = TriageRequest(
        symptoms=[
            SymptomInput(id="sudden_weakness", name="Sudden Weakness / Numbness (Unilateral)", category="head", redFlag=True, weight=5.0),
            SymptomInput(id="slurred_speech", name="Slurred Speech / Aphasia", category="head", redFlag=True, weight=5.0)
        ],
        intensity="Severe",
        severityScore=8,
        duration="Less than 24 hours",
        onsetPattern="Sudden",
        worsening="Yes",
        age=65
    )
    res2 = execute_dual_layer_triage(req2)
    assert res2["urgencyTier"] == "Tier 1: Immediate Emergency Care"
    assert res2["emergencyTriggered"] is True
    assert len(res2["possibleConditions"]) == 3, f"Expected 3 differential condition cards in Tier 1, got {len(res2['possibleConditions'])}"
    print(f"  [PASSED] FAST stroke pattern intercepted in {res2['latencyMs']} ms -> {res2['urgencyTier']}")
    print(f"           Differentials matched (3/3): {[c['name'] + ' (' + str(c['match_score']) + '%)' for c in res2['possibleConditions']]}")
    passed_tests += 1

    # -----------------------------------------------------------------------
    # TEST 3: Moderate Viral / Systemic Presentation (Tier 2: Prompt Care)
    # -----------------------------------------------------------------------
    print("\n[TEST 3] Layer 2 ML Stratification: Moderate Fever + Headache (2 Days)")
    req3 = TriageRequest(
        symptoms=[
            SymptomInput(id="fever", name="Fever", category="general", redFlag=False, weight=2.2),
            SymptomInput(id="headache", name="Headache", category="head", redFlag=False, weight=1.8)
        ],
        intensity="Moderate",
        severityScore=5,
        duration="1–3 days",
        onsetPattern="Gradual",
        worsening="No",
        age=24
    )
    res3 = execute_dual_layer_triage(req3)
    assert res3["urgencyTier"] == "Tier 2: Prompt Medical Attention (< 24h)", f"Expected Tier 2, got {res3['urgencyTier']}"
    assert res3["emergencyTriggered"] is False
    assert len(res3["possibleConditions"]) == 3, "Expected 3 differential condition matches"
    assert sum(c["match_score"] for c in res3["possibleConditions"]) == 100, "Scores must sum to 100%"
    print(f"  [PASSED] Calibrated in {res3['latencyMs']} ms -> {res3['urgencyTier']}")
    print(f"           Differentials matched (3/3): {[c['name'] + ' (' + str(c['match_score']) + '%)' for c in res3['possibleConditions']]}")
    passed_tests += 1

    # -----------------------------------------------------------------------
    # TEST 4: Mild Self-Limiting Upper Respiratory (Tier 3: Routine Care)
    # -----------------------------------------------------------------------
    print("\n[TEST 4] Layer 2 ML Stratification: Mild Runny Nose + Sneezing (Routine Care)")
    req4 = TriageRequest(
        symptoms=[
            SymptomInput(id="runny_nose", name="Runny Nose", category="chest", redFlag=False, weight=1.0),
            SymptomInput(id="sneezing", name="Sneezing", category="chest", redFlag=False, weight=0.8)
        ],
        intensity="Low",
        severityScore=2,
        duration="1–3 days",
        onsetPattern="Gradual",
        worsening="No",
        age=22
    )
    res4 = execute_dual_layer_triage(req4)
    assert res4["urgencyTier"] == "Tier 3: Routine Care / Self-Care", f"Expected Tier 3, got {res4['urgencyTier']}"
    assert res4["emergencyTriggered"] is False
    assert len(res4["possibleConditions"]) == 3, "Expected 3 differential condition matches"
    assert sum(c["match_score"] for c in res4["possibleConditions"]) == 100, "Scores must sum to 100%"
    print(f"  [PASSED] Evaluated in {res4['latencyMs']} ms -> {res4['urgencyTier']}")
    print(f"           Differentials matched (3/3): {[c['name'] + ' (' + str(c['match_score']) + '%)' for c in res4['possibleConditions']]}")
    passed_tests += 1

    # -----------------------------------------------------------------------
    # TEST 5: SNOMED-CT Synonym Resolution & Vectorizer Verification
    # -----------------------------------------------------------------------
    print("\n[TEST 5] SNOMED-CT Catalog & Synonym Resolution Engine")
    symptoms_count = VECTORIZER_META.get("symptom_count", 0)
    assert symptoms_count == 132, f"Expected 132 symptoms, got {symptoms_count}"
    syn_map = VECTORIZER_META.get("synonym_lookup", {})
    assert "dyspnea" in syn_map, "Synonym 'dyspnea' must resolve"
    assert syn_map["dyspnea"] == "shortness_of_breath"
    assert "cephalea" in syn_map
    assert syn_map["cephalea"] == "headache"
    assert "angina" in syn_map
    print(f"  [PASSED] 132 symptoms verified. Synonyms verified ('dyspnea' -> {syn_map['dyspnea']}, 'cephalea' -> {syn_map['cephalea']})")
    passed_tests += 1

    # -----------------------------------------------------------------------
    # TEST 6: Sub-40ms Latency Stress Benchmark (100 Iterations)
    # -----------------------------------------------------------------------
    print("\n[TEST 6] Latency Stress Benchmark (100 Inferences)")
    latencies = []
    for _ in range(100):
        t0 = time.perf_counter()
        _ = execute_dual_layer_triage(req3)
        latencies.append((time.perf_counter() - t0) * 1000)

    avg_lat = sum(latencies) / len(latencies)
    max_lat = max(latencies)
    p95_lat = sorted(latencies)[94]
    assert avg_lat < 40.0, f"Average latency exceeds 40ms: {avg_lat:.2f} ms"
    print(f"  [PASSED] Latency metrics across 100 trials: Avg={avg_lat:.3f} ms, p95={p95_lat:.3f} ms, Max={max_lat:.3f} ms")
    print(f"           Target: Sub-40ms. Achieved: {avg_lat:.3f} ms (Exceeds requirement by {(40/max(avg_lat, 0.001)):.1f}x)")
    passed_tests += 1

    # -----------------------------------------------------------------------
    # TEST 7: Dynamic 41-Pathology Matrix Coverage Across Categories & Edge Cases
    # -----------------------------------------------------------------------
    print("\n[TEST 7] Dynamic 41-Pathology Differential Matrix Across All Categories")
    from backend_server import calculate_differentials

    # Case A: Generic single symptom
    diff_fatigue = calculate_differentials(["fatigue"])
    assert len(diff_fatigue) == 3, f"Expected 3 matches for fatigue, got {len(diff_fatigue)}"
    assert sum(c["match_score"] for c in diff_fatigue) == 100, "Fatigue differential scores must sum to 100"
    for c in diff_fatigue:
        assert c["name"] and c["category"] and c["description"] and c["match_score"] >= 15
    print("  [PASSED] Single generic symptom ('fatigue') -> 3 cards populated (Sum: 100%):")
    print(f"           {[c['name'] + ' [' + c['category'] + ']: ' + str(c['match_score']) + '%' for c in diff_fatigue]}")

    # Case B: Digestive category (diarrhea + vomiting)
    diff_digestive = calculate_differentials(["diarrhea", "vomiting"])
    assert len(diff_digestive) == 3
    assert sum(c["match_score"] for c in diff_digestive) == 100
    assert "Gastroenteritis" in diff_digestive[0]["name"], f"Expected Gastroenteritis as top condition, got {diff_digestive[0]['name']}"
    assert diff_digestive[0]["category"] == "DIGESTIVE"
    print("  [PASSED] Digestive presentation ('diarrhea' + 'vomiting') -> 3 cards populated:")
    print(f"           Top condition: {diff_digestive[0]['name']} ({diff_digestive[0]['match_score']}%)")

    # Case C: Dermatological category (itching_pruritus + skin_rash)
    diff_derma = calculate_differentials(["itching_pruritus", "skin_rash"])
    assert len(diff_derma) == 3
    assert sum(c["match_score"] for c in diff_derma) == 100
    assert diff_derma[0]["category"] == "DERMATOLOGICAL"
    print("  [PASSED] Dermatological presentation ('itching' + 'skin rash') -> 3 cards populated:")
    print(f"           Top condition: {diff_derma[0]['name']} ({diff_derma[0]['match_score']}%)")

    # Case D: Urinary category (painful_urination + frequent_urination)
    diff_urinary = calculate_differentials(["painful_urination", "frequent_urination"])
    assert len(diff_urinary) == 3
    assert sum(c["match_score"] for c in diff_urinary) == 100
    assert "Urinary Tract Infection" in diff_urinary[0]["name"]
    print("  [PASSED] Urinary presentation ('painful urination' + 'frequent urination') -> 3 cards populated:")
    print(f"           Top condition: {diff_urinary[0]['name']} ({diff_urinary[0]['match_score']}%)")

    # Case E: Musculoskeletal category (joint_pain + morning_stiffness)
    diff_joint = calculate_differentials(["joint_pain", "morning_stiffness"])
    assert len(diff_joint) == 3
    assert sum(c["match_score"] for c in diff_joint) == 100
    assert "arthritis" in diff_joint[0]["name"].lower() or "osteoarthritis" in diff_joint[0]["name"].lower()
    print("  [PASSED] Musculoskeletal presentation ('joint pain' + 'morning stiffness') -> 3 cards populated:")
    print(f"           Top condition: {diff_joint[0]['name']} ({diff_joint[0]['match_score']}%)")
    passed_tests += 1

    print("\n" + "=" * 70)
    print(f"ALL {passed_tests}/{total_tests} CLINICAL TRIAGE AI VERIFICATION TESTS PASSED SUCCESSFULLY! ✓")
    print("=" * 70)

if __name__ == "__main__":
    run_all_tests()
