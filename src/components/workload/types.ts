import type { Model } from "@/lib/catalog/types";
import type { PricedModel } from "@/lib/engine/list-price";

/** The part of the catalogue the form needs, passed from the server to keep the browser bundle small. */
export interface ModelOption extends PricedModel, Pick<Model, "cache" | "batch"> {
  cachesAutomatically: boolean;
  retiresOn?: string;
}
