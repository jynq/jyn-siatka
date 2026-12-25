export const pl = {
  appName: 'Siatkarski organizer',
  navigation: 'Główna nawigacja',
  language: 'Język',
  switchToLight: 'Włącz jasny motyw',
  switchToDark: 'Włącz ciemny motyw',
  screens: {
    crew: {
      name: 'Ekipa',
      emptyTitle: 'Kto dziś gra?',
      emptyText: 'Tutaj powstanie lista graczy z poziomem od 1 do 10.',
    },
    teams: {
      name: 'Drużyny',
      emptyTitle: 'Najpierw ekipa',
      emptyText: 'Gdy lista graczy będzie gotowa, wylosujesz tu równe drużyny.',
    },
    matches: {
      name: 'Mecze',
      emptyTitle: 'Jeszcze nie ma meczów',
      emptyText: 'Po losowaniu drużyn pojawi się tu terminarz, licznik punktów i tabela.',
    },
  },
}

export type Messages = typeof pl
