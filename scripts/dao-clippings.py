"""Build a private Dao clippings catalog from visible messages and project transcripts."""
import argparse
import json
import os
import tempfile
from collections import Counter
from datetime import datetime
import sqlite3
import sys
from pathlib import Path
from urllib.parse import quote

from markdown_it import MarkdownIt

markdown = MarkdownIt("commonmark")


def blocks(text, key, title, href, **fields):
    if "```" not in text and "~~~" not in text:
        return
    title = next((line.strip() for line in title.splitlines() if line.strip()), "Untitled chat")
    if len(title) > 140:
        title = title[:139] + "…"
    for token in markdown.parse(text):
        if token.type == "fence":
            yield dict(id=f"{key}:{token.map[0]+1}", body=token.content,
                       language=(token.info.split() or [""])[0], thread=title,
                       href=href, **fields)


def rollout_blocks(path, thread, title, device, cache):
    if not path.is_file():
        path = Path(str(path) + ".zst")
    if not path.is_file():
        return
    st = path.stat()
    fingerprint = [2, st.st_size, st.st_mtime_ns, title[:140], device]
    saved = cache / (thread + ".json") if cache else None
    if saved and saved.exists():
        prior = json.loads(saved.read_text(encoding="utf-8"))
        if prior["source"] == fingerprint:
            yield from prior["blocks"]
            return
    opener = open
    if path.suffix == ".zst":
        from compression import zstd
        opener = zstd.open
    # Old and new rollouts can record the same visible message twice. Prefer
    # completed UI items and keep legacy-only occurrences from older turns.
    modern, legacy = [], []
    turn = ""
    href = f"codex://threads/{thread}"
    with opener(path, "rt", encoding="utf-8") as lines:
        for number, line in enumerate(lines):
            if '"event_msg"' not in line:
                continue
            try:
                event = json.loads(line)
            except json.JSONDecodeError:
                if not line.endswith("\n"):
                    break  # Active rollout with an unfinished trailing record.
                raise
            if event.get("type") != "event_msg":
                continue
            message = event["payload"]
            typ = message.get("type")
            if typ == "task_started":
                turn = message.get("turn_id", "")
                continue
            if typ == "item_completed":
                item = message.get("item", {})
                role = {"UserMessage":"user", "AgentMessage":"assistant"}.get(item.get("type"))
                if not role:
                    continue
                body = "\n".join(c["text"] for c in item.get("content", []) if isinstance(c, dict) and isinstance(c.get("text"), str))
                key = item.get("id", number)
                target = modern
            elif typ in ("user_message", "agent_message"):
                role = "user" if typ == "user_message" else "assistant"
                body, key, target = message.get("message", ""), number, legacy
            else:
                continue
            if not isinstance(body, str) or ("```" not in body and "~~~" not in body):
                continue
            stamp = int(datetime.fromisoformat(event["timestamp"].replace("Z", "+00:00")).timestamp()*1000)
            records = list(blocks(body, f"codex:{thread}:{key}", title, href, device=device, stamp=stamp))
            if records:
                target.append(((turn, role, body), records))
    result = [block for _, records in modern for block in records]
    duplicates = Counter(key for key, _ in modern)
    for key, records in legacy:
        if duplicates[key]:
            duplicates[key] -= 1
        else:
            result.extend(records)
    if saved:
        with tempfile.NamedTemporaryFile(mode="w", dir=cache, delete=False) as out:
            json.dump({"source":fingerprint,"blocks":result}, out)
        os.replace(out.name, saved)
    yield from result


