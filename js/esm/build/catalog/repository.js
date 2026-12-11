import{fetchMany as _,fetchOne as n}from"@moodle/lms/core/ajax";import f from"@moodle/lms/core/config";import{dayToTimestamp as d}from"./utils";/*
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
 * Data access for the course catalogue: the only module that calls web services.
 *
 * @module     theme_flexium/catalog/repository
 * @copyright  2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const c=()=>!document.body.classList.contains("notloggedin"),x=async(e,t,a,o)=>{const[r,s,m,l]=await _([{methodname:"theme_flexium_save_filter_layout",args:{layout:e}},{methodname:"theme_flexium_save_card_layout",args:{...t}},{methodname:"theme_flexium_save_catalog_options",args:{...a}},{methodname:"theme_flexium_save_catalog_features",args:{features:Object.entries(o).map(([i,p])=>({name:i,value:p}))}}]),g={};return l.forEach(i=>{g[i.name]=i.value}),[r,s,m,g]},u=async(e,t)=>{if(t.maxbytes>0&&e.size>t.maxbytes)throw new Error(`${e.name}: > ${Math.round(t.maxbytes/1048576)} MB`);const a=new FormData;a.append("repo_upload_file",e),a.append("repo_id",String(t.repoid)),a.append("itemid",String(t.draftitemid)),a.append("ctx_id",String(t.contextid)),a.append("sesskey",f.sesskey),a.append("savepath","/"),a.append("title",e.name),a.append("overwrite","1"),[".jpg",".jpeg",".png",".gif",".webp",".svg"].forEach(s=>a.append("accepted_types[]",s));const o=await fetch(t.url,{method:"POST",body:a,credentials:"same-origin"}),r=await o.json();if(r.error||!r.file)throw new Error(r.error??o.statusText);return r.file},y=async(e,t)=>{const a=await u(e,t);return(await n({methodname:"theme_flexium_save_default_image",args:{draftitemid:t.draftitemid,filename:a}})).url},C=async(e,t)=>{const a=await u(e,t);return n({methodname:"theme_flexium_save_background",args:{draftitemid:t.draftitemid,filename:a}})},b=e=>n({methodname:"theme_flexium_delete_background",args:{key:e}}),P=e=>n({methodname:"theme_flexium_get_course_preview",args:{courseid:e}},{loginrequired:c()}),k=(e,t)=>n({methodname:"core_course_set_favourite_courses",args:{courses:[{id:e,favourite:t}]}}),F=(e,t)=>n({methodname:"core_user_set_user_preferences",args:{preferences:[{name:e,value:t,userid:0}]}}),I=(e,t,a="")=>{const o=Object.entries(e.selected).filter(([,s])=>s.length>0).map(([s,m])=>({source:s,values:m})),r=()=>n({methodname:"theme_flexium_get_catalog",args:{search:e.search,filters:o,sort:e.sort,page:e.page,perpage:t,quick:e.quick,startfrom:d(e.startfrom),startto:d(e.startto,!0),preview:a}},{loginrequired:c()});return r().catch(async()=>(await new Promise(s=>setTimeout(s,1500)),r()))};export{b as deleteBackground,I as getCatalog,P as getCoursePreview,x as saveCatalogLayout,k as setFavourite,F as setPreference,C as uploadBackground,y as uploadDefaultImage,u as uploadToDraft};
