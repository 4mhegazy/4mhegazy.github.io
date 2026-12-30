// Fetching pictures. Where a picture has an AVIF twin (smaller, no less faithful) and the browser can show it,
// that is asked for first, with the WebP as the fallback. A picture that fails is tried again; after that it
// counts as `gone` and the page draws a placeholder in its place. `loaded` says what has arrived.
// Everything else names pictures by their WebP address.
import TWINS from './pictures.js';   // written by tools/sync.py

/* can this browser show AVIF? Asked once, with a tiny picture of the same kind as the real ones */
const PROBE = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUEAAAGGbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAACxpbG9jAAAAAEQAAAIAAQAAAAEAAAHAAAAAJgACAAAAAQAAAa4AAAASAAAAQmlpbmYAAAAAAAIAAAAaaW5mZQIAAAAAAQAAYXYwMUNvbG9yAAAAABppbmZlAgAAAAACAABhdjAxQWxwaGEAAAAAGmlyZWYAAAAAAAAADmF1eGwAAgABAAEAAADDaXBycAAAAJ1pcGNvAAAAFGlzcGUAAAAAAAAABAAAAAQAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBIAAAAAAAE2NvbHJuY2x4AAEADQAGgAAAAA5waXhpAAAAAAEIAAAADGF2MUOBABwAAAAAOGF1eEMAAAAAdXJuOm1wZWc6bXBlZ0I6Y2ljcDpzeXN0ZW1zOmF1eGlsaWFyeTphbHBoYQAAAAAeaXBtYQAAAAAAAAACAAEEAQKDBAACBAEFhgcAAABAbWRhdBIACgUYBH2FQDIHE0AIIQAQYBIACgg4BH2kBDQaQDIYE8JjJoDDDD8IAAAASFkUP/vFR9Dh7kyZ';
const canAvif = await new Promise(ok=>{ const im=new Image(); im.onload=()=>ok(im.width===4); im.onerror=()=>ok(false); im.src=PROBE; });
const twins = new Set(canAvif ? TWINS.map(f=>new URL('../'+f,import.meta.url).href) : []);
const preferred = url => twins.has(url) ? url.replace(/\.webp$/,'.avif') : url;

const wanted = new Map(), ready = new Map(), dead = new Set(), late = [];
const RETRY = [500,1500];          // pauses before the second and third try, in ms
const PATIENCE = 20000;            // stop waiting after this long; a picture that still turns up is used

export function fetchImage(url){
  if(!wanted.has(url)) wanted.set(url, new Promise((ok,no)=>{
    let tries=0, waited=false, file=preferred(url);
    const giveUp=()=>{ dead.add(url); no(Error('image failed: '+url)); };
    const slow=setTimeout(()=>{ waited=true; giveUp(); },PATIENCE);
    const go=()=>{
      const im=new Image();
      im.onload=()=>{ clearTimeout(slow); ready.set(url,im); dead.delete(url); ok(im); if(waited) late.forEach(f=>f()); };
      im.onerror=()=>{ if(file!==url){ file=url; return go(); }        // the AVIF did not work: straight on to the WebP
        if(tries<RETRY.length) return void setTimeout(go,RETRY[tries++]);
        clearTimeout(slow); wanted.delete(url); giveUp(); };          // asked for again later, it is tried afresh
      im.src=file;
    };
    go();
  }));
  return wanted.get(url);
}
export const loaded = url => ready.get(url);
export const gone = url => dead.has(url);
/** the address to put in an <img>: the file that worked, or the one to try first */
export const src = url => ready.get(url)?.src || preferred(url);
/** run `f` when a picture arrives after the page had stopped waiting for it */
export const onLate = f => late.push(f);
