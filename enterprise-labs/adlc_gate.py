"""Synthetic release gate. No network, model, ADO or GitHub credentials."""
from dataclasses import dataclass, asdict, replace
import hashlib
import json

def digest(data):
    return hashlib.sha256(json.dumps(data, sort_keys=True, separators=(",", ":")).encode()).hexdigest()

@dataclass(frozen=True)
class Snapshot:
    pbi: int
    revision: int
    pr_sha: str
    deployed_sha: str
    required: tuple[str, ...]
    def valid(self):
        return self.pr_sha == self.deployed_sha and bool(self.required) and len(self.required)==len(set(self.required))

@dataclass(frozen=True)
class Case:
    id: str
    criteria: tuple[str,...]
    assertion: str
    passed: bool
    executed: bool = True

class GateError(Exception): pass

def require_coverage(snapshot, cases):
    """All required criteria must map to executed successful cases."""
    if len({c.id for c in cases}) != len(cases):
        raise GateError("duplicate test ID")
    known=set(snapshot.required)
    covered=set()
    for c in cases:
        if not c.criteria or set(c.criteria)-known:
            raise GateError("missing or unknown criterion mapping")
        if not c.executed or not c.passed:
            raise GateError("failed or unexecuted test")
        # Explicit contract for these two synthetic acceptance criteria.
        if "AC-1" in c.criteria and c.assertion!="exact-heading":
            raise GateError("AC-1 requires scoped exact heading")
        if "AC-2" in c.criteria and c.assertion!="invalid-input-rejected":
            raise GateError("AC-2 requires rejected invalid input")
        covered.update(c.criteria)
    if known-covered:
        raise GateError("missing evidence: "+", ".join(sorted(known-covered)))
    return covered

def approval_hash(snapshot,cases):
    return digest({"snapshot":asdict(snapshot),"test_cases":[asdict(c) for c in cases]})

class FakeAdo:
    """In-memory external system with a unique operation key."""
    def __init__(self): self.receipts={}
    def publish(self,key,payload,timeout=False):
        if key in self.receipts:
            if self.receipts[key]["payload_hash"] != digest(payload):
                raise GateError("idempotency key payload mismatch")
            return self.receipts[key]
        receipt={"id":f"TEST-{len(self.receipts)+1}","payload_hash":digest(payload)}
        self.receipts[key]=receipt
        if timeout:
            raise TimeoutError("fake remote write committed; response lost")
        return receipt

def run(snapshot,cases,approval,remote,timeout=False):
    if not snapshot.valid():
        raise GateError("stale/missing deployment or invalid criteria")
    require_coverage(snapshot,cases)
    expected=approval_hash(snapshot,cases)
    if approval!=expected:
        raise GateError("absent or stale approval")
    payload={"pbi":snapshot.pbi,"revision":snapshot.revision,"snapshot_hash":expected}
    key=digest({"pbi":snapshot.pbi,"revision":snapshot.revision,"pr_sha":snapshot.pr_sha,"action":"publish-approved-tests","artifact":expected})
    try:
        receipt=remote.publish(key,payload,timeout)
    except TimeoutError:
        receipt=remote.receipts.get(key)
        if not receipt or receipt["payload_hash"]!=digest(payload):
            raise GateError("publication status unknown; reconcile before retry")
    return receipt

def fixture():
    return Snapshot(42,7,"abc123","abc123",("AC-1","AC-2")),[
        Case("TC-1",("AC-1",),"exact-heading",True),
        Case("TC-2",("AC-2",),"invalid-input-rejected",True)
    ]

def heading_assertion(dom, strict=True):
    expected="Welcome to QA"
    return dom["heading"]==expected if strict else expected in " ".join(dom.values())

def demo():
    snapshot,cases=fixture()
    remote=FakeAdo()
    approval=approval_hash(snapshot,cases)
    receipt=run(snapshot,cases,approval,remote,timeout=True)
    assert run(snapshot,cases,approval,remote)==receipt
    print(json.dumps({"result":"PASS","receipt":receipt,"simulated_writes":len(remote.receipts)},indent=2))
    for label,s,c,a in [
        ("stale deployment",replace(snapshot,deployed_sha="old"),cases,approval),
        ("missing criterion",snapshot,cases[:1],approval),
        ("stale approval",replace(snapshot,revision=8),cases,approval),
    ]:
        try:
            run(s,c,a,remote)
        except GateError as e:
            print(label+": BLOCKED — "+str(e))
        else:
            raise AssertionError("negative control failed")
    screen={"heading":"Wrong heading","footer":"Welcome to QA"}
    print("generic matcher:",heading_assertion(screen,strict=False),"exact-heading assertion:",heading_assertion(screen))
if __name__=="__main__": demo()
