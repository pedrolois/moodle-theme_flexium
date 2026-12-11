import{useEffect as d,useState as h}from"react";import{fetchOne as S}from"@moodle/lms/core/ajax";/*
 * This file is part of Moodle - http://moodle.org/
 *
 * Moodle is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * Moodle is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with Moodle.  If not, see <http://www.gnu.org/licenses/>.
 *
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 *//**
 * The live preview of edit mode shows texts as visitors see them, while the editors keep them as typed.
 *
 * Like Moodle's in-place editing: the editors hold the typed text (language tags included), the page shows it run
 * through the filters by the server (theme_flexium_format_texts, the same formatting as when the page is shown). The
 * saved texts come formatted with the page (seedPreview); texts typed since are formatted in batches, shortly after
 * typing stops. Until the server answers, a multi-language text shows the part in the page language.
 *
 * @module     theme_flexium/home/preview
 * @copyright  2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const w=350,x=200,c=new Map,a=new Map,u=new Set;let p=0;const l=(e,t)=>`${e}\0${t}`,f=e=>{if(!e.includes("multilang"))return e;const t=(document.documentElement.lang||"en").toLowerCase().replace("-","_"),n=/<span(?=[^>]*class="multilang")[^>]*\slang="([a-zA-Z0-9_-]+)"[^>]*>([\s\S]*?)<\/span>/g,s=/(?:<span(?=[^>]*class="multilang")[^>]*\slang="[a-zA-Z0-9_-]+"[^>]*>[\s\S]*?<\/span>\s*)+/g;return e.replace(s,r=>{const o=[...r.matchAll(n)].map(i=>({lang:i[1].toLowerCase().replace("-","_"),text:i[2]}));return(o.find(i=>i.lang===t)??o.find(i=>t.startsWith(`${i.lang}_`))??o[0])?.text??r})},A=()=>u.forEach(e=>e()),y=()=>{p=0;const e=[...a.entries()].slice(0,x);e.forEach(([t])=>a.delete(t)),a.size&&(p=window.setTimeout(y,0)),S({methodname:"theme_flexium_format_texts",args:{texts:e.map(([,t])=>t)}}).then(t=>e.forEach(([n,s],r)=>c.set(n,t[r]??s.text))).catch(()=>e.forEach(([t,n])=>c.set(t,f(n.text)))).finally(A)},E=(e,t)=>{if(t==="")return t;const n=l(e,t),s=c.get(n);return s!==void 0?s:(a.has(n)||(a.set(n,{key:e,text:t}),window.clearTimeout(p),p=window.setTimeout(y,w)),f(t))},m=e=>(e.type==="text"||e.type==="textarea")&&e.key!=="email",k=(e,t)=>{const n={...e};return t.forEach(s=>{const r=e[s.key];s.type==="items"&&Array.isArray(r)?n[s.key]=r.map(o=>o&&typeof o=="object"?k(o,s.fields??[]):o):m(s)&&typeof r=="string"&&(n[s.key]=E(s.key,r))}),n},v=(e,t,n)=>{t&&n.forEach(s=>{const r=e[s.key],o=t[s.key];s.type==="items"&&Array.isArray(r)&&Array.isArray(o)?r.forEach((g,i)=>{g&&typeof g=="object"&&v(g,o[i],s.fields??[])}):m(s)&&typeof r=="string"&&typeof o=="string"&&c.set(l(s.key,r),o)})},b=(e,t,n)=>{t!==""&&typeof n=="string"&&c.set(l(e,t),n)},F=()=>{const[,e]=h(0);d(()=>{const t=()=>e(n=>n+1);return u.add(t),()=>{u.delete(t)}},[])};export{E as formatted,k as previewSettings,v as seedSettings,b as seedText,F as usePreviewTexts};
