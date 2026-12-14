"use client";
import {useSearchCount} from "@/components/search/use-search-count";
import { useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useSupplierCatalog } from "@/components/partners/supplier-context";
import { AFFILIATE_DISCLOSURE, RESEARCH_ONLY_NOTICE } from "@/lib/partners/supplier-catalog";
import { useSearchViewport } from "@/components/search/use-search-viewport";
import { ProductArtwork } from "@/components/partners/product-artwork";
import { productChoices } from "@/lib/search/public-index";
import {matchDirectory} from "@/lib/partners/product-directory";
import { searchScore } from "@/lib/search/matching";
import { ResearchCategoryFilter } from "@/components/partners/research-category-filter";
import { matchesResearchCategory, researchCategory, type ResearchCategory } from "@/lib/partners/research-categories";
import { ProductBuyLink } from "@/components/partners/product-purchase";
import styles from "./product-picker.module.css";
export function ProductPicker({value,onChange,label="Product",referencesOnly=false,excludeValue,compact=false}:{value:string;onChange:(value:string)=>void;label?:string;referencesOnly?:boolean;excludeValue?:string;compact?:boolean}){
 const [open,setOpen]=useState(false),[query,setQuery]=useState(""),uid=useId(),input=useRef<HTMLInputElement>(null),list=useRef<HTMLDivElement>(null),dialogRef=useRef<HTMLDivElement>(null);
 useSearchViewport(open,dialogRef);
 const [category,setCategory]=useState<ResearchCategory|"all">("all");
 const options=useMemo(()=>productChoices(referencesOnly).filter(p=>p.value!==excludeValue),[referencesOnly,excludeValue]),selected=options.find(p=>p.value===value);
 const catalog=useSupplierCatalog(),destination=catalog.find(p=>p.id===selected?.product?.id);
 const catalogMatch=matchDirectory(catalog,query);
 const filtered=options.filter(p=>category==="all"||(p.product&&matchesResearchCategory(p.product.id,category))).map((p,i)=>({p,i,score: p.product&&catalogMatch.scope==="restricted"?0:p.product&&catalogMatch.products.some(item=>item.id===p.product?.id)&&query.trim()?Math.max(40,searchScore(query,p.name)):searchScore(query,p.name,`${p.product?.id||""} ${p.product?.reference||""} ${(p.product?.aliases||[]).join(" ")} ${p.description}`)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.i-b.i).map(x=>x.p);
  useSearchCount(query,filtered.length>0,open&&catalogMatch.scope!=="restricted");
 return <><Dialog open={open} onOpenChange={v=>{setOpen(v);if(v){setQuery("");setCategory("all");}}}><DialogTrigger asChild><button type="button" role="combobox" aria-label={label} aria-haspopup="dialog" aria-expanded={open} aria-controls={`${uid}-picker`} className={`${styles.trigger} ${compact?styles.compact:""}`} data-product-picker data-selected-product={selected?.product?.id}>
  <span className={styles.thumb} aria-hidden="true">{selected?.product?<ProductArtwork product={selected.product} compact/>:<Search size={25} strokeWidth={1.5}/>}</span><span className={styles.selection}>{!compact&&<small>{selected?"SELECTED PRODUCT":"START HERE"}</small>}<strong>{selected?.name||(compact?"Search products":"Choose your product")}</strong>{!compact&&<span>{selected?"Tap to search or change it.":"Find the name on your label."}</span>}</span><ChevronDown size={19} aria-hidden="true"/>
 </button></DialogTrigger><DialogContent ref={dialogRef} id={`${uid}-picker`} className={styles.dialog} onOpenAutoFocus={e=>{e.preventDefault();if(window.matchMedia("(min-width: 781px)").matches)input.current?.focus();else dialogRef.current?.querySelector<HTMLElement>("h2")?.focus();}}><DialogTitle tabIndex={-1}>Choose your product</DialogTitle><DialogDescription className={styles.description}>Match the name on your label.</DialogDescription>
  <label className={styles.search}>Search products<div><Search size={19} aria-hidden="true"/><input ref={input} type="search" value={query} onChange={e=>setQuery(e.target.value)} maxLength={80} autoComplete="off" placeholder="Start typing a product name" onKeyDown={e=>{if(e.key==="ArrowDown"){e.preventDefault();list.current?.querySelector<HTMLButtonElement>("button")?.focus();}if(e.key==="Enter"&&filtered.length===1){e.preventDefault();onChange(filtered[0].value);setOpen(false);}}}/></div></label>
  {!referencesOnly&&!query&&<ResearchCategoryFilter value={category} onChange={setCategory} products={options.flatMap(p=>p.product?[p.product]:[])}/>}
  <p className={styles.count} role="status">{filtered.length} {filtered.length===1?"choice":"choices"}</p>
  <div ref={list} className={styles.list} role="listbox" aria-label="Product choices" tabIndex={0}>{filtered.map((p,index)=><button key={p.value} type="button" role="option" aria-selected={p.value===value} aria-label={p.name} className={styles.option} onClick={()=>{onChange(p.value);setOpen(false);}} onKeyDown={e=>{const buttons=Array.from(list.current?.querySelectorAll<HTMLButtonElement>("button")||[]);const next=e.key==="ArrowDown"?Math.min(index+1,buttons.length-1):e.key==="ArrowUp"?Math.max(index-1,0):e.key==="Home"?0:e.key==="End"?buttons.length-1:null;if(next!==null){e.preventDefault();buttons[next]?.focus();}}}>
   <span className={styles.thumb} aria-hidden="true">{p.product?<ProductArtwork product={p.product} compact/>:<Search size={23}/>}</span><span className={styles.optionText}><strong>{p.name}</strong><span>{p.product?`${researchCategory(p.product.id).label} · `:""}{p.description}</span></span>{p.value===value?<Check size={20} aria-hidden="true"/>:<ChevronDown className={styles.chevron} size={18} aria-hidden="true"/>}
  </button>)}{!filtered.length&&<p className={styles.noResults}>No match. Try a shorter name, or select All categories and clear the search to choose Other / Custom.</p>}</div>
  <p className={`${styles.footer} ${styles.pickerNotice}`} style={{fontSize:13,lineHeight:1.6}}>Our illustrations are not product packaging. {catalog.some(p=>p.paid)&&"We may earn a commission from supplier purchases."}</p>
 </DialogContent></Dialog>{destination&&!compact&&<><p className={styles.footer} style={{fontSize:13,lineHeight:1.6}}>{destination.paid?AFFILIATE_DISCLOSURE:"Supplier link. No paid referral is active."} {RESEARCH_ONLY_NOTICE}</p><ProductBuyLink product={destination} selected/></>}</>;
}
