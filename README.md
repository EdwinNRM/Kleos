# Kleos — portfólio técnico como narrativa

Kleos é um editor local para construir um portfólio profissional em torno de **visão técnica, decisões e evidências**. O fluxo reúne autoria, visualização e exportação em um ZIP estático. É um projeto demonstrativo: os dados iniciais de “Alexandre Barros” são exemplos fictícios para orientar o preenchimento.

## O produto em execução

| Autoria | Visualização |
| --- | --- |
| ![Primeira etapa do editor Kleos com campos de identidade e intenção profissional](screenshots/01-editor.png) | ![Prévia editorial do portfólio de exemplo com visão, método e projetos](screenshots/02-preview.png) |

As capturas foram produzidas com a **versão de produção local**. O nome “Profissional Exemplo” foi preenchido durante a validação; projetos e resultados exibidos são somente conteúdo de demonstração.

## Problema

Um currículo enumera cargos e tecnologias, mas raramente mostra por que uma decisão técnica foi tomada ou qual resultado ela produziu. Portfólios extensos podem esconder justamente essa evidência.

## Solução e fluxo

O Kleos organiza o conteúdo em seis passos: identidade, visão técnica, método de trabalho, projetos selecionados, encerramento e publicação. Para cada projeto, a estrutura pede **tensão → decisão → prova**. A prévia lê o rascunho salvo no navegador; a exportação gera `index.html`, `styles.css` e os arquivos locais de imagem e fonte em `assets/`.

```text
Editor (/) → rascunho no navegador → Prévia (/preview) → ZIP estático
     identidade + visão + método + até 3 projetos + encerramento
```

O editor funciona também no build de produção. Não há conta, banco de dados nem API para os dados do portfólio. O ZIP é um artefato estático que pode ser hospedado separadamente; o Kleos não publica o arquivo por conta própria.

## Recursos

- Editor em etapas para identidade, visão, método, projetos e contatos.
- Upload opcional de foto e evidência visual por projeto. Imagens carregadas são incluídas no ZIP.
- Prévia editorial atualizada com o conteúdo armazenado no navegador, inclusive a foto enviada.
- Até três projetos; antes da exportação, há verificações de campos essenciais, três ou quatro parágrafos de método e tensão, decisão e prova em cada projeto.
- Download de HTML/CSS estáticos em ZIP, sem runtime do Next.js no artefato exportado.
- Rascunho local no navegador; trocar de navegador, limpar os dados locais ou usar navegação privada pode remover o conteúdo.

## Arquitetura

| Parte | Responsabilidade |
| --- | --- |
| Next.js, React e TypeScript | Interface de autoria, prévia e geração do pacote |
| `src/content/profile.ts` | Exemplo fictício que inicia o editor |
| `src/content/types.ts` | Contrato de perfil, projetos e links |
| `src/components/editorial/` | Blocos reutilizados pela prévia e pelo artefato exportado |
| `localStorage` | Rascunho no próprio navegador |
| JSZip | Criação do HTML, CSS e imagens do pacote |

O código do editor está em `src/app/page.tsx`. A rota `src/app/preview/page.tsx` lê o mesmo rascunho. A saída exportada contém os blocos já renderizados; por isso, não depende de um servidor para exibir o conteúdo. Links que o autor incluir continuam apontando para seus destinos externos.

## Como executar

Requer Node.js compatível com Next.js 16 e npm.

```bash
git clone https://github.com/EdwinNRM/Kleos.git
cd Kleos
npm ci
npm run dev
```

Abra `http://localhost:3000`. Para executar a versão de produção local:

```bash
npm run build
npm start
```

Use **Autoria** para preencher os campos e **Visualização** para conferir o resultado. A etapa **Publicar** baixa o ZIP; abra o `index.html` extraído ou envie seu conteúdo a uma hospedagem estática. Comece substituindo os exemplos fictícios antes de compartilhar um portfólio.

## Validação e limites

Em 29/09/2026, o build de produção compilou e o fluxo foi executado no Microsoft Edge em modo headless: alteração do nome no editor, persistência na prévia e download do ZIP. O pacote foi aberto e verificado quanto a HTML, CSS, foto enviada e 13 arquivos de fonte. A página extraída também foi servida isoladamente e abriu sem arquivos ausentes. `npm run lint` não apresentou erros; os avisos sobre `<img>` refletem o uso de HTML exportável e imagens locais.

O rascunho é restrito ao dispositivo e ao navegador. Fotos muito grandes podem ultrapassar o limite de armazenamento do navegador; nesse caso, use imagens menores. A prévia e as capturas usam dados fictícios, e o produto não mede automaticamente a veracidade das evidências fornecidas pelo autor.

## Relação com os outros projetos

[ResumeOS](https://github.com/EdwinNRM/ResumeOS) organiza o currículo formal. Kleos apresenta a trajetória e as decisões em forma de narrativa. São ferramentas independentes e complementares.

## Autor

**Edwin Medina** · [GitHub](https://github.com/EdwinNRM)
