"""Milestone 5: persistent synthetic QA workflow. SQLite, no external writes."""
import hashlib, json, sqlite3
from core import read_ticket

def hash_of(value):
    return hashlib.sha256(json.dumps(value,sort_keys=True,separators=(",",":")).encode()).hexdigest()

class Workflow:
    def __init__(self, path=":memory:"):
        self.db = sqlite3.connect(path)
        self.db.row_factory = sqlite3.Row
        self.db.executescript("""
          CREATE TABLE IF NOT EXISTS jobs(
            id TEXT PRIMARY KEY, snapshot TEXT NOT NULL, tests TEXT NOT NULL,
            status TEXT NOT NULL, approval TEXT
          );
          CREATE TABLE IF NOT EXISTS receipts(
            operation TEXT PRIMARY KEY, job_id TEXT NOT NULL, result TEXT NOT NULL
          );
        """)
    def prepare(self,ticket_id,role="reader",omit_last=False):
        ticket=read_ticket(ticket_id,role)
        if "error" in ticket or ticket["pr_sha"] != ticket["deployed_sha"]:
            raise ValueError("ticket inaccessible or stale deployment")
        tests=[{"criterion":c.split(":")[0],"expected":c.partition(": ")[2]} 
               for c in ticket["criteria"]]
        if omit_last: tests=tests[:-1]
        required={c.split(":")[0] for c in ticket["criteria"]}
        covered={t["criterion"] for t in tests}
        status="waiting_approval" if covered == required else "blocked"
        snapshot=hash_of(ticket)
        job_id=hash_of([snapshot,tests])
        with self.db:
            self.db.execute("INSERT OR IGNORE INTO jobs VALUES(?,?,?,?,NULL)",
                (job_id,snapshot,json.dumps(tests),status))
        return self.get(job_id)
    def get(self,job_id):
        row=self.db.execute("SELECT * FROM jobs WHERE id=?",(job_id,)).fetchone()
        if not row: raise ValueError("unknown job")
        out=dict(row);out["tests"]=json.loads(out["tests"])
        return out
    def approve(self,job_id,snapshot_hash):
        row=self.get(job_id)
        if row["status"]!="waiting_approval" or row["snapshot"]!=snapshot_hash:
            raise ValueError("missing coverage or snapshot changed")
        token=hash_of([row["snapshot"],row["tests"]])
        with self.db:
            self.db.execute("UPDATE jobs SET status='approved', approval=? WHERE id=?",(token,job_id))
        return self.get(job_id)
    def publish(self,job_id,approval,executed):
        """Only simulated local receipt; external idempotency needs remote support."""
        row=self.get(job_id)
        if row["status"] not in ("approved","published") or row["approval"] != approval:
            raise ValueError("approval required")
        required={c["criterion"] for c in row["tests"]}
        if set(executed)!=required or any(executed[c] is not True for c in required):
            raise ValueError("missing or failed executed evidence")
        operation=hash_of([job_id,approval,"local-receipt"])
        result={"receipt":operation[:12],"job_id":job_id,"result":"simulated publication"}
        with self.db:
            self.db.execute("INSERT OR IGNORE INTO receipts VALUES(?,?,?)",
                            (operation,job_id,json.dumps(result)))
            self.db.execute("UPDATE jobs SET status='published' WHERE id=?",(job_id,))
        stored=self.db.execute("SELECT result FROM receipts WHERE operation=?",(operation,)).fetchone()
        return json.loads(stored["result"])
    def close(self): self.db.close()

if __name__=="__main__":
    w=Workflow()
    print("Incomplete plan:",w.prepare("42",omit_last=True)["status"])
    job=w.prepare("42")
    print("Before approval:",job["status"])
    approved=w.approve(job["id"],job["snapshot"])
    print(w.publish(job["id"],approved["approval"],{"AC-1":True,"AC-2":True}))
    w.close()
