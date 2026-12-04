-- Autre titre du jeu (titre français d'IGDB, « Les Simpson : Le Jeu » pour « The Simpsons Game ») :
-- les annonces eBay françaises utilisent souvent ce titre-là.
alter table public.games
  add column if not exists alt_title text check (alt_title is null or char_length(alt_title) <= 200);
