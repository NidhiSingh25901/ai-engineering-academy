"""Hypothetical stage durations, not measured real Copilot performance."""
stages={"setup": 5, "analysis": 7, "generation": 8, "review": 5, "browser_exploration": 15, "spec_writing": 8, "test_execution": 9}
baseline=sum(stages.values())
candidate=3+7+8+max(3,2)+5+6+9
print(f"Illustrative baseline: {baseline} minutes")
print(f"Illustrative candidate: {candidate} minutes")
print("Hypotheses: reuse setup, split independent review checks, reuse locator map; same quality gates required.")
print("Measure actual PBI snapshot, model, prompt config, runner queue, setup, calls, browser exploration, written specs, executed coverage, p50/p95, costs, errors, and critical regressions.")
