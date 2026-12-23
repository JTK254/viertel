// Reads the official LoD2 building models (CityGML 1.0/2.0, one file per km²).
import fs from 'node:fs'
export type P3 = [number, number, number]
export type Face = { kind: 'wall' | 'roof' | 'ground'; rings: P3[][] }
export type GmlBuilding = {
  id: string
  parent?: string
  name?: string
  use: number
  useClass: number
  roofType: number
  height: number
  faces: Face[]
}

const ringsOf = (xml: string): P3[][] => {
  const out: P3[][] = []
  for (const m of xml.matchAll(/<gml:posList[^>]*>([^<]+)</g)) {
    const v = m[1].trim().split(/\s+/).map(Number),
      r: P3[] = []
    for (let i = 0; i + 2 < v.length; i += 3) r.push([v[i], v[i + 1], v[i + 2]])
    if (r.length > 1) {
      const a = r[0],
        b = r[r.length - 1]
      if (a[0] === b[0] && a[1] === b[1] && a[2] === b[2]) r.pop()
    }
    if (r.length >= 3) out.push(r)
  }
  return out
}
function part(id: string, xml: string, parent?: string): GmlBuilding | null {
  const faces: Face[] = []
  for (const m of xml.matchAll(/<bldg:(Wall|Roof|Ground)Surface[ >](.*?)<\/bldg:\1Surface>/gs))
    for (const p of m[2].matchAll(/<gml:Polygon[ >](.*?)<\/gml:Polygon>/gs)) {
      const rings = ringsOf(p[1])
      if (rings.length) faces.push({ kind: m[1].toLowerCase() as Face['kind'], rings })
    }
  if (!faces.length) return null
  const fn = /<bldg:function[^>]*>(\d+)_(\d+)</.exec(xml)
  const name = /<gml:name>([^<]+)</.exec(xml)?.[1]
  return {
    id,
    parent,
    name,
    useClass: fn ? +fn[1] : 0,
    use: fn ? +fn[2] : 0,
    roofType: +(/<bldg:roofType[^>]*>(\d+)</.exec(xml)?.[1] ?? 9999),
    height: +(/<bldg:measuredHeight[^>]*>([\d.]+)</.exec(xml)?.[1] ?? 0),
    faces,
  }
}
export function readCityGml(file: string): GmlBuilding[] {
  const t = fs.readFileSync(file, 'utf8'),
    out: GmlBuilding[] = []
  for (const m of t.matchAll(/<bldg:Building gml:id="([^"]+)">(.*?)<\/bldg:Building>/gs)) {
    const parts = [...m[2].matchAll(/<bldg:BuildingPart gml:id="([^"]+)">(.*?)<\/bldg:BuildingPart>/gs)]
    const shell = m[2].replace(/<bldg:consistsOfBuildingPart>.*?<\/bldg:consistsOfBuildingPart>/gs, '')
    const own = part(m[1], shell)
    if (own) out.push(own)
    const fn = /<bldg:function[^>]*>(\d+)_(\d+)</.exec(shell) // parts do not repeat what the whole building is used for
    for (const p of parts) {
      const b = part(p[1], p[2], m[1])
      if (b) {
        b.name ??= /<gml:name>([^<]+)</.exec(shell)?.[1]
        if (!b.useClass && fn) {
          b.useClass = +fn[1]
          b.use = +fn[2]
        }
        out.push(b)
      }
    }
  }
  return out
}
