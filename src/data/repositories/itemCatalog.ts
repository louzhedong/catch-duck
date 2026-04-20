import { ItemConfig } from "../models/ItemConfig";

export const itemCatalog: Record<string, ItemConfig> = {
  apple: { id: "apple", name: "Apple", color: 0xd64c3c, shape: "circle", width: 56, height: 56 },
  orange: { id: "orange", name: "Orange", color: 0xf39a29, shape: "circle", width: 56, height: 56 },
  watermelon: { id: "watermelon", name: "Melon", color: 0x4ca74b, shape: "capsule", width: 78, height: 50 },
  corn: { id: "corn", name: "Corn", color: 0xf0d33a, shape: "capsule", width: 76, height: 34 },
  chili: { id: "chili", name: "Chili", color: 0xc72e22, shape: "capsule", width: 70, height: 24 },
  thermos: { id: "thermos", name: "Thermos", color: 0x6bd0b7, shape: "roundedRect", width: 46, height: 78 },
  flashlight: { id: "flashlight", name: "Light", color: 0x888d98, shape: "roundedRect", width: 34, height: 86 },
  egg: { id: "egg", name: "Egg", color: 0xd8e4f2, shape: "capsule", width: 44, height: 58 }
};
