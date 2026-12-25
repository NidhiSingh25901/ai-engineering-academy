"""A fake issue service and approval-bound idempotent writes; no real API."""
from dataclasses import dataclass,field
ISSUE={"id":"PBI-42","criteria":["AC-1"],"build":"build-1"}

@dataclass
class FakeService:
    writes: dict=field(default_factory=dict)
    def tool(self,name,args,approved=None,simulate_timeout=False):
        if name=="get_issue":
            if args.get("id")!=ISSUE["id"]: return {"status":"missing"}
            return {"status":"found",**ISSUE}
        if name!="publish": return {"status":"denied"}
        key=args.get("key"); issue=args.get("id"); build=args.get("build")
        if not key or not approved or approved!=(issue,build) or issue!=ISSUE["id"] or build!=ISSUE["build"]:
            return {"status":"denied"}
        receipt={"status":"confirmed","id":issue,"build":build,"key":key}
        if key in self.writes:
            if self.writes[key]!=receipt:return {"status":"conflict"}
            return self.writes[key]
        self.writes[key]=receipt
        if simulate_timeout:return {"status":"unknown","key":key}
        return receipt
    def verify(self,key):
        return self.writes.get(key,{"status":"not_found"})
if __name__=="__main__":
    s=FakeService()
    print(s.tool("get_issue",{"id":"PBI-42"}))
    args={"id":"PBI-42","build":"build-1","key":"run-1"}
    print(s.tool("publish",args))
    print(s.tool("publish",args,("PBI-42","build-1"),simulate_timeout=True))
    print(s.verify("run-1"),"writes:",len(s.writes))
