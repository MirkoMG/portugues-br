export interface VerbConjugation {
  infinitive: string;
  present: {
    eu: string;
    voce: string;
    eleEla: string;
    nos: string;
    voces: string;
    elesElas: string;
  };
  past: {
    eu: string;
    voce: string;
    eleEla: string;
    nos: string;
    voces: string;
    elesElas: string;
  };
  future: {
    eu: string;
    voce: string;
    eleEla: string;
    nos: string;
    voces: string;
    elesElas: string;
  };
}

export const conjugations: { [key: string]: VerbConjugation } = {
  Falar: {
    infinitive: 'Falar',
    present: { eu: 'falo', voce: 'fala', eleEla: 'fala', nos: 'falamos', voces: 'falam', elesElas: 'falam' },
    past: { eu: 'falei', voce: 'falou', eleEla: 'falou', nos: 'falamos', voces: 'falaram', elesElas: 'falaram' },
    future: { eu: 'vou falar', voce: 'vai falar', eleEla: 'vai falar', nos: 'vamos falar', voces: 'vão falar', elesElas: 'vão falar' },
  },
  Comer: {
    infinitive: 'Comer',
    present: { eu: 'como', voce: 'come', eleEla: 'come', nos: 'comemos', voces: 'comem', elesElas: 'comem' },
    past: { eu: 'comi', voce: 'comeu', eleEla: 'comeu', nos: 'comemos', voces: 'comeram', elesElas: 'comeram' },
    future: { eu: 'vou comer', voce: 'vai comer', eleEla: 'vai comer', nos: 'vamos comer', voces: 'vão comer', elesElas: 'vão comer' },
  },
  Beber: {
    infinitive: 'Beber',
    present: { eu: 'bebo', voce: 'bebe', eleEla: 'bebe', nos: 'bebemos', voces: 'bebem', elesElas: 'bebem' },
    past: { eu: 'bebi', voce: 'bebeu', eleEla: 'bebeu', nos: 'bebemos', voces: 'beberam', elesElas: 'beberam' },
    future: { eu: 'vou beber', voce: 'vai beber', eleEla: 'vai beber', nos: 'vamos beber', voces: 'vão beber', elesElas: 'vão beber' },
  },
  Fazer: {
    infinitive: 'Fazer',
    present: { eu: 'faço', voce: 'faz', eleEla: 'faz', nos: 'fazemos', voces: 'fazem', elesElas: 'fazem' },
    past: { eu: 'fiz', voce: 'fez', eleEla: 'fez', nos: 'fizemos', voces: 'fizeram', elesElas: 'fizeram' },
    future: { eu: 'vou fazer', voce: 'vai fazer', eleEla: 'vai fazer', nos: 'vamos fazer', voces: 'vão fazer', elesElas: 'vão fazer' },
  },
  Ir: {
    infinitive: 'Ir',
    present: { eu: 'vou', voce: 'vai', eleEla: 'vai', nos: 'vamos', voces: 'vão', elesElas: 'vão' },
    past: { eu: 'fui', voce: 'foi', eleEla: 'foi', nos: 'fomos', voces: 'foram', elesElas: 'foram' },
    future: { eu: 'vou ir', voce: 'vai ir', eleEla: 'vai ir', nos: 'vamos ir', voces: 'vão ir', elesElas: 'vão ir' },
  },
  Vir: {
    infinitive: 'Vir',
    present: { eu: 'venho', voce: 'vem', eleEla: 'vem', nos: 'vimos', voces: 'vêm', elesElas: 'vêm' },
    past: { eu: 'vim', voce: 'veio', eleEla: 'veio', nos: 'viemos', voces: 'vieram', elesElas: 'vieram' },
    future: { eu: 'vou vir', voce: 'vai vir', eleEla: 'vai vir', nos: 'vamos vir', voces: 'vão vir', elesElas: 'vão vir' },
  },
  Poder: {
    infinitive: 'Poder',
    present: { eu: 'posso', voce: 'pode', eleEla: 'pode', nos: 'podemos', voces: 'podem', elesElas: 'podem' },
    past: { eu: 'pude', voce: 'pôde', eleEla: 'pôde', nos: 'pudemos', voces: 'puderam', elesElas: 'puderam' },
    future: { eu: 'vou poder', voce: 'vai poder', eleEla: 'vai poder', nos: 'vamos poder', voces: 'vão poder', elesElas: 'vão poder' },
  },
  Querer: {
    infinitive: 'Querer',
    present: { eu: 'quero', voce: 'quer', eleEla: 'quer', nos: 'queremos', voces: 'querem', elesElas: 'querem' },
    past: { eu: 'quis', voce: 'quis', eleEla: 'quis', nos: 'quisemos', voces: 'quiseram', elesElas: 'quiseram' },
    future: { eu: 'vou querer', voce: 'vai querer', eleEla: 'vai querer', nos: 'vamos querer', voces: 'vão querer', elesElas: 'vão querer' },
  },
  Saber: {
    infinitive: 'Saber',
    present: { eu: 'sei', voce: 'sabe', eleEla: 'sabe', nos: 'sabemos', voces: 'sabem', elesElas: 'sabem' },
    past: { eu: 'soube', voce: 'soube', eleEla: 'soube', nos: 'soubemos', voces: 'souberam', elesElas: 'souberam' },
    future: { eu: 'vou saber', voce: 'vai saber', eleEla: 'vai saber', nos: 'vamos saber', voces: 'vão saber', elesElas: 'vão saber' },
  },
  Ver: {
    infinitive: 'Ver',
    present: { eu: 'vejo', voce: 'vê', eleEla: 'vê', nos: 'vemos', voces: 'veem', elesElas: 'veem' },
    past: { eu: 'vi', voce: 'viu', eleEla: 'viu', nos: 'vimos', voces: 'viram', elesElas: 'viram' },
    future: { eu: 'vou ver', voce: 'vai ver', eleEla: 'vai ver', nos: 'vamos ver', voces: 'vão ver', elesElas: 'vão ver' },
  },
  Ouvir: {
    infinitive: 'Ouvir',
    present: { eu: 'ouço', voce: 'ouve', eleEla: 'ouve', nos: 'ouvimos', voces: 'ouvem', elesElas: 'ouvem' },
    past: { eu: 'ouvi', voce: 'ouviu', eleEla: 'ouviu', nos: 'ouvimos', voces: 'ouviram', elesElas: 'ouviram' },
    future: { eu: 'vou ouvir', voce: 'vai ouvir', eleEla: 'vai ouvir', nos: 'vamos ouvir', voces: 'vão ouvir', elesElas: 'vão ouvir' },
  },
  Ler: {
    infinitive: 'Ler',
    present: { eu: 'leio', voce: 'lê', eleEla: 'lê', nos: 'lemos', voces: 'leem', elesElas: 'leem' },
    past: { eu: 'li', voce: 'leu', eleEla: 'leu', nos: 'lemos', voces: 'leram', elesElas: 'leram' },
    future: { eu: 'vou ler', voce: 'vai ler', eleEla: 'vai ler', nos: 'vamos ler', voces: 'vão ler', elesElas: 'vão ler' },
  },
  Escrever: {
    infinitive: 'Escrever',
    present: { eu: 'escrevo', voce: 'escreve', eleEla: 'escreve', nos: 'escrevemos', voces: 'escrevem', elesElas: 'escrevem' },
    past: { eu: 'escrevi', voce: 'escreveu', eleEla: 'escreveu', nos: 'escrevemos', voces: 'escreveram', elesElas: 'escreveram' },
    future: { eu: 'vou escrever', voce: 'vai escrever', eleEla: 'vai escrever', nos: 'vamos escrever', voces: 'vão escrever', elesElas: 'vão escrever' },
  },
  Dormir: {
    infinitive: 'Dormir',
    present: { eu: 'durmo', voce: 'dorme', eleEla: 'dorme', nos: 'dormimos', voces: 'dormem', elesElas: 'dormem' },
    past: { eu: 'dormi', voce: 'dormiu', eleEla: 'dormiu', nos: 'dormimos', voces: 'dormiram', elesElas: 'dormiram' },
    future: { eu: 'vou dormir', voce: 'vai dormir', eleEla: 'vai dormir', nos: 'vamos dormir', voces: 'vão dormir', elesElas: 'vão dormir' },
  },
  Trabalhar: {
    infinitive: 'Trabalhar',
    present: { eu: 'trabalho', voce: 'trabalha', eleEla: 'trabalha', nos: 'trabalhamos', voces: 'trabalham', elesElas: 'trabalham' },
    past: { eu: 'trabalhei', voce: 'trabalhou', eleEla: 'trabalhou', nos: 'trabalhamos', voces: 'trabalharam', elesElas: 'trabalharam' },
    future: { eu: 'vou trabalhar', voce: 'vai trabalhar', eleEla: 'vai trabalhar', nos: 'vamos trabalhar', voces: 'vão trabalhar', elesElas: 'vão trabalhar' },
  },
  Estudar: {
    infinitive: 'Estudar',
    present: { eu: 'estudo', voce: 'estuda', eleEla: 'estuda', nos: 'estudamos', voces: 'estudam', elesElas: 'estudam' },
    past: { eu: 'estudei', voce: 'estudou', eleEla: 'estudou', nos: 'estudamos', voces: 'estudaram', elesElas: 'estudaram' },
    future: { eu: 'vou estudar', voce: 'vai estudar', eleEla: 'vai estudar', nos: 'vamos estudar', voces: 'vão estudar', elesElas: 'vão estudar' },
  },
  Gostar: {
    infinitive: 'Gostar',
    present: { eu: 'gosto', voce: 'gosta', eleEla: 'gosta', nos: 'gostamos', voces: 'gostam', elesElas: 'gostam' },
    past: { eu: 'gostei', voce: 'gostou', eleEla: 'gostou', nos: 'gostamos', voces: 'gostaram', elesElas: 'gostaram' },
    future: { eu: 'vou gostar', voce: 'vai gostar', eleEla: 'vai gostar', nos: 'vamos gostar', voces: 'vão gostar', elesElas: 'vão gostar' },
  },
  Achar: {
    infinitive: 'Achar',
    present: { eu: 'acho', voce: 'acha', eleEla: 'acha', nos: 'achamos', voces: 'acham', elesElas: 'acham' },
    past: { eu: 'achei', voce: 'achou', eleEla: 'achou', nos: 'achamos', voces: 'acharam', elesElas: 'acharam' },
    future: { eu: 'vou achar', voce: 'vai achar', eleEla: 'vai achar', nos: 'vamos achar', voces: 'vão achar', elesElas: 'vão achar' },
  },
  Precisar: {
    infinitive: 'Precisar',
    present: { eu: 'preciso', voce: 'precisa', eleEla: 'precisa', nos: 'precisamos', voces: 'precisam', elesElas: 'precisam' },
    past: { eu: 'precisei', voce: 'precisou', eleEla: 'precisou', nos: 'precisamos', voces: 'precisaram', elesElas: 'precisaram' },
    future: { eu: 'vou precisar', voce: 'vai precisar', eleEla: 'vai precisar', nos: 'vamos precisar', voces: 'vão precisar', elesElas: 'vão precisar' },
  },
  Comprar: {
    infinitive: 'Comprar',
    present: { eu: 'compro', voce: 'compra', eleEla: 'compra', nos: 'compramos', voces: 'compram', elesElas: 'compram' },
    past: { eu: 'comprei', voce: 'comprou', eleEla: 'comprou', nos: 'compramos', voces: 'compraram', elesElas: 'compraram' },
    future: { eu: 'vou comprar', voce: 'vai comprar', eleEla: 'vai comprar', nos: 'vamos comprar', voces: 'vão comprar', elesElas: 'vão comprar' },
  },
  Vender: {
    infinitive: 'Vender',
    present: { eu: 'vendo', voce: 'vende', eleEla: 'vende', nos: 'vendemos', voces: 'vendem', elesElas: 'vendem' },
    past: { eu: 'vendi', voce: 'vendeu', eleEla: 'vendeu', nos: 'vendemos', voces: 'venderam', elesElas: 'venderam' },
    future: { eu: 'vou vender', voce: 'vai vender', eleEla: 'vai vender', nos: 'vamos vender', voces: 'vão vender', elesElas: 'vão vender' },
  },
  Chegar: {
    infinitive: 'Chegar',
    present: { eu: 'chego', voce: 'chega', eleEla: 'chega', nos: 'chegamos', voces: 'chegam', elesElas: 'chegam' },
    past: { eu: 'cheguei', voce: 'chegou', eleEla: 'chegou', nos: 'chegamos', voces: 'chegaram', elesElas: 'chegaram' },
    future: { eu: 'vou chegar', voce: 'vai chegar', eleEla: 'vai chegar', nos: 'vamos chegar', voces: 'vão chegar', elesElas: 'vão chegar' },
  },
  Sair: {
    infinitive: 'Sair',
    present: { eu: 'saio', voce: 'sai', eleEla: 'sai', nos: 'saímos', voces: 'saem', elesElas: 'saem' },
    past: { eu: 'saí', voce: 'saiu', eleEla: 'saiu', nos: 'saímos', voces: 'saíram', elesElas: 'saíram' },
    future: { eu: 'vou sair', voce: 'vai sair', eleEla: 'vai sair', nos: 'vamos sair', voces: 'vão sair', elesElas: 'vão sair' },
  },
  Usar: {
    infinitive: 'Usar',
    present: { eu: 'uso', voce: 'usa', eleEla: 'usa', nos: 'usamos', voces: 'usam', elesElas: 'usam' },
    past: { eu: 'usei', voce: 'usou', eleEla: 'usou', nos: 'usamos', voces: 'usaram', elesElas: 'usaram' },
    future: { eu: 'vou usar', voce: 'vai usar', eleEla: 'vai usar', nos: 'vamos usar', voces: 'vão usar', elesElas: 'vão usar' },
  },
  Acordar: {
    infinitive: 'Acordar',
    present: { eu: 'acordo', voce: 'acorda', eleEla: 'acorda', nos: 'acordamos', voces: 'acordam', elesElas: 'acordam' },
    past: { eu: 'acordei', voce: 'acordou', eleEla: 'acordou', nos: 'acordamos', voces: 'acordaram', elesElas: 'acordaram' },
    future: { eu: 'vou acordar', voce: 'vai acordar', eleEla: 'vai acordar', nos: 'vamos acordar', voces: 'vão acordar', elesElas: 'vão acordar' },
  },
  Sentar: {
    infinitive: 'Sentar',
    present: { eu: 'sento', voce: 'senta', eleEla: 'senta', nos: 'sentamos', voces: 'sentam', elesElas: 'sentam' },
    past: { eu: 'sentei', voce: 'sentou', eleEla: 'sentou', nos: 'sentamos', voces: 'sentaram', elesElas: 'sentaram' },
    future: { eu: 'vou sentar', voce: 'vai sentar', eleEla: 'vai sentar', nos: 'vamos sentar', voces: 'vão sentar', elesElas: 'vão sentar' },
  },
  Levantar: {
    infinitive: 'Levantar',
    present: { eu: 'levanto', voce: 'levanta', eleEla: 'levanta', nos: 'levantamos', voces: 'levantam', elesElas: 'levantam' },
    past: { eu: 'levantei', voce: 'levantou', eleEla: 'levantou', nos: 'levantamos', voces: 'levantaram', elesElas: 'levantaram' },
    future: { eu: 'vou levantar', voce: 'vai levantar', eleEla: 'vai levantar', nos: 'vamos levantar', voces: 'vão levantar', elesElas: 'vão levantar' },
  },
  Andar: {
    infinitive: 'Andar',
    present: { eu: 'ando', voce: 'anda', eleEla: 'anda', nos: 'andamos', voces: 'andam', elesElas: 'andam' },
    past: { eu: 'andei', voce: 'andou', eleEla: 'andou', nos: 'andamos', voces: 'andaram', elesElas: 'andaram' },
    future: { eu: 'vou andar', voce: 'vai andar', eleEla: 'vai andar', nos: 'vamos andar', voces: 'vão andar', elesElas: 'vão andar' },
  },
  Rolar: {
    infinitive: 'Rolar',
    present: { eu: 'rolo', voce: 'rola', eleEla: 'rola', nos: 'rolamos', voces: 'rolam', elesElas: 'rolam' },
    past: { eu: 'rolei', voce: 'rolou', eleEla: 'rolou', nos: 'rolamos', voces: 'rolaram', elesElas: 'rolaram' },
    future: { eu: 'vou rolar', voce: 'vai rolar', eleEla: 'vai rolar', nos: 'vamos rolar', voces: 'vão rolar', elesElas: 'vão rolar' },
  },
  Topar: {
    infinitive: 'Topar',
    present: { eu: 'topo', voce: 'topa', eleEla: 'topa', nos: 'topamos', voces: 'topam', elesElas: 'topam' },
    past: { eu: 'topei', voce: 'topou', eleEla: 'topou', nos: 'topamos', voces: 'toparam', elesElas: 'toparam' },
    future: { eu: 'vou topar', voce: 'vai topar', eleEla: 'vai topar', nos: 'vamos topar', voces: 'vão topar', elesElas: 'vão topar' },
  },
};
