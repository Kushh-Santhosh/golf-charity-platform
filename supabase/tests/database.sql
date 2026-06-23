begin;

select plan(5);

select has_table('public', 'golf_scores', 'golf_scores table exists');
select has_table('public', 'draws', 'draws table exists');
select has_table('public', 'winner_claims', 'winner_claims table exists');
select has_function('public', 'upsert_golf_score', array['uuid', 'smallint', 'date'], 'rolling score function exists');
select results_eq(
  $$ select public.match_count(array[10,10,20,30,40]::smallint[], array[10,20,20,30,45]::smallint[]) $$,
  array[3],
  'draw matching treats scores as multisets'
);

select * from finish();
rollback;
