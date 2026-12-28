import {test} from "node:test";
import assert from "node:assert/strict";
import {existsSync,readFileSync} from "node:fs";
import {RETIRED_LEGACY_PATHS,isRetiredAreaHref,excludeRetiredAreaLinks} from "../src/lib/retiredAreas.ts";
import {STATIC_SITEMAP_PATHS,buildSitemapXml,SITE_ORIGIN} from "../src/lib/sitemap.ts";
test("eight approved pages preserved as disabled source, not public routes or sitemap entries",()=>{
 assert.deepEqual([...RETIRED_LEGACY_PATHS],["/sobre","/servicos","/projetos","/indexBKP","/contatobkp","/reservar-vestido","/solicitar-catalogo","/agendar-visita"]);
 const xml=buildSitemapXml(STATIC_SITEMAP_PATHS.map(path=>({loc:SITE_ORIGIN+path})));
 for(const path of RETIRED_LEGACY_PATHS){
  assert.equal(existsSync("src/pages"+path+".tsx"),false,path);
  assert.equal(existsSync("archive/retired-legacy-pages"+path+".tsx.disabled"),true,path);
  assert.equal(STATIC_SITEMAP_PATHS.includes(path),false,path);
  assert.equal(xml.includes(SITE_ORIGIN+path+"</loc>"),false,path);
 }
 // Dynamic collections are outside this authorized change.
 assert.ok(existsSync("src/pages/colecoes/[collectionSlug].tsx"));
 assert.ok(existsSync("src/pages/colecoes/[collectionSlug]/[itemSlug].tsx"));
 assert.equal(existsSync("src/pages/share/[collectionKey]/[itemSlug].tsx"),false);
 assert.ok(existsSync("archive/retired-legacy-pages/share-[collectionKey]-[itemSlug].tsx.disabled"));
});
test("public menu filter also excludes all eight legacy links without affecting admin/traffic routes or data",()=>{
 for(const path of RETIRED_LEGACY_PATHS){
  for(const href of [path,path.slice(1),path.toLowerCase(),path+"/?x=1#foo",SITE_ORIGIN+path,"https://livre-de-multas.vercel.app"+path])assert.equal(isRetiredAreaHref(href),true,href);
 }
 const preserved=["/","/atuacao","/#atuacao","/admin/projetos","/blog/sobre","/colecoes/fixture","https://example.invalid/sobre"];
 for(const path of preserved)assert.equal(isRetiredAreaHref(path),false,path);
 const menu=[...RETIRED_LEGACY_PATHS,...preserved].map(url=>({url}));
 assert.deepEqual(excludeRetiredAreaLinks(menu),preserved.map(url=>({url})));
 assert.equal(menu.length,RETIRED_LEGACY_PATHS.length+preserved.length);
});
test("cookies SEO points only to official domain and contact location shares form width",()=>{
 const cookies=readFileSync("src/pages/politica-de-cookies.tsx","utf8");
 assert.doesNotMatch(cookies,/curva-eng\.vercel\.app/);
 assert.match(cookies,/<link rel="canonical" href="https:\/\/www\.livredemultasoficial\.com\.br\/politica-de-cookies"/);
 assert.match(cookies,/property="og:url" content="https:\/\/www\.livredemultasoficial\.com\.br\/politica-de-cookies"/);
 const links=readFileSync("src/pages/links.tsx","utf8");
 assert.match(links,/pageUrl: "https:\/\/www\.livredemultasoficial\.com\.br\/links"/);
 assert.match(links,/ogImage: "\/images\/logo\.png"/);
 assert.doesNotMatch(links,/Atuação em diversas áreas do Direito/);
 const contact=readFileSync("src/pages/contato.tsx","utf8");
 assert.match(contact,/function ContactLocation/);
 assert.match(contact,/aspect-video min-h-\[240px\] w-full max-w-2xl/);
 assert.match(contact,/<ContactLocation standalone address=/);
 assert.match(contact,/<ContactLocation standalone=\{false\} address=/);
 assert.match(contact,/menu !== undefined && <Head>/);
 assert.equal((contact.match(/<iframe/g)||[]).length,1);
});

test("retire only share namespace, no legitimate active route depends on dress gallery",()=>{
 for(const p of ["/share","/share/fixture/fixture","https://www.livredemultasoficial.com.br/share/fixture/fixture?x=1","share/fixture/fixture","/SHARE/fixture/fixture"])assert.equal(isRetiredAreaHref(p),true,p);
 for(const p of ["/colecoes/fixture","/colecoes/fixture/fixture","/blog/share","/shareholder","https://example.invalid/share/fixture/fixture"])assert.equal(isRetiredAreaHref(p),false,p);
 for(const p of ["src/pages/index.tsx","src/pages/colecoes/[collectionSlug].tsx","src/pages/colecoes/[collectionSlug]/[itemSlug].tsx","src/pages/atuacao.tsx"]){
   assert.doesNotMatch(readFileSync(p,"utf8"),/DressesGallery|GallerySection|ModalPhotos|\/share\//,p);
 }
});
