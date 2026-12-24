# Itens novos da fase 4 (src/palco/itens-novos.js): os sprites saem da mesma geometria das peças 3D de
# tools/relevo/pecas/itens.py (materiais de tools/relevo/materiais.py). Ficam na pasta assets/props/itens/ (não é um
# cenário: o mesmo item aparece em vários; PropSprites.folderOf acha a pasta pelo kind).
# Além dos kinds do catálogo, dois desenhos de estado: o guarda-chuva aberto (planando) e a rede aberta (voando e presa
# em alguém).
import os
import sys

_RELEVO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'relevo'))
if _RELEVO not in sys.path:
    sys.path.insert(0, _RELEVO)

from comum import prop  # noqa: E402
from pecas import itens as I  # noqa: E402


@prop('itnUmbrella')
def guarda_fechado(w, h):
    return I.guarda_chuva_fechado()


@prop('itnUmbrellaOpen')
def guarda_aberto(w, h):
    return I.guarda_chuva_aberto()


@prop('itnBao')
def bao(w, h):
    return I.cesto_bao()


@prop('itnSteamer')
def vaporeira(w, h):
    return I.vaporeira()


@prop('itnHook')
def gancho(w, h):
    return I.gancho_corrente()


@prop('itnCroque')
def croque(w, h):
    return I.croque()


@prop('itnSmoke')
def fumaca(w, h):
    return I.bomba_fumaca()


@prop('itnNet')
def rede(w, h):
    return I.rede_enrolada()


@prop('itnNetOpen')
def rede_aberta(w, h):
    return I.rede_aberta()


@prop('itnPumice')
def pomes(w, h):
    return I.pedra_pomes()


@prop('itnCoconut')
def coco(w, h):
    return I.coco()
