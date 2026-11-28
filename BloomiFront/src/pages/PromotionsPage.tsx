import { useMemo, useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '../services/api';
import { http } from '../services/http';
import type { Product } from '../types';
import { PageHeader, Loading, money } from '../components/common/Ui';
import '../styles/promotions.css';

type Scope = 'selected' | 'category' | 'catalog';

export default function PromotionsPage() {
 const qc=useQueryClient();
 const query=useQuery({queryKey:['products','promotions'],queryFn:()=>api.products(),refetchInterval:15000});
 const [scope,setScope]=useState<Scope>('selected');
 const [category,setCategory]=useState('');
 const [selectedIds,setSelectedIds]=useState<Set<number>>(()=>new Set());
 const [percent,setPercent]=useState('30');
 const [search,setSearch]=useState('');
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const products=query.data ?? [];
 const published=useMemo(()=>products.filter(p=>p.active&&!p.provisionalData&&p.salePrice>0),[products]);
 const promotions=products.filter(p=>(p.discountPercent ?? 0)>0);
 const categories=[...new Set(published.map(p=>p.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es'));
 const scoped=scope==='category'?published.filter(p=>p.category===category):published;
 const visible=scoped.filter(p=>`${p.name} ${p.code} ${p.shade??''} ${p.category}`.toLocaleLowerCase('es').includes(search.toLocaleLowerCase('es')));
 const selected=published.filter(p=>selectedIds.has(p.id));
 const amount=Number(percent);
 const valid=percent.trim()!==''&&Number.isInteger(amount)&&amount>=1&&amount<=99;
 const refresh=()=>Promise.all(['products','sale-products','store-products','store-product','favorites','dashboard'].map(key=>qc.invalidateQueries({queryKey:[key]})));

 function setSelection(items:Product[]){setSelectedIds(new Set(items.map(p=>p.id)));}
 function enterScope(next:Scope){
  setScope(next);setError('');
  if(next==='selected'){setCategory('');setSelectedIds(new Set());}
  else if(next==='catalog'){setCategory('');setSelection(published);}
  else {const first=categories[0]??'';setCategory(first);setSelection(published.filter(p=>p.category===first));}
 }
 function chooseCategory(value:string){setCategory(value);setSelection(published.filter(p=>p.category===value));}
 function toggle(id:number){setSelectedIds(current=>{const next=new Set(current);if(next.has(id))next.delete(id);else next.add(id);return next;});}
 function selectVisible(checked:boolean){setSelectedIds(current=>{const next=new Set(current);for(const p of visible)checked?next.add(p.id):next.delete(p.id);return next;});}
 function chooseOne(p:Product){setScope('selected');setCategory('');setSelectedIds(new Set([p.id]));setPercent(String(p.discountPercent||30));setError('');window.scrollTo({top:0,behavior:'smooth'});}

 async function applyBulk(e:FormEvent){
  e.preventDefault();
  if(busy||!valid||selected.length===0)return;
  setBusy(true);setError('');const count=selected.length;
  try {
   await http.post('/promotions/bulk',{percent:amount,products:selected.map(p=>({productId:p.id,expectedVersion:p.version}))});
   setSelectedIds(new Set());await refresh();toast.success(`Descuento aplicado a ${count} ${count===1?'producto':'productos'}`);
  } catch(e){setError((e as Error).message||'No pudimos aplicar el descuento. Actualiza los productos e inténtalo de nuevo.');await refresh();}
  finally{setBusy(false);}
 }

 async function removeOne(p:Product){
  if(busy)return;setBusy(true);setError('');
  try {await http.put(`/promotions/${p.id}`,{percent:0,expectedVersion:p.version});await refresh();toast.success('Promoción retirada');}
  catch(e){setError((e as Error).message||'No pudimos retirar la promoción.');await refresh();}
  finally{setBusy(false);}
 }

 const priceAfter=(p:Product)=>valid?Math.round((p.salePrice*(100-amount)/100+Number.EPSILON)*100)/100:null;

 return <section className="promotions-page">
  <PageHeader title="Promociones" subtitle="Aplica un mismo descuento a productos elegidos, una categoría o todo el catálogo."/>
  {(error||query.isError)&&<div className="error" role="alert">{error||'No pudimos cargar los productos.'} <button onClick={()=>void refresh()} disabled={busy}>Actualizar</button></div>}
  {query.isLoading?<Loading/>:!query.isError&&<>
   <form className="card promotion-editor" onSubmit={applyBulk}>
    <h2>Crear o editar descuento</h2>
    <fieldset className="promotion-scopes" disabled={busy}>
     <legend>¿A cuáles productos quieres aplicarlo?</legend>
     <label><input type="radio" name="promotion-scope" checked={scope==='selected'} onChange={()=>enterScope('selected')}/> Productos seleccionados</label>
     <label><input type="radio" name="promotion-scope" checked={scope==='category'} onChange={()=>enterScope('category')}/> Una categoría</label>
     <label><input type="radio" name="promotion-scope" checked={scope==='catalog'} onChange={()=>enterScope('catalog')}/> Todo el catálogo</label>
    </fieldset>

    {scope==='category'&&<label className="promotion-category">Categoría<select value={category} disabled={busy||!categories.length} onChange={e=>chooseCategory(e.target.value)}>
     {categories.map(name=><option key={name} value={name}>{name}</option>)}
    </select></label>}
    <label>Buscar en la lista<input type="search" value={search} disabled={busy} onChange={e=>setSearch(e.target.value)} placeholder="Nombre, código, tonalidad o categoría"/></label>
    <div className="promotion-selection-summary" aria-live="polite">
     <strong>{selected.length} {selected.length===1?'producto seleccionado':'productos seleccionados'}</strong>
     <span>{scope==='catalog'?'Todo el catálogo publicado':scope==='category'?`Categoría: ${category||'sin categoría'}`:'Elige las filas que quieres incluir'}</span>
    </div>

    <div className="promotion-table-wrap">
     <table className="promotion-table">
      <thead><tr>
       <th scope="col"><span className="sr-only">Seleccionar</span><input aria-label="Seleccionar todos los productos visibles" type="checkbox" checked={visible.length>0&&visible.every(p=>selectedIds.has(p.id))} onChange={e=>selectVisible(e.target.checked)} disabled={busy||!visible.length}/></th>
       <th scope="col">Producto</th><th scope="col">Categoría</th><th scope="col">Precio original</th><th scope="col">Descuento actual</th><th scope="col">Precio con {valid?`${amount}%`:'—'}</th>
      </tr></thead>
      <tbody>{visible.map(p=><tr key={p.id}>
       <td><input aria-label={`Seleccionar ${p.name}${p.shade?` ${p.shade}`:''}`} type="checkbox" checked={selectedIds.has(p.id)} onChange={()=>toggle(p.id)} disabled={busy}/></td>
       <td><strong>{p.name}{p.shade?` · ${p.shade}`:''}</strong><small>{p.code}</small></td>
       <td>{p.category}</td><td>{money(p.salePrice)}</td><td>{p.discountPercent?`${p.discountPercent}%`: '—'}</td><td>{valid?money(priceAfter(p)!):'—'}</td>
      </tr>)}
      {!visible.length&&<tr><td colSpan={6}>No hay productos publicados que coincidan con la búsqueda.</td></tr>}</tbody>
     </table>
    </div>

    <label className="promotion-percent">Descuento (%)<input type="number" min="1" max="99" step="1" required value={percent} disabled={busy} onChange={e=>setPercent(e.target.value)}/></label>
    {selected.some(p=>(p.discountPercent??0)>0)&&<p className="promotion-replace-note">El nuevo porcentaje reemplazará el descuento actual de los productos seleccionados que ya estén en promoción.</p>}
    <small>El servidor calcula cada precio con dos decimales y guarda los cambios de forma conjunta. Los precios originales y las ventas anteriores se conservan.</small>
    <div className="promotion-actions"><button className="primary" disabled={busy||!valid||selected.length===0}>{busy?'Aplicando…':`Aplicar a ${selected.length} ${selected.length===1?'producto':'productos'}`}</button><button type="button" disabled={busy||selectedIds.size===0} onClick={()=>setSelectedIds(new Set())}>Limpiar selección</button></div>
   </form>

   <section className="promotion-configured">
    <h2>Descuentos configurados ({promotions.length})</h2>
    {!promotions.length&&<p>Aún no tienes productos en promoción.</p>}
    <div className="promotion-list">{promotions.map(p=><article className="card" key={p.id}>
     <h3>{p.name}{p.shade?` · ${p.shade}`:''}</h3><small>{p.code} · {p.category}</small>
     <p><span className="promotion-badge">−{p.discountPercent}%</span> <del>{money(p.salePrice)}</del> <strong>{money(p.effectivePrice ?? p.salePrice)}</strong></p>
     {(!p.active||p.provisionalData)&&<p>Sin aplicar: el producto no está publicado. El descuento se conservará para cuando vuelva a publicarse.</p>}
     <div className="promotion-actions"><button disabled={busy||!p.active||p.provisionalData} onClick={()=>chooseOne(p)}>Editar individual</button><button disabled={busy} onClick={()=>void removeOne(p)}>Retirar descuento</button></div>
    </article>)}</div>
   </section>
  </>}
 </section>;
}
