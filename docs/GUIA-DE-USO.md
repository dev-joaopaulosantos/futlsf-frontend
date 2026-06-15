# Guia de uso — Fut Lagoense

> 📘 **Para quem é:** pessoas que vão **usar** o sistema (não precisa saber programar).
> **O que você vai aprender:** passo a passo para criar e administrar um campeonato, e o que cada tipo de usuário pode fazer.

Este guia é sobre o **uso** do sistema. O **site público** mostra campeonatos e resultados para qualquer pessoa; o **painel** (área que abre depois do login) é onde você cria e gerencia tudo. (Para a parte técnica, ver [`ARQUITETURA.md`](./ARQUITETURA.md).)

## Papéis
- **Organizador** (`user`): cria e gerencia os **próprios** campeonatos, times, fases, grupos e partidas.
- **Administrador** (`admin`): equipe do sistema, com **permissões granulares** (abaixo). O **proprietário** (super-admin) tem todas as permissões.

---

## Visão pública (sem login)
Qualquer pessoa pode, em `/`:
- Ver a lista de campeonatos, com **busca por nome** e **filtro por status** (Todos/Não iniciado/Em andamento/Encerrado/Cancelado).
- Abrir um campeonato (`/torneios/:id`): **estatísticas** (partidas realizadas/agendadas, total e média de gols), **agenda** ("Próximas partidas" e "Últimos resultados" reunindo todas as fases), fases em abas, classificação (pontos corridos), chaveamento (mata-mata), pódio e premiações.
- Ver a classificação de um grupo (`/torneios/:id/grupos/:id`).

---

## Para organizadores

### 1. Criar conta e entrar
- **Registrar:** `/registro` (nome, e-mail, senha). Após criar, o login é automático.
- **Entrar:** `/login`. Você cai no **painel** (`/admin`).
- **Entrar com Google:** nas telas `/login` e `/registro`, o botão **"Continuar com Google"** entra (ou cria a conta na hora) usando sua conta Google — sem precisar de senha. Se você já tinha uma conta com o mesmo e-mail, ela é vinculada e você passa a entrar pelos dois jeitos. Contas criadas pelo Google entram como **organizador**. (O botão só aparece se o administrador tiver configurado o login Google.)

### 2. Criar um campeonato
1. No painel, **Campeonatos → Novo Campeonato**.
2. Preencha nome (obrigatório), e opcionalmente descrição, logo (URL) e nome do organizador.
3. Ao abrir o campeonato, o card **"Próximos passos"** guia o que falta fazer.

### 3. Cadastrar e adicionar times
- **Times** (menu lateral): cadastro central de times reutilizáveis (nome + escudo). Criados aqui ficam disponíveis para qualquer campeonato seu.
- Para cadastrar o escudo: clique em **"Enviar escudo"** → o widget do Cloudinary abre → selecione o arquivo do seu computador (ou arraste) → ajuste o recorte quadrado → confirme. A foto aparece como preview antes de salvar. Se quiser trocar, clique em "Trocar escudo"; para remover, clique em "Remover".
- No campeonato → **Times**: adicione os times que vão participar. Depois é possível alocá-los em grupos.

### 4. Criar fases
No campeonato → **Fases → Nova Fase**. Escolha o **tipo**:
- **Pontos Corridos (LEAGUE):** todos contra todos, com **grupos** e **classificação** automática.
- **Mata-Mata (KNOCKOUT):** confrontos eliminatórios (partidas diretas).
- O campo **ordem** controla a sequência das fases.

### 5. Grupos e alocação (fases de Pontos Corridos)
1. Na fase, **Grupos**: crie os grupos (ex.: Grupo A, B...).
2. Em **Times** do campeonato, **aloque** cada time a um grupo.
3. A **classificação** é calculada automaticamente a partir das partidas encerradas (critérios: pontos → vitórias → saldo de gols → gols pró).

### 6. Lançar partidas e placares
- **Gerar confrontos automaticamente:** dentro de um grupo, o botão **"Gerar confrontos"** cria de uma vez todas as partidas entre os times do grupo, em dois formatos à escolha: **turno único** (cada dupla se enfrenta uma vez) ou **ida e volta** (cada dupla joga duas vezes, com o mando de campo alternado — como o Brasileirão). Confrontos que já existem não são duplicados, então é seguro clicar novamente após adicionar mais times.
- Em uma fase, crie as partidas escolhendo **time da casa** e **visitante**.
- Campo **"jogo"**: **único**, **ida** ou **volta** (para confrontos de ida e volta).
- Para registrar o resultado, edite a partida, informe o **placar** e marque o status como **Encerrado** — só partidas encerradas contam na classificação.
- Listas grandes têm **paginação** (escolha 10/20/50/100 itens por página).

### 7. Resultados e premiação
No hub do campeonato, em **Resultados**, defina: status do campeonato (Em andamento/Encerrado/etc.), **pódio** (campeão, vice, 3º), destaques individuais (artilheiro, melhor jogador, melhor goleiro) e **premiações** (título + prêmio). Tudo isso aparece na página pública.

### 8. Acompanhar publicamente
A página pública do campeonato reflete em tempo real o que você cadastrou — compartilhe o link `/torneios/:id`.

---

## Para administradores

### Acesso à gestão de usuários
O menu **Usuários** aparece para quem tem `view_all`, `manage_organizers` ou `manage_admins`.

### As 4 permissões
| Permissão | Permite |
|---|---|
| `manage_organizers` | Editar, **desativar** e excluir contas de organizadores |
| `manage_tournaments` | Editar/excluir campeonatos (e times/fases/partidas) de **qualquer** organizador |
| `manage_admins` | **Criar** admins e definir suas permissões |
| `view_all` | **Leitura** de todas as contas e campeonatos |

> O **proprietário (super-admin)** tem todas as permissões e não pode ser editado/excluído por terceiros.

### Tarefas comuns
- **Criar usuário/admin:** Usuários → Novo usuário. Para admins, marque as permissões desejadas.
- **Editar permissões/role:** requer `manage_admins`.
- **Ativar/Desativar organizador:** requer `manage_organizers`. Desativar **revoga a sessão** imediatamente (a pessoa não consegue mais logar nem renovar o acesso).
- **Excluir conta:** requer `manage_organizers`. ⚠️ Apaga em cascata todos os campeonatos (e dados) daquele organizador.
- **Ver times de um organizador:** abrir a conta → **Times** (requer `view_all` ou `manage_tournaments`).
- **Gerenciar campeonatos de terceiros:** com `manage_tournaments`, você vê e edita campeonatos de qualquer organizador.

### Perfil
Qualquer usuário logado pode editar o próprio **nome, e-mail e senha** em **Perfil**.

---

## Dicas
- O card **"Próximos passos"** no campeonato indica o que falta (adicionar times, criar fases, lançar partidas) e some conforme você avança.
- Em campeonatos de **pontos corridos**, a classificação atualiza sozinha ao encerrar partidas.
- Há vários **temas** (canto do tema): Gramado, Noite, Fogo, Nacional, Estádio.
