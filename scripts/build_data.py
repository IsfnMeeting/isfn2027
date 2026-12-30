"""Build the app's data files from the ISFN 2027 Excel files.

Run (from the 'meeting app' folder):
    C:\\Users\\sedut\\AppData\\Local\\anaconda3\\envs\\isfn\\python.exe scripts\\build_data.py

Reads  ..\\מושבים\\abstracts selection\\
    ISFN2027 agenda with talk times.xlsx            (day schedule, sessions, talk times)
    ISFN2027 all abstracts - for KLD <latest>.xlsx  (talk + poster titles and abstracts)
    ISFN2027 late posters (...) - for KLD <latest>.xlsx (late posters with boards)
    Copy of isfn ... 2409.xlsx                      (registrations: workplace of speakers)
Writes data/program.js and data/posters.js, and stamps a new cache version in sw.js.

Only public fields are written (no emails, phones, judges or internal notes).
"""
import datetime as dt
import glob
import json
import os
import re
import sys

import openpyxl

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
SRC = os.path.normpath(os.path.join(APP, "..", "מושבים", "abstracts selection"))

DAYS = [
    ("sun", "Sunday, January 10, 2027", "2027-01-10", "Sun", "Jan 10"),
    ("mon", "Monday, January 11, 2027", "2027-01-11", "Mon", "Jan 11"),
    ("tue", "Tuesday, January 12, 2027", "2027-01-12", "Tue", "Jan 12"),
]
DAY_BY_LONG = {d[1]: d for d in DAYS}
POSTER_DAY = {"A": "sun", "B": "mon"}
PLACEHOLDER_AUTHORS = {"(in your system)", ""}

# Posters withdrawn after the Excel files were made: board -> presenter (must match, as a safety check).
# Remove an entry once the poster is gone from the source files.
WITHDRAWN_POSTERS = {
    "A188": "Benjamin Lifshitz",   # not attending (mail window, 30.12)
}

warnings = []


def latest(pattern):
    files = [f for f in glob.glob(os.path.join(SRC, pattern)) if not os.path.basename(f).startswith("~$")]
    if not files:
        sys.exit(f"No file matches: {pattern}")
    return max(files, key=os.path.getmtime)


def rows(path, sheet):
    ws = openpyxl.load_workbook(path, read_only=True, data_only=True)[sheet]
    it = ws.iter_rows(values_only=True)
    head = [str(h).strip() if h is not None else "" for h in next(it)]
    out = []
    for r in it:
        if not any(c is not None and str(c).strip() for c in r):
            continue
        out.append({h: (str(v).strip() if v is not None else "") for h, v in zip(head, r)})
    return out


