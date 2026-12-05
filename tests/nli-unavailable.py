"""Real engine fallback probe. This changes process configuration only."""
import json
import os
import sys
from pathlib import Path
root = Path(__file__).resolve().parents[2] / ".engine-reference" / "rag"
os.environ["NLI_MODEL"] = str(root / "missing-model-for-failure-test")
os.environ["HF_HUB_OFFLINE"] = "1"
os.environ["EMBED_BACKEND"] = "lexical"
sys.path.insert(0, str(root))
from skilltwin_rag.assess import assess
sample = json.loads((root / "data/examples/net_good.json").read_text(encoding="utf-8"))
report = assess("it_u4", sample["log"], audience="student")
reqs = {r["id"]: r for r in report["requirements"]}
assert reqs["R1"]["status"] == "VERIFIED"
assert reqs["R2"]["status"] == "VERIFIED"
assert reqs["R6"]["status"] == "PARTIAL"
assert reqs["R6"]["needs_teacher_review"] is True
assert report["integrity"]["quotes_verified"] is True
print("PASS real engine unavailable-NLI fallback preserves rule checks and requests teacher review")

