"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, FileText, Film, ImageIcon, Monitor, Presentation, Search, ShoppingBag, SlidersHorizontal, X } from "lucide-react";
import type { StudioMedia } from "@/data/studio/catalog";
import { founderStartPrompt } from "@/data/studio/profiles/ecommerce";
import MediaPreviewLink from "../../MediaPreviewLink";
import StudioBreadcrumb from "../../StudioBreadcrumb";
import styles from "./collection.module.css";
import catalog from "../../studio.module.css";
import { useSkillPrices } from "../../useSkillPrices";

export type FounderCollectionCard = { id:string; name:string; description:string; type:string; href?:string; asset?:StudioMedia; motion?:StudioMedia; pilot?:boolean; examples?:number };
type Category = { id:string; title:string; description:string; cards:FounderCollectionCard[] };

function DocumentPreview({listing}:{listing:boolean}) {
  return <div className={`${styles.documentPreview} ${listing?styles.listing:styles.brief}`} aria-label={listing?"Sample listing: linen hand towel, two variants, INR 1290":"Sample store brief: Linen Room, home accessories, India, INR"}>
    <div className={styles.document}>
      <span className={styles.documentLabel}>{listing?"PRODUCT LISTING / DRAFT":"BUSINESS / STORE BRIEF"}</span>
      <strong>{listing?"Linen hand towel":"Linen Room"}</strong>
      <p>{listing?"100% linen. Made for everyday rituals.":"Thoughtful essentials for smaller homes."}</p>
      {listing?<><div className={styles.price}>₹1,290 <span>Natural · Clay</span></div><div className={styles.csvRow}><span>SKU</span><span>Variant</span><span>Status</span></div><div className={styles.csvRow}><span>LR-T-N</span><span>Natural</span><span>Draft</span></div><div className={styles.csvRow}><span>LR-T-C</span><span>Clay</span><span>Draft</span></div></>:<><div className={styles.factRow}><span>Market</span><b>India · INR</b></div><div className={styles.factRow}><span>Products</span><b>Linen & cork</b></div><div className={styles.factRow}><span>Audience</span><b>Small-space living</b></div></>}
    </div><span className={styles.sampleLabel}>Fictional sample</span>
  </div>;
}

