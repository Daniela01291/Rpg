export interface EspecialClasse {
  nome: string;
  icone: string;
  descricao: string;
}

export interface ClassePersonagem {
  id: string;
  nome: string;
  imagem: string;
  hpMax: number;
  defesa: number;
  ataque: number;
  destreza: number;
  magia: number;
  especial: EspecialClasse;
}

export interface Inimigo {
  nome: string;
  imagem: string;
  hp: number;
  maxHp: number;
  ataque: number;
  xpRecompensa: number;
  isBoss?: boolean;
}

export const CLASSES_DISPONIVEIS: ClassePersonagem[] = [
  {
    id: 'guerreiro',
    nome: 'Guerreiro',
    imagem: 'assets/personagens/guerreiro.jpg',
    hpMax: 130,
    defesa: 20,
    ataque: 18,
    destreza: 5,
    magia: 1,
    especial: {
      nome: 'Golpe de Escudo',
      icone: '🛡️',
      descricao: 'Causa dano pesado e aplica STUN (inimigo perde o turno).'
    }
  },
  {
    id: 'arqueiro',
    nome: 'Arqueiro',
    imagem: 'assets/personagens/arqueiro.jpg',
    hpMax: 105,
    defesa: 10,
    ataque: 16,
    destreza: 20,
    magia: 5,
    especial: {
      nome: 'Tiro Certeiro',
      icone: '🎯',
      descricao: 'Flecha infalível com dano crítico devastador (2.2x).'
    }
  },
  {
    id: 'ladrao',
    nome: 'Ladrão',
    imagem: 'assets/personagens/ladrao.jpg',
    hpMax: 95,
    defesa: 8,
    ataque: 15,
    destreza: 24,
    magia: 3,
    especial: {
      nome: 'Giro de Facas',
      icone: '🗡️',
      descricao: '3 cortes rápidos e aplica SANGRAMENTO no inimigo.'
    }
  },
  {
    id: 'mago',
    nome: 'Mago',
    imagem: 'assets/personagens/gandalf.jpg',
    hpMax: 85,
    defesa: 6,
    ataque: 8,
    destreza: 8,
    magia: 25,
    especial: {
      nome: 'Relâmpago',
      icone: '⚡',
      descricao: 'Raio arcano massivo que aplica CHOQUE (reduz ataque inimigo).'
    }
  }
];

export const INIMIGOS_COMUNS: Inimigo[] = [
  {
    nome: 'Slime Alado',
    imagem: 'assets/inimigos/slime-azul.jpg',
    hp: 55,
    maxHp: 55,
    ataque: 12,
    xpRecompensa: 65
  },
  {
    nome: 'Slime Tóxico',
    imagem: 'assets/inimigos/slime-verde.jpg',
    hp: 95,
    maxHp: 95,
    ataque: 20,
    xpRecompensa: 110
  },
  {
    nome: 'Guardião Cogumelo',
    imagem: 'assets/inimigos/cogumelo.jpg',
    hp: 150,
    maxHp: 150,
    ataque: 28,
    xpRecompensa: 170
  }
];

export const BOSS_FINAL: Inimigo = {
  nome: 'Lorde das Trevas (BOSS)',
  imagem: 'assets/inimigos/boss.jpg',
  hp: 650,
  maxHp: 650,
  ataque: 65,
  xpRecompensa: 2000,
  isBoss: true
};
