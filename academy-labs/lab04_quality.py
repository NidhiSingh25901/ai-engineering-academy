"""Regression and exact heading evidence checks."""
from html.parser import HTMLParser
class Headings(HTMLParser):
    def __init__(self):
        super().__init__();self.active=False;self.headings=[];self.current=""
    def handle_starttag(self,tag,attrs):
        if tag=="h1": self.active=True; self.current=""
    def handle_endtag(self,tag):
        if tag=="h1" and self.active:self.headings.append(self.current.strip());self.active=False
    def handle_data(self,data):
        if self.active:self.current+=data
def exact_heading(html,expected):
    parser=Headings();parser.feed(html);return expected in parser.headings
def gate(baseline,candidate,critical):
    if any(k not in candidate or candidate[k] is None for k in baseline):
        return {"status":"unverified"}
    regressions=[k for k in critical if baseline.get(k) is True and candidate.get(k) is not True]
    return {"status":"block" if regressions else "pass","regressions":regressions}
def coverage(expected,results,expected_build,actual_build):
    if expected_build!=actual_build:return "wrong_build"
    if any(i not in results or results[i] is None for i in expected):return "unverified"
    return "pass" if all(results[i] is True for i in expected) else "fail"
if __name__=="__main__":
    print(exact_heading("<h1>Different</h1><footer>Expected</footer>","Expected"))
    print(gate({"critical":True,"a":False,"b":False},{"critical":False,"a":True,"b":True},["critical"]))