def codex(home, device, cache):
    history = sqlite3.connect((home / "thread_history_1.sqlite").resolve().as_uri() + "?mode=ro", uri=True)
    history.execute("ATTACH DATABASE ? AS meta", ((home / "state_5.sqlite").resolve().as_uri() + "?mode=ro",))
    sql = """SELECT i.thread_id, i.item_id, i.item_json, i.created_at_ms, t.title, t.name
      FROM thread_items i JOIN meta.threads t ON t.id = i.thread_id
      WHERE i.item_type IN ('agentMessage','userMessage')
        AND COALESCE(t.thread_source,'') NOT IN ('guardian_review','subagent')
        AND (instr(i.item_json,'```') OR instr(i.item_json,'~~~'))
      ORDER BY i.created_at_ms DESC"""
    if cache:
        cache.mkdir(mode=0o700, parents=True, exist_ok=True)
    try:
        for thread, item, raw, stamp, title, name in history.execute(sql):
            msg = json.loads(raw)
            if msg["type"] == "agentMessage":
                text = msg.get("text", "")
            else:
                text = "\n".join(c.get("text", "") for c in msg.get("content", []) if c.get("type") == "text")
            yield from blocks(text, f"codex:{thread}:{item}", name or title or "Untitled chat",
                              f"codex://threads/{thread}", device=device, stamp=stamp)
        pending = """SELECT id, rollout_path, name, title FROM meta.threads t
          WHERE COALESCE(thread_source,'') NOT IN ('guardian_review','subagent')
            AND NOT EXISTS (SELECT 1 FROM thread_items i WHERE i.thread_id=t.id
                            AND i.item_type IN ('userMessage','agentMessage'))"""
        for thread, path, name, title in history.execute(pending):
            yield from rollout_blocks(Path(path), thread, name or title or "Untitled chat", device, cache)
    finally:
        history.close()


def transcripts(folder, source):
    for path in sorted(folder.glob("*.md")):
        text = path.read_text(encoding="utf-8")
        title = next((s[2:] for s in text.splitlines() if s.startswith("# ")), path.stem)
        href = source.rstrip("/") + "/" + quote(path.name) if source else ""
        for record in blocks(text, "transcript:" + path.name, title, href):
            if href:
                record["href"] += "#L" + record["id"].rsplit(":", 1)[1]
            yield record


def chatgpt(path):
    for thread in json.loads(path.read_text(encoding="utf-8")):
        tid = thread.get("conversation_id") or thread.get("id")
        if not tid:
            continue
        for node in thread.get("mapping", {}).values():
            m = node.get("message") or {}
            role = m.get("author", {}).get("role")
            if role not in ("user", "assistant") or m.get("metadata", {}).get("is_visually_hidden_from_conversation"):
                continue
            if m.get("recipient", "all") != "all" or m.get("content", {}).get("content_type") not in ("text","multimodal_text"):
                continue
            text = "\n".join(part for part in m["content"].get("parts", []) if isinstance(part, str))
            yield from blocks(text, f"chatgpt:{tid}:{node['id']}", thread.get("title") or "Untitled chat",
                              f"https://chatgpt.com/c/{quote(tid)}", stamp=int((m.get("create_time") or 0)*1000))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--codex", type=Path)
    parser.add_argument("--device", default="")
    parser.add_argument("--rollout-cache", type=Path)
    parser.add_argument("--transcripts", type=Path)
    parser.add_argument("--source", default="")
    parser.add_argument("--chatgpt", type=Path)
    parser.add_argument("--merge", nargs="*", type=Path, default=[])
    args = parser.parse_args()
    all_blocks = {}
    def add(items):
        for item in items:
            all_blocks[item["id"]] = item
    if args.codex:
        add(codex(args.codex, args.device, args.rollout_cache))
    if args.transcripts:
        add(transcripts(args.transcripts, args.source))
    if args.chatgpt:
        add(chatgpt(args.chatgpt))
    for pack in args.merge:
        data = json.loads(pack.read_text(encoding="utf-8"))
        assert data["version"] == 1
        add(data["blocks"])
    ordered = sorted(all_blocks.values(), key=lambda b: -b.get("stamp", 0))
    json.dump({"version":1,"blocks":ordered}, sys.stdout, ensure_ascii=False, separators=(",",":"))
