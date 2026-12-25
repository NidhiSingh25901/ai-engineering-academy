"""Local custom evaluator shape; optional LangSmith experiment only on explicit opt-in."""
import os
from core import ask
from evals import GOLD

def target(inputs): return ask(inputs["question"], inputs["role"])["result"]
def evaluate_citation(inputs,outputs,reference_outputs):
    expected=reference_outputs["id"]
    return {"key":"grounded_fixture","score":int(
        (outputs["abstained"] and not outputs["citations"]) if expected is None
        else (not outputs["abstained"] and list(outputs["citations"])==[expected]))}

if __name__=="__main__":
    for q,r,e in GOLD:
        inp={"question":q,"role":r}
        print(evaluate_citation(inp,target(inp),{"id":e}))
    # To use LangSmith, create a dataset of these synthetic examples in an authorized account;
    # call Client.evaluate(target, data=<dataset-name>, evaluators=[evaluate_citation])
    # after configuring project/dataset access. No upload or traces occur from this file.
