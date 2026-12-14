import { collect } from './questions.mjs';
// One local index for the lab and the reader. Keep the original map immutable.
const map=JSON.parse(document.querySelector('[data-map-data]').textContent);
const catalog=JSON.parse(document.querySelector('[data-collections]').textContent);
export const industries=new Map(catalog.fields.map(([id,name])=>[id,name]));
export const {claims,papers}=collect(map,catalog);
export const relations=map.relations;
export const fieldFor=item=>item.field||claims.find(c=>c.id===(item.claim||item.claimIds?.[0]))?.field;
