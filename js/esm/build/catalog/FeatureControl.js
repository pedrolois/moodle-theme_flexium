import{useId as g,useState as b}from"react";import y from"@moodle/lms/theme_flexium/catalog/WidgetList";import h from"@moodle/lms/theme_flexium/home/Background";import{uploadDefaultImage as k}from"./repository";import{str as n}from"./utils";import{jsx as a,jsxs as o}from"react/jsx-runtime";/*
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
 * Control of one optional catalogue feature (switch, select with colour swatches, ordered list or text), generated
 * from the server definition. Used by the side panel of the in-place editor (EditZones).
 *
 * @module     theme_flexium/catalog/FeatureControl
 * @copyright  2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */function _({upload:e,onUploaded:s,strings:r}){const d=g(),[u,i]=b({state:"idle"});if(!e)return a("p",{className:"flexium-feature__help",children:n(r,"image_noupload")});const f=m=>{m&&(i({state:"uploading"}),k(m,e).then(l=>(i({state:"done"}),s(l),l)).catch(l=>i({state:"error",message:l.message})))};return o("div",{className:"flexium-feature__upload",children:[o("label",{htmlFor:d,className:`btn btn-sm btn-outline-primary${u.state==="uploading"?" disabled":""}`,children:[a("i",{className:"fa fa-upload me-1","aria-hidden":"true"}),n(r,u.state==="uploading"?"image_uploading":"image_upload")]}),a("input",{id:d,type:"file",className:"visually-hidden",accept:"image/*",disabled:u.state==="uploading",onChange:m=>{f(m.target.files?.[0]),m.target.value=""}}),o("span",{role:"status",className:"flexium-feature__uploadstatus",children:[u.state==="done"&&n(r,"image_uploaded"),u.state==="error"&&n(r,"image_uploaderror",u.message??"")]})]})}function v({definition:e,value:s,onChange:r,palette:d,strings:u,upload:i,onUploaded:f,onPaletteChange:m}){const l=g(),c=a("p",{id:`${l}-help`,className:"flexium-feature__help",children:e.help});if(e.type==="background")return o("div",{className:"flexium-feature","data-feature":e.key,children:[a("span",{className:"flexium-feature__label",children:e.label}),c,a(h,{value:s,onChange:r,palette:d,label:e.label,strings:u,colour:!0,upload:i,onPaletteChange:m})]});if(e.type==="bool")return o("div",{className:"flexium-feature","data-feature":e.key,children:[o("div",{className:"form-check form-switch",children:[a("input",{id:l,type:"checkbox",role:"switch",className:"form-check-input",checked:s==="1","aria-describedby":`${l}-help`,onChange:p=>r(p.target.checked?"1":"0")}),a("label",{htmlFor:l,className:"form-check-label flexium-feature__label",children:e.label})]}),c]});if(e.type==="list")return o("div",{className:"flexium-feature flexium-feature--wide","data-feature":e.key,children:[a("p",{className:"flexium-feature__label mb-1",children:e.label}),c,a(y,{title:e.label,value:s===""?[]:s.split(","),choices:e.choices,onChange:p=>r(p.join(",")),strings:u})]});if(e.type==="select"){const p=["bannerstyle","defaultimage"].includes(e.key);return o("div",{className:"flexium-feature","data-feature":e.key,children:[a("label",{htmlFor:l,className:"flexium-feature__label",children:e.label}),a("select",{id:l,className:"form-select form-select-sm",value:s,"aria-describedby":`${l}-help`,onChange:t=>r(t.target.value),children:e.choices.map(t=>a("option",{value:t.key,children:t.label},t.key))}),p&&a("div",{className:"flexium-feature__swatches",children:e.choices.filter(t=>d[t.key]).map(t=>a("button",{type:"button",className:`flexium-feature__swatch${s===t.key?" is-active":""}`,style:{backgroundImage:`url("${d[t.key]}")`},"aria-label":t.label,"aria-pressed":s===t.key,onClick:()=>r(t.key)},t.key))}),e.key==="defaultimage"&&f&&a(_,{upload:i??null,onUploaded:f,strings:u}),c]})}return o("div",{className:"flexium-feature","data-feature":e.key,children:[a("label",{htmlFor:l,className:"flexium-feature__label",children:e.label}),a("input",{id:l,type:"text",className:"form-control form-control-sm",value:s,maxLength:255,"aria-describedby":`${l}-help`,onChange:p=>r(p.target.value)}),c]})}export{v as default};
