"use client";
import {useEffect,useRef,useState,type ReactNode,type RefObject} from "react";
import styles from "./browse-tools.module.css";

// Memory only. Never put a visitor's search or selection in a URL or analytics.
const locations=new Map<string,{state:unknown,left:number,top:number,time:number}>();
export function useBrowseMemory<T>(key:string,state:T,restore:(value:T)=>void,track?:RefObject<HTMLDivElement|null>){
 const latest=useRef(state);
 useEffect(()=>{latest.current=state});
 useEffect(()=>{
  let top=window.scrollY,left=0;
  const remember=()=>{top=window.scrollY;left=track?.current?.scrollLeft||0};
  const target=track?.current;
  const previous=locations.get(key);
  locations.delete(key);
  let frame=0;
  if(previous&&Date.now()-previous.time<900000){
   restore(previous.state as T);
   frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>{
    target?.scrollTo({left:previous.left,behavior:"instant"});
    window.scrollTo({top:previous.top,behavior:"instant"});
   })});
  }
  function save(e:MouseEvent){
   const a=(e.target as Element)?.closest?.("a");
   if(!a||a.target==="_blank"||a.origin!==location.origin||!/^\/(products|calculate|research-finder|recommendations|tools)\b/.test(a.pathname))return;
   remember();locations.set(key,{state:latest.current,top,left,time:Date.now()});
  }
  document.addEventListener("click",save,true);
  return ()=>{cancelAnimationFrame(frame);document.removeEventListener("click",save,true)};
 // Restore only on entering the list.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[key]);
}
export function FilterPanel({children,active}:{children:ReactNode;active:boolean}){
 const [open,setOpen]=useState(false);
 const key=useRef("");
 useEffect(()=>{key.current="filters:"+location.pathname;try{setOpen(sessionStorage.getItem(key.current)==="1")}catch{}},[]);
 return <div className={styles.panel}>
  <button type="button" className={styles.toggle} aria-expanded={open} onClick={()=>{setOpen(!open);try{sessionStorage.setItem(key.current,open?"0":"1")}catch{}}}>{open?"Hide filters":"Filters"}{active?" (active)":""} {open?"−":"+"}</button>
  <div className={styles.fields} data-open={open}>{children}</div>
 </div>;
}

export function RememberQuestions(){
 useEffect(()=>{
  const items=Array.from(document.querySelectorAll<HTMLDetailsElement>("details[data-remember-question]"));
  function remember(e:Event){
   const item=e.currentTarget as HTMLDetailsElement;
   try{sessionStorage.setItem("bacwater.help."+item.dataset.rememberQuestion,item.open?"1":"0")}catch{}
  }
  for(const item of items){
   try{item.open=sessionStorage.getItem("bacwater.help."+item.dataset.rememberQuestion)==="1"}catch{}
   item.addEventListener("toggle",remember);
  }
  return ()=>items.forEach(item=>item.removeEventListener("toggle",remember));
 },[]);
 return null;
}
