/** Name und Untertitel der Plattform. Hier änderst du sie für alle Seiten. */
export const SITE = {
  name: 'Pong Quest',
  description: 'Bau dein eigenes Pong mit Blazor, C# und MVVM. Schritt für Schritt, mit Videos, Bildern und einem Spiel, das mitwächst.',
};
/** Platz der Videos auf der Karte. meer: eine Kinoinsel für alle; inseln: ein kleines Kino auf jeder Insel */
export type CinemaPlace = 'meer' | 'inseln';
export const CINEMA: CinemaPlace = 'meer';
/** Testversion mit Umschalter zwischen beiden Plätzen */
export const CINEMA_TEST = import.meta.env.PUBLIC_KINO_TEST === '1';