export default function FounderCollection({categories,planned}:{categories:Category[];planned:string[]}) {
  const priceLabel = useSkillPrices();
  const [category,setCategory]=useState("all");
  const [query,setQuery]=useState("");
  const [filtersOpen,setFiltersOpen]=useState(false);
  const total=categories.reduce((sum,item)=>sum+item.cards.length,0);
  const visible=categories.filter(item=>category==="all"||item.id===category).map(item=>({...item,cards:item.cards.filter(card=>`${card.name} ${card.description} ${card.type}`.toLowerCase().includes(query.trim().toLowerCase()))})).filter(item=>item.cards.length);
  const found=visible.reduce((sum,item)=>sum+item.cards.length,0);
  return <div className={catalog.catalogShell}>
    <aside className={`${catalog.filters} ${filtersOpen?catalog.filtersOpen:""}`} id="founder-filters" aria-label="Filter ecommerce skills">
      <div className={catalog.filterHeading}><strong>Filters</strong><button type="button" aria-label="Close filters" onClick={()=>setFiltersOpen(false)}><X size={16}/></button><SlidersHorizontal className={catalog.desktopFilterIcon} size={15}/></div>
      <fieldset><legend>By section</legend>{[{id:"all",title:"All skills",cards:categories.flatMap(item=>item.cards)},...categories].map(item=><label key={item.id}><input type="radio" name="founder-section" checked={category===item.id} onChange={()=>setCategory(item.id)}/><span>{item.title}</span><small>{item.cards.length}</small></label>)}</fieldset>
      <Link className={styles.allSkills} href="/skills">Browse all skills <ArrowUpRight size={13}/></Link>
    </aside>
    <main className={`${catalog.catalog} ${styles.page}`}>
    <StudioBreadcrumb items={[{label:"By profile",href:"/skills/for"},{label:"Ecommerce founders"}]}/>
    <header className={`${catalog.catalogHeading} ${styles.heading}`}><div><div className={`${catalog.titleRow} ${styles.titleRow}`}><h1>Skills for ecommerce founders</h1><span>{total} skills</span></div><p>Build your store. Shape your brand. Make your next campaign.</p></div>
      <label className={catalog.search}><Search size={16}/><input aria-label="Search ecommerce skills" placeholder="Find a skill…" value={query} onChange={event=>setQuery(event.target.value)}/>{query&&<button type="button" aria-label="Clear search" onClick={()=>setQuery("")}><X size={14}/></button>}</label>
    </header>
    <div className={catalog.catalogToolbar}><span className={catalog.selectedTab}><ShoppingBag size={14}/>{category==="all"?"All skills":categories.find(item=>item.id===category)?.title}<small>{found}</small></span><button className={catalog.filterToggle} type="button" aria-expanded={filtersOpen} aria-controls="founder-filters" onClick={()=>setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={14}/> Filters</button></div>
    {(query||category!=="all")&&<p className={styles.results} role="status">{found} {found===1?"skill":"skills"} found <button type="button" onClick={()=>{setCategory("all");setQuery("");}}>Clear filters</button></p>}
    {visible.map(group=><section className={styles.section} aria-labelledby={`heading-${group.id}`} key={group.id}>
      <div className={styles.sectionHeading}><h2 id={`heading-${group.id}`}>{group.title} <span>{group.cards.length}</span></h2></div>
      <div className={catalog.outputGrid}>{group.cards.map((card,index)=><article className={catalog.outputCard} key={card.id}>
        {card.asset&&card.href?<MediaPreviewLink className={catalog.outputImage} href={card.href} name={card.name} asset={card.asset} motion={card.motion} priority={group.id==="store"&&index===0}><span className={catalog.outputType} title={card.type} aria-label={card.type}>{card.type==="Web"?<Monitor size={14}/>:card.type==="Slides"?<Presentation size={14}/>:card.type==="Video"?<Film size={14}/>:<ImageIcon size={14}/>}</span></MediaPreviewLink>:<a className={catalog.outputImage} href="#pilot-skills" aria-label={`About ${card.name} pilot`}><DocumentPreview listing={card.id==="product-listing"}/><span className={catalog.outputType} title="Document pilot" aria-label="Document pilot"><FileText size={14}/></span><span className={styles.pilotBadge}>Pilot</span></a>}
        <div className={catalog.cardTitle}><h3>{card.href?<Link href={card.href} title={card.name}>{card.name}</Link>:<a href="#pilot-skills">{card.name}</a>}</h3>{card.href && <Link className={styles.download} href={card.href} aria-label={`View ${card.name} · ${priceLabel(card.id)}`} title="View skill">{priceLabel(card.id)} <ArrowUpRight size={14}/></Link>}</div>

      </article>)}</div>
    </section>)}
    {!found&&<div className={styles.empty}><Search size={24}/><h2>No matching skills</h2><p>Try another term or clear the filters.</p><button type="button" onClick={()=>{setCategory("all");setQuery("");}}>Show all skills</button></div>}
    <details className={styles.coverage} id="pilot-skills"><summary>About the pilot skills</summary><p>Store Brief and Product Listing include two fictional examples each. Independent founder use and live Shopify import are not yet tested. These previews are not available for purchase yet.</p><div className={styles.pilotGuide}><h3>Store Brief</h3><p>Create reusable context for your products, audience and policies.</p><pre>{founderStartPrompt}</pre><h3>Product Listing</h3><p>Use that context to draft listings from confirmed facts. Requires Python 3.</p><pre>Use cad-ecommerce-product-listing with my store context. Preserve confirmed SKUs, prices and variants. Return draft copy, a claim ledger and a Shopify CSV for review.</pre></div></details>
    <details className={styles.coverage}><summary>Planned skills</summary><p>These workflows are planned and are not included in the available skills above.</p><ul>{planned.map(title=><li key={title}>{title}</li>)}</ul><p>Store Brief passes structured context to Product Listing. For creative skills, attach the relevant brief and product references manually.</p></details>
    <footer className={styles.footer}><Link href="/skills">Browse all skills <ArrowUpRight size={14}/></Link></footer>
  </main></div>;
}
