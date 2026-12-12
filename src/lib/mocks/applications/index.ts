import type { ApplicationDefinition } from "@/lib/schemas/application";
import { eicAcceleratorDefinition } from "./eic-accelerator";
import { fepzCyfryzacjaDefinition } from "./fepz-cyfryzacja";
import { photonqboostDefinition } from "./photonqboost";
import { platformyStartoweDefinition } from "./platformy-startowe";
import { smartDefinition } from "./smart";
import { smeFundDefinition } from "./sme-fund";

export { genericDefinition } from "./generic";

export const applicationDefinitions: ApplicationDefinition[] = [
  smartDefinition,
  platformyStartoweDefinition,
  fepzCyfryzacjaDefinition,
  eicAcceleratorDefinition,
  photonqboostDefinition,
  smeFundDefinition,
];