def clean(text):
    text = (text or "").replace("\r\n", "\n").replace("\r", "\n")
    text = re.sub(r"[ \t]+\n", "\n", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def norm(name):
    return re.sub(r"[^a-z]", "", (name or "").lower())


def hhmm(t):
    t = str(t).strip()
    m = re.match(r"^(\d{1,2}):(\d{2})", t)
    return f"{int(m.group(1)):02d}:{m.group(2)}" if m else t


def span(text):
    a, b = re.split(r"\s*[-–]\s*", text.strip())
    return hhmm(a), hhmm(b)


def main():
    agenda = os.path.join(SRC, "ISFN2027 agenda with talk times.xlsx")
    abstracts = latest("ISFN2027 all abstracts - for KLD *.xlsx")
    late = latest("ISFN2027 late posters*for KLD*.xlsx")
    regs = latest("Copy of isfn *.xlsx")
    print("Sources:")
    for f in (agenda, abstracts, late, regs):
        print("  ", os.path.basename(f))

    # ---------- workplaces (registrations) ----------
    reg_rows = rows(regs, "Registrations")
    work_by_id, work_by_name = {}, {}
    for r in reg_rows:
        w = r.get("Workplace", "")
        if r.get("ID"):
            work_by_id[r["ID"]] = w
        key = norm(r.get("First Name", "") + r.get("Last Name", ""))
        if key:
            work_by_name.setdefault(key, set()).add(w)

    def workplace(name, abs_id=""):
        if abs_id and work_by_id.get(abs_id):
            return work_by_id[abs_id]
        base = re.sub(r"\(.*?\)", "", name)
        ws = {w for w in work_by_name.get(norm(base), set()) if w}
        return ws.pop() if len(ws) == 1 else ""

    # ---------- talk titles / abstracts ----------
    talk_info = {}
    for r in rows(abstracts, "Talks"):
        code = r["Session"].split()[0]
        talk_info[(code, r["Speaker"])] = r
    for r in rows(abstracts, "Talks without abstract"):
        code = r["Session"].split()[0]
        talk_info.setdefault((code, r["Speaker"]), r)

    # ---------- sessions and talks (agenda) ----------
    sessions = {}
    for r in rows(agenda, "Sessions overview"):
        if not re.match(r"^[A-F]\d$", r["Code"]):
            continue
        chairs = re.sub(r"\s*\(co-chair\)", "", r["Chairs"])
        chairs = [c.strip() for c in re.split(r",| and ", chairs) if c.strip()]
        sessions[r["Code"]] = {
            "code": r["Code"], "title": r["Session"], "hall": r["Hall"],
            "chairs": chairs, "day": DAY_BY_LONG[r["Day"]][0], "slot": r["Slot time"],
            "talks": [],
        }

    speakers = {}
    for r in rows(agenda, "Talks"):
        s = sessions.get(r["Code"])
        if not s:
            warnings.append(f"Talk in unknown session {r['Code']}: {r['Speaker']}")
            continue
        info = talk_info.get((r["Code"], r["Speaker"]), {})
        if not info:
            warnings.append(f"{r['Code']} {r['Speaker']}: not in abstracts file")
        tid = f"{r['Code']}-{int(float(r['#'])):02d}"
        talk = {
            "id": tid, "start": hhmm(r["Start"]), "end": hhmm(r["End"]),
            "speaker": r["Speaker"],
            "aff": workplace(r["Speaker"], info.get("Abstract ID", "")),
            "title": clean(info.get("Title", "")),
            "abstract": clean(info.get("Abstract", "")),
        }
        s["talks"].append(talk)

    for s in sessions.values():
        s["talks"].sort(key=lambda t: (t["start"], t["id"]))

    # ---------- day schedule ----------
    days = []
    for key, long, iso, short, date in DAYS:
        days.append({"id": key, "label": short, "date": date, "long": long, "iso": iso, "items": []})
    day_by_key = {d["id"]: d for d in days}
    for r in rows(agenda, "Day schedule"):
        d = day_by_key[DAY_BY_LONG[r["Day"]][0]]
        start, end = span(r["Time"])
        item = r["Item"]
        entry = {"start": start, "end": end, "title": item}
        if re.match(r"^Slot \d", item):
            entry["kind"] = "parallel"
            entry["title"] = "Parallel sessions"
            entry["sessions"] = [s for s in sessions.values() if s["day"] == d["id"] and s["slot"] == r["Time"]]
            entry["sessions"].sort(key=lambda s: s["code"])
            if not entry["sessions"]:
                warnings.append(f"No sessions found for {r['Day']} {r['Time']}")
        elif "Plenary" in item:
            entry["kind"] = "plenary"
            m = re.match(r"^(.*?Plenary Lecture \d+)\s*--\s*(.+)$", item)
            if m:
                entry["title"], entry["speaker"] = m.group(1), m.group(2)
        elif re.search(r"Lunch|Coffee|Break", item, re.I):
            entry["kind"] = "break"
        else:
            entry["kind"] = "general"
        d["items"].append(entry)
    for d in days:
        d["items"].sort(key=lambda e: e["start"])

    # ---------- posters ----------
    posters, seen = [], set()

    def add_poster(board, pid, presenter, work, topic, title, authors, abstract):
        if not board or pid in seen:
            return
        if board in WITHDRAWN_POSTERS:
            if WITHDRAWN_POSTERS[board] == presenter:
                print(f"Skipped withdrawn poster {board} ({presenter})")
                return
            warnings.append(f"{board}: listed as withdrawn ({WITHDRAWN_POSTERS[board]}) but the file has {presenter} - kept")
        seen.add(pid)
        posters.append({
            "board": board, "day": POSTER_DAY.get(board[0], ""), "presenter": presenter,
            "aff": work, "topic": re.sub(r"\s+:\s*", ": ", topic or ""), "title": clean(title),
            "authors": "" if (authors or "") in PLACEHOLDER_AUTHORS else clean(authors),
            "abstract": clean(abstract),
        })

    for r in rows(abstracts, "Posters"):
        add_poster(r["Board"], r["Abstract ID"], r["Presenter"], r["Workplace"], r["Topic"],
                   r["Title"], r["Authors"], r["Abstract"])
    for r in rows(late, "Late posters"):
        add_poster(r["Board"], r["ID"], r["Presenter"], r["Workplace"], r["Topic"],
                   r["Title"], r["Authors"], r["Abstract"])
    posters.sort(key=lambda p: p["board"])

    # ---------- write ----------
    stamp = dt.datetime.now().strftime("%Y-%m-%d %H:%M")
    meta = {"built": stamp, "sources": [os.path.basename(f) for f in (agenda, abstracts, late)]}
    os.makedirs(os.path.join(APP, "data"), exist_ok=True)
    with open(os.path.join(APP, "data", "program.js"), "w", encoding="utf-8") as f:
        f.write("/* Generated by scripts/build_data.py - do not edit by hand. */\n")
        f.write("window.PROGRAM = " + json.dumps({"meta": meta, "days": days}, ensure_ascii=False, indent=1) + ";\n")
    with open(os.path.join(APP, "data", "posters.js"), "w", encoding="utf-8") as f:
        f.write("/* Generated by scripts/build_data.py - do not edit by hand. */\n")
        f.write("window.POSTERS = " + json.dumps(posters, ensure_ascii=False, indent=1) + ";\n")

    sw = os.path.join(APP, "sw.js")
    if os.path.exists(sw):
        txt = open(sw, encoding="utf-8").read()
        txt = re.sub(r'const VERSION = "[^"]*";', f'const VERSION = "isfn27-{dt.datetime.now():%Y%m%d%H%M}";', txt)
        open(sw, "w", encoding="utf-8").write(txt)

    n_talks = sum(len(s["talks"]) for s in sessions.values())
    print(f"\nSessions: {len(sessions)}  Talks: {n_talks}")
    print(f"  talks with title: {sum(1 for s in sessions.values() for t in s['talks'] if t['title'])}")
    print(f"  talks with abstract: {sum(1 for s in sessions.values() for t in s['talks'] if t['abstract'])}")
    print(f"  speakers with workplace: {sum(1 for s in sessions.values() for t in s['talks'] if t['aff'])}")
    for k in POSTER_DAY.values():
        print(f"Posters {k}: {sum(1 for p in posters if p['day'] == k)}")
    print(f"  posters without abstract: {[p['board'] for p in posters if not p['abstract']]}")
    if warnings:
        print("\nWARNINGS:")
        for w in warnings:
            print("  -", w)


if __name__ == "__main__":
    main()
