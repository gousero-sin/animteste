// Ritmo: decide quando a resolução do jogo desce ou sobe. O alvo são 60 quadros por segundo, a taxa da simulação, seja
// qual for a tela: numa de 120 Hz, 95 quadros são folga e não lentidão. Só conta quadro perdido em série (travada isolada
// é outro problema) e, se menos pixels não ajudarem, a nitidez volta: o gargalo está em outro lugar.
'use strict';

const RITMO_LATE_MS = 20;       // intervalo que já perdeu um quadro de 60
const RITMO_WINDOW_MS = 2000;
const RITMO_MIN_FRAMES = 40;    // janela com menos quadros que isso não diz nada
const RITMO_SLOW = 0.2;         // parte dos quadros atrasados que caracteriza lentidão
const RITMO_FAST = 0.03;
const RITMO_HELPED = 0.75;      // descer tem de cortar os atrasos a este tanto do que eram
const RITMO_DOWN = 0.2, RITMO_UP = 0.1, RITMO_MIN = 0.6;
const RITMO_UP_WINDOWS = 5;     // janelas folgadas antes de subir (dobra a cada subida que não se sustenta)
const RITMO_UP_MAX = 80;
const RITMO_NEW_SCREEN = 3;     // espera que sobra da desistência ao trocar de tela
const RITMO_GIVE_UP = 60;       // janelas sem tentar de novo depois que descer não ajudou

const Ritmo = {
  t: 0, n: 0, late: 0, slow: 0, fast: 0, need: RITMO_UP_WINDOWS, hold: 0,
  trial: null,   // { from, late }: desceu agora e está conferindo se ajudou
  rose: false,   // a última mudança foi uma subida

  // esquece a janela corrente (troca de tela, luta nova, aba que voltou)
  rest() { this.t = this.n = this.late = this.slow = 0; },

  // outra tela: a prova em andamento compararia cargas diferentes, e a desistência de uma tela não vale para a próxima
  newScreen() {
    this.rest();
    this.trial = null; this.fast = 0;
    this.hold = Math.min(this.hold, RITMO_NEW_SCREEN);
  },

  // um quadro; devolve a nova qualidade ou 0 (nada muda)
  tick(gap, quality) {
    this.t += gap; this.n++;
    if (gap > RITMO_LATE_MS) this.late++;
    if (this.t < RITMO_WINDOW_MS) return 0;
    const share = this.late / this.n, enough = this.n >= RITMO_MIN_FRAMES;
    this.t = this.n = this.late = 0;
    return enough ? this.judge(share, quality) : 0;
  },

  judge(share, quality) {
    if (this.hold > 0) { this.hold--; return 0; }
    this.slow = share > RITMO_SLOW ? this.slow + 1 : 0;
    this.fast = share < RITMO_FAST ? this.fast + 1 : 0;
    if (this.trial) {
      const T = this.trial;
      if (share <= T.late * RITMO_HELPED) this.trial = null;                       // ajudou: fica aqui
      else if (quality > RITMO_MIN) return this.lower(quality);                    // ainda não: desce mais um degrau
      else { this.trial = null; this.hold = RITMO_GIVE_UP; this.slow = 0; return T.from; }
    }
    if (this.slow >= 2 && quality > RITMO_MIN) {
      if (this.rose) this.need = Math.min(RITMO_UP_MAX, this.need * 2);
      this.rose = false; this.slow = 0;
      this.trial = { from: quality, late: share };
      return this.lower(quality);
    }
    if (this.fast >= this.need && quality < 1) {
      this.fast = 0; this.rose = true;
      return Math.min(1, Math.round((quality + RITMO_UP) * 100) / 100);
    }
    return 0;
  },
  lower(quality) { return Math.max(RITMO_MIN, Math.round((quality - RITMO_DOWN) * 100) / 100); },
};
