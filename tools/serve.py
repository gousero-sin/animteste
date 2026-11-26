"""Servidor estático sem cache.

python3 tools/serve.py [porta]         só neste computador (desenvolvimento)
python3 tools/serve.py [porta] --lan   na rede local, servindo só o jogo (index.html e src/)
"""
import http.server
import sys
import urllib.parse

LAN_ALLOWED = ("/src/",)
LAN_PAGES = ("/", "/index.html")


class GameServer(http.server.ThreadingHTTPServer):
    """O jogo são centenas de scripts: a fila padrão (5) derruba conexão quando o navegador pede todos juntos."""

    request_queue_size = 256
    daemon_threads = True


class NoCache(http.server.SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"  # reaproveita a conexão entre os arquivos

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        self.send_header("Expires", "0")
        super().end_headers()

    def log_message(self, fmt, *args):
        pass


class LanOnlyGame(NoCache):
    """Na rede, o resto da pasta (.git, documentos, testes, capturas) não é de ninguém."""

    def allowed(self):
        path = urllib.parse.unquote(urllib.parse.urlsplit(self.path).path)
        return ".." not in path and (path in LAN_PAGES or path.startswith(LAN_ALLOWED)) and not path.endswith("/.")

    def list_directory(self, path):
        self.send_error(403)
        return None

    def do_GET(self):
        if self.allowed():
            super().do_GET()
        else:
            self.send_error(403)

    def do_HEAD(self):
        if self.allowed():
            super().do_HEAD()
        else:
            self.send_error(403)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--lan"]
    lan = "--lan" in sys.argv
    port = int(args[0]) if args else 8123
    handler, host = (LanOnlyGame, "0.0.0.0") if lan else (NoCache, "127.0.0.1")
    GameServer((host, port), handler).serve_forever()
