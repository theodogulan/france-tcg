/** Action refusée par les règles du jeu. Le message est affichable tel quel au joueur. */
export class ErreurJeu extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ErreurJeu";
  }
}
