"use client";
import {useSearchCount} from "@/components/search/use-search-count";
import { useEffect, useLayoutEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { type DisplaySupplierProduct } from "@/lib/partners/supplier-catalog";
import { ProductCard } from "./product-card";
import { ResearchCategoryFilter } from "@/components/partners/research-category-filter";
import {matchDirectory} from "@/lib/partners/product-directory";
import {type ProductKind} from "@/lib/partners/supplier-catalog";
import {useBrowseMemory, FilterPanel} from "./browse-tools";
import {type ResearchCategory } from "@/lib/partners/research-categories";
import styles from "./recommendations.module.css";
/** Every card is in server HTML. Native scrolling works without scripts or a drag. */
export function ProductSlider({products,water}:{water?:DisplaySupplierProduct;products:readonly DisplaySupplierProduct[]}) {
  const [query,setQuery]=useState(""),[kind,setKind]=useState<ProductKind|"all">("all");
  const [category,setCategory]=useState<ResearchCategory|"all">("all");
  const searchInput=useRef<HTMLInputElement>(null);
  useLayoutEffect(()=>{if(searchInput.current?.value)setQuery(searchInput.current.value)},[]);
  const all=water?[water,...products]:products;
  const match=matchDirectory(all,query,kind,category);
  const filtered=match.products.filter(p=>p.id!=="amino-h2o");
  useSearchCount(query,match.products.length>0,match.scope!=="restricted");
  const waterOnly=!filtered.length&&match.products.some(p=>p.id==="amino-h2o");
  const active=!!(query||kind!=="all"||category!=="all");
  function clear(){setQuery("");setKind("all");setCategory("all");}
  const id=useId(),track=useRef<HTMLDivElement>(null);
  const [range,setRange]=useState({first:1,last:products.length,start:true,end:false});
  useEffect(()=>{
    const el=track.current;if(!el)return;
    const update=()=>{const rect=el.getBoundingClientRect(),cards=Array.from(el.children);const visible=cards.map((c,i)=>({i,r:c.getBoundingClientRect()})).filter(c=>c.r.right>rect.left+12&&c.r.left<rect.right-12);setRange({first:(visible[0]?.i??0)+1,last:(visible.at(-1)?.i??0)+1,start:el.scrollLeft<3,end:el.scrollLeft+el.clientWidth>=el.scrollWidth-3});};
    update();el.addEventListener("scroll",update,{passive:true});const observer=new ResizeObserver(update);observer.observe(el);
    return()=>{el.removeEventListener("scroll",update);observer.disconnect();};
  },[filtered.length,query,kind,category]);
  useEffect(()=>{track.current?.scrollTo({left:0,behavior:"auto"});},[query,kind,category]);
  useBrowseMemory("home",{query,kind,category},v=>{setQuery(v.query);setKind(v.kind);setCategory(v.category)},track);
  const arrows=filtered.length>1&&!(range.start&&range.end);
  function move(direction:number){const el=track.current;if(!el)return;const card=el.firstElementChild as HTMLElement|null;el.scrollBy({left:direction*((card?.offsetWidth||260)+parseFloat(getComputedStyle(el).columnGap||"20")),behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}
  function key(e:KeyboardEvent<HTMLDivElement>){if(e.target!==e.currentTarget)return;if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();move(e.key==="ArrowRight"?1:-1);}if(e.key==="Home"||e.key==="End"){e.preventDefault();track.current?.scrollTo({left:e.key==="Home"?0:track.current.scrollWidth,behavior:"auto"});}}
  return <div className={styles.slider} role="region" aria-roledescription="carousel" aria-label="Research products">
    <div className={styles.filters}><label>Find a product<input type="search" ref={searchInput} maxLength={160} autoComplete="off" data-clarity-mask="true" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search all products" /></label><FilterPanel active={kind!=="all"||category!=="all"}><ResearchCategoryFilter value={category} onChange={setCategory} products={all}/><label>Product type<select aria-label="Product type" value={kind} onChange={e=>setKind(e.target.value as ProductKind|"all")}><option value="all">All products</option><option value="single">Single compounds</option><option value="blend">Blends</option><option value="spray">Sprays and solutions</option><option value="water">Lab water</option></select></label></FilterPanel></div>
    <div className={styles.sliderTools}><p id={`${id}-help`}>{active?<button type="button" style={{minHeight:44,textDecoration:"underline"}} onClick={clear}>Clear filters</button>:arrows?"Swipe or use the arrows.":""}</p>{arrows&&<div><button type="button" aria-label="Previous supplier products" aria-controls={`${id}-track`} disabled={!filtered.length||range.start} onClick={()=>move(-1)}><ArrowLeft size={20} aria-hidden="true"/></button><button type="button" aria-label="Next supplier products" aria-controls={`${id}-track`} disabled={!filtered.length||range.end} onClick={()=>move(1)}><ArrowRight size={20} aria-hidden="true"/></button></div>}</div>
    {waterOnly&&<a href="#featured-water" className="block rounded-xl border p-4 underline">BAC Water is featured above. View BAC Water ↑</a>}
    <div id={`${id}-track`} ref={track} className={styles.track} role="group" tabIndex={0} aria-label="Scrollable product cards" aria-describedby={`${id}-help`} onKeyDown={key}>
      {filtered.map((product,index)=><div className={styles.card} key={product.id} data-product={product.id} role="group" aria-roledescription="slide" aria-label={`${index+1} of ${filtered.length}: ${product.name}`}>
        <ProductCard product={product} calculator/>
      </div>)}
    </div><p className={styles.range} role="status" aria-live="polite">{filtered.length?`Showing ${range.first} to ${range.last} of ${filtered.length}`:waterOnly?"1 match: BAC Water":match.message}</p>
  </div>;
}
