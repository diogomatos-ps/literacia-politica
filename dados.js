/* =====================================================================
   DADOS DO SITE · Literacia Política
   Este é o único ficheiro que precisas de editar para atualizar
   a agenda, o mapa e os formulários.

   Regras:
   - Cada entrada fica entre chavetas { } e termina com uma vírgula.
   - Os textos ficam entre aspas "assim".
   - As datas escrevem-se AAAA-MM-DD (por exemplo "2027-03-15").
   - O concelho escreve-se como na lista oficial (ex.: "Setúbal",
     "Vila Franca de Xira", "Lisboa"). Maiúsculas e acentos não importam.
   ===================================================================== */


/* ---------------------------------------------------------------------
   PALESTRAS
   As palestras com data futura aparecem na agenda.
   As palestras com data passada contam como realizadas e pintam
   o concelho no mapa, com a escola na lista.

   Modelo (copia, tira as duas barras // do início e preenche):
   // { data: "2027-03-15", hora: "10:00", escola: "Nome da escola", concelho: "Concelho", publico: "Turmas do 12.º ano" },
   --------------------------------------------------------------------- */
const PALESTRAS = [

];


/* ---------------------------------------------------------------------
   DEPOIMENTOS
   Só depoimentos reais, com autorização de quem os deu.
   Enquanto esta lista estiver vazia, a secção não aparece no site.

   Modelo:
   // { texto: "O que a pessoa disse.", nome: "Nome", funcao: "Professora de Filosofia", escola: "Nome da escola" },
   --------------------------------------------------------------------- */
const DEPOIMENTOS = [
   
]


/* ---------------------------------------------------------------------
   FORMULÁRIOS DE APOIO E DE DEPOIMENTOS
   Endereço da aplicação web do Google Apps Script (termina em /exec).
   Enquanto estiver vazio, os formulários abrem o email com a mensagem
   escrita, em vez de a guardarem na folha.
   --------------------------------------------------------------------- */
const FORMULARIOS_URL = "https://script.google.com/macros/s/AKfycbyfZxHyjMs1YUv18kBG9-5xzmwDsBI877catefFTIogeigfwoxG0EKs0Q5_8vrGrSVXMQ/exec";

/* A lista de apoiantes só aparece a partir deste número de apoios aprovados.
   Até lá, a secção mostra apenas o convite e o formulário. */
const MINIMO_APOIANTES = 10;
