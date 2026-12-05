import json
import os
import sys
import urllib.error
import urllib.request

RULES_FILE = "data/discord-rules.json"
TOTAL_LIMIT = 6000


def embed_size(e):
    n = len(e.get("title", "")) + len(e.get("description", ""))
    n += len(e.get("footer", {}).get("text", ""))
    for f in e.get("fields", []):
        n += len(f["name"]) + len(f["value"])
    return n


def main():
    channel_id = os.environ.get("CHANNEL_ID", "").strip()
    message_id = os.environ.get("MESSAGE_ID", "").strip()
    dry_run = os.environ.get("DRY_RUN", "true").strip().lower() == "true"
    token = os.environ.get("DISCORD_BOT_TOKEN", "").strip()

    if not channel_id.isdigit():
        sys.exit("CHANNEL_ID invalido: use so numeros.")
    if message_id and not message_id.isdigit():
        sys.exit("MESSAGE_ID invalido: use so numeros ou deixe vazio.")

    with open(RULES_FILE, encoding="utf-8") as f:
        embed = json.load(f)

    size = embed_size(embed)
    if size > TOTAL_LIMIT:
        sys.exit(f"Embed com {size} caracteres; o limite do Discord e {TOTAL_LIMIT}.")

    payload = {"content": "", "embeds": [embed], "allowed_mentions": {"parse": []}}
    action = "EDITAR a mensagem " + message_id if message_id else "POSTAR uma mensagem nova"

    if dry_run:
        print(f"MODO TESTE: nada foi enviado. Iria {action} no canal {channel_id} ({size} caracteres).\n")
        print(json.dumps(embed, ensure_ascii=False, indent=2))
        return

    if not token:
        sys.exit("Segredo DISCORD_BOT_TOKEN ausente.")

    url = f"https://discord.com/api/v10/channels/{channel_id}/messages"
    method = "POST"
    if message_id:
        url += "/" + message_id
        method = "PATCH"

    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        method=method,
        headers={
            "Authorization": f"Bot {token}",
            "Content-Type": "application/json",
            "User-Agent": "DiscordBot (https://deadlove.app, 1.0)",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.load(resp)
        print(f"Pronto ({method}). ID da mensagem: {data.get('id')}")
    except urllib.error.HTTPError as e:
        detail = e.read().decode("utf-8", "replace")[:500]
        sys.exit(f"Discord respondeu {e.code}: {detail}")


if __name__ == "__main__":
    main()
