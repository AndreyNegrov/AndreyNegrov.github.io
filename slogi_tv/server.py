"""
Local LAN server for 'Волшебные Сундуки Мишки' (Zero-button TV + Dad's Phone Remote + PC Demo Split-Screen).
"""
import json
import mimetypes
import os
import socket
import threading
import time
import webbrowser
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

GAME_DIR = Path(__file__).resolve().parent / "game"
PORT = 8765

mimetypes.add_type("audio/ogg", ".ogg")
mimetypes.add_type("application/javascript", ".js")
mimetypes.add_type("text/css", ".css")

STATE_LOCK = threading.Condition()
EVENT_SEQ = 0
STATUS_SEQ = 0
CMD_LOG = []  # Keep recent commands so rapid clicks never get dropped
GAME_STATUS = {
    "world": "m",
    "activeIdx": 0,
    "syllable": "МА",
    "word": "МАЛИНА",
    "img": "img/item_malina.png",
    "phase": "main_menu",
    "opened": [False, False, False, False],
    "items": [
        {"syl": "МА", "word": "МАЛИНА", "img": "img/item_malina.png"},
        {"syl": "МУ", "word": "КОРОВКА", "img": "img/item_cow.png"},
        {"syl": "МО", "word": "МОРОЖЕНОЕ", "img": "img/item_morozhenoe.png"},
        {"syl": "МЫ", "word": "МЫШКА", "img": "img/item_myshka.png"},
    ],
    "musicTrack": 0,
    "musicName": "Паровозик",
    "musicVol": 85,
}


def get_lan_ip() -> str:
    try:
        _, _, ips = socket.gethostbyname_ex(socket.gethostname())
        for ip in ips:
            if ip.startswith("192.168."):
                return ip
        for ip in ips:
            if ip.startswith("10."):
                return ip
    except Exception:
        pass
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("192.168.1.1", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


LAN_IP = get_lan_ip()


class GameHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(GAME_DIR), **kwargs)

    def log_message(self, fmt, *args):
        pass

    def end_headers(self):
        # Prevent stale HTML/JS/CSS caching on Chrome & Xiaomi TV browser!
        if not self.path.startswith("/audio/") and not self.path.startswith("/img/"):
            self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
            self.send_header("Pragma", "no-cache")
            self.send_header("Expires", "0")
        super().end_headers()

    def _send_json(self, obj: dict, status=HTTPStatus.OK):
        raw = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        try:
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            pass

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path in ("/dad", "/dad/"):
            self.path = "/dad.html"
            return super().do_GET()
        if parsed.path in ("/demo", "/demo/"):
            self.path = "/demo.html"
            return super().do_GET()

        if parsed.path == "/api/info":
            return self._send_json({
                "lan_ip": LAN_IP,
                "port": PORT,
                "tv_url": f"http://{LAN_IP}:{PORT}",
                "dad_url": f"http://{LAN_IP}:{PORT}/dad",
                "demo_url": f"http://127.0.0.1:{PORT}/demo",
                "status": GAME_STATUS,
                "seq": EVENT_SEQ,
                "status_seq": STATUS_SEQ,
            })

        if parsed.path == "/api/poll":
            qs = parse_qs(parsed.query)
            since = int(qs.get("since", ["0"])[0])
            since_st = int(qs.get("since_st", ["-1"])[0])
            with STATE_LOCK:
                if EVENT_SEQ <= since and (since_st < 0 or STATUS_SEQ <= since_st):
                    STATE_LOCK.wait(timeout=15.0)
                pending_cmds = [c for c in CMD_LOG if c["seq"] > since]
                return self._send_json({
                    "cmds": pending_cmds,
                    "cmd": pending_cmds[-1] if pending_cmds else {"seq": EVENT_SEQ, "action": "none", "payload": {}},
                    "status": GAME_STATUS,
                    "status_seq": STATUS_SEQ,
                })

        return super().do_GET()

    def do_POST(self):
        global EVENT_SEQ, STATUS_SEQ
        parsed = urlparse(self.path)
        length = int(self.headers.get("Content-Length", "0"))
        body = json.loads(self.rfile.read(length).decode("utf-8")) if length > 0 else {}

        if parsed.path == "/api/cmd":
            with STATE_LOCK:
                EVENT_SEQ += 1
                entry = {
                    "seq": EVENT_SEQ,
                    "action": body.get("action", ""),
                    "payload": body.get("payload", {}),
                    "ts": time.time(),
                }
                CMD_LOG.append(entry)
                if len(CMD_LOG) > 50:
                    del CMD_LOG[:len(CMD_LOG) - 50]
                STATE_LOCK.notify_all()
            return self._send_json({"ok": True, "seq": EVENT_SEQ})

        if parsed.path == "/api/status":
            with STATE_LOCK:
                GAME_STATUS.update(body)
                STATUS_SEQ += 1
                STATE_LOCK.notify_all()
            return self._send_json({"ok": True, "status_seq": STATUS_SEQ})

        return self._send_json({"error": "not_found"}, HTTPStatus.NOT_FOUND)


def main():
    os.chdir(GAME_DIR)
    print("=" * 66)
    print("  ВОЛШЕБНЫЕ СУНДУКИ МИШКИ — СЕРВЕР ЗАПУЩЕН!")
    print("=" * 66)
    print(f"  Проверить на ПК (ТВ + Пульт Папы рядом): http://127.0.0.1:{PORT}/demo")
    print(f"  Чистый экран для телевизора Xiaomi     : http://{LAN_IP}:{PORT}")
    print(f"  Пульт Папы для смартфона               : http://{LAN_IP}:{PORT}/dad")
    print("=" * 66)

    try:
        server = ThreadingHTTPServer(("0.0.0.0", PORT), GameHandler)
    except OSError:
        print("  Сервер уже запущен — открываю демо-стенд в браузере!")
        webbrowser.open(f"http://127.0.0.1:{PORT}/demo")
        return

    if os.environ.get("NO_BROWSER") != "1":
        threading.Timer(0.6, lambda: webbrowser.open(f"http://127.0.0.1:{PORT}/demo")).start()

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nСервер остановлен.")


if __name__ == "__main__":
    main()
