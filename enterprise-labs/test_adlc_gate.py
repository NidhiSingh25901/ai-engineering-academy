import unittest
from dataclasses import replace
from adlc_gate import *

class TestGate(unittest.TestCase):
    def setUp(self):
        self.s,self.c=fixture()
        self.a=approval_hash(self.s,self.c)
        self.r=FakeAdo()
    def test_clean(self):
        self.assertEqual(run(self.s,self.c,self.a,self.r)["id"],"TEST-1")
    def test_wrong_deployment(self):
        with self.assertRaises(GateError): run(replace(self.s,deployed_sha="old"),self.c,self.a,self.r)
        self.assertEqual(len(self.r.receipts),0)
    def test_missing_criteria(self):
        with self.assertRaisesRegex(GateError,"missing evidence"): run(self.s,self.c[:1],self.a,self.r)
    def test_duplicate_case(self):
        with self.assertRaisesRegex(GateError,"duplicate"): require_coverage(self.s,self.c+[self.c[0]])
    def test_unknown_criteria(self):
        with self.assertRaisesRegex(GateError,"unknown criterion"): require_coverage(self.s,[replace(self.c[0],criteria=("AC-99",)),self.c[1]])
    def test_not_run(self):
        with self.assertRaisesRegex(GateError,"unexecuted"): require_coverage(self.s,[self.c[0],replace(self.c[1],executed=False)])
    def test_failed(self):
        with self.assertRaisesRegex(GateError,"failed"): require_coverage(self.s,[self.c[0],replace(self.c[1],passed=False)])
    def test_footer_false_pass(self):
        broken={"heading":"Wrong heading","footer":"Welcome to QA"}
        self.assertTrue(heading_assertion(broken,False))
        self.assertFalse(heading_assertion(broken,True))
        with self.assertRaisesRegex(GateError,"scoped"): require_coverage(self.s,[replace(self.c[0],assertion="generic-text"),self.c[1]])
    def test_approval_changed(self):
        with self.assertRaisesRegex(GateError,"stale approval"): run(replace(self.s,revision=8),self.c,self.a,self.r)
    def test_approval_missing(self):
        with self.assertRaisesRegex(GateError,"stale approval"): run(self.s,self.c,None,self.r)
    def test_timeout_after_write(self):
        first=run(self.s,self.c,self.a,self.r,timeout=True)
        second=run(self.s,self.c,self.a,self.r)
        self.assertEqual(first,second)
        self.assertEqual(len(self.r.receipts),1)
    def test_idempotency_payload_mismatch(self):
        self.r.publish("same",{"snapshot":"one"})
        with self.assertRaisesRegex(GateError,"payload mismatch"):
            self.r.publish("same",{"snapshot":"two"})
if __name__=="__main__": unittest.main()
