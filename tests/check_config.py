"""Suite check: the vehicle config holds exactly the published figures in devpost/sources.md, and nothing else in Assets/ repeats them."""
import pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent.parent
cfgs = [p for p in (root / "Assets").rglob("VehicleConfig.ts")]
if not cfgs:
    print("FAIL: no Assets/**/VehicleConfig.ts yet"); sys.exit(1)
text = cfgs[0].read_text()
need = ["115.6", "140.2", "243.8", "189.4", "117.3", "87.1"]
missing = [n for n in need if n not in text]
if not re.search(r"\b75(\.0)?\b", text): missing.append("75")
if missing:
    print("FAIL: config is missing published figures:", missing); sys.exit(1)
dupes = []
for p in (root / "Assets").rglob("*.ts"):
    if p == cfgs[0] or "Packages" in p.parts: continue
    t = p.read_text(errors="replace")
    dupes += [f"{p.relative_to(root)}: {n}" for n in ("115.6", "140.2", "243.8", "117.3") if n in t]
if dupes:
    print("FAIL: vehicle numbers repeated outside the config:", dupes); sys.exit(1)
print("OK: one config file holds the published figures")
