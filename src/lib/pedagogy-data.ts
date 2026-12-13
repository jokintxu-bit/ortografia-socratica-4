import catalogData from "@/data/catalog.json";
import mayusculasSignosBasicosData from "@/data/modules/mayusculas-signos-basicos.json";
import silabaTonicaGuionData from "@/data/modules/silaba-tonica-guion.json";
import sonidosEspecialesMpMbData from "@/data/modules/sonidos-especiales-mp-mb.json";
import usoInicialBvHData from "@/data/modules/uso-inicial-bv-h.json";
import type {
  ChallengeItem,
  SaberId,
  SaberModuleCatalog,
} from "@/types/pedagogy";

export const SABER_CATALOG: SaberModuleCatalog[] =
  catalogData as SaberModuleCatalog[];

const CHALLENGES_BY_MODULE: Partial<Record<SaberId, ChallengeItem[]>> = {
  "silaba-tonica-guion": silabaTonicaGuionData as ChallengeItem[],
  "sonidos-especiales-mp-mb": sonidosEspecialesMpMbData as ChallengeItem[],
  "uso-inicial-bv-h": usoInicialBvHData as ChallengeItem[],
  "mayusculas-signos-basicos": mayusculasSignosBasicosData as ChallengeItem[],
};

export function getModuleCatalogItem(
  moduleId: SaberId
): SaberModuleCatalog | undefined {
  return SABER_CATALOG.find((item) => item.id === moduleId);
}

export function getChallengesForModule(moduleId: SaberId): ChallengeItem[] {
  return CHALLENGES_BY_MODULE[moduleId] ?? [];
}

export function getChallengeById(
  moduleId: SaberId,
  challengeId: string
): ChallengeItem | undefined {
  return getChallengesForModule(moduleId).find((c) => c.id === challengeId);
}
