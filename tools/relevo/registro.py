# Registro das peças do 3D (separado do exportar.py para as peças poderem importar o decorador sem rodá-lo).
PECAS = {}
TEXTURA = {}   # nome → {'tex': lado do atlas (px) ou 'auto', 'ao': força da oclusão} (só peças que pedem textura)


def peca(nome, tris=None, tex=None, ao=None):
    """Decorador: a função (sem argumentos) monta o modelo com as ferramentas do tools/props/comum.py e pode devolver
    {'tris': alvo} para reduzir a malha; tris no decorador vale como padrão.
    tex = 128 / 256 / 512 / 'auto' assa os materiais procedurais numa textura (tools/relevo/textura.py); ao = quanto
    a oclusão ambiente escurece cantos (0 a 1, padrão 0,45). A função também pode devolver {'tex': ..., 'ao': ...}."""
    def reg(fn):
        PECAS[nome] = (fn, tris)
        if tex:
            TEXTURA[nome] = {'tex': tex, 'ao': ao}
        else:
            TEXTURA.pop(nome, None)
        return fn
    return reg
