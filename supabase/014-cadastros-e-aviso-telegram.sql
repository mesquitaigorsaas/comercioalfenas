-- =====================================================================
-- Cadastros no painel e aviso no Telegram
--
-- Rode no SQL Editor, depois dos anteriores, no projeto
-- guia-comercio-alfenas.
--
-- O QUE FAZ
--
-- 1. Uma lista dos cadastros para o painel: quem se cadastrou, quando,
--    e quando entrou no site pela última vez. A data do último acesso
--    mora em auth.users, que o site não alcança: por isso é uma função.
--
-- 2. Um aviso no Telegram a cada cadastro novo, com nome, cidade,
--    contato e o total de cadastros até ali.
--
-- O aviso só começa a funcionar depois da parte 5, no fim do arquivo:
-- é lá que entram o token do bot e o número da sua conversa. Sem eles
-- o gatilho não faz nada, e o cadastro segue normal.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. A LISTA DE CADASTROS DO PAINEL
--
-- Uma linha por pessoa, a mais recente primeiro. Só o administrador
-- recebe; para os outros a função recusa, como a lista de anunciantes.
-- ---------------------------------------------------------------------
create or replace function public.admin_listar_cadastros()
returns table (
    perfil_id uuid,
    nome_completo text,
    email text,
    telefone text,
    cidade text,
    cadastrado_em timestamptz,
    ultimo_acesso timestamptz,
    tem_loja boolean
)
language plpgsql
stable
security definer
set search_path = public
as $funcao$
begin
    if not public.eh_admin() then
        raise exception 'Acesso restrito ao administrador do guia.'
            using errcode = '42501';
    end if;

    return query
        select
            p.id,
            p.nome_completo,
            u.email::text,
            p.telefone,
            p.cidade,
            p.criado_em,
            u.last_sign_in_at,
            exists (select 1 from public.anuncios a where a.user_id = p.id)
        from public.perfis p
        join auth.users u on u.id = p.id
        order by p.criado_em desc;
end;
$funcao$;

grant execute on function public.admin_listar_cadastros() to authenticated;


-- ---------------------------------------------------------------------
-- 2. A EXTENSÃO QUE FAZ O BANCO CHAMAR A INTERNET
--
-- pg_net manda a mensagem sem segurar o cadastro: o pedido vai para
-- uma fila e sai logo depois. Se o Telegram estiver fora do ar, quem
-- está se cadastrando nem fica sabendo.
-- ---------------------------------------------------------------------
create extension if not exists pg_net;


-- ---------------------------------------------------------------------
-- 3. MANDAR UMA MENSAGEM NO TELEGRAM
--
-- O token e o número da conversa ficam no Vault do Supabase (guardados
-- cifrados), e não escritos aqui: este arquivo está no GitHub.
--
-- Ninguém pelo site pode chamar esta função (ver os "revoke"): senão
-- qualquer visitante poderia mandar mensagens no seu Telegram.
-- ---------------------------------------------------------------------
create or replace function public.avisar_telegram(p_texto text)
returns void
language plpgsql
security definer
set search_path = public
as $funcao$
declare
    v_token text;
    v_chat text;
begin
    select decrypted_secret into v_token
      from vault.decrypted_secrets where name = 'telegram_bot_token';
    select decrypted_secret into v_chat
      from vault.decrypted_secrets where name = 'telegram_chat_id';

    -- Ainda não configurado: sai quieto.
    if v_token is null or v_chat is null then
        return;
    end if;

    perform net.http_post(
        url := 'https://api.telegram.org/bot' || v_token || '/sendMessage',
        body := jsonb_build_object(
            'chat_id', v_chat,
            'text', p_texto,
            'disable_web_page_preview', true
        ),
        headers := '{"Content-Type": "application/json"}'::jsonb
    );
end;
$funcao$;

revoke all on function public.avisar_telegram(text) from public, anon, authenticated;


-- ---------------------------------------------------------------------
-- 4. O AVISO A CADA CADASTRO
--
-- Dispara quando o perfil nasce (ele nasce junto com a conta, pelo
-- gatilho de auth.users). Qualquer erro aqui é engolido de propósito:
-- um aviso que falhou não pode desfazer o cadastro de ninguém.
-- ---------------------------------------------------------------------
create or replace function public.avisar_novo_cadastro()
returns trigger
language plpgsql
security definer
set search_path = public
as $funcao$
declare
    v_email text;
    v_total bigint;
begin
    begin
        select email into v_email from auth.users where id = new.id;
        select count(*) into v_total from public.perfis;

        perform public.avisar_telegram(
            '🆕 Novo cadastro no Guia Comercial Alfenas' || chr(10) || chr(10) ||
            'Nome: '     || coalesce(new.nome_completo, '-') || chr(10) ||
            'Cidade: '   || coalesce(new.cidade, '-') || coalesce('/' || new.uf, '') || chr(10) ||
            'Telefone: ' || coalesce(new.telefone, '-') || chr(10) ||
            'E-mail: '   || coalesce(v_email, '-') || chr(10) ||
            'Quando: '   || to_char(new.criado_em at time zone 'America/Sao_Paulo', 'DD/MM/YYYY "às" HH24:MI') || chr(10) || chr(10) ||
            'Total de cadastros: ' || v_total || chr(10) ||
            'Painel: https://comercioalfenas.com.br/admin/painel.html'
        );
    exception when others then
        raise warning 'Aviso de novo cadastro não enviado: %', sqlerrm;
    end;

    return new;
end;
$funcao$;

drop trigger if exists trg_avisar_novo_cadastro on public.perfis;
create trigger trg_avisar_novo_cadastro
    after insert on public.perfis
    for each row execute function public.avisar_novo_cadastro();


-- ---------------------------------------------------------------------
-- 5. LIGUE O AVISO (uma vez só)
--
-- Antes: crie o bot no Telegram com o @BotFather, mande um "oi" para
-- ele e descubra o número da conversa (o passo a passo está na conversa
-- com o Claude). Depois tire o comentário das duas linhas abaixo, troque
-- pelos seus valores e rode SÓ ELAS.
--
-- Para trocar um valor depois, apague o antigo em Project Settings >
-- Vault (ou: delete from vault.secrets where name = '...') e rode de novo.
-- ---------------------------------------------------------------------

-- select vault.create_secret('COLE_AQUI_O_TOKEN_DO_BOT', 'telegram_bot_token');
-- select vault.create_secret('COLE_AQUI_O_NUMERO_DA_CONVERSA', 'telegram_chat_id');

-- Teste: deve chegar uma mensagem no seu Telegram em alguns segundos.
-- select public.avisar_telegram('✅ Aviso de cadastros do Guia Comercial Alfenas ligado.');
