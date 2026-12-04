import json
import os
import sys
import urllib.error
import urllib.request

RULES_FILE = "data/discord-rules.txt"
LIMIT = 2000


def main():
    channel_id = os.environ.get("CHANNEL_ID", "").strip()
    dry_run = os.environ.get("DRY_RUN", "true").strip().lower() == "true"
    token = os.environ.get("DISCORD_BOT_TOKEN", "").strip()

    if not channel_id.isdigit():
        sys.exit("CHANNEL_ID invalido: use so numeros.")

    with open(RULES_FILE, encoding="utf-8") as f:
        text = f.read().strip()

    if len(text) > LIMIT:
        sys.exit(f"Texto com {len(text)} caracteres; o limite do Discord e {LIMIT}.")

    if dry_run:
        print(f"MODO TESTE: nada foi postado. Canal {channel_id}, {len(text)} caracteres.\n")
        print(text)
        return

    if not token:
        sys.exit("Segredo DISCORD_BOT_TOKEN ausente.")

    body = json.dumps({"content": text, "allowed_mentions": {"parse": []}}).encode("utf-8")
    req = urllib.request.Request(
        f"https://discord.com/api/v10/channels/{channel_id}/messages",
        data=body,
        method="POST",
        headers={
            "Authorization": f"Bot {token}",
            "Content-Type": "application/json",
            "User-Agent": "DiscordBot (https://deadlove.app, 1.0)",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.load(resp)
        print(f"Regras postadas. ID da mensagem: {data.get('id')}")
    except urllib.error.HTTPError as e:
        detail = e.read().decode("utf-8", "replace")[:500]
        sys.exit(f"Discord respondeu {e.code}: {detail}")


if __name__ == "__main__":
    main()
