#!/usr/bin/env python3
"""Sorteia a RFC do dia (sem repetir) e grava assets/data/rfc-hoje.json."""
import hashlib, json, re, sys, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

BASE = "https://www.rfc-editor.org"
DATA = Path(__file__).resolve().parent.parent / "assets" / "data"
TODAY_FILE = DATA / "rfc-hoje.json"
HISTORY_FILE = DATA / "rfc-historico.json"   # {"AAAA-MM-DD": numero}


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "matesu-rfc-diario"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def catalog(xml_bytes):
    """Todas as RFCs publicadas que têm versão em texto."""
    out = {}
    for e in ET.fromstring(xml_bytes).findall("{*}rfc-entry"):
        formats = {f.text for f in e.findall("{*}format/{*}file-format")}
        if not formats & {"TEXT", "ASCII"}:
            continue
        number = int(e.findtext("{*}doc-id")[3:])
        abstract = e.find("{*}abstract")
        paragraphs = [] if abstract is None else [
            " ".join("".join(p.itertext()).split()) for p in abstract]
        out[number] = {"title": e.findtext("{*}title"),
                       "summary": [p for p in paragraphs if p]}
    return out


def excerpt(text, limit=600):
    """Para RFCs sem abstract: primeiros parágrafos de prosa do documento."""
    text = text.replace("\r", "")
    intro = re.search(r"^(?:\d+\.?[ \t]+)?(?:Introduction|INTRODUCTION)[ \t]*$", text, re.M)
    if intro:
        text = text[intro.end():]
    out, size = [], 0
    for block in re.split(r"\n\s*\n", text):
        p = " ".join(block.split())
        letters = sum(c.isalpha() or c == " " for c in p)
        # descarta cabeçalhos, sumário, rodapés e diagramas
        if len(p) < 120 or "...." in p or letters / len(p) < 0.8:
            continue
        if len(p) > limit - size:
            p = p[:limit - size].rsplit(" ", 1)[0] + "…"
        out.append(p)
        size += len(p)
        if size > limit * 0.6:
            break
    return out


def pick(numbers, used, day):
    """Escolha pseudoaleatória e reproduzível entre as RFCs ainda não exibidas."""
    pool = [n for n in numbers if n not in used] or list(numbers)
    return min(pool, key=lambda n: hashlib.sha256(f"{day}:{n}".encode()).digest())


def main():
    day = datetime.now(ZoneInfo("America/Sao_Paulo")).date().isoformat()
    history = json.loads(HISTORY_FILE.read_text()) if HISTORY_FILE.exists() else {}
    if day in history and TODAY_FILE.exists():
        print(f"{day}: já gerado (RFC {history[day]})")
        return

    rfcs = catalog(get(f"{BASE}/rfc-index.xml"))
    if len(rfcs) < 8000 and "--test" not in sys.argv:
        sys.exit(f"índice suspeito: só {len(rfcs)} RFCs")
    number = pick(rfcs, set(history.values()), day)
    item = rfcs[number]
    summary = item["summary"]
    if not summary:
        summary = excerpt(get(f"{BASE}/rfc/rfc{number}.txt").decode("utf-8", "replace"))

    DATA.mkdir(parents=True, exist_ok=True)
    TODAY_FILE.write_text(json.dumps(
        {"date": day, "number": number, "title": item["title"], "summary": summary},
        ensure_ascii=False, indent=2) + "\n")
    history[day] = number
    HISTORY_FILE.write_text(json.dumps(history, indent=0) + "\n")
    print(f"{day}: RFC {number} - {item['title']}")


if __name__ == "__main__":
    main()
