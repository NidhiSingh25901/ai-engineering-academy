"""Local HTTP benchmark of synthetic app, NOT a real LLM/GPU benchmark."""
import argparse,json,time,statistics,urllib.request
def run(url,n):
    times=[];ok=0
    for _ in range(n):
        req=urllib.request.Request(url+"/ask",data=b'{"question":"refund"}',method="POST",
                headers={"Content-Type":"application/json","X-Workshop-Token":"demo-reader"})
        start=time.perf_counter()
        try:
            with urllib.request.urlopen(req,timeout=5) as r:
                data=json.loads(r.read())
                ok+=int(r.status==200 and data["result"]["citations"]==["refund-v2"])
        finally:
            times.append((time.perf_counter()-start)*1000)
    ts=sorted(times)
    return {"samples":n,"verified_success":ok,"p50_ms":statistics.median(ts),
            "p95_ms":ts[max(0,(__import__("math").ceil(.95*n))-1)],"mode":"local serial synthetic requests"}
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--url",default="http://127.0.0.1:8000");p.add_argument("--n",type=int,default=10)
    a=p.parse_args()
    if not 1<=a.n<=100: p.error("n must be 1 to 100")
    if a.url!="http://127.0.0.1:8000": p.error("this learning benchmark is local-only")
    print(json.dumps(run(a.url,a.n),indent=2))
