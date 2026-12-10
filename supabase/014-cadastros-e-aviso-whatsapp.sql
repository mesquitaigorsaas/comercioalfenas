-- =====================================================================
-- Cadastros no painel e aviso no WhatsApp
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
-- 2. Um aviso no seu WhatsApp a cada cadastro novo, com nome, cidade,
--    telefone e o total de cadastros até ali. O envio é pelo CallMeBot
--    (https://www.callmebot.com), um serviço gratuito e não oficial que
--    manda mensagens para o seu próprio número.
--
-- O aviso só começa a funcionar depois da parte 5, no fim do arquivo:
-- é lá que entram o seu número e a chave do CallMeBot. Sem eles o
-- gatilho não faz nada, e o cadastro segue normal.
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
-- uma fila e sai logo depois. Se o CallMeBot estiver fora do ar, quem
-- está se cadastrando nem fica sabendo.
-- ---------------------------------------------------------------------
create extension if not exists pg_net;


-- ---------------------------------------------------------------------
-- 3. MANDAR UMA MENSAGEM NO SEU WHATSAPP
--
-- O número e a chave do CallMeBot ficam no Vault do Supabase (guardados
-- cifrados), e não escritos aqui: este arquivo está no GitHub.
--
-- Ninguém pelo site pode chamar esta função (ver o "revoke"): senão
-- qualquer visitante poderia mandar mensagens no seu WhatsApp.
-- ---------------------------------------------------------------------
create or replace function public.avisar_whatsapp(p_texto text)
returns void
language plpgsql
security definer
set search_path = public
as $funcao$
declare
    v_numero text;
    v_chave text;
begin
    select decrypted_secret into v_numero
      from vault.decrypted_secrets where name = 'whatsapp_numero';
    select decrypted_secret into v_chave
      from vault.decrypted_secrets where name = 'callmebot_chave';

    -- Ainda não configurado: sai quieto.
    if v_numero is null or v_chave is null then
        return;
    end if;

    -- O pg_net monta o endereço com os parâmetros já codificados
    -- (acentos, espaços, quebras de linha e emoji).
    perform net.http_get(
        url := 'https://api.callmebot.com/whatsapp.php',
        params := jsonb_build_object(
            'phone', v_numero,
            'text', p_texto,
            'apikey', v_chave
        )
    );
end;
$funcao$;

revoke all on function public.avisar_whatsapp(text) from public, anon, authenticated;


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
    v_total bigint;
begin
    begin
        select count(*) into v_total from public.perfis;

        -- Sem e-mail e sem documento de propósito: a mensagem passa
        -- pelo CallMeBot, um serviço de terceiros. O resto está no painel.
        perform public.avisar_whatsapp(
            '🆕 Novo cadastro no Guia Comercial Alfenas' || chr(10) || chr(10) ||
            'Nome: '     || coalesce(new.nome_completo, '-') || chr(10) ||
            'Cidade: '   || coalesce(new.cidade, '-') || coalesce('/' || new.uf, '') || chr(10) ||
            'Telefone: ' || coalesce(new.telefone, '-') || chr(10) ||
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
-- Antes: ative o CallMeBot no seu WhatsApp. Em https://www.callmebot.com
-- (WhatsApp API) está o número deles e a frase para mandar; eles
-- respondem com a sua chave (apikey).
--
-- Depois tire o comentário das duas linhas abaixo, troque pelos seus
-- valores e rode SÓ ELAS. O número vai com +55 e DDD, só números depois
-- do +, por exemplo +5535999990000.
--
-- Para trocar um valor depois, apague o antigo em Project Settings >
-- Vault (ou: delete from vault.secrets where name = '...') e rode de novo.
-- ---------------------------------------------------------------------

-- select vault.create_secret('+55SEUNUMERO', 'whatsapp_numero');
-- select vault.create_secret('COLE_AQUI_A_CHAVE_DO_CALLMEBOT', 'callmebot_chave');

-- Teste: deve chegar uma mensagem no seu WhatsApp em alguns segundos.
-- select public.avisar_whatsapp('✅ Aviso de cadastros do Guia Comercial Alfenas ligado.');

-- Não chegou? Veja a resposta do CallMeBot (a mais recente primeiro):
-- select status_code, content from net._http_response order by created desc limit 3;
