import definitions from "./packs.json";
import { evaluatedSkills } from "./catalog";

export const skillPacks = definitions.map(pack => ({
  ...pack,
  included: pack.skills.map(slug => {
    const skill = evaluatedSkills.find(item => item.slug === slug);
    if (!skill) throw new Error(`Missing skill in ${pack.slug}: ${slug}`);
    return skill;
  }),
}));

export function findSkillPack(slug: string) {
  return skillPacks.find(pack => pack.slug === slug);
}
