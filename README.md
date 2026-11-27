# ConectaPro

Aplicação móvel desenvolvida como Trabalho de Conclusão de Curso para conectar clientes e profissionais de serviços na Inglaterra. A ConectaPro reúne pesquisa regional, perfis com idiomas de atendimento, portfólios, avaliações e mensagens dentro da aplicação.

O projeto utiliza React Native, Expo, Expo Router e TypeScript. O Supabase gere a autenticação, a base de dados PostgreSQL, as imagens e as atualizações de mensagens em tempo real.

## Documentação

A [documentação técnica do TCC](docs/DOCUMENTACAO_TCC_ConectaPro.md) inclui requisitos, arquitetura, modelagem da base de dados, diagramas, casos de uso, testes e limitações identificadas.

## Funcionalidades

- **Cliente** — procura profissionais por serviço ou região, consulta os idiomas e os contactos do prestador, vê fotografias e avaliações e inicia conversas.
- **Profissional** — apresenta os seus serviços, edita os dados do perfil, publica fotografias e responde aos clientes.
- **Mensagens** — troca de texto e fotografias, lista de conversas e contador de mensagens por ler nos dois tipos de conta.
- **Conta** — cadastro, login, recuperação de palavra-passe, desbloqueio biométrico opcional e acesso ao aviso de privacidade.
- **Idiomas** — interface disponível em 12 idiomas.

## Estrutura do projeto

| Caminho | Conteúdo |
|---|---|
| [`src/app/`](src/app/) | Navegação, autenticação e ecrãs de cliente e profissional |
| [`src/components/`](src/components/) | Componentes reutilizáveis, incluindo a lista de conversas e o aviso de privacidade |
| [`src/services/`](src/services/) | Integração com o Supabase, sessão, biometria, chat e armazenamento |
| [`src/hooks/`](src/hooks/) | Lógica reutilizável da interface, incluindo o contador de mensagens |
| [`src/locales/`](src/locales/) | Traduções da interface |
| [`docs/`](docs/) | Documentação técnica do TCC |
| [`eas.json`](eas.json) | Perfis de compilação e distribuição da aplicação |

## Pré-requisitos

- Git, npm e uma versão do Node.js compatível com o [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/).
- Um dispositivo com Expo Go compatível para testar a interface e o chat.
- Acesso a um ambiente Supabase de testes para os fluxos com autenticação e dados.

## Clonar e executar

```bash
git clone --branch master https://github.com/RenaraDantas/ConectaPro.git
cd ConectaPro
npm ci
npx expo start --go
```

Com o servidor iniciado, leia o QR code apresentado no terminal para abrir a aplicação no Expo Go.

## Base de dados

A ligação ao Supabase está em [`src/services/supabase.ts`](src/services/supabase.ts). Para usar outro projeto de testes, ajuste o URL e a chave pública e configure o esquema, as políticas de acesso, os buckets de imagens e a autenticação. A [documentação técnica](docs/DOCUMENTACAO_TCC_ConectaPro.md#11-modelagem-do-banco-de-dados) descreve a estrutura utilizada na demonstração.

## APK de teste para Android

O perfil `preview` do EAS gera um APK para distribuição interna. A compilação exige acesso ao projeto Expo da ConectaPro.

```bash
npx eas-cli@latest build --platform android --profile preview
```

As notificações push foram validadas num Samsung com o APK de teste que inclui o registo do telemóvel e o envio automático pelo Supabase. Para reproduzir o teste, utilize um APK com essa atualização, inicie sessão na conta destinatária e envie uma mensagem pela outra conta com a aplicação em segundo plano.

## Demonstração do TCC

Use uma conta de cliente para pesquisar um serviço, abrir um perfil e iniciar uma conversa. Na conta profissional, responda à mensagem e confirme a atualização do contador na aba **Mensagens** da conta cliente.

## Verificar o código

```bash
npx tsc --noEmit
```
