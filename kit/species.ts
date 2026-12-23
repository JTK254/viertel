// Maps the city's tree register (genus names) and laser-scanned crowns to the tree models we can grow.
export const SPECIES = [
  'lime',
  'maple',
  'plane',
  'oak',
  'chestnut',
  'birch',
  'willow',
  'small',
  'conifer',
  'yew',
  'poplar',
  'beech',
  'shrub',
  'palm',
] as const
export type Species = (typeof SPECIES)[number]
const BY_GENUS: Record<string, Species> = {
  Tilia: 'lime',
  Ulmus: 'lime',
  Celtis: 'lime',
  Carpinus: 'beech',
  Fagus: 'beech',
  Alnus: 'beech',
  Corylus: 'lime',
  Acer: 'maple',
  Liriodendron: 'maple',
  Liquidambar: 'maple',
  Catalpa: 'maple',
  Paulownia: 'maple',
  Platanus: 'plane',
  Quercus: 'oak',
  Castanea: 'oak',
  Juglans: 'oak',
  Robinia: 'birch',
  Gleditsia: 'birch',
  Sophora: 'birch',
  Fraxinus: 'oak',
  Ailanthus: 'oak',
  Pterocarya: 'oak',
  Buxus: 'shrub',
  Rhododendron: 'shrub',
  Hydrangea: 'shrub',
  Rosa: 'shrub',
  Cotoneaster: 'shrub',
  Berberis: 'shrub',
  Lavandula: 'shrub',
  Erica: 'shrub',
  Genista: 'shrub',
  Trachycarpus: 'palm',
  Phoenix: 'palm',
  Chamaerops: 'palm',
  Aesculus: 'chestnut',
  Betula: 'birch',
  Salix: 'willow',
  Prunus: 'small',
  Malus: 'small',
  'Malus-Hybride': 'small',
  Pyrus: 'small',
  Crataegus: 'small',
  Sorbus: 'small',
  Magnolia: 'small',
  Cornus: 'small',
  Cercidiphyllum: 'small',
  Nyssa: 'small',
  Pinus: 'conifer',
  Picea: 'conifer',
  Abies: 'conifer',
  Larix: 'conifer',
  Chamaecyparis: 'yew',
  Taxus: 'yew',
  Ilex: 'yew',
  Thuja: 'yew',
  Populus: 'poplar',
  Ginkgo: 'poplar',
}
export function speciesOf(genus: string | 0, h: number, r: number, seed: number, wood: boolean): number {
  const known = genus ? BY_GENUS[genus] : undefined
  if (known) return SPECIES.indexOf(known)
  const k = (seed % 1000) / 1000 // unregistered trees: a believable local mix
  if (h < 5.5) return SPECIES.indexOf(k < 0.75 ? 'small' : 'yew')
  if (h > 11 && r < h * 0.13) return SPECIES.indexOf(k < 0.5 ? 'poplar' : 'conifer')
  return SPECIES.indexOf(
    wood
      ? k < 0.34
        ? 'beech'
        : k < 0.62
          ? 'oak'
          : k < 0.8
            ? 'maple'
            : k < 0.9
              ? 'lime'
              : 'conifer'
      : k < 0.34
        ? 'lime'
        : k < 0.56
          ? 'maple'
          : k < 0.72
            ? 'oak'
            : k < 0.84
              ? 'beech'
              : k < 0.92
                ? 'chestnut'
                : 'birch',
  )
}
