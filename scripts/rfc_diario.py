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
CATALOG_FILE = DATA / "rfc-catalogo.json"    # usado pelo botão "Another RFC"; não é versionado


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "matesu-rfc-diario"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def tag(element):
    return element.tag.rsplit("}", 1)[-1].lower()


def catalog(xml_bytes):
    """Entradas do índice oficial: {numero: {title, summary}}."""
    out = {}
    for e in ET.fromstring(xml_bytes).iter():
        if tag(e) != "rfc-entry":
            continue
        fields = {tag(child): child for child in e}
        match = re.search(r"\d+", fields["doc-id"].text or "") if "doc-id" in fields else None
        if not match or "title" not in fields:
            continue
        abstract = fields.get("abstract")
        paragraphs = [] if abstract is None else [
            " ".join("".join(p.itertext()).split()) for p in abstract]
        out[int(match.group())] = {"title": fields["title"].text,
                                   "summary": [p for p in paragraphs if p]}
    return out


def write_catalog(rfcs):
    DATA.mkdir(parents=True, exist_ok=True)
    CATALOG_FILE.write_text(json.dumps(
        {n: [i["title"], " ".join(i["summary"])[:900]] for n, i in rfcs.items()},
        ensure_ascii=False, separators=(",", ":")))


def choose(rfcs, used, day):
    """Sorteia até achar uma RFC com texto. Sem índice, usa o JSON de cada RFC."""
    candidates = set(rfcs or range(1, 9801))
    for _ in range(30):
        number = pick(candidates, used, day)
        candidates.discard(number)
        try:
            text = get(f"{BASE}/rfc/rfc{number}.txt").decode("utf-8", "replace")
            item = rfcs.get(number)
            if not item:
                meta = json.loads(get(f"{BASE}/rfc/rfc{number}.json"))
                abstract = " ".join((meta.get("abstract") or "").split())
                item = {"title": meta["title"].strip(),
                        "summary": [abstract] if abstract else []}
        except (OSError, ValueError, KeyError) as error:
            print(f"RFC {number} ignorada: {error}")
            continue
        return number, item, item["summary"] or excerpt(text)
    sys.exit("nenhuma RFC disponível após 30 tentativas")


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
        if p.startswith("[") or len(p) < 120 or "...." in p or letters / len(p) < 0.8:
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
    try:
        rfcs = catalog(get(f"{BASE}/rfc-index.xml"))
    except (OSError, ET.ParseError) as error:
        print(f"índice indisponível: {error}")
        rfcs = {}
    print(f"índice: {len(rfcs)} RFCs")
    if len(rfcs) < 8000 and "--test" not in sys.argv:
        rfcs = {}  # índice incompleto: usa o plano B
    if rfcs:
        write_catalog(rfcs)  # recriado a cada deploy
    if day in history and TODAY_FILE.exists():
        print(f"{day}: já gerado (RFC {history[day]})")
        return
    number, item, summary = choose(rfcs, set(history.values()), day)

    DATA.mkdir(parents=True, exist_ok=True)
    TODAY_FILE.write_text(json.dumps(
        {"date": day, "number": number, "title": item["title"], "summary": summary},
        ensure_ascii=False, indent=2) + "\n")
    history[day] = number
    HISTORY_FILE.write_text(json.dumps(history, indent=0) + "\n")
    print(f"{day}: RFC {number} - {item['title']}")


if __name__ == "__main__":
    main()
