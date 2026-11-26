#!/usr/bin/env bash
# Sobe o Traços de Fúria. Ctrl+C para parar.
#
#   ./jogar.sh              só neste computador (porta 8123)
#   ./jogar.sh lan          na rede local, para jogar de outro computador (porta 8124)
#   ./jogar.sh local 9000   escolhe a porta (vale para os dois modos)
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"

PORTA_LOCAL=8123
PORTA_LAN=8124

uso() {
  sed -n '4,6p' "${BASH_SOURCE[0]}" | sed 's/^# *//' >&2
  exit 2
}

ip_da_rede() {
  local interface
  interface="$(route -n get default 2>/dev/null | awk '/interface:/ {print $2}')" || true
  if [ -n "$interface" ] && command -v ipconfig >/dev/null; then
    ipconfig getifaddr "$interface" || true
  elif command -v hostname >/dev/null; then
    hostname -I 2>/dev/null | awk '{print $1}' || true
  fi
}

modo="${1:-local}"
case "$modo" in
  local) porta="${2:-$PORTA_LOCAL}"; flag=() ;;
  lan) porta="${2:-$PORTA_LAN}"; flag=(--lan) ;;
  *) uso ;;
esac

case "$porta" in
  '' | *[!0-9]*) echo "Porta inválida: $porta" >&2; uso ;;
esac

if ! command -v python3 >/dev/null; then
  echo "Precisa do python3 instalado para subir o jogo." >&2
  exit 1
fi

ocupante="$(lsof -nP -t -iTCP:"$porta" -sTCP:LISTEN 2>/dev/null | head -n 1 || true)"
if [ -n "$ocupante" ]; then
  echo "A porta $porta já está em uso pelo processo $ocupante ($(ps -o comm= -p "$ocupante"))." >&2
  echo "Se for o jogo, ele já está no ar. Para trocar: kill $ocupante  ou  ./jogar.sh $modo <outra porta>" >&2
  exit 1
fi

echo "Traços de Fúria no ar (Ctrl+C para parar)"
echo "  Neste computador:   http://localhost:$porta"
if [ "$modo" = lan ]; then
  ip="$(ip_da_rede)"
  if [ -n "$ip" ]; then
    echo "  Em outro computador: http://$ip:$porta"
  else
    echo "  Sem IP de rede detectado: confira se este computador está conectado à rede."
  fi
  echo "  Se o outro computador não abrir, permita o Python no firewall deste."
fi

exec python3 tools/serve.py "$porta" ${flag[@]+"${flag[@]}"}
