"""Toy language-model math, no external dependencies."""
from collections import Counter, defaultdict
import math, random

def softmax(logits, temperature=1.0):
    if not logits or temperature <= 0: raise ValueError("nonempty scores, positive temperature required")
    m=max(logits); ex=[math.exp((x-m)/temperature) for x in logits]; return [x/sum(ex) for x in ex]

def bpe_step(words):
    pairs=Counter((a,b) for word in words for a,b in zip(word,word[1:]))
    if not pairs: return words,None
    a,b=max(pairs,key=pairs.get)
    merged=[]
    for word in words:
        out=[]; i=0
        while i<len(word):
            if i+1<len(word) and (word[i],word[i+1])==(a,b):
                out.append(a+b); i+=2
            else: out.append(word[i]); i+=1
        merged.append(out)
    return merged,(a,b)

def train_scalar(weight=0., target=3., rate=.1, steps=10):
    history=[(weight,(weight-target)**2)]
    for _ in range(steps):
        weight -= rate*2*(weight-target); history.append((weight,(weight-target)**2))
    return history

def bigram(text):
    model=defaultdict(Counter)
    tokens=text.split()
    for a,b in zip(tokens,tokens[1:]): model[a][b]+=1
    return model

def generate(model,start,n=6,seed=42):
    rng=random.Random(seed); output=[start]
    for _ in range(n):
        counts=model.get(output[-1],{})
        if not counts: break
        output.append(rng.choices(list(counts),weights=list(counts.values()),k=1)[0])
    return output

if __name__=="__main__":
    print("Temperature 0.5:",softmax([3,1,0],.5))
    print("Temperature 2:",softmax([3,1,0],2))
    words=[list(x) for x in ["low","low","low","lower","lower","lowest"]]
    for _ in range(3):
        words,pair=bpe_step(words); print("merge",pair,"tokens",sum(map(len,words)),words)
    print("Gradient descent",train_scalar())
    print("Bigram:",generate(bigram("I love AI I love Python I build AI"),"I"))
