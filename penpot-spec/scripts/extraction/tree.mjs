export const SERIALIZE_JS = `
function plain(v){ if(v===undefined) return undefined; try{ return JSON.parse(JSON.stringify(v)); }catch(e){ return null; } }
function serFill(f){ const o={}; if(f.fillColor) o.color=f.fillColor; if(f.fillOpacity!=null && f.fillOpacity!==1) o.opacity=f.fillOpacity;
  if(f.fillColorGradient) o.gradient=plain(f.fillColorGradient); if(f.fillImage) o.image=plain(f.fillImage); return o; }
function serStroke(s){ const o={}; if(s.strokeColor) o.color=s.strokeColor; if(s.strokeWidth!=null) o.width=s.strokeWidth;
  if(s.strokeStyle) o.style=s.strokeStyle; if(s.strokeAlignment) o.alignment=s.strokeAlignment;
  if(s.strokeOpacity!=null && s.strokeOpacity!==1) o.opacity=s.strokeOpacity;
  if(s.strokeCapStart) o.capStart=s.strokeCapStart; if(s.strokeCapEnd) o.capEnd=s.strokeCapEnd;
  if(s.strokeColorGradient) o.gradient=plain(s.strokeColorGradient); return o; }
function ser(s){
  const o={ id:s.id, name:s.name, type:s.type, x:s.x, y:s.y, w:s.width, h:s.height,
    px:s.parentX, py:s.parentY, bx:s.boardX, by:s.boardY };
  if(s.visible===false) o.visible=false;
  if(s.hidden) o.hidden=true;
  for(const key of ["opacity","rotation","blendMode","shadows","blur","constraintsHorizontal","constraintsVertical","content","svgAttrs","interactions"]) if(s[key]!=null) o[key]=plain(s[key]);
  o.fills=(s.fills||[]).map(serFill);
  o.strokes=(s.strokes||[]).map(serStroke);
  const r={ tl:s.borderRadiusTopLeft, tr:s.borderRadiusTopRight, br:s.borderRadiusBottomRight, bl:s.borderRadiusBottomLeft };
  if(r.tl||r.tr||r.br||r.bl) o.radius=r;
  if(s.type==="board"){ o.clipContent=!!s.clipContent; if(s.flex) o.flex=plain({...s.flex}); }
  if(s.layoutChild) o.layoutChild=plain({...s.layoutChild});
  if(s.type==="text") o.text={ characters:s.characters, fontFamily:s.fontFamily, fontSize:s.fontSize,
    fontWeight:s.fontWeight, fontStyle:s.fontStyle, lineHeight:s.lineHeight, letterSpacing:s.letterSpacing,
    align:s.align, direction:s.direction, textDecoration:s.textDecoration, textTransform:s.textTransform,
    verticalAlign:s.verticalAlign ?? null, growType:s.growType };
  if(s.children) o.children=s.children.map(ser);
  return o;
}
function findBoard(s, id){ if(s.id===id) return s; for(const c of (s.children||[])){ const f=findBoard(c,id); if(f) return f; } return null; }
`;
