"""Ideal memory and synthetic SLO calculations, not a GPU benchmark."""
ROWS=[
    {"rps":1,"ttft":120,"tpot":23,"errors":0},
    {"rps":2,"ttft":150,"tpot":30,"errors":0},
    {"rps":4,"ttft":220,"tpot":48,"errors":0},
    {"rps":6,"ttft":430,"tpot":62,"errors":0},
    {"rps":8,"ttft":710,"tpot":85,"errors":1},
]
def weight_gb(total_billion,bits):
    return total_billion*bits/8
def kv_gb(layers,heads,head_dim,tokens,bytes_value=2):
    return 2*layers*heads*head_dim*tokens*bytes_value/1e9
def capacity(rows,ttft=500,tpot=50):
    passing=[r for r in rows if r["ttft"]<ttft and r["tpot"]<tpot and r["errors"]==0]
    return max(passing,key=lambda r:r["rps"]) if passing else None
if __name__=="__main__":
    for bits in (16,8,4):print(bits,"bit ideal weights GB",weight_gb(7,bits))
    print("8 KV heads",kv_gb(32,8,128,4096))
    print("Highest tested passing synthetic rate",capacity(ROWS))
