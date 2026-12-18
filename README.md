<h1 align="center">VelociType<span>_</span></h1>

<p align="center">
  <strong>Type faster. Type better.</strong><br>
  Aplicação web interativa para testar e aprimorar a velocidade e a precisão da digitação.
</p>

<p align="center">
  <img alt="Angular 21" src="https://img.shields.io/badge/Angular-21-dd0031?logo=angular&logoColor=white">
  <img alt=".NET 10" src="https://img.shields.io/badge/.NET-10-512bd4?logo=dotnet&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white">
</p>

<p align="center">
  <img src="docs/images/home.png" alt="Tela inicial do VelociType no tema escuro" width="820">
</p>

## Sobre o projeto

O **VelociType** mede quantas palavras por minuto (WPM) você consegue digitar e quão precisa é a sua digitação. Você começa o teste, digita o texto exibido na tela e, ao final, recebe um resultado com as principais métricas e um gráfico mostrando como a sua velocidade evoluiu ao longo do tempo.

A interface foi pensada para manter o foco no texto: poucos elementos na tela, tipografia monoespaçada e o destaque de cor reservado para o que importa (cursor, erros e resultado).

## Funcionalidades

- Teste de digitação com feedback em tempo real: caracteres corretos, erros e cursor
- Métricas ao vivo durante o teste: tempo, WPM e precisão
- Tela de resultado com **WPM**, **Raw WPM**, **precisão**, caracteres corretos/incorretos, consistência e tempo total
- Gráfico de linha com a velocidade ao longo do tempo, marcando os momentos em que houve erros
- Explicação de como cada métrica é calculada, em um modal "How it works"
- Tema claro e tema escuro

## Telas

### Teste em andamento

<p align="center">
  <img src="docs/images/typing.png" alt="Tela de digitação com tempo, WPM e precisão em tempo real" width="820">
</p>

O texto a ser digitado fica no centro da tela. O que já foi digitado aparece em destaque, o que falta fica esmaecido, e os erros são marcados em vermelho. Acima do texto, o tempo, o WPM e a precisão são atualizados conforme você digita.

### Resultado

<p align="center">
  <img src="docs/images/result.png" alt="Tela de resultado com WPM, precisão e gráfico de velocidade ao longo do tempo" width="820">
</p>

Ao final do teste, você vê o seu WPM e a sua precisão em destaque, junto de métricas complementares e de um gráfico que compara o **WPM** com o **Raw WPM** ao longo do teste. Os círculos no gráfico indicam onde você errou.

### Como as métricas são calculadas

<p align="center">
  <img src="docs/images/how-it-works.png" alt="Modal How it works explicando WPM, Raw WPM e precisão" width="820">
</p>

## Como funciona

Todas as métricas seguem a convenção padrão de que **uma palavra equivale a 5 caracteres**. Assim, palavras longas e curtas têm o mesmo peso no cálculo.

### WPM (velocidade líquida)

Considera apenas os caracteres digitados corretamente. É a pontuação principal do teste.

```text
WPM = (caracteres corretos ÷ 5) ÷ minutos
```

Exemplo: `(359 ÷ 5) ÷ 1 = 72 WPM`

### Raw WPM (velocidade bruta)

Considera todas as teclas digitadas, certas ou erradas. A diferença entre o Raw WPM e o WPM mostra o quanto os erros custaram na sua velocidade.

```text
Raw WPM = (total de caracteres digitados ÷ 5) ÷ minutos
```

Exemplo: `(374 ÷ 5) ÷ 1 = 75 Raw WPM`

### Precisão (accuracy)

Proporção de caracteres corretos em relação a tudo o que foi digitado.

```text
Precisão = caracteres corretos ÷ total de caracteres digitados
```

Exemplo: `359 ÷ 374 = 96%`

## Tecnologias

| Camada   | Tecnologia                          |
| -------- | ----------------------------------- |
| Frontend | Angular 21 e TypeScript             |
| Backend  | .NET 10 (C#)                        |

## Estrutura do repositório

```text
VelociType/
├── backend/     # API em .NET 10
├── frontend/    # Aplicação Angular 21
└── docs/
    └── images/  # Imagens usadas neste README
```

## Como executar

### Pré-requisitos

- [Node.js](https://nodejs.org/) (versão LTS compatível com o Angular 21)
- [Angular CLI](https://angular.dev/tools/cli)
- [.NET 10 SDK](https://dotnet.microsoft.com/download)

### 1. Clonar o repositório

```bash
git clone https://github.com/GiovannaGrigo/VelociType.git
cd VelociType
```

### 2. Executar o backend

```bash
cd backend
dotnet restore
dotnet run
```

### 3. Executar o frontend

Em outro terminal:

```bash
cd frontend
npm install
ng serve
```

Depois, acesse `http://localhost:4200` no navegador.

## Autora

Desenvolvido por **Giovanna Grigolato**.

[![GitHub](https://img.shields.io/badge/GitHub-GiovannaGrigo-181717?logo=github&logoColor=white)](https://github.com/GiovannaGrigo)
