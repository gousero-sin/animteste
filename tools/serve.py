"""Servidor estático do jogo. O navegador guarda os arquivos, mas confere cada um antes de usar: nunca roda código velho.

python3 tools/serve.py [porta]         só neste computador (desenvolvimento)
python3 tools/serve.py [porta] --lan   na rede local, servindo só o jogo (index.html, src/ e assets/)
"""
import functools
import gzip
import http.server
import io
import os
import sys
import urllib.parse

LAN_ALLOWED = ("/src/", "/assets/")
LAN_PAGES = ("/", "/index.html")


class GameServer(http.server.ThreadingHTTPServer):
    """O jogo são centenas de scripts: a fila padrão (5) derruba conexão quando o navegador pede todos juntos."""

    request_queue_size = 256
    daemon_threads = True


class Fresh(http.server.SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"  # reaproveita a conexão entre os arquivos
    tag = None

    def end_headers(self):
        # no-cache: pergunta sempre se mudou; o que não mudou volta como 304 e aproveita o código já compilado
        self.send_header("Cache-Control", "no-cache")
        if self.tag:
            self.send_header("ETag", self.tag)
            self.tag = None  # a conexão é reaproveitada: a marca não pode ir na resposta de outro arquivo
        super().end_headers()

    def send_head(self):
        """O 304 sai só quando data (em nanossegundos) e tamanho são os mesmos: restaurar um arquivo antigo também vale na hora."""
        del self.headers["If-Modified-Since"]  # a conferência padrão aceita qualquer data mais antiga
        path = self.translate_path(self.path)
        if os.path.isdir(path):
            path = os.path.join(path, "index.html")
        self.tag = None
        if os.path.isfile(path):
            stat = os.stat(path)
            self.tag = f'"{stat.st_mtime_ns:x}-{stat.st_size:x}"'
            if self.headers.get("If-None-Match") == self.tag:
                self.send_response(304)
                self.end_headers()
                return None
            body = self.packed_body(path, stat)
            if body is not None:
                return body
        return super().send_head()

    def packed_body(self, path, stat):
        return None

    def log_message(self, fmt, *args):
        pass


@functools.lru_cache(maxsize=4096)
def packed(path, mtime_ns):
    """Arquivo comprimido; a data faz parte da chave, então uma edição vale na hora."""
    with open(path, "rb") as f:
        return gzip.compress(f.read(), 5)


class LanOnlyGame(Fresh):
    """Na rede, o resto da pasta (.git, documentos, testes, capturas) não é de ninguém."""

    def allowed(self):
        path = urllib.parse.unquote(urllib.parse.urlsplit(self.path).path)
        return ".." not in path and "/." not in path and (path in LAN_PAGES or path.startswith(LAN_ALLOWED))

    def packed_body(self, path, stat):
        """Pela rede os scripts vão comprimidos (22 MB viram uns 6)."""
        if not path.endswith(".js") or "gzip" not in self.headers.get("Accept-Encoding", ""):
            return None
        body = packed(path, stat.st_mtime_ns)
        self.send_response(200)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Content-Encoding", "gzip")
        self.send_header("Vary", "Accept-Encoding")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        return io.BytesIO(body)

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
    handler, host = (LanOnlyGame, "0.0.0.0") if lan else (Fresh, "127.0.0.1")
    GameServer((host, port), handler).serve_forever()
