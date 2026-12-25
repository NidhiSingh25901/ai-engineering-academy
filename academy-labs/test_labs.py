import unittest,math
from lab01_foundations import *
from lab02_retrieval import *
from lab03_agent import *
from lab04_quality import *
from lab05_serving import *
class TestLabs(unittest.TestCase):
    def test_softmax(self):
        self.assertAlmostEqual(sum(softmax([2,1,0])),1)
        self.assertGreater(softmax([2,1,0],.2)[0],softmax([2,1,0],2)[0])
    def test_bpe(self):
        merged,pair=bpe_step([list("low"),list("low"),list("lower")])
        self.assertEqual(pair,("l","o"));self.assertEqual(sum(map(len,merged)),8)
    def test_gradient(self):
        self.assertLess(train_scalar()[-1][1],train_scalar()[0][1])
        self.assertGreater(train_scalar(rate=1.2)[-1][1],train_scalar()[0][1])
    def test_bigram(self):
        self.assertEqual(generate(bigram("a b a b"),"a",2),["a","b","a"])
    def test_cosine(self):
        self.assertAlmostEqual(cosine([1,0],[10,0]),1)
        with self.assertRaises(ValueError): cosine([0,0],[1,0])
        with self.assertRaises(ValueError): cosine([1],[1,0])
    def test_retrieve(self):
        self.assertEqual(retrieve([1,0])[0][1],"refund")
        self.assertEqual(evidence([-1,0])["status"],"unsupported")
    def test_agent(self):
        s=FakeService();args={"id":"PBI-42","build":"build-1","key":"run-1"}
        self.assertEqual(s.tool("bogus",{})["status"],"denied")
        self.assertEqual(s.tool("publish",args)["status"],"denied")
        self.assertEqual(s.tool("publish",args,("PBI-99","build-1"))["status"],"denied")
        self.assertEqual(len(s.writes),0)
        self.assertEqual(s.tool("publish",args,("PBI-42","build-1"),True)["status"],"unknown")
        self.assertEqual(s.verify("run-1")["status"],"confirmed")
        self.assertEqual(s.tool("publish",args,("PBI-42","build-1"))["status"],"confirmed")
        self.assertEqual(len(s.writes),1)
    def test_heading(self):
        self.assertTrue(exact_heading("<h1>Expected</h1>","Expected"))
        self.assertFalse(exact_heading("<h1>Different</h1><footer>Expected</footer>","Expected"))
    def test_gate(self):
        b={"critical":True,"a":False,"b":False};c={"critical":False,"a":True,"b":True}
        self.assertEqual(gate(b,c,["critical"])["status"],"block")
        self.assertEqual(gate(b,{},["critical"])["status"],"unverified")
        self.assertEqual(gate(b,{"critical":True,"a":True,"b":True},["critical"])["status"],"pass")
    def test_coverage(self):
        self.assertEqual(coverage(["AC-1"],{"AC-1":True},"x","y"),"wrong_build")
        self.assertEqual(coverage(["AC-1"],{},"x","x"),"unverified")
        self.assertEqual(coverage(["AC-1"],{"AC-1":True},"x","x"),"pass")
    def test_serving(self):
        self.assertEqual(weight_gb(7,16),14)
        self.assertAlmostEqual(kv_gb(32,32,128,4096)/kv_gb(32,8,128,4096),4)
        self.assertEqual(capacity(ROWS)["rps"],4)
        self.assertIsNone(capacity(ROWS,100,10))
if __name__=="__main__":unittest.main()
