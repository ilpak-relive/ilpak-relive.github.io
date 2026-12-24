#!/bin/sh
# Local-only layout check (design D14): no horizontal scroll at 360/390/900/1024/1280px on the four pages
# and the event pages' password screen, and the main page date/time/venue at 16px or more at 360px.
# It builds its own copy with a made-up password into dist-layout/ (lock-event-site D7), so neither dist/
# nor SITE_PASSWORD is needed.
# With Galmuri7 loaded, the main page date fits on one line at every width (replace-logo-and-title-font D8).
# Also the animated backdrop (animate-backdrop D8): at 1280px the floor rows loop without a seam, and
# the floor rows and dot layers animate, or all stop when reduced motion is on.
# And the main CRT (animate-main-crt D10): at 1280px its eight animations run (three loop, the boot ends
# between 4s and 6s) or all stop under reduced motion; at 360 and 1280px nothing moves while the boot runs
# (paused at 0, 1500, 4500, 6000ms) and 6000ms shows the finished screen; every typed line fits on one line.
# Needs local Chrome; CI does not run this. Extra Chrome flags can go in CHROME_FLAGS, e.g. to block
# the font hosts and check the fallback fonts:
#   CHROME_FLAGS='--host-resolver-rules=MAP fonts.googleapis.com ~NOTFOUND,MAP fonts.gstatic.com ~NOTFOUND,MAP cdn.jsdelivr.net ~NOTFOUND'
# or to check the backdrop with reduced motion on:
#   CHROME_FLAGS=--force-prefers-reduced-motion
set -eu
cd "$(dirname "$0")/.."
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
PORT="${PORT:-8765}"
CHROME_FLAGS="${CHROME_FLAGS:-}"

node tests/layout/prepare.mjs

python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 &
SERVER=$!
trap 'kill "$SERVER" 2>/dev/null || true' EXIT INT TERM

python3 -I -c '
import socket, sys, time
port = int(sys.argv[1])
for _ in range(100):
    try:
        socket.create_connection(("127.0.0.1", port), timeout=0.2).close()
        sys.exit(0)
    except OSError:
        time.sleep(0.1)
sys.exit("http server did not start")
' "$PORT"

"$CHROME" --headless=new --disable-gpu --hide-scrollbars --dump-dom --virtual-time-budget=10000 ${CHROME_FLAGS:+"$CHROME_FLAGS"} \
  "http://127.0.0.1:$PORT/tests/layout/harness.html" 2>/dev/null | python3 -I -c '
import html, json, re, sys
dom = sys.stdin.read()
m = re.search(r"<pre id=\"result\">(.*?)</pre>", dom, re.S)
if not m:
    sys.exit("layout-check: no result in the harness output")
data = json.loads(html.unescape(m.group(1)))
if "error" in data:
    sys.exit("layout-check: harness error: " + data["error"])
for r in data["results"]:
    ok = r["scrollWidth"] <= r["clientWidth"]
    fonts = " ".join("%s=%s" % (k, v) for k, v in r["fonts"].items() if v is not None)
    extra = ""
    if r["timeVenueBreak"] is not None:
        extra = " time/venue: %s line(s) + %s line(s), %s" % (r["timeLines"], r["venueLines"], "breaks after //" if r["timeVenueBreak"] else "one line")
    if r.get("dateLines") is not None:
        extra += " date: %d line(s)" % r["dateLines"]
    print("%-5s %-38s %5dpx scroll %d/%d%s%s" % ("ok" if ok else "FAIL", r["page"], r["width"], r["scrollWidth"], r["clientWidth"], (" " + fonts) if fonts else "", extra))
    if not ok:
        print("      overflowing: " + ", ".join(r["overflowing"]))
for r in data["results"]:
    b = r.get("backdrop")
    if b:
        print("%-5s %-38s %5dpx backdrop: reduced motion %s, %d floor rows, animation off on %d/%d, looping on %d/%d" % ("ok" if b["ok"] else "FAIL", r["page"], r["width"], "on" if b["reduced"] else "off", b["rows"], b["off"], b["total"], b["looping"], b["total"]))
    s = r.get("seam")
    if s:
        if s["skipped"]:
            detail = "skipped (reduced motion), 13 rows not animated" if s["ok"] else "reduced motion on, but rows are missing or still animated"
        elif "error" in s:
            detail = s["error"]
        else:
            detail = "max gap %.3fpx at 1999ms (limit 0.5px), row 1 travels %.1fpx" % (s["maxGap"], s["travel"])
        print("%-5s %-38s %5dpx floor seam: %s" % ("ok" if s["ok"] else "FAIL", r["page"], r["width"], detail))
for r in data["results"]:
    c = r.get("crt")
    if c:
        missing = (", missing " + " ".join(c["missing"])) if c["missing"] else ""
        boot = "boot ends at %.0fms (4000-6000)" % c["bootEnd"] if c["bootEnd"] is not None else "no boot animation found"
        print("%-5s %-38s %5dpx CRT: reduced motion %s, animation off on %d/%d, looping %d/%d, %s%s" % ("ok" if c["ok"] else "FAIL", r["page"], r["width"], "on" if c["reduced"] else "off", c["off"], c["total"], c["looping"], c["loops"], boot, missing))
    b = r.get("bootLayout")
    if b:
        f = b["finished"]
        missing = (", missing " + " ".join(b["missing"])) if b["missing"] else ""
        start = "at 0ms text hidden %d/7; " % b["hiddenAtStart"] if b["paused"] else ""
        print("%-5s %-38s %5dpx boot layout: max shift %.2fpx over %s ms (limit 0.5px), %d animations paused; %sat 6000ms text shown %d/%d, segments filled %d/%d, progress and 70%% shown %d/%d, carets hidden %d/%d, power-on cover %s%s" % (
            "ok" if b["ok"] else "FAIL", r["page"], r["width"], b["maxShift"], "/".join(str(t) for t in b["times"]), b["paused"], start,
            f["textShown"], f["lines"], f["segmentsFilled"], f["segments"], f["bootShown"], f["boots"], f["caretsHidden"], f["carets"],
            "hidden" if f["coverHidden"] else "VISIBLE", missing))
for r in data["results"]:
    t = r.get("terminalLines")
    if t is not None:
        ok = len(t) == 7 and all(n == 1 for n in t)
        print("%-5s %-38s %5dpx terminal: %d typed lines, text lines each %s" % ("ok" if ok else "FAIL", r["page"], r["width"], len(t), t))
print("fonts loaded: " + ", ".join(data["results"][0]["fontsLoaded"]) if data["results"][0]["fontsLoaded"] else "fonts loaded: none (fallback fonts)")
print("PASS" if data["pass"] else "FAIL")
sys.exit(0 if data["pass"] else 1)
'
