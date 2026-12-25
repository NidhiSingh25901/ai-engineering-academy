import tempfile,unittest
from pathlib import Path
from dataclasses import replace
from core import *
from workflow import Workflow
from evals import evaluate

class CoreTests(unittest.TestCase):
    def test_refund(self): self.assertEqual(ask("refund")["result"]["citations"],("refund-v2",))
    def test_unknown(self): self.assertTrue(ask("warranty")["result"]["abstained"])
    def test_acl(self): self.assertTrue(ask("staff discount", "reader")["result"]["abstained"])
    def test_staff(self): self.assertEqual(ask("staff discount", "staff")["result"]["citations"],("staff-v1",))
    def test_bad_role(self):
        with self.assertRaises(ValueError): ask("refund","other")
    def test_fake_citation(self):
        with self.assertRaises(ValueError): ask("refund",model=lambda _: Answer("Made up",("refund-v2",),False))
    def test_tool(self): self.assertEqual(agent_loop("ticket 42")["result"]["id"],"42")
    def test_tool_deny(self): self.assertIn("error",agent_loop("ticket 99")["result"])
    def test_tool_budget(self): self.assertIn("error",agent_loop("ticket 42",max_calls=0)["result"])
    def test_gold(self): self.assertEqual(evaluate()["passed"],evaluate()["total"])
    def test_regression(self):
        def bad(q,r): return {"result":{"abstained":False,"citations":["refund-v2"]}}
        self.assertLess(evaluate(bad)["passed"],len(__import__("evals").GOLD))

class WorkflowTests(unittest.TestCase):
    def test_restart_and_idempotency(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/"jobs.db";w=Workflow(p);j=w.prepare("42");w.close()
            w=Workflow(p);approved=w.approve(j["id"],j["snapshot"]);w.close()
            w=Workflow(p);e={"AC-1":True,"AC-2":True}
            self.assertEqual(w.publish(j["id"],approved["approval"],e),w.publish(j["id"],approved["approval"],e))
            self.assertEqual(w.db.execute("SELECT count(*) FROM receipts").fetchone()[0],1);w.close()
    def test_missing_coverage(self):
        w=Workflow();j=w.prepare("42",omit_last=True)
        self.assertEqual(j["status"],"blocked")
        with self.assertRaises(ValueError): w.approve(j["id"],j["snapshot"])
        w.close()
    def test_wrong_deployment(self):
        w=Workflow()
        with self.assertRaises(ValueError): w.prepare("99","staff")
        w.close()
    def test_stale_approval(self):
        w=Workflow();j=w.prepare("42")
        with self.assertRaises(ValueError): w.approve(j["id"],"changed")
        w.close()
    def test_missing_executed_evidence(self):
        w=Workflow();j=w.prepare("42");a=w.approve(j["id"],j["snapshot"])
        with self.assertRaises(ValueError): w.publish(j["id"],a["approval"],{"AC-1":True})
        w.close()

try:
    from fastapi.testclient import TestClient
    from app import app
except ImportError:
    TestClient=None

@unittest.skipIf(TestClient is None,"install requirements-api.txt for API tests")
class ApiTests(unittest.TestCase):
    def setUp(self): self.client=TestClient(app)
    def query(self,q,identity="demo-reader",endpoint="/ask"):
        return self.client.post(endpoint,json={"question":q},headers={"X-Workshop-Token":identity})
    def test_health(self): self.assertEqual(self.client.get("/health").status_code,200)
    def test_page(self): self.assertIn("QA Knowledge Assistant",self.client.get("/").text)
    def test_unauthorized(self): self.assertEqual(self.query("refund","bad").status_code,401)
    def test_valid(self): self.assertEqual(self.query("refund").json()["result"]["citations"],["refund-v2"])
    def test_acl(self): self.assertTrue(self.query("discount").json()["result"]["abstained"])
    def test_invalid(self): self.assertEqual(self.query("").status_code,422)
    def test_agent(self): self.assertEqual(self.query("ticket 42",endpoint="/agent").json()["result"]["id"],"42")
if __name__=="__main__": unittest.main()
