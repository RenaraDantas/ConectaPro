# ConectaPro

## Documentação técnica do Trabalho de Conclusão de Curso

| Informação | Identificação |
|---|---|
| Projeto | ConectaPro |
| Área | Desenvolvimento de aplicações móveis |
| Tipo de sistema | Aplicação móvel para aproximar clientes e profissionais de serviços |
| Contexto de aplicação | Inglaterra, com foco na comunicação entre pessoas que falam idiomas diferentes |
| Tecnologias principais | React Native, Expo, TypeScript e Supabase |
| Repositório | [RenaraDantas/ConectaPro](https://github.com/RenaraDantas/ConectaPro/tree/master) |
| Versão de referência | [Commit 2f38048](https://github.com/RenaraDantas/ConectaPro/commit/2f38048), com a atualização de notificações Android validada em APK e analisada separadamente do commit |
| Data de referência | 27 de novembro de 2026 |
| Autoria | Renara Vargas · [Completar com o nome académico e os demais integrantes, se houver] |
| Instituição, curso e orientação | [Preencher com os dados oficiais] |

## Resumo

A ConectaPro é uma aplicação móvel desenvolvida como Trabalho de Conclusão de Curso para aproximar clientes e profissionais que prestam serviços na Inglaterra. A proposta considera duas dificuldades na contratação de serviços locais: encontrar profissionais que atendam na região pretendida e identificar um idioma em comum antes de iniciar o contacto. A interface permite consultar uma lista de profissionais, filtrar resultados, visitar perfis com galerias e avaliações e iniciar conversas. Clientes e profissionais dispõem de áreas próprias, com acesso a mensagens de texto, fotografias e indicadores de leitura.

A aplicação utiliza React Native, Expo, Expo Router e TypeScript. O Supabase suporta autenticação, dados relacionais em PostgreSQL, armazenamento de ficheiros e atualização de mensagens em tempo real. O acesso pode ser protegido por autenticação local do dispositivo. A versão Android distribuída para testes também recebe notificações push para novas mensagens. A validação combina verificações técnicas e testes em dispositivos, com o estado de cada cenário indicado na secção 19.

**Palavras-chave** · Aplicação móvel, serviços locais, internacionalização, mensagens em tempo real, Supabase.

## Sumário

1. [Introdução](#1-introdução)
2. [Problema](#2-problema)
3. [Justificativa](#3-justificativa)
4. [Objetivos](#4-objetivos)
5. [Escopo do projeto](#5-escopo-do-projeto)
6. [Público-alvo e atores](#6-público-alvo-e-atores)
7. [Requisitos funcionais](#7-requisitos-funcionais)
8. [Requisitos não funcionais](#8-requisitos-não-funcionais)
9. [Ferramentas e tecnologias utilizadas](#9-ferramentas-e-tecnologias-utilizadas)
10. [Arquitetura da solução](#10-arquitetura-da-solução)
11. [Modelagem do banco de dados](#11-modelagem-do-banco-de-dados)
12. [Diagramas do sistema](#12-diagramas-do-sistema)
13. [Casos de uso](#13-casos-de-uso)
14. [Funcionalidades implementadas](#14-funcionalidades-implementadas)
15. [Segurança e privacidade](#15-segurança-e-privacidade)
16. [Armazenamento de arquivos](#16-armazenamento-de-arquivos)
17. [Execução local](#17-execução-local)
18. [Contas de demonstração](#18-contas-de-demonstração)
19. [Testes e validação](#19-testes-e-validação)
20. [Limitações e melhorias futuras](#20-limitações-e-melhorias-futuras)
21. [Conclusão](#21-conclusão)
22. [Link da defesa em vídeo](#22-link-da-defesa-em-vídeo)
23. [Referências](#23-referências)

## 1. Introdução

Na contratação de um serviço local, o cliente precisa descobrir quem presta o serviço, em que região atua, como entrar em contacto e se a comunicação pode ocorrer num idioma partilhado. Para o profissional, o desafio é apresentar os seus serviços, divulgar as modalidades de atendimento e responder às solicitações num canal acessível.

A ConectaPro reúne pesquisa, perfil profissional, galeria, avaliações e conversas numa aplicação móvel. O cliente pode pesquisar serviços e consultar os idiomas anunciados pelo profissional. A partir do perfil, pode iniciar uma conversa. O profissional mantém os seus dados de apresentação e acompanha as mensagens recebidas.

A solução tem finalidade académica e foi testada como aplicação móvel. A documentação descreve os mecanismos observados no código e no ambiente utilizado para a demonstração.

## 2. Problema

**Como facilitar a procura de profissionais de serviços numa região da Inglaterra e permitir que o cliente identifique um idioma em comum antes de iniciar o contacto?**

Na situação abordada, o cliente pode encontrar a descrição de um serviço num local e precisar de procurar, por outros meios, a área de atendimento, os idiomas e um canal de contacto. Para o prestador, dispersar a divulgação e as respostas dificulta a organização dos pedidos e dos contactos recebidos.

## 3. Justificativa

A região de atendimento e o idioma são critérios que podem influenciar a escolha de um profissional. Exibi-los juntamente com a descrição, as fotografias e as avaliações ajuda o cliente a decidir com quem contactar. O chat reúne perguntas e respostas no histórico da conversa, e a lista de mensagens permite retomar um contacto depois de sair do perfil.

Do ponto de vista académico, o projeto integra desenvolvimento móvel, internacionalização, modelagem relacional, autenticação, armazenamento de imagens e comunicação em tempo real. A organização por perfis permite exercitar a distinção entre navegação de interface e autorização de acesso aos dados.

## 4. Objetivos

### 4.1 Objetivo geral

Desenvolver uma aplicação móvel que conecte clientes e profissionais de serviços na Inglaterra, oferecendo pesquisa por critérios de atendimento, consulta de perfis e comunicação dentro da aplicação.

### 4.2 Objetivos específicos

- Criar fluxos de cadastro, autenticação e navegação para clientes e profissionais.
- Apresentar perfis com área de atuação, região, idiomas, contactos, fotografias e avaliações.
- Disponibilizar filtros de pesquisa por serviço, área de atuação, região, idioma e modalidade de atendimento.
- Permitir o envio e a leitura de mensagens e fotografias entre os participantes de uma conversa.
- Exibir indicadores de mensagens por ler e permitir avisos push na versão Android de teste.
- Integrar preferências de idioma, autenticação local e apresentação do aviso de privacidade nos fluxos pertinentes.
- Validar os fluxos principais e manter o código versionado no GitHub.

## 5. Escopo do projeto

### 5.1 Funcionalidades entregues

| Área | Funcionalidades |
|---|---|
| Conta | Cadastro como cliente ou profissional, login, recuperação de palavra-passe e encerramento de sessão |
| Descoberta | Feed de profissionais, filtros de pesquisa e consulta de informações do prestador |
| Perfil | Edição de dados, apresentação de serviços, galeria e avaliações |
| Comunicação | Conversas individuais, texto, fotografias, histórico e contagem de mensagens por ler nos dois perfis |
| Acesso e preferências | Interface em 12 idiomas, desbloqueio local opcional e aviso de privacidade no cadastro e nos perfis |
| Avisos Android | Notificação push de nova mensagem e indicador no ícone em dispositivo compatível |

### 5.2 Fora do escopo da entrega atual

Pagamentos, reservas de horários, videochamadas, cálculo de distância em quilómetros, publicação pública nas lojas e entrega push validada em iOS ficam fora da versão descrita. A disponibilidade e o formato do indicador externo no Android dependem do ecrã inicial, das permissões e das notificações ativas.

## 6. Público-alvo e atores

| Ator | Participação no sistema |
|---|---|
| Visitante | Escolhe o tipo de conta, inicia o cadastro, entra na aplicação ou recupera a palavra-passe |
| Cliente | Pesquisa e consulta profissionais, inicia conversas, envia mensagens e pode publicar avaliações |
| Profissional | Mantém a apresentação dos serviços, publica fotografias e responde a clientes |
| Banca avaliadora | Analisa a documentação e acompanha a demonstração dos dois perfis |

## 7. Requisitos funcionais

| Código | Requisito | Situação em 27/11/2026 |
|---|---|---|
| RF01 | Cadastrar cliente ou profissional e associar a conta aos respetivos dados de perfil | Implementado no código |
| RF02 | Autenticar por e-mail e palavra-passe, com navegação por tipo de conta | Implementado no código |
| RF03 | Redefinir a palavra-passe por código enviado por e-mail | Implementado no código |
| RF04 | Permitir desbloqueio local opcional, conforme o suporte do dispositivo | Implementado e testado em dispositivos |
| RF05 | Listar profissionais e filtrar por serviço, área, região e tipo de atendimento | Implementado no código |
| RF06 | Apresentar idiomas do profissional e filtrar profissionais pelo idioma escolhido | Exibição implementada. O filtro precisa de normalização e revalidação |
| RF07 | Consultar dados, contactos, galeria e avaliações do profissional | Implementado no código |
| RF08 | Editar os dados do próprio perfil e associar fotografias | Implementado no código |
| RF09 | Registar nota e comentário sobre um profissional | Implementado no código |
| RF10 | Criar ou retomar uma conversa entre cliente e profissional e trocar mensagens de texto e fotografias | Implementado e testado |
| RF11 | Mostrar lista de conversas e atualizar o contador de mensagens por ler nos dois perfis | Implementado, com contagem verificada em simulação |
| RF12 | Apresentar aviso push de nova mensagem na versão Android | Confirmado em APK de teste no Samsung |
| RF13 | Apresentar o aviso de privacidade antes do cadastro e registar a confirmação associada à versão | Implementado. Tabela e gatilho verificados na base |
| RF14 | Permitir encerramento de sessão nos dois perfis | Implementado no código |
| RF15 | Disponibilizar a interface em vários idiomas e guardar a preferência no dispositivo | Implementado em 12 idiomas |

## 8. Requisitos não funcionais

| Código | Requisito | Evidência ou condição de validação |
|---|---|---|
| RNF01 | Organização do código | Rotas, componentes, serviços, traduções e dados do aviso organizados em diretórios próprios |
| RNF02 | Compatibilidade móvel | Fluxos testados em Android e iPhone. Notificações externas confirmadas apenas no Android |
| RNF03 | Proteção dos dados de conversas | RLS ativa nas tabelas públicas, acesso aos dados sujeito às políticas e fotografias de chat em armazenamento privado |
| RNF04 | Tempo de atualização | Realtime no chat e no contador. Latência de ponta a ponta ainda por medir |
| RNF05 | Legibilidade e uso em dispositivos móveis | Navegação inferior, estados de carregamento e aviso formatado para leitura vertical |
| RNF06 | Localização da interface | Idioma selecionável e persistente. O aviso integrado está em inglês |
| RNF07 | Rastreabilidade | Histórico Git, perfil de compilação EAS e versão do aviso identificável |
| RNF08 | Capacidade de reprodução | O projeto dispõe de configuração Expo e lockfile. A recriação integral da base exige complementar as migrações versionadas |

## 9. Ferramentas e tecnologias utilizadas

| Tecnologia | Aplicação no projeto |
|---|---|
| React Native 0.88 e Expo SDK 58 | Ecrãs e integração com recursos Android e iOS |
| TypeScript | Tipos do código, serviços, modelos de dados e validação estática |
| Expo Router | Navegação baseada em ficheiros e menus separados por tipo de conta |
| Supabase Auth | Cadastro, gestão da sessão, login e recuperação de palavra-passe |
| PostgreSQL e PostgREST | Dados relacionais, consultas, políticas RLS e funções chamadas pela aplicação |
| Supabase Realtime | Eventos da tabela de mensagens para atualizar conversas e contadores |
| Supabase Storage | Avatares, imagens profissionais e fotografias privadas do chat |
| i18next e react-i18next | Tradução da interface e seleção de idioma |
| AsyncStorage, Expo LocalAuthentication e SecureStore | Persistência local e integração com o desbloqueio e as preferências do dispositivo |
| Expo Notifications, Expo Push Service e Firebase Cloud Messaging | Registo de dispositivos e entrega de notificações na versão Android |
| Expo Application Services | Compilação e distribuição interna do APK pelo perfil `preview` |
| Git e GitHub | Versionamento e publicação do código-fonte |
| Mermaid | Representação dos diagramas no documento Markdown |

## 10. Arquitetura da solução

A ConectaPro segue uma arquitetura cliente–serviços geridos. A aplicação móvel executa a interface e acede ao Supabase por meio do cliente JavaScript. O banco de dados, a autenticação, as políticas de acesso e o armazenamento são geridos no Supabase. O envio push Android usa um gatilho de inserção de mensagens e uma chamada HTTP assíncrona para o Expo Push Service.

| Parte | Responsabilidade | Ficheiros ou serviços de referência |
|---|---|---|
| Interface e navegação | Entrada, cadastro, ecrãs de perfil e menus por conta | `src/app/`, `(tabs)` e `(tabsProf)` |
| Apresentação reutilizável | Lista de conversas, visualização de imagens, aviso e rodapé dos perfis | `src/components/` |
| Integração | Sessão, contactos, chat, armazenamento e notificações | `src/services/` e `src/hooks/` |
| Tradução | Idiomas da interface e mensagens apresentadas ao utilizador | `src/i18n.tsx` e `src/locales/` |
| Dados | Perfis, conversas, mensagens, galeria e avaliações, com políticas por tabela | PostgreSQL, PostgREST e Supabase Realtime |
| Serviços do dispositivo | Biometria, seleção de fotografias e preenchimento opcional da morada | Módulos Expo |
| Avisos externos | Enfileiramento do pedido, encaminhamento e apresentação de novas mensagens | PostgreSQL com `pg_net`, Expo Push Service, FCM e Android |

## 11. Modelagem do banco de dados

Os perfis de cliente e profissional utilizam o identificador da conta criada no Supabase Auth. A tabela `conversas` tem uma restrição de unicidade para o par cliente–profissional. Cada mensagem pertence a uma conversa e identifica o remetente.

| Esquema e tabela | Campos centrais | Finalidade |
|---|---|---|
| `public.usuarios` | `id`, `nome`, `telefone`, `email`, `avatar_url` | Perfil do cliente. O esquema também contém `nacionalidade` e `endereco`, campos que o cadastro analisado deixa fora da inserção |
| `public.profissionais` | `id`, `nome`, `nome_empresa`, `endereco`, `cidade`, `postcode`, `idiomas`, `area_atuacao`, `tipo_atendimento` | Dados do serviço e do perfil profissional, complementados por contactos, descrição, logótipo e links |
| `public.conversas` | `id`, `cliente_id`, `profissional_id`, `criado_em` | Associação única entre um cliente e um profissional para comunicação |
| `public.mensagens` | `id`, `conversa_id`, `remetente_id`, `conteudo`, `tipo`, `imagem_path`, `lida_em`, `criado_em` | Histórico de texto e fotografias. A data em `lida_em` representa a leitura |
| `public.profissional_galeria` | `id`, `profissional_id`, `imagem_url`, `criado_em` | Fotografias associadas ao perfil profissional |
| `public.profissional_avaliacoes` | `id`, `cliente_id`, `profissional_id`, `nota`, `comentario` | Avaliações associadas ao cliente autor e ao profissional avaliado |
| `conectapro_private.privacy_notice_acknowledgements` | `user_id`, `notice_version`, `notice_language`, `acknowledged_at` | Evidência de confirmação do aviso no fluxo de cadastro |
| `conectapro_privado.tokens_notificacoes` | `sessao_id`, `utilizador_id`, `token` | Associação do token Expo ao utilizador e à sessão autenticada |

O diagrama entidade–relacionamento apresenta as chaves estrangeiras centrais. `auth.users` e `auth.sessions` pertencem ao serviço de autenticação e são representadas nos pontos em que recebem referências das tabelas analisadas.

## 12. Diagramas do sistema

### 12.1 Arquitetura

```mermaid
flowchart TD
    A["Aplicação ConectaPro"] --> B["Supabase Auth"]
    A --> C["PostgreSQL e Realtime"]
    A --> D["Supabase Storage"]
    C --> E["Expo Push Service"]
    E --> F["Firebase Cloud Messaging"]
    F --> G["Notificação no Android"]
```

### 12.2 Casos de uso

```mermaid
flowchart TD
    C["Cliente"] --> P["Pesquisar e avaliar profissionais"]
    C --> M["Conversar e ler mensagens"]
    F["Profissional"] --> M
    F --> D["Gerir perfil e galeria"]
    C --> A["Gerir acesso e preferências"]
    F --> A
```

### 12.3 Classes conceituais do domínio

O diagrama apresenta os conceitos do domínio. No código, os modelos de conversa e mensagem são representados por interfaces TypeScript.

```mermaid
classDiagram
    class Cliente {
        id
        nome
    }
    class Profissional {
        id
        nomeEmpresa
        idiomas
        postcode
    }
    class Conversa {
        id
        criadoEm
    }
    class Mensagem {
        id
        tipo
        lidaEm
    }
    class Avaliacao {
        nota
        comentario
    }
    Cliente "1" -- "0..*" Conversa : inicia
    Profissional "1" -- "0..*" Conversa : participa
    Conversa "1" *-- "0..*" Mensagem : reúne
    Cliente "1" -- "0..*" Avaliacao : escreve
    Profissional "1" -- "0..*" Avaliacao : recebe
```

### 12.4 Componentes e serviços

```mermaid
flowchart TD
    A["Ecrãs Expo Router"] --> B["Componentes de perfil e chat"]
    B --> C["Serviço de chat"]
    A --> D["Serviços de autenticação e biometria"]
    A --> E["Serviço de notificações"]
    C --> F["Cliente Supabase"]
    D --> F
    E --> F
```

### 12.5 Entidade–relacionamento

```mermaid
erDiagram
    USUARIOS ||--o{ CONVERSAS : inicia
    PROFISSIONAIS ||--o{ CONVERSAS : participa
    CONVERSAS ||--o{ MENSAGENS : contem
    AUTH_USERS ||--o{ MENSAGENS : envia
    USUARIOS ||--o{ PROFISSIONAL_AVALIACOES : escreve
    PROFISSIONAIS ||--o{ PROFISSIONAL_AVALIACOES : recebe
    PROFISSIONAIS ||--o{ PROFISSIONAL_GALERIA : publica
    AUTH_USERS ||--o| PRIVACY_NOTICE_ACKNOWLEDGEMENTS : confirma
    AUTH_USERS ||--o{ TOKENS_NOTIFICACOES : regista
    AUTH_SESSIONS ||--o| TOKENS_NOTIFICACOES : associa

    CONVERSAS {
        uuid id PK
        uuid cliente_id FK
        uuid profissional_id FK
    }
    MENSAGENS {
        uuid id PK
        uuid conversa_id FK
        uuid remetente_id FK
        text tipo
        timestamp lida_em
    }
```

### 12.6 Sequência de envio de mensagem e notificação

```mermaid
sequenceDiagram
    participant A as App do remetente
    participant S as Supabase
    participant P as Expo Push e FCM
    participant D as Telemóvel destinatário
    A->>S: Inserir mensagem na conversa
    S-->>A: Confirmar gravação
    S-->>D: Evento Realtime quando subscrito
    opt Destinatário com Android registado
        S->>P: Enfileirar aviso genérico
        P-->>D: Entregar notificação
    end
    D->>S: Marcar mensagens ao abrir a conversa
```

### 12.7 Sequência de cadastro e confirmação do aviso

```mermaid
sequenceDiagram
    actor U as Pessoa a cadastrar-se
    participant A as ConectaPro
    participant S as Supabase Auth
    participant D as PostgreSQL
    U->>A: Preencher formulário e tocar em Criar conta
    A-->>U: Mostrar aviso de privacidade
    alt Confirma a leitura
        U->>A: Confirmar e criar conta
        A->>S: Enviar cadastro e metadados do aviso
        S->>D: Associar registo de confirmação
        A->>D: Criar perfil de cliente ou profissional
        A-->>U: Abrir a área do perfil correspondente
    else Volta ao formulário
        U->>A: Fechar aviso
        A-->>U: Manter o formulário aberto
    end
```

## 13. Casos de uso

| Código e caso | Ator e condição inicial | Fluxo principal | Alternativas |
|---|---|---|---|
| UC01 · Criar conta | Visitante com acesso ao formulário | Escolhe o perfil, preenche os campos, consulta o aviso, confirma a leitura e segue para o feed ou o próprio perfil | Pode voltar ao formulário. Campos inválidos ou falhas na criação são reportados |
| UC02 · Iniciar sessão | Cliente ou profissional com conta | Introduz e-mail e palavra-passe. O Supabase autentica e a aplicação identifica o perfil | Credenciais inválidas mantêm o utilizador no ecrã de acesso |
| UC03 · Recuperar palavra-passe | Pessoa com acesso ao e-mail da conta | Solicita o código, introduz os oito dígitos e define uma nova palavra-passe | Um código inválido é sinalizado. As palavras-passe devem coincidir |
| UC04 · Desbloquear localmente | Sessão recuperável e preferência ativa | A aplicação solicita autenticação do dispositivo e permite o acesso após validação | Cancelamento ou falha mantém o bloqueio e permite nova tentativa |
| UC05 · Pesquisar serviços | Cliente autenticado no feed | Define critérios, consulta os resultados e abre um perfil profissional | Pesquisa sem correspondências apresenta uma lista vazia. O filtro de idioma está sujeito à limitação da secção 20 |
| UC06 · Gerir perfil profissional | Profissional autenticado | Edita os campos do perfil, atualiza fotografias e guarda | Falhas de validação ou carregamento são apresentadas antes de concluir |
| UC07 · Enviar mensagem | Participante de uma conversa | O cliente pode iniciar uma conversa no perfil. Cada participante compõe e envia texto ou uma fotografia | Uma conversa existente é reaproveitada. Ficheiros inválidos ou falhas no envio geram feedback |
| UC08 · Consultar mensagens por ler | Conta autenticada | Abre Mensagens, seleciona uma conversa e lê o histórico. As mensagens recebidas nessa conversa são atualizadas como lidas | Mensagens de outras conversas mantêm o respetivo estado |
| UC09 · Avaliar profissional | Cliente autenticado no perfil de outro utilizador | Seleciona uma nota, pode adicionar comentário e envia a avaliação | A aplicação impede a avaliação do próprio perfil e apresenta erros de gravação |
| UC10 · Encerrar sessão | Cliente ou profissional no próprio perfil | Toca em **Encerrar sessão**. A sessão é terminada e a aplicação volta à entrada | Uma falha de encerramento é comunicada e pode ser repetida |

## 14. Funcionalidades implementadas

### 14.1 Conta, privacidade e navegação

O cliente tem acesso a **Explorar**, **Mensagens** e **A minha conta**. A área profissional inclui **O meu perfil**, **Mensagens** e **Editar perfil**. O aviso de privacidade é apresentado antes da criação da conta e pode ser consultado nos perfis. O encerramento de sessão é uma ação do perfil principal. A eliminação de conta é apresentada no fluxo de edição.

### 14.2 Descoberta, perfil e avaliações

A listagem consulta os profissionais e apresenta informações de serviço e contacto. A pesquisa regional compara os prefixos do código postal com um mapa de regiões ou procura o termo na morada. O perfil apresenta as áreas Sobre mim, Contactos, Galeria e Avaliações. O cliente pode consultar as fotografias e registar uma avaliação.

### 14.3 Chat e avisos

A lista de conversas apresenta o contacto, a última mensagem e a quantidade por ler. A aplicação consulta o histórico, recebe eventos via Realtime e usa o campo `lida_em` para atualizar o contador quando se abre uma conversa. O push Android segue um fluxo próprio: depois de a conta se autenticar num APK com suporte push, o dispositivo pode registar o seu token. Ao guardar uma nova mensagem para esse destinatário, o Supabase pode solicitar ao Expo o envio de um aviso genérico.

### 14.4 Internacionalização

A interface dispõe de português, inglês, alemão, espanhol, francês, hindi, italiano, romeno, russo, ucraniano, urdu e chinês. A preferência da interface é guardada no dispositivo. Os idiomas apresentados no perfil profissional correspondem à seleção feita pelo prestador. O aviso formal está em inglês na versão integrada.

## 15. Segurança e privacidade

| Aspeto | Mecanismo observado |
|---|---|
| Autenticação | E-mail e palavra-passe geridos pelo Supabase Auth. A aplicação utiliza a sessão autenticada para identificar o utilizador |
| Acesso aos dados | RLS ativa nas tabelas públicas analisadas. As políticas de leitura de conversas e mensagens verificam a participação |
| Sessão e biometria | Preferências e estados de bloqueio são geridos localmente. A verificação biométrica é feita pelo sistema operativo, e o aplicativo recebe o resultado |
| Fotografias do chat | O armazenamento privado utiliza URLs assinadas de duração limitada para apresentação das imagens |
| Confirmação do aviso | O cadastro associa versão e idioma do aviso. Um gatilho no ambiente Supabase guarda a data e hora da confirmação |
| Notificação externa | O envio usa o token de destino e o identificador da conversa. O texto do chat e as imagens ficam fora do aviso exibido |
| Distribuição | O APK de demonstração depende da configuração do projeto Expo e das credenciais de compilação administradas na conta EAS |

A documentação descreve os controlos implementados. Para uma operação pública, ficam como itens de validação a revisão formal das regras de retenção e apagamento, a configuração dos provedores externos e testes sistemáticos de acesso com contas de perfis diferentes.

## 16. Armazenamento de arquivos

| Bucket | Visibilidade configurada | Utilização |
|---|---|---|
| `avatars` | Público | Fotografias de perfis de clientes |
| `midias` | Público | Logótipos e galeria dos profissionais |
| `chat-imagens` | Privado | Fotografias enviadas nas conversas |

No chat, o ficheiro fica associado ao diretório da conversa e a mensagem guarda a referência em `imagem_path`. A implementação aceita JPEG, PNG e WebP e valida o limite de 5 MB. A apresentação da fotografia usa URL assinada com validade configurada de dez minutos. O conteúdo textual e os metadados do chat permanecem na tabela `mensagens`.

## 17. Execução local

### 17.1 Pré-requisitos

- Git, Node.js compatível com o Expo SDK 58 e npm.
- Um dispositivo compatível com o Expo Go para validar a interface e os fluxos sem push, ou um build próprio da ConectaPro para validar o push Android.
- Acesso autorizado ao ambiente Supabase de testes. Para gerar o APK, acesso ao projeto Expo/EAS e às credenciais de compilação Android.

### 17.2 Obter o projeto e iniciar o Expo

```bash
git clone --branch master https://github.com/RenaraDantas/ConectaPro.git
cd ConectaPro
npm ci
npx tsc --noEmit
npx expo start --go
```

Com o servidor iniciado, abra o Expo Go e leia o QR code apresentado. Os fluxos de autenticação, pesquisa e chat precisam de uma ligação ao ambiente Supabase. Para utilizar outro projeto de teste, aponte o cliente em `src/services/supabase.ts` para o URL e a chave pública desse projeto e replique o esquema, as políticas, os buckets e a configuração de autenticação.

### 17.3 Gerar o APK para testar notificações

Com a atualização de notificações presente no código local e depois de autenticar a conta EAS com acesso ao projeto, execute:

```bash
npx eas-cli@latest build --platform android --profile preview
```

O perfil `preview` em `eas.json` produz um APK para distribuição interna. Depois de instalar o APK, entre na conta destinatária e autorize as notificações. Coloque a aplicação em segundo plano, envie uma mensagem a partir da outra conta e verifique o aviso na barra e o indicador no ícone. O ambiente usado na demonstração já tem o gatilho de envio configurado.

## 18. Contas de demonstração

A apresentação pode usar uma conta de cliente de teste e os perfis profissionais **Dona Moça** e **Bumballon Festas**, conforme a seleção do projeto para a demonstração.

| Acesso | Uso na demonstração |
|---|---|
| Cliente de teste | Pesquisar por serviço, abrir um perfil e iniciar uma conversa |
| Profissional de teste | Consultar a conversa recebida e responder |
| Segundo profissional de teste | Mostrar como o contador conserva mensagens por ler de outras conversas |

As credenciais de acesso devem ser disponibilizadas à banca por um canal privado, se forem necessárias. O percurso sugerido é pesquisar, consultar um perfil, trocar mensagens e demonstrar a notificação no Android.

## 19. Testes e validação

Os resultados abaixo distinguem testes relatados em dispositivos, verificações técnicas e cenários ainda a realizar. A validação utilizou o código publicado, o conjunto de alterações do push Android e verificações do esquema no Supabase.

| ID | Cenário | Resultado esperado | Evidência ou situação |
|---|---|---|---|
| T01 | Restauro de sessão e desbloqueio | O acesso ao perfil é restabelecido após validar o desbloqueio | Testado com impressão digital no Android e autenticação do dispositivo no iPhone |
| T02 | Encerramento de sessão | A aplicação regressa à entrada e deixa de restaurar o perfil encerrado | Fluxo de saída testado durante a validação de sessão. O botão dos perfis compilou e teve sucesso e falha simulados |
| T03 | Chat entre cliente e profissional | As contas trocam mensagens, e a caixa de texto acompanha o teclado | Fluxo testado e confirmado em dispositivo |
| T04 | Visualização de fotografias | O chat e a galeria abrem imagens em ecrã inteiro e permitem deslizar entre elas | Fluxo confirmado durante os testes |
| T05 | Contador por ler em conversas separadas | Abrir uma conversa reduz apenas as mensagens por ler dessa conversa | Regra verificada com dados de teste simulados. A repetir no APK final com duas conversas |
| T06 | Aviso e indicador externo Android | O aviso chega com a app em segundo plano e o ícone mostra o indicador | Indicador confirmado pela utilizadora num Samsung com APK |
| T07 | Aviso de privacidade e cadastro | A leitura pode ser confirmada e a versão, o idioma e o momento ficam associados ao cadastro | Apresentação revista no dispositivo. Tabela e gatilho verificados no Supabase |
| T08 | Filtragem por idioma | O mesmo idioma é identificado nos dados do profissional e no seletor de pesquisa | Revisão de código identificou diferença de representações. Teste de equivalência pendente |
| T09 | Verificação técnica Android | O TypeScript é validado e o bundle Android é gerado | Verificações concluídas na atualização de notificações |
| T10 | Proteção de conversa entre contas | Outra conta fica impedida de ler mensagens e fotografias de terceiros | RLS e configuração privada verificadas. Teste sistemático com terceira conta pendente |

Para a defesa, a demonstração pode começar com a pesquisa, seguir para um perfil e terminar com a troca de mensagens em dois telemóveis. Deixar o destinatário no ecrã inicial durante o último envio permite mostrar a diferença entre o contador dentro da aplicação e a notificação do sistema.

## 20. Limitações e melhorias futuras

- **Filtro de idioma.** O cadastro profissional guarda códigos de idioma, como `en` e `pt`, enquanto o seletor de pesquisa utiliza nomes, como `Inglês` e `Português`. A comparação textual pode falhar em perfis cadastrados com códigos. A alteração isolada do seletor também precisa recalcular os resultados ao mudar o idioma. A melhoria proposta é adotar códigos em ambos os fluxos, tratar registos anteriores e testar a alteração do filtro isoladamente.
- **Busca regional.** A aplicação usa prefixos de código postal e pesquisa por morada. Cálculo de distância, ordenação por proximidade e delimitação por raio são evoluções possíveis.
- **Notificações.** O formato do indicador Android depende do dispositivo. A confirmação nas condições de teste do Samsung não estabelece o mesmo comportamento em todos os modelos. Push no iOS e entrega em cenários de rede intermitente precisam de validação própria.
- **Reprodução do ambiente.** Consolidar as migrações, políticas, funções e configurações de armazenamento permite recriar um ambiente de testes a partir do repositório.
- **Validação de produção.** Faltam testes sistemáticos de isolamento entre contas, medições de tempo de entrega e avaliação da capacidade de listagem à medida que o número de profissionais cresce.

## 21. Conclusão

A ConectaPro demonstra um fluxo de procura e comunicação para serviços locais: consultar profissionais e informações de atendimento, abrir um perfil, iniciar uma conversa e acompanhar respostas. As áreas dedicadas a clientes e profissionais permitem gerir perfis e mensagens de acordo com o papel de cada utilizador. A validação também confirmou um indicador externo de nova mensagem na versão Android testada.

A busca regional e a apresentação de idiomas dão suporte à proposta de aproximação entre pessoas que procuram e oferecem serviços. Para consolidar esse objetivo, a normalização do filtro de idioma é a melhoria mais direta identificada na revisão técnica. O projeto reúne os elementos necessários para demonstrar a solução e discutir as suas limitações perante a banca.

## 22. Link da defesa em vídeo

**Vídeo da defesa ou demonstração** · [Inserir URL após a publicação]

## 23. Referências

- ConectaPro. Repositório e código de referência. [GitHub · RenaraDantas/ConectaPro, branch master](https://github.com/RenaraDantas/ConectaPro/tree/master)
- Musicalizar+. Modelo estrutural de documentação de Trabalho de Conclusão de Curso. [GitHub · Documentação Musicalizar+](https://github.com/DarluceReis/MusicalizarPlus/blob/main/docs/DOCUMENTACAO_TCC.md)
- Expo. Referência da plataforma e da navegação. [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/) · [Expo Router](https://docs.expo.dev/router/introduction/)
- Expo. Distribuição interna e configuração de notificações. [Distribuição interna com EAS](https://docs.expo.dev/build/internal-distribution/) · [Configuração de notificações push](https://docs.expo.dev/push-notifications/push-notifications-setup/)
- Supabase. Autenticação, acesso aos dados, eventos e ficheiros. [Supabase Auth](https://supabase.com/docs/guides/auth) · [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Realtime Postgres Changes](https://supabase.com/docs/guides/realtime/postgres-changes) · [Supabase Storage](https://supabase.com/docs/guides/storage)
- Android Developers. Indicadores no ícone da aplicação. [Notification badges](https://developer.android.com/develop/ui/views/notifications/badges)
