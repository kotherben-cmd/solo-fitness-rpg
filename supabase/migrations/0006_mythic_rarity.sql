-- Sixth rarity tier "mythic": rarer drop, bigger bonus budget.
create or replace function public.roll_item(p_rank text, p_party int) returns jsonb
  language plpgsql set search_path = public as $$
declare
  r int := array_position(array['E','D','C','B','A','S'], p_rank) - 1;
  w numeric[]; total numeric; x numeric; i int; rar text := 'common';
  rars text[] := array['common','uncommon','rare','epic','legendary','mythic'];
  slots text[] := array['weapon','armor','helmet','boots','ring'];
  keys text[] := array['strength','endurance','agility','vitality'];
  sl text; pref text; budget int; half int; b jsonb; k text; names text[]; nm text;
begin
  w := array[60 - r * 10, 28, 9 + r * 3, 2.5 + r * 2.2, 0.5 + r * 1.2 + (p_party - 1) * 0.6, 0.05 + r * 0.3 + (p_party - 1) * 0.1];
  select sum(v) into total from unnest(w) v;
  x := random() * total;
  for i in 1..6 loop
    x := x - w[i];
    if x <= 0 then rar := rars[i]; exit; end if;
  end loop;
  sl := slots[1 + floor(random() * 5)::int];
  pref := case sl when 'weapon' then 'strength' when 'armor' then 'vitality' when 'helmet' then 'vitality' when 'boots' then 'agility' else 'endurance' end;
  budget := (case rar when 'common' then 1 when 'uncommon' then 2 when 'rare' then 4 when 'epic' then 7 when 'legendary' then 11 else 16 end) + r / 2;
  half := ceil(budget / 2.0)::int;
  b := jsonb_build_object(pref, half);
  budget := budget - half;
  while budget > 0 loop
    k := keys[1 + floor(random() * 4)::int];
    b := jsonb_set(b, array[k], to_jsonb(coalesce((b ->> k)::int, 0) + 1));
    budget := budget - 1;
  end loop;
  names := case sl
    when 'weapon' then array['Schattenklinge','Frostzahn','Donnerfaust','Glutspeer','Nachtsichel']
    when 'armor' then array['Aschenpanzer','Wolfsfell-Harnisch','Runenwams','Eisenhaut','Mondgewand']
    when 'helmet' then array['Falkenhelm','Schaedelreif','Dunkelkrone','Sturmhaube','Waechtermaske']
    when 'boots' then array['Windlaeufer','Staubtreter','Schattenschritt','Felsstampfer','Nebelsohlen']
    else array['Siegel der Glut','Band der Ausdauer','Ring des Waechters','Mondstein-Reif','Runenband'] end;
  nm := names[1 + floor(random() * 5)::int];
  return jsonb_build_object('name', nm, 'slot', sl, 'rarity', rar, 'bonuses', b);
end $$;
