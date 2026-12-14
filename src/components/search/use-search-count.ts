"use client";
import {useEffect} from "react";
import {trackUsage} from "@/lib/analytics";

/** Only a binary outcome after typing stops. Never send terms, IDs or counts. */
export function useSearchCount(term:string,found:boolean,enabled=true){
 useEffect(()=>{
  if(!enabled||term.trim().length<2)return;
  const id=setTimeout(()=>trackUsage(found?"search_found":"search_empty"),1200);
  return ()=>clearTimeout(id);
 },[term,found,enabled]);
}
