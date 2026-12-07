import { Component, signal, computed, ElementRef, ViewChild, PLATFORM_ID, inject, OnDestroy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CLASSES_DISPONIVEIS, INIMIGOS_COMUNS, BOSS_FINAL, ClassePersonagem, Inimigo } from './dados.rpg';

declare var RPGUI: any;

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnDestroy {
  private platformId = inject(PLATFORM_ID);

  @ViewChild('heroHpBar') heroHpBar!: ElementRef;
  @ViewChild('heroXpBar') heroXpBar!: ElementRef;
  @ViewChild('enemyHpBar') enemyHpBar!: ElementRef;

  classesDisponiveis = CLASSES_DISPONIVEIS;
  inimigosComuns = INIMIGOS_COMUNS;
  bossFinal = BOSS_FINAL;

  jogoIniciado = signal(false);
  nomeDigitado = signal('');
  classeSelecionada = signal<ClassePersonagem>(this.classesDisponiveis[0]);

  heroNome = signal('');
  nivel = signal(1);
  inimigosDerrotados = signal(0);
  heroHp = signal(100);
  heroMaxHp = signal(100);
  heroXp = signal(0);
  heroMaxXp = signal(100);
  
  heroDefesa = signal(0);
  heroAtaque = signal(0);
  heroDestreza = signal(0);
  heroMagia = signal(0);
  pocoes = signal(3);

  cooldownRestante = signal(0);
  private timerInterval: any = null;

  cooldownFormatado = computed(() => {
    const segs = this.cooldownRestante();
    if (segs <= 0) return 'PRONTO';
    const min = Math.floor(segs / 60).toString().padStart(2, '0');
    const sec = (segs % 60).toString().padStart(2, '0');
    return `${min}:${sec}`;
  });

  indiceComum = signal(0);
  inimigoAtual = signal<Inimigo>({ ...this.inimigosComuns[0] });
  enemyHp = signal(this.inimigosComuns[0].hp);
  
  inimigoStunado = signal(false);
  inimigoSangrandoTurnos = signal(0);
  inimigoChocado = signal(false);
  
  log = signal<string>('');
  gameOver = signal(false);
  vitoriaFinal = signal(false);

  ngOnDestroy() {
    this.pararCronometro();
  }

  selecionarClasse(classe: ClassePersonagem) {
    this.classeSelecionada.set(classe);
  }

  iniciarAventura() {
    const classe = this.classeSelecionada();
    const nomeFinal = this.nomeDigitado().trim() || `Herói ${classe.nome}`;

    this.heroNome.set(nomeFinal);
    this.nivel.set(1);
    this.inimigosDerrotados.set(0);
    this.heroMaxHp.set(classe.hpMax);
    this.heroHp.set(classe.hpMax);
    this.heroXp.set(0);
    this.heroMaxXp.set(100);

    this.heroDefesa.set(classe.defesa);
    this.heroAtaque.set(classe.ataque);
    this.heroDestreza.set(classe.destreza);
    this.heroMagia.set(classe.magia);
    this.pocoes.set(3);

    this.pararCronometro();
    this.cooldownRestante.set(0);
    this.limparEfeitosInimigo();

    this.indiceComum.set(0);
    const primeiroInimigo = { ...this.inimigosComuns[0] };
    this.inimigoAtual.set(primeiroInimigo);
    this.enemyHp.set(primeiroInimigo.maxHp);

    this.gameOver.set(false);
    this.vitoriaFinal.set(false);
    this.log.set(`${nomeFinal} iniciou a jornada! Alcance o Nível 10 para enfrentar o Boss! Um ${primeiroInimigo.nome} surgiu!`);

    this.jogoIniciado.set(true);
    this.atualizarBarrasVisuais();
  }

  private limparEfeitosInimigo() {
    this.inimigoStunado.set(false);
    this.inimigoSangrandoTurnos.set(0);
    this.inimigoChocado.set(false);
  }

  private iniciarCooldownEspecial() {
    this.cooldownRestante.set(180);
    this.pararCronometro();

    if (isPlatformBrowser(this.platformId)) {
      this.timerInterval = setInterval(() => {
        this.cooldownRestante.update(atual => {
          if (atual <= 1) {
            this.pararCronometro();
            return 0;
          }
          return atual - 1;
        });
      }, 1000);
    }
  }

  private pararCronometro() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  atualizarBarrasVisuais() {
    if (!isPlatformBrowser(this.platformId) || typeof RPGUI === 'undefined') return;

    setTimeout(() => {
      if (this.heroHpBar) {
        RPGUI.set_value(this.heroHpBar.nativeElement, Math.max(0, this.heroHp() / this.heroMaxHp()));
      }
      if (this.heroXpBar) {
        RPGUI.set_value(this.heroXpBar.nativeElement, Math.min(1, this.heroXp() / this.heroMaxXp()));
      }
      if (this.enemyHpBar) {
        RPGUI.set_value(this.enemyHpBar.nativeElement, Math.max(0, this.enemyHp() / this.inimigoAtual().maxHp));
      }
    }, 50);
  }

  atacar() {
    if (this.gameOver() || this.vitoriaFinal()) return;

    const poderBase = Math.max(this.heroAtaque(), this.heroMagia());
    const foiCritico = Math.random() * 100 < this.heroDestreza() * 1.5;
    let danoHeroi = poderBase + Math.floor(Math.random() * 6);
    if (foiCritico) danoHeroi = Math.floor(danoHeroi * 1.5);

    const textoCritico = foiCritico ? ' (CRÍTICO!)' : '';
    this.processarDanoEContraAtaque(danoHeroi, `Você atacou (${danoHeroi} dano${textoCritico})!`);
  }

  usarEspecial() {
    if (this.gameOver() || this.vitoriaFinal() || this.cooldownRestante() > 0) return;

    const classe = this.classeSelecionada();
    let danoEspecial = 0;
    let mensagemEspecial = '';

    if (classe.id === 'guerreiro') {
      danoEspecial = Math.floor(this.heroAtaque() * 1.4 + this.heroDefesa() * 0.8);
      this.inimigoStunado.set(true);
      mensagemEspecial = `🛡️ GOLPE DE ESCUDO! Causou ${danoEspecial} de dano e aplicou STUN!`;
    } else if (classe.id === 'arqueiro') {
      danoEspecial = Math.floor((this.heroAtaque() + this.heroDestreza() * 0.6) * 2.2);
      mensagemEspecial = `🎯 TIRO CERTEIRO! Flecha crítica causando ${danoEspecial} de dano!`;
    } else if (classe.id === 'ladrao') {
      const g1 = Math.floor(this.heroAtaque() * 0.8 + this.heroDestreza() * 0.3);
      const g2 = Math.floor(this.heroAtaque() * 0.8 + this.heroDestreza() * 0.3);
      const g3 = Math.floor(this.heroAtaque() * 0.9 + this.heroDestreza() * 0.4);
      danoEspecial = g1 + g2 + g3;
      this.inimigoSangrandoTurnos.set(3);
      mensagemEspecial = `🗡️ GIRO DE FACAS! 3 cortes (${danoEspecial} dano) e aplicou SANGRAMENTO!`;
    } else if (classe.id === 'mago') {
      danoEspecial = Math.floor(this.heroMagia() * 2.4 + this.nivel() * 5);
      this.inimigoChocado.set(true);
      mensagemEspecial = `⚡ RELÂMPAGO! Raio arcano causando ${danoEspecial} de dano e CHOQUE!`;
    }

    this.iniciarCooldownEspecial();
    this.processarDanoEContraAtaque(danoEspecial, mensagemEspecial);
  }

  private processarDanoEContraAtaque(danoCausado: number, mensagemInicial: string) {
    let novoHpInimigo = Math.max(0, this.enemyHp() - danoCausado);
    let textoExtra = '';

    if (novoHpInimigo > 0 && this.inimigoSangrandoTurnos() > 0) {
      const danoSangramento = Math.floor(this.heroDestreza() * 0.6) + 5;
      novoHpInimigo = Math.max(0, novoHpInimigo - danoSangramento);
      this.inimigoSangrandoTurnos.update(t => t - 1);
      textoExtra += ` 🩸 Sangramento: +${danoSangramento} dano!`;
    }

    this.enemyHp.set(novoHpInimigo);

    if (novoHpInimigo === 0) {
      this.derrotarInimigo(mensagemInicial + textoExtra);
      return;
    }

    const inimigo = this.inimigoAtual();

    if (this.inimigoStunado()) {
      this.inimigoStunado.set(false);
      this.log.set(`${mensagemInicial}${textoExtra} 💫 ${inimigo.nome} está ATORDOADO e perdeu o turno!`);
      this.atualizarBarrasVisuais();
      return;
    }

    if (Math.random() * 100 < this.heroDestreza()) {
      this.log.set(`${mensagemInicial}${textoExtra} ${inimigo.nome} atacou, mas você ESQUIVOU!`);
    } else {
      let ataqueInimigo = inimigo.ataque;
      if (this.inimigoChocado()) {
        ataqueInimigo = Math.floor(ataqueInimigo * 0.5);
        this.inimigoChocado.set(false);
        textoExtra += ' ⚡ Choque reduziu o ataque inimigo!';
      }

      const reducaoDefesa = Math.floor(this.heroDefesa() * 0.4);
      const danoInimigo = Math.max(2, ataqueInimigo + Math.floor(Math.random() * 5) - reducaoDefesa);
      const novoHpHeroi = Math.max(0, this.heroHp() - danoInimigo);
      this.heroHp.set(novoHpHeroi);

      if (novoHpHeroi === 0) {
        this.pararCronometro();
        this.gameOver.set(true);
        this.log.set(`${inimigo.nome} desferiu um golpe fatal (${danoInimigo} dano)!`);
      } else {
        this.log.set(`${mensagemInicial}${textoExtra} ${inimigo.nome} revidou (${danoInimigo} dano).`);
      }
    }

    this.atualizarBarrasVisuais();
  }

  usarPocao() {
    if (this.gameOver() || this.vitoriaFinal() || this.pocoes() <= 0 || this.heroHp() === this.heroMaxHp()) return;

    this.pocoes.update(p => p - 1);
    const cura = 45 + (this.nivel() * 5) + this.heroMagia();
    this.heroHp.update(hp => Math.min(this.heroMaxHp(), hp + cura));
    this.log.set(`${this.heroNome()} bebeu uma poção e recuperou ${cura} de HP!`);
    this.atualizarBarrasVisuais();
  }

  private derrotarInimigo(mensagemGolpe: string) {
    const inimigo = this.inimigoAtual();
    this.inimigosDerrotados.update(total => total + 1);
    this.limparEfeitosInimigo();

    if (inimigo.isBoss) {
      this.pararCronometro();
      this.vitoriaFinal.set(true);
      this.log.set(`🏆 VITÓRIA LENDÁRIA! ${this.heroNome()} derrotou o ${inimigo.nome} no Nível ${this.nivel()}!`);
      this.atualizarBarrasVisuais();
      return;
    }

    let mensagem = `${mensagemGolpe} ${inimigo.nome} derrotado (+${inimigo.xpRecompensa} XP)!`;
    let xpTotal = this.heroXp() + inimigo.xpRecompensa;
    let subiuNivel = false;

    while (xpTotal >= this.heroMaxXp()) {
      xpTotal -= this.heroMaxXp();
      this.nivel.update(n => n + 1);
      this.heroMaxHp.update(max => max + 30);
      this.heroHp.set(this.heroMaxHp());
      this.heroAtaque.update(v => v + 4);
      this.heroDefesa.update(v => v + 3);
      this.heroDestreza.update(v => v + 2);
      this.heroMagia.update(v => v + 4);
      this.heroMaxXp.update(max => Math.floor(max * 1.25));
   
      this.pocoes.update(p => p + 1);
      subiuNivel = true;
}
   this.heroXp.set(xpTotal);
   if (subiuNivel) {
   mensagem +=  `⬆️ SUBIU PARA O NÍVEL` + this.nivel() + `!(+1 Poção)`;
}
    if (this.nivel() >= 10) {
    const boss = { ...this.bossFinal };
    this.inimigoAtual.set(boss);
    this.enemyHp.set(boss.maxHp);
    this.log.set(mensagem + `⚠️ NÍVEL 10! O` + boss.nome + `surgiu das trevas!`);
}   else {
    const proximoIdx = (this.indiceComum() + 1) % this.inimigosComuns.length;
    this.indiceComum.set(proximoIdx);
    const base = this.inimigosComuns[proximoIdx];
    const mult = 1 + (this.nivel() - 1) * 0.2;
    const proximoInimigo: Inimigo = {
...base,

maxHp: Math.floor(base.maxHp * mult),
hp: Math.floor(base.maxHp * mult),
ataque: Math.floor(base.ataque * mult),
xpRecompensa: Math.floor(base.xpRecompensa * mult)
};
this.inimigoAtual.set(proximoInimigo);
this.enemyHp.set(proximoInimigo.maxHp);
this.log.set(mensagem + `Um` + proximoInimigo.nome + `apareceu!`);
}
this.atualizarBarrasVisuais();
}
voltarCriacao() {
this.pararCronometro();
this.jogoIniciado.set(false);
this.gameOver.set(false);
this.vitoriaFinal.set(false);
}
}
