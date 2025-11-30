# Sistema de Controle de Atendimento (web_ticket)

Este projeto é uma implementação simples de um sistema de atendimento baseado no PDF fornecido na atividade.  
Foi desenvolvido utilizando **HTML, CSS e JavaScript puro**, sem backend e sem banco de dados.

Todos os dados são armazenados diretamente no navegador por meio de `localStorage`.

---

## 📌 Funcionalidades

- Emissão de senhas SP, SE e SG.
- Prioridade SP > SG > SE.
- Regras de chamada:
  - Após chamar SP → tenta SE → SG → SP.
  - 5% de chance de descarte aleatório.
- Exibição do painel (últimas 5 senhas chamadas).
- Controle de guichês.
- Histórico com as últimas 50 senhas.
- Relatório JSON.
- Reset e encerramento de expediente.

---

## 📁 Estrutura

web_ticket/
├── index.html
├── style.css
├── script.js
├── README.md
├── TODO.md
└── LICENSE


---

## 🚀 Como executar

Basta abrir o arquivo `index.html` no navegador.

---

## 📄 Licença

Este projeto está sob licença Creative Commons (CC BY 4.0).  
Veja o arquivo `LICENSE` para mais detalhes.
