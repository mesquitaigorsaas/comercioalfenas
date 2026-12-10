-- =====================================================================
-- Lista de cadastros do painel
--
-- Rode no SQL Editor, depois dos anteriores, no projeto
-- guia-comercio-alfenas. É opcional: sem ele o painel já mostra a
-- contagem e as datas de cadastro; com ele aparece também o último
-- acesso de cada conta.
--
-- Uma linha por pessoa, a mais recente primeiro: quem se cadastrou,
-- quando, e quando entrou no site pela última vez. A data do último
-- acesso mora em auth.users, que o site não alcança: por isso é uma
-- função. Só o administrador recebe; para os outros a função recusa,
-- como a lista de anunciantes.
-- =====================================================================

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
