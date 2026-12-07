import { useStore } from "zustand";
import { creerMagasin, type EtatJeu } from "../game/store";

/** Magasin unique de l'application, persisté dans le localStorage. */
export const magasin = creerMagasin();

export function useJeu<T>(selecteur: (etat: EtatJeu) => T): T {
  return useStore(magasin, selecteur);
}
