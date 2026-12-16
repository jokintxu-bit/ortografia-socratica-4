import catalogData from "@/data/catalog.json";
import agudasLlanasEsdrujulasData from "@/data/modules/agudas-llanas-esdrujulas.json";
import dosPuntosRayaDialogoData from "@/data/modules/dos-puntos-raya-dialogo.json";
import mayusculasSignosBasicosData from "@/data/modules/mayusculas-signos-basicos.json";
import palabrasTerminadasZDData from "@/data/modules/palabras-terminadas-z-d.json";
import silabaTonicaGuionData from "@/data/modules/silaba-tonica-guion.json";
import sonidoJGLLYData from "@/data/modules/sonido-j-g-ll-y.json";
import sonidosEspecialesMpMbData from "@/data/modules/sonidos-especiales-mp-mb.json";
import usoInicialBvHData from "@/data/modules/uso-inicial-bv-h.json";
import type {
  ChallengeItem,
  SaberId,
  SaberModuleCatalog,
} from "@/types/pedagogy";

export const SABER_CATALOG: SaberModuleCatalog[] =
  catalogData as SaberModuleCatalog[];

const CHALLENGES_BY_MODULE: Record<SaberId, ChallengeItem[]> = {
  "silaba-tonica-guion": silabaTonicaGuionData as ChallengeItem[],
  "sonidos-especiales-mp-mb": sonidosEspecialesMpMbData as ChallengeItem[],
  "uso-inicial-bv-h": usoInicialBvHData as ChallengeItem[],
  "mayusculas-signos-basicos": mayusculasSignosBasicosData as ChallengeItem[],
  "agudas-llanas-esdrujulas": agudasLlanasEsdrujulasData as ChallengeItem[],
  "palabras-terminadas-z-d": palabrasTerminadasZDData as ChallengeItem[],
  "sonido-j-g-ll-y": sonidoJGLLYData as ChallengeItem[],
  "dos-puntos-raya-dialogo": dosPuntosRayaDialogoData as ChallengeItem[],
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
