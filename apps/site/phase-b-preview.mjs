import source from "./source-worker.mjs";
import { assets } from "./verified-assets.mjs";

const SOURCE="4999eab2388ec1984825c365b98126c788d56b89";
const HOST="qal-standalone-phase-b-4999eab2.bryanleonard237.workers.dev";
const PATHS=new Set(["/","/verify/","/evidence/devnet/","/studio/","/studio/new/","/learn/","/docs/","/security/","/memecoins/","/devs/","/fund/","/evidence/devnet/vault.json","/evidence/devnet/proof.json","/evidence/devnet/anchor-receipt.json","/evidence/devnet/demo-receipt.json"]);
const PREFIX="/__phase-b/redirect";
const HERO='<section class="qal-intro" aria-labelledby="qal-heading"><div class="qal-overline"><span>Independent file verification</span><span>Experimental · Solana Devnet</span></div><div class="qal-hero-grid"><div><h1 id="qal-heading">Check the file. <em>Not the promise.</em></h1><p class="qal-lede">Compare a file against a previously recorded fingerprint. Learn with a browser-local practice claim, or inspect a published test-network receipt.</p><div class="qal-actions"><a href="/verify/">Verify a file →</a><a href="/studio/new/">Try practice mode →</a></div><div class="qal-context"><span>Public checks remain free</span><span>No token sale</span><span>Not independently audited</span></div></div><aside class="qal-aside"><h2>What this proves</h2><ol><li>Keep a copy of the file.</li><li>Compare its fingerprint to a recorded claim.</li><li>Inspect the public receipt and status.</li></ol><small>Matching bytes do not establish that a document is truthful, legally valid, or confidential.</small><p><a href="/evidence/devnet/" style="color:inherit">Inspect test-network evidence →</a></p></aside></div></section>';
const PREVIEW='<aside class="phase-b-notice" role="note">Standalone preview — final name and domain pending. Do not send funds. Practice records stay in this browser origin.</aside>';
const CSS='<style id="phase-b-preview-css">.phase-b-notice{margin:0;padding:10px 16px;background:#dce9e3;color:#223a30;font:600 12px/1.5 system-ui;text-align:center;overflow-wrap:anywhere}.phase-b-fund-hold{padding:20px;border:1px solid #a8b4b0;background:#f5f3ee;color:#172022;margin:20px 0}.qal-intro h1{max-width:900px}.app-bar .nav-fund{background:transparent!important;color:inherit!important;border:1px solid currentColor}.qal-aside a{font-weight:700}</style>';
function response(body,status=200,extra={}){return new Response(body,{status,headers:{"cache-control":"no-store","x-robots-tag":"noindex, nofollow","x-qal-phase-b-source":SOURCE,...extra}})}
function mime(path){return path.endsWith(".html")?"text/html; charset=utf-8":path.endsWith(".js")?"text/javascript; charset=utf-8":path.endsWith(".css")?"text/css; charset=utf-8":path.endsWith(".json")?"application/json":path.endsWith(".svg")?"image/svg+xml":path.endsWith(".png")?"image/png":"application/octet-stream"}
const ASSETS={async fetch(req){const u=new URL(req.url);let p=u.pathname;if(p.endsWith("/"))p+="index.html";else if(!Object.hasOwn(assets,p.slice(1))&&Object.hasOwn(assets,p.slice(1)+"/index.html"))return response(null,308,{location:u.pathname+"/"+u.search});const data=assets[p.slice(1)];if(!data)return response("Not found",404);const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));return response(req.method==="HEAD"?null:bytes,200,{"content-type":mime(p)});}};
export default {async fetch(req){
 const u=new URL(req.url);if(u.hostname!==HOST)return response("Preview host only",404);
 if(u.pathname==="/robots.txt")return response("User-agent: *\nDisallow: /\n",200,{"content-type":"text/plain; charset=utf-8"});
 if(u.pathname.startsWith(PREFIX+"/")){if(!["GET","HEAD"].includes(req.method))return response("Method not allowed",405,{allow:"GET, HEAD"});const dest=u.pathname.slice(PREFIX.length);if(!PATHS.has(dest))return response("Not found",404);return response(null,302,{location:u.origin+dest+u.search});}
 if(u.pathname==="/rpc"){const r=await source.fetch(req,{});const h=new Headers(r.headers);h.set("x-robots-tag","noindex, nofollow");h.set("x-qal-phase-b-source",SOURCE);return new Response(r.body,{status:r.status,headers:h});}
 if(!["GET","HEAD"].includes(req.method))return response("Method not allowed",405,{allow:"GET, HEAD"});
 const r=await source.fetch(req,{ASSETS});if(req.method==="HEAD"||r.status!==200||!(r.headers.get("content-type")||"").includes("text/html"))return r;
 const h=new Headers(r.headers);h.delete("content-length");h.delete("etag");
 const rw=new HTMLRewriter().on("head",{element(e){e.append(CSS+'<meta name="robots" content="noindex,nofollow">',{html:true})}})
 .on("body",{element(e){e.prepend(PREVIEW,{html:true})}})
 .on("meta[content]",{element(e){const v=e.getAttribute("content");if(v?.includes("https://bestmemecoins.app"))e.setAttribute("content",v.replaceAll("https://bestmemecoins.app",u.origin));}})
 .on('link[rel="canonical"]',{element(e){e.setAttribute("href",u.origin+u.pathname)}})
 .on(".qal-intro",{element(e){if(u.pathname==="/")e.replace(HERO,{html:true})}})
 .on(".qal-support-strip",{element(e){e.remove()}})
 .on(".fund-card",{element(e){e.replace('<section class="phase-b-fund-hold"><h2>Funding is disabled on this preview</h2><p>No payments or wallet transfers should be made here. Final project identity and funding arrangements are pending approval.</p></section>',{html:true})}})
 .on(".nav-fund",{element(e){e.setInnerContent("Support")}})
 .on("title",{element(e){if(u.pathname==="/")e.setInnerContent("Independent file verification — standalone preview");if(u.pathname==="/fund/")e.setInnerContent("Support — standalone preview");}})
 .on("h2",{element(e){if(u.pathname==="/devs/"&&!e.getAttribute("id")){/* original package identifiers retained as technical compatibility references */}}});
 return rw.transform(new Response(r.body,{status:r.status,headers:h}));
}};
