"""Run veraPDF on one PDF and return the failed rules."""
import json, subprocess, sys, os
VERAPDF = os.environ.get("VERAPDF", "verapdf")

def check(pdf, flavour="ua1", timeout=600):
    env = dict(os.environ); env.pop("JAVA_TOOL_OPTIONS", None)
    r = subprocess.run([VERAPDF, "-f", flavour, "--format", "json", pdf],
                       capture_output=True, text=True, timeout=timeout, env=env)
    out = r.stdout
    i = out.find("{")
    try:
        data = json.loads(out[i:])
    except Exception:
        return {"error": (r.stderr or out)[-400:], "compliant": False, "rules": []}
    job = data["report"]["jobs"][0]
    if "validationResult" not in job:
        return {"error": json.dumps(job.get("taskException") or job)[:400], "compliant": False, "rules": []}
    vr = job["validationResult"]
    vr = vr[0] if isinstance(vr, list) else vr
    det = vr["details"]
    rules = [{"clause": x["clause"], "test": x["testNumber"], "failed": x["failedChecks"],
              "desc": x["description"][:160]} for x in det.get("ruleSummaries", []) if x.get("ruleStatus") == "FAILED"]
    return {"compliant": bool(vr.get("compliant")), "failed_rules": det.get("failedRules"),
            "failed_checks": det.get("failedChecks"), "passed_checks": det.get("passedChecks"), "rules": rules}

if __name__ == "__main__":
    for p in sys.argv[1:]:
        res = check(p)
        print(os.path.basename(p), "PASS" if res["compliant"] else "FAIL",
              res.get("failed_rules"), res.get("failed_checks"), res.get("error", ""))
        for x in res["rules"]:
            print(f"   {x['clause']}-{x['test']} x{x['failed']}: {x['desc']}")
