import{useEffect as x,useId as L,useState as b}from"react";import{fetchOne as B}from"@moodle/lms/core/ajax";import{ColourInput as S,contrastRatio as D,showPreview as P}from"@moodle/lms/theme_flexium/home/Background";import{Fragment as W,jsx as o,jsxs as s}from"react/jsx-runtime";/*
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
 * Help button wand (edit mode, site administrators): shows or hides Moodle's "?" footer button, at the bottom right of
 * every page, and sets its background and icon colours, with a live preview. Next to the button itself.
 *
 * Shown or hidden is the footer setting "Moodle's footer button": the footer editor hears about saved changes through
 * the "flexium:moodlebutton" event, so it does not save the old value back.
 *
 * @module     theme_flexium/margins/HelpButtonWand
 * @copyright  2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const R="#ced4da",U="#1d2125",E=({background:l,colour:c})=>{const u=(l?`background-color: ${l} !important; `:"")+(c?`color: ${c} !important; `:"");return u?`#page-footer .btn-footer-popover { ${u}}`:""},A=l=>document.body.classList.toggle("flexium-nomoodlefooter",!l);function H({show:l,background:c,colour:u,strings:p}){const a=L(),t=(e,_="")=>(p[e]??e).replace("{$a}",_),h={show:l,background:c,colour:u},[y,N]=b(h),[n,d]=b(h),[f,k]=b(!1),[i,r]=b("idle"),m=JSON.stringify(y)!==JSON.stringify(n),g=E(n);x(()=>{if(g!==E(h))return P("flexium-helpbutton-preview","theme-flexium-helpbutton",g)},[g]),x(()=>{A(n.show)},[n.show]),x(()=>{const e=_=>{const{show:C}=_.detail;N(w=>({...w,show:C})),d(w=>({...w,show:C}))};return document.addEventListener("flexium:moodlebutton",e),()=>document.removeEventListener("flexium:moodlebutton",e)},[]);const v=e=>{d({...n,...e}),r("idle")},O=()=>{r("saving"),B({methodname:"theme_flexium_save_help_button",args:n}).then(e=>(N(e),d(e),r("saved"),document.dispatchEvent(new CustomEvent("flexium:moodlebutton",{detail:{show:e.show}})),e)).catch(()=>r("error"))},$=D(n.colour||U,n.background||R),F=f&&s("section",{id:`${a}-panel`,className:"flexium-marginspanel flexium-marginspanel--helpbutton","aria-labelledby":`${a}-title`,children:[s("div",{className:"flexium-marginspanel__header",children:[s("h2",{id:`${a}-title`,className:"h6 m-0",children:[o("i",{className:"fa fa-circle-question me-2","aria-hidden":"true"}),t("helpbutton_title")]}),o("button",{type:"button",className:"btn-close","aria-label":t("editor_closepanel"),onClick:()=>k(!1)})]}),o("p",{className:"flexium-marginspanel__help",children:t("helpbutton_help")}),s("div",{className:"form-check form-switch mb-2",children:[o("input",{id:`${a}-show`,type:"checkbox",role:"switch",className:"form-check-input",checked:n.show,onChange:e=>v({show:e.target.checked})}),o("label",{htmlFor:`${a}-show`,className:"form-check-label",children:t("helpbutton_show")})]}),o("label",{htmlFor:`${a}-background`,className:"flexium-marginspanel__label d-block",children:t("helpbutton_background")}),o(S,{id:`${a}-background`,value:n.background,onChange:e=>v({background:e}),strings:p}),o("label",{htmlFor:`${a}-colour`,className:"flexium-marginspanel__label d-block mt-2",children:t("helpbutton_colour")}),o(S,{id:`${a}-colour`,value:n.colour,onChange:e=>v({colour:e}),strings:p}),$<3&&o("div",{className:"alert alert-warning py-2 px-3 mt-2 mb-0 small",role:"alert",children:t("helpbutton_contrast",$.toFixed(1))}),s("div",{className:"flexium-marginspanel__actions",children:[s("span",{role:"status",className:"flexium-marginspanel__status",children:[i==="saving"&&t("editor_saving"),i==="saved"&&!m&&t("editor_saved"),i==="error"&&t("editor_error"),i!=="saving"&&m&&t("editor_unsaved")]}),o("button",{type:"button",className:"btn btn-sm btn-outline-secondary",disabled:!m||i==="saving",onClick:()=>{d(y),r("idle")},children:t("editor_reset")}),o("button",{type:"button",className:"btn btn-sm btn-primary",disabled:!m||i==="saving",onClick:O,children:t("editor_save")})]})]});return s(W,{children:[o("button",{type:"button",className:"btn btn-primary btn-sm flexium-marginswand flexium-marginswand--helpbutton","aria-expanded":f,"aria-controls":`${a}-panel`,title:t("helpbutton_title"),"aria-label":t("helpbutton_title"),onClick:()=>k(!f),children:o("i",{className:"fa fa-wand-magic-sparkles","aria-hidden":"true"})}),F]})}export{H as default};
