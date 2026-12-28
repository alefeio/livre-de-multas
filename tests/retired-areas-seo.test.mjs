import {test} from "node:test";
import assert from "node:assert/strict";
import {existsSync, readFileSync, readdirSync} from "node:fs";
import {RETIRED_AREA_PATHS,isRetiredAreaHref,excludeRetiredAreaLinks} from "../src/lib/retiredAreas.ts";
import {STATIC_SITEMAP_PATHS} from "../src/lib/sitemap.ts";
test("exact 13 former legal areas retained as non-route source and never in sitemap",()=>{
 assert.equal(RETIRED_AREA_PATHS.length,13);
 for(const p of RETIRED_AREA_PATHS){
  assert.equal(existsSync("src/pages"+p+".tsx"),false);
  assert.equal(existsSync("archive/retired-legal-areas/"+p.split("/").pop()+".tsx.disabled"),true);
  assert.equal(STATIC_SITEMAP_PATHS.includes(p),false);
 }
});
test("filter relative and old-domain absolute legacy paths without changing other links or original records",()=>{
 const h=RETIRED_AREA_PATHS[0];
 for(const p of [h, h.slice(1),h+"/?x=abc#foo","https://www.livredemultasoficial.com.br"+h,"https://livredemultasoficial.com.br"+h,"//livre-de-multas.vercel.app"+h,"/areas/direito-%61grario"]) assert.equal(isRetiredAreaHref(p),true,p);
 for(const p of ["/","/#atuacao","/atuacao","/suspensao-cnh","/blog/direito-civil","https://example.invalid"+h,"mailto:site@example.invalid",h+"-outro"])assert.equal(isRetiredAreaHref(p),false,p);
 const original=[{url:h,id:1},{url:"/atuacao",id:2},{url:"https://www.livredemultasoficial.com.br"+RETIRED_AREA_PATHS[1],id:3}];
 assert.deepEqual(excludeRetiredAreaLinks(original),[original[1]]);assert.equal(original.length,3);
});
test("all public nav renderers apply filter, public menu projections remove retired URLs",()=>{
 for(const f of ["src/components/Menu.tsx","src/components/MenuInterno.tsx","src/components/MenuServicos.tsx","src/components/Footer.tsx","src/lib/menu.ts"])assert.match(readFileSync(f,"utf8"),/excludeRetiredAreaLinks\(/,f);
 function walk(path){for(const f of readdirSync(path,{withFileTypes:true})){if(f.name==="admin"||f.name==="api")continue;const p=path+"/"+f.name;if(f.isDirectory()) walk(p);else if(p.endsWith(".tsx")){const s=readFileSync(p,"utf8");if(s.includes("rawMenu.links"))assert.match(s,/excludeRetiredAreaLinks\(/,p);}}}
 walk("src/pages");
});
test("metadata uses official absolute canonical and no unrelated legal service, embedded contact cannot override parent",()=>{
 for(const page of ["contato","atuacao","sobre","indexBKP","suspensao-cnh","recusa-bafometro","multa-cnh-provisoria"]){
   const s=readFileSync("src/pages/"+page+".tsx","utf8");
   assert.doesNotMatch(s,/pereiradesousa\.vercel\.app|Direito do Consumidor|Direito Trabalhista|Assessoria Jurídica Empresarial/);
   if(page!=="multa-cnh-provisoria")assert.ok(s.includes("https://www.livredemultasoficial.com.br/"+page),page);
 }
 assert.match(readFileSync("src/pages/contato.tsx","utf8"),/menu !== undefined && <Head>/);
});
