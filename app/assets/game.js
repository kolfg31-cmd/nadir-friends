var NadirFirebase=(()=>{var st=Object.defineProperty;var xi=Object.getOwnPropertyDescriptor;var Fi=Object.getOwnPropertyNames;var Vi=Object.prototype.hasOwnProperty;var Hi=(n,e)=>{for(var t in e)st(n,t,{get:e[t],enumerable:!0})},Wi=(n,e,t,i)=>{if(e&&typeof e=="object"||typeof e=="function")for(let r of Fi(e))!Vi.call(n,r)&&r!==t&&st(n,r,{get:()=>e[r],enumerable:!(i=xi(e,r))||i.enumerable});return n};var Bi=n=>Wi(st({},"__esModule",{value:!0}),n);var Do={};Hi(Do,{browserLocalPersistence:()=>an,connectAuthEmulator:()=>Zt,createUserWithEmailAndPassword:()=>nn,getApps:()=>Bn,indexedDBLocalPersistence:()=>cn,initializeApp:()=>Wn,initializeAuth:()=>Qt,sendEmailVerification:()=>sn,sendPasswordResetEmail:()=>tn,signInWithCustomToken:()=>en,signInWithEmailAndPassword:()=>rn,signOut:()=>on});/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ln=()=>{};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var hn=function(n){let e=[],t=0;for(let i=0;i<n.length;i++){let r=n.charCodeAt(i);r<128?e[t++]=r:r<2048?(e[t++]=r>>6|192,e[t++]=r&63|128):(r&64512)===55296&&i+1<n.length&&(n.charCodeAt(i+1)&64512)===56320?(r=65536+((r&1023)<<10)+(n.charCodeAt(++i)&1023),e[t++]=r>>18|240,e[t++]=r>>12&63|128,e[t++]=r>>6&63|128,e[t++]=r&63|128):(e[t++]=r>>12|224,e[t++]=r>>6&63|128,e[t++]=r&63|128)}return e},$i=function(n){let e=[],t=0,i=0;for(;t<n.length;){let r=n[t++];if(r<128)e[i++]=String.fromCharCode(r);else if(r>191&&r<224){let s=n[t++];e[i++]=String.fromCharCode((r&31)<<6|s&63)}else if(r>239&&r<365){let s=n[t++],o=n[t++],c=n[t++],a=((r&7)<<18|(s&63)<<12|(o&63)<<6|c&63)-65536;e[i++]=String.fromCharCode(55296+(a>>10)),e[i++]=String.fromCharCode(56320+(a&1023))}else{let s=n[t++],o=n[t++];e[i++]=String.fromCharCode((r&15)<<12|(s&63)<<6|o&63)}}return e.join("")},fn={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(n,e){if(!Array.isArray(n))throw Error("encodeByteArray takes an array as a parameter");this.init_();let t=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,i=[];for(let r=0;r<n.length;r+=3){let s=n[r],o=r+1<n.length,c=o?n[r+1]:0,a=r+2<n.length,l=a?n[r+2]:0,d=s>>2,f=(s&3)<<4|c>>4,m=(c&15)<<2|l>>6,_=l&63;a||(_=64,o||(m=64)),i.push(t[d],t[f],t[m],t[_])}return i.join("")},encodeString(n,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(n):this.encodeByteArray(hn(n),e)},decodeString(n,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(n):$i(this.decodeStringToByteArray(n,e))},decodeStringToByteArray(n,e){this.init_();let t=e?this.charToByteMapWebSafe_:this.charToByteMap_,i=[];for(let r=0;r<n.length;){let s=t[n.charAt(r++)],c=r<n.length?t[n.charAt(r)]:0;++r;let l=r<n.length?t[n.charAt(r)]:64;++r;let f=r<n.length?t[n.charAt(r)]:64;if(++r,s==null||c==null||l==null||f==null)throw new ct;let m=s<<2|c>>4;if(i.push(m),l!==64){let _=c<<4&240|l>>2;if(i.push(_),f!==64){let h=l<<6&192|f;i.push(h)}}}return i},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let n=0;n<this.ENCODED_VALS.length;n++)this.byteToCharMap_[n]=this.ENCODED_VALS.charAt(n),this.charToByteMap_[this.byteToCharMap_[n]]=n,this.byteToCharMapWebSafe_[n]=this.ENCODED_VALS_WEBSAFE.charAt(n),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[n]]=n,n>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(n)]=n,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(n)]=n)}}},ct=class extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}},zi=function(n){let e=hn(n);return fn.encodeByteArray(e,!0)},ut=function(n){return zi(n).replace(/\./g,"")},Se=function(n){try{return fn.decodeString(n,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ji(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var qi=()=>ji().__FIREBASE_DEFAULTS__,Gi=()=>{if(typeof process>"u"||typeof process.env>"u")return;let n=process.env.__FIREBASE_DEFAULTS__;if(n)return JSON.parse(n)},Ki=/^(?:(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)*localhost|127\.0\.0\.1|\[::1\]|::1)$/i,Ji=/^(?:(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)*localhost|127\.0\.0\.1|\[::1\]):(\d{1,5})$/i,un=new Set;function ot(n){un.has(n)||(un.add(n),console.warn(`[@firebase/util] ${n}`))}function Yi(n){if(typeof n!="string")return!1;let e=Ji.exec(n);if(!e)return!1;let t=Number(e[1]);return t>=1&&t<=65535}function Xi(n){if(!n||typeof n!="object"||Array.isArray(n))return;let e=n;if("forceEnvironment"in e&&(ot("Ignoring `forceEnvironment` in the __FIREBASE_DEFAULTS__ cookie."),delete e.forceEnvironment),"emulatorHosts"in e){let t=typeof location<"u"&&location?location.hostname:document.location?.hostname;if(!t||!Ki.test(t))ot(`Ignoring \`emulatorHosts\` in the __FIREBASE_DEFAULTS__ cookie because '${t||"unknown"}' is not a loopback address, so the SDK will connect to production services. Call connect*Emulator() to use the emulators here.`),delete e.emulatorHosts;else if(!e.emulatorHosts||typeof e.emulatorHosts!="object"||Array.isArray(e.emulatorHosts))delete e.emulatorHosts;else{for(let i of Object.keys(e.emulatorHosts)){let r=e.emulatorHosts[i];Yi(r)||(ot(`Ignoring \`emulatorHosts.${i}\` in the __FIREBASE_DEFAULTS__ cookie because '${String(r)}' is not a loopback host, so '${i}' will connect to production. Call connect*Emulator() to use an emulator on another host.`),delete e.emulatorHosts[i])}Object.keys(e.emulatorHosts).length===0&&delete e.emulatorHosts}}return Object.keys(e).length>0?e:void 0}var Qi=()=>{if(typeof document>"u")return;let n;try{n=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}let e=n&&Se(n[1]);return e?Xi(JSON.parse(e)):void 0},pn=()=>{try{return ln()||qi()||Gi()||Qi()}catch(n){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${n}`);return}};var mn=()=>pn()?.config,gn=n=>pn()?.[`_${n}`];/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Y=class{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((e,t)=>{this.resolve=e,this.reject=t})}wrapCallback(e){return(t,i)=>{t?this.reject(t):this.resolve(i),typeof e=="function"&&(this.promise.catch(()=>{}),e.length===1?e(t):e(t,i))}}};/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function y(){return typeof navigator<"u"&&typeof navigator.userAgent=="string"?navigator.userAgent:""}function _n(){return typeof window<"u"&&!!(window.cordova||window.phonegap||window.PhoneGap)&&/ios|iphone|ipod|ipad|android|blackberry|iemobile/i.test(y())}function In(){return typeof navigator<"u"&&navigator.userAgent==="Cloudflare-Workers"}function En(){let n=typeof chrome=="object"?chrome.runtime:typeof browser=="object"?browser.runtime:void 0;return typeof n=="object"&&n.id!==void 0}function yn(){return typeof navigator=="object"&&navigator.product==="ReactNative"}function wn(){let n=y();return n.indexOf("MSIE ")>=0||n.indexOf("Trident/")>=0}function Tn(){try{return typeof indexedDB=="object"}catch{return!1}}function vn(){return new Promise((n,e)=>{try{let t=!0,i="validate-browser-context-for-indexeddb-analytics-module",r=self.indexedDB.open(i);r.onsuccess=()=>{r.result.close(),t||self.indexedDB.deleteDatabase(i),n(!0)},r.onupgradeneeded=()=>{t=!1},r.onerror=()=>{e(r.error?.message||"")}}catch(t){e(t)}})}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Zi="FirebaseError",w=class n extends Error{constructor(e,t,i){super(t),this.code=e,this.customData=i,this.name=Zi,Object.setPrototypeOf(this,n.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,k.prototype.create)}},k=class{constructor(e,t,i){this.service=e,this.serviceName=t,this.errors=i}create(e,...t){let i=t[0]||{},r=`${this.service}/${e}`,s=this.errors[e],o=s?er(s,i):"Error",c=`${this.serviceName}: ${o} (${r}).`;return new w(r,c,i)}};function er(n,e){try{let t=0,i="";for(;t<n.length;){let r=n.indexOf("{$",t);if(r===-1){i+=n.substring(t);break}let s=n.indexOf("}",r+2);if(s===-1){i+=n.substring(t);break}let o=n.substring(r+2,s),c=e[o];i+=n.substring(t,r)+(c!=null?String(c):`<${o}?>`),t=s+1}return i}catch{return n}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function M(n,e){if(n===e)return!0;let t=Object.keys(n),i=Object.keys(e);for(let r of t){if(!i.includes(r))return!1;let s=n[r],o=e[r];if(dn(s)&&dn(o)){if(!M(s,o))return!1}else if(s!==o)return!1}for(let r of i)if(!t.includes(r))return!1;return!0}function dn(n){return n!==null&&typeof n=="object"}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Pe(n){let e=[];for(let[t,i]of Object.entries(n))Array.isArray(i)?i.forEach(r=>{e.push(encodeURIComponent(t)+"="+encodeURIComponent(r))}):e.push(encodeURIComponent(t)+"="+encodeURIComponent(i));return e.length?"&"+e.join("&"):""}function X(n){let e={};return n.replace(/^\?/,"").split("&").forEach(i=>{if(i){let[r,s]=i.split("=");e[decodeURIComponent(r)]=decodeURIComponent(s)}}),e}function Q(n){let e=n.indexOf("?");if(!e)return"";let t=n.indexOf("#",e);return n.substring(e,t>0?t:void 0)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function bn(n,e){let t=new lt(n,e);return t.subscribe.bind(t)}var lt=class{constructor(e,t){this.observers=[],this.unsubscribes=[],this.observerCount=0,this.task=Promise.resolve(),this.finalized=!1,this.onNoObservers=t,this.task.then(()=>{e(this)}).catch(i=>{this.error(i)})}next(e){this.forEachObserver(t=>{t.next(e)})}error(e){this.forEachObserver(t=>{t.error(e)}),this.close(e)}complete(){this.forEachObserver(e=>{e.complete()}),this.close()}subscribe(e,t,i){let r;if(e===void 0&&t===void 0&&i===void 0)throw new Error("Missing Observer.");tr(e,["next","error","complete"])?r=e:r={next:e,error:t,complete:i},r.next===void 0&&(r.next=at),r.error===void 0&&(r.error=at),r.complete===void 0&&(r.complete=at);let s=this.unsubscribeOne.bind(this,this.observers.length);return this.finalized&&this.task.then(()=>{try{this.finalError?r.error(this.finalError):r.complete()}catch{}}),this.observers.push(r),s}unsubscribeOne(e){this.observers===void 0||this.observers[e]===void 0||(delete this.observers[e],this.observerCount-=1,this.observerCount===0&&this.onNoObservers!==void 0&&this.onNoObservers(this))}forEachObserver(e){if(!this.finalized)for(let t=0;t<this.observers.length;t++)this.sendOne(t,e)}sendOne(e,t){this.task.then(()=>{if(this.observers!==void 0&&this.observers[e]!==void 0)try{t(this.observers[e])}catch(i){typeof console<"u"&&console.error&&console.error(i)}})}close(e){this.finalized||(this.finalized=!0,e!==void 0&&(this.finalError=e),this.task.then(()=>{this.observers=void 0,this.onNoObservers=void 0}))}};function tr(n,e){if(typeof n!="object"||n===null)return!1;for(let t of e)if(t in n&&typeof n[t]=="function")return!0;return!1}function at(){}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var xo=14400*1e3;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function O(n){return n&&n._delegate?n._delegate:n}/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Re(n){try{return(n.startsWith("http://")||n.startsWith("https://")?new URL(n).hostname:n).endsWith(".cloudworkstations.dev")}catch{return!1}}async function An(n){return(await fetch(n,{credentials:"include"})).ok}/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var A=class{constructor(e,t,i){this.name=e,this.instanceFactory=t,this.type=i,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}};/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var H="[DEFAULT]";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var dt=class{constructor(e,t){this.name=e,this.container=t,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){let t=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(t)){let i=new Y;if(this.instancesDeferred.set(t,i),this.isInitialized(t)||this.shouldAutoInitialize())try{let r=this.getOrInitializeService({instanceIdentifier:t});r&&i.resolve(r)}catch{}}return this.instancesDeferred.get(t).promise}getImmediate(e){let t=this.normalizeInstanceIdentifier(e?.identifier),i=e?.optional??!1;if(this.isInitialized(t)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:t})}catch(r){if(i)return null;throw r}else{if(i)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(ir(e))try{this.getOrInitializeService({instanceIdentifier:H})}catch{}for(let[t,i]of this.instancesDeferred.entries()){let r=this.normalizeInstanceIdentifier(t);try{let s=this.getOrInitializeService({instanceIdentifier:r});i.resolve(s)}catch{}}}}clearInstance(e=H){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){let e=Array.from(this.instances.values());await Promise.all([...e.filter(t=>"INTERNAL"in t).map(t=>t.INTERNAL.delete()),...e.filter(t=>"_delete"in t).map(t=>t._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=H){return this.instances.has(e)}getOptions(e=H){return this.instancesOptions.get(e)||{}}initialize(e={}){let{options:t={}}=e,i=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(i))throw Error(`${this.name}(${i}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);let r=this.getOrInitializeService({instanceIdentifier:i,options:t});for(let[s,o]of this.instancesDeferred.entries()){let c=this.normalizeInstanceIdentifier(s);i===c&&o.resolve(r)}return r}onInit(e,t){let i=this.normalizeInstanceIdentifier(t),r=this.onInitCallbacks.get(i)??new Set;r.add(e),this.onInitCallbacks.set(i,r);let s=this.instances.get(i);return s&&e(s,i),()=>{r.delete(e)}}invokeOnInitCallbacks(e,t){let i=this.onInitCallbacks.get(t);if(i)for(let r of i)try{r(e,t)}catch{}}getOrInitializeService({instanceIdentifier:e,options:t={}}){let i=this.instances.get(e);if(!i&&this.component&&(i=this.component.instanceFactory(this.container,{instanceIdentifier:nr(e),options:t}),this.instances.set(e,i),this.instancesOptions.set(e,t),this.invokeOnInitCallbacks(i,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,i)}catch{}return i||null}normalizeInstanceIdentifier(e=H){return this.component?this.component.multipleInstances?e:H:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}};function nr(n){return n===H?void 0:n}function ir(n){return n.instantiationMode==="EAGER"}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ce=class{constructor(e){this.name=e,this.providers=new Map}addComponent(e){let t=this.getProvider(e.name);if(t.isComponentSet())throw new Error(`Component ${e.name} has already been registered with ${this.name}`);t.setComponent(e)}addOrOverwriteComponent(e){this.getProvider(e.name).isComponentSet()&&this.providers.delete(e.name),this.addComponent(e)}getProvider(e){if(this.providers.has(e))return this.providers.get(e);let t=new dt(e,this);return this.providers.set(e,t),t}getProviders(){return Array.from(this.providers.values())}};/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Sn;(function(n){n.LAZY="LAZY",n.EAGER="EAGER",n.EXPLICIT="EXPLICIT"})(Sn||(Sn={}));var Pn;(function(n){n.PUBLIC="PUBLIC",n.PRIVATE="PRIVATE",n.VERSION="VERSION"})(Pn||(Pn={}));/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var rr=[],p;(function(n){n[n.DEBUG=0]="DEBUG",n[n.VERBOSE=1]="VERBOSE",n[n.INFO=2]="INFO",n[n.WARN=3]="WARN",n[n.ERROR=4]="ERROR",n[n.SILENT=5]="SILENT"})(p||(p={}));var sr={debug:p.DEBUG,verbose:p.VERBOSE,info:p.INFO,warn:p.WARN,error:p.ERROR,silent:p.SILENT},or=p.INFO,ar={[p.DEBUG]:"log",[p.VERBOSE]:"log",[p.INFO]:"info",[p.WARN]:"warn",[p.ERROR]:"error"},cr=(n,e,...t)=>{if(e<n.logLevel)return;let i=new Date().toISOString(),r=ar[e];if(r)console[r](`[${i}]  ${n.name}:`,...t);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)},Z=class{constructor(e){this.name=e,this._logLevel=or,this._logHandler=cr,this._userLogHandler=null,rr.push(this)}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in p))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?sr[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,p.DEBUG,...e),this._logHandler(this,p.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,p.VERBOSE,...e),this._logHandler(this,p.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,p.INFO,...e),this._logHandler(this,p.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,p.WARN,...e),this._logHandler(this,p.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,p.ERROR,...e),this._logHandler(this,p.ERROR,...e)}};var lr=(n,e)=>e.some(t=>n instanceof t),Rn,Cn;function ur(){return Rn||(Rn=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function dr(){return Cn||(Cn=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}var kn=new WeakMap,ft=new WeakMap,On=new WeakMap,ht=new WeakMap,mt=new WeakMap;function hr(n){let e=new Promise((t,i)=>{let r=()=>{n.removeEventListener("success",s),n.removeEventListener("error",o)},s=()=>{t(S(n.result)),r()},o=()=>{i(n.error),r()};n.addEventListener("success",s),n.addEventListener("error",o)});return e.then(t=>{t instanceof IDBCursor&&kn.set(t,n)}).catch(()=>{}),mt.set(e,n),e}function fr(n){if(ft.has(n))return;let e=new Promise((t,i)=>{let r=()=>{n.removeEventListener("complete",s),n.removeEventListener("error",o),n.removeEventListener("abort",o)},s=()=>{t(),r()},o=()=>{i(n.error||new DOMException("AbortError","AbortError")),r()};n.addEventListener("complete",s),n.addEventListener("error",o),n.addEventListener("abort",o)});ft.set(n,e)}var pt={get(n,e,t){if(n instanceof IDBTransaction){if(e==="done")return ft.get(n);if(e==="objectStoreNames")return n.objectStoreNames||On.get(n);if(e==="store")return t.objectStoreNames[1]?void 0:t.objectStore(t.objectStoreNames[0])}return S(n[e])},set(n,e,t){return n[e]=t,!0},has(n,e){return n instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in n}};function Nn(n){pt=n(pt)}function pr(n){return n===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...t){let i=n.call(ke(this),e,...t);return On.set(i,e.sort?e.sort():[e]),S(i)}:dr().includes(n)?function(...e){return n.apply(ke(this),e),S(kn.get(this))}:function(...e){return S(n.apply(ke(this),e))}}function mr(n){return typeof n=="function"?pr(n):(n instanceof IDBTransaction&&fr(n),lr(n,ur())?new Proxy(n,pt):n)}function S(n){if(n instanceof IDBRequest)return hr(n);if(ht.has(n))return ht.get(n);let e=mr(n);return e!==n&&(ht.set(n,e),mt.set(e,n)),e}var ke=n=>mt.get(n);function Ln(n,e,{blocked:t,upgrade:i,blocking:r,terminated:s}={}){let o=indexedDB.open(n,e),c=S(o);return i&&o.addEventListener("upgradeneeded",a=>{i(S(o.result),a.oldVersion,a.newVersion,S(o.transaction),a)}),t&&o.addEventListener("blocked",a=>t(a.oldVersion,a.newVersion,a)),c.then(a=>{s&&a.addEventListener("close",()=>s()),r&&a.addEventListener("versionchange",l=>r(l.oldVersion,l.newVersion,l))}).catch(()=>{}),c}var gr=["get","getKey","getAll","getAllKeys","count"],_r=["put","add","delete","clear"],gt=new Map;function Dn(n,e){if(!(n instanceof IDBDatabase&&!(e in n)&&typeof e=="string"))return;if(gt.get(e))return gt.get(e);let t=e.replace(/FromIndex$/,""),i=e!==t,r=_r.includes(t);if(!(t in(i?IDBIndex:IDBObjectStore).prototype)||!(r||gr.includes(t)))return;let s=async function(o,...c){let a=this.transaction(o,r?"readwrite":"readonly"),l=a.store;return i&&(l=l.index(c.shift())),(await Promise.all([l[t](...c),r&&a.done]))[0]};return gt.set(e,s),s}Nn(n=>({...n,get:(e,t,i)=>Dn(e,t)||n.get(e,t,i),has:(e,t)=>!!Dn(e,t)||n.has(e,t)}));/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var It=class{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(t=>{if(Ir(t)){let i=t.getImmediate();return`${i.library}/${i.version}`}else return null}).filter(t=>t).join(" ")}};function Ir(n){return n.getComponent()?.type==="VERSION"}var Et="@firebase/app",Mn="0.16.8";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var P=new Z("@firebase/app"),Er="@firebase/app-compat",yr="@firebase/analytics-compat",wr="@firebase/analytics",Tr="@firebase/app-check-compat",vr="@firebase/app-check",br="@firebase/auth",Ar="@firebase/auth-compat",Sr="@firebase/crashlytics",Pr="@firebase/database",Rr="@firebase/data-connect",Cr="@firebase/database-compat",kr="@firebase/functions",Or="@firebase/functions-compat",Nr="@firebase/installations",Dr="@firebase/installations-compat",Lr="@firebase/messaging",Mr="@firebase/messaging-compat",Ur="@firebase/performance",xr="@firebase/performance-compat",Fr="@firebase/remote-config",Vr="@firebase/remote-config-compat",Hr="@firebase/storage",Wr="@firebase/storage-compat",Br="@firebase/firestore",$r="@firebase/ai",zr="@firebase/firestore-compat",jr="firebase",qr="13.5.0";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Gr="[DEFAULT]",Kr={[Et]:"fire-core",[Er]:"fire-core-compat",[wr]:"fire-analytics",[yr]:"fire-analytics-compat",[vr]:"fire-app-check",[Tr]:"fire-app-check-compat",[br]:"fire-auth",[Ar]:"fire-auth-compat",[Sr]:"fire-cls",[Pr]:"fire-rtdb",[Rr]:"fire-data-connect",[Cr]:"fire-rtdb-compat",[kr]:"fire-fn",[Or]:"fire-fn-compat",[Nr]:"fire-iid",[Dr]:"fire-iid-compat",[Lr]:"fire-fcm",[Mr]:"fire-fcm-compat",[Ur]:"fire-perf",[xr]:"fire-perf-compat",[Fr]:"fire-rc",[Vr]:"fire-rc-compat",[Hr]:"fire-gcs",[Wr]:"fire-gcs-compat",[Br]:"fire-fst",[zr]:"fire-fst-compat",[$r]:"fire-vertex","fire-js":"fire-js",[jr]:"fire-js-all"};/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ne=new Map,Jr=new Map,yt=new Map;function Un(n,e){try{n.container.addComponent(e)}catch(t){P.debug(`Component ${e.name} failed to register with FirebaseApp ${n.name}`,t)}}function ee(n){let e=n.name;if(yt.has(e))return P.debug(`There were multiple attempts to register component ${e}.`),!1;yt.set(e,n);for(let t of Ne.values())Un(t,n);for(let t of Jr.values())Un(t,n);return!0}function Hn(n,e){let t=n.container.getProvider("heartbeat").getImmediate({optional:!0});return t&&t.triggerHeartbeat(),n.container.getProvider(e)}function T(n){return n==null?!1:n.settings!==void 0}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Yr={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different {$mismatchedParam}. Existing: '{$oldValue}'. New: '{$newValue}'.","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},U=new k("app","Firebase",Yr);/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var wt=class{constructor(e,t,i){this._isDeleted=!1,this._options={...e},this._config={...t},this._name=t.name,this._automaticDataCollectionEnabled=t.automaticDataCollectionEnabled,this._container=i,this.container.addComponent(new A("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw U.create("app-deleted",{appName:this._name})}};/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var De=qr;function Wn(n,e={}){let t=n;typeof e!="object"&&(e={name:e});let i={name:Gr,automaticDataCollectionEnabled:!0,...e},r=i.name;if(typeof r!="string"||!r)throw U.create("bad-app-name",{appName:String(r)});if(t||(t=mn()),!t)throw U.create("no-options");let s=Ne.get(r);if(s)if(M(t,s.options)){if(M(i,s.config))return s;throw U.create("duplicate-app",{appName:r,mismatchedParam:"config",oldValue:JSON.stringify(s.config),newValue:JSON.stringify(i)})}else throw U.create("duplicate-app",{appName:r,mismatchedParam:"options",oldValue:JSON.stringify(s.options),newValue:JSON.stringify(t)});let o=new Ce(r);for(let a of yt.values())o.addComponent(a);let c=new wt(t,i,o);return Ne.set(r,c),c}function Bn(){return Array.from(Ne.values())}function x(n,e,t){let i=Kr[n]??n;t&&(i+=`-${t}`);let r=i.match(/\s|\//),s=e.match(/\s|\//);if(r||s){let o=[`Unable to register library "${i}" with version "${e}":`];r&&o.push(`library name "${i}" contains illegal characters (whitespace or "/")`),r&&s&&o.push("and"),s&&o.push(`version name "${e}" contains illegal characters (whitespace or "/")`),P.warn(o.join(" "));return}ee(new A(`${i}-version`,()=>({library:i,version:e}),"VERSION"))}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Xr="firebase-heartbeat-database",Qr=1,se="firebase-heartbeat-store",_t=null;function $n(){return _t||(_t=Ln(Xr,Qr,{upgrade:(n,e)=>{switch(e){case 0:try{n.createObjectStore(se)}catch(t){console.warn(t)}}}}).catch(n=>{throw U.create("idb-open",{originalErrorMessage:n.message})})),_t}async function Zr(n){try{let t=(await $n()).transaction(se),i=await t.objectStore(se).get(zn(n));return await t.done,i}catch(e){if(e instanceof w)P.warn(e.message);else{let t=U.create("idb-get",{originalErrorMessage:e?.message});P.warn(t.message)}}}async function xn(n,e){try{let i=(await $n()).transaction(se,"readwrite");await i.objectStore(se).put(e,zn(n)),await i.done}catch(t){if(t instanceof w)P.warn(t.message);else{let i=U.create("idb-set",{originalErrorMessage:t?.message});P.warn(i.message)}}}function zn(n){return`${n.name}!${n.options.appId}`}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var es=1024,ts=30,Tt=class{constructor(e){this.container=e,this._heartbeatsCache=null;let t=this.container.getProvider("app").getImmediate();this._storage=new vt(t),this._heartbeatsCachePromise=this._storage.read().then(i=>(this._heartbeatsCache=i,i))}async triggerHeartbeat(){try{let t=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),i=Fn();if(this._heartbeatsCache?.heartbeats==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,this._heartbeatsCache?.heartbeats==null)||this._heartbeatsCache.lastSentHeartbeatDate===i||this._heartbeatsCache.heartbeats.some(r=>r.date===i))return;if(this._heartbeatsCache.heartbeats.push({date:i,agent:t}),this._heartbeatsCache.heartbeats.length>ts){let r=is(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(r,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(e){P.warn(e)}}async getHeartbeatsHeader(){try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,this._heartbeatsCache?.heartbeats==null||this._heartbeatsCache.heartbeats.length===0)return"";let e=Fn(),{heartbeatsToSend:t,unsentEntries:i}=ns(this._heartbeatsCache.heartbeats),r=ut(JSON.stringify({version:2,heartbeats:t}));return this._heartbeatsCache.lastSentHeartbeatDate=e,i.length>0?(this._heartbeatsCache.heartbeats=i,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),r}catch(e){return P.warn(e),""}}};function Fn(){return new Date().toISOString().substring(0,10)}function ns(n,e=es){let t=[],i=n.slice();for(let r of n){let s=t.find(o=>o.agent===r.agent);if(s){if(s.dates.push(r.date),Vn(t)>e){s.dates.pop();break}}else if(t.push({agent:r.agent,dates:[r.date]}),Vn(t)>e){t.pop();break}i=i.slice(1)}return{heartbeatsToSend:t,unsentEntries:i}}var vt=class{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return Tn()?vn().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){let t=await Zr(this.app);return t?.heartbeats?t:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){if(await this._canUseIndexedDBPromise){let i=await this.read();return xn(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??i.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){if(await this._canUseIndexedDBPromise){let i=await this.read();return xn(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??i.lastSentHeartbeatDate,heartbeats:[...i.heartbeats,...e.heartbeats]})}else return}};function Vn(n){return ut(JSON.stringify({version:2,heartbeats:n})).length}function is(n){if(n.length===0)return-1;let e=0,t=n[0].date;for(let i=1;i<n.length;i++)n[i].date<t&&(t=n[i].date,e=i);return e}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function rs(n){ee(new A("platform-logger",e=>new It(e),"PRIVATE")),ee(new A("heartbeat",e=>new Tt(e),"PRIVATE")),x(Et,Mn,n),x(Et,Mn,"esm2020"),x("fire-js","")}/**
 * @license
 * Copyright 2026 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var bt="firebase-js-sdk-policy",ss=["https://www.googletagmanager.com/gtag/js","https://apis.google.com/js/api.js","https://www.google.com/recaptcha/api.js","https://www.google.com/recaptcha/enterprise.js"],Oe,jn=!1;function qn(n){if(!ss.some(t=>n.startsWith(t)&&(n.length===t.length||n.charAt(t.length)==="?")))throw new TypeError(`Firebase: Refusing to load untrusted script URL: ${n}`);return n}function os(){if(Oe===void 0){Oe=null;let n=typeof window<"u"?window.trustedTypes:void 0;if(n?.createPolicy)try{Oe=n.createPolicy(bt,{createScriptURL:qn})}catch{jn=!0}}return Oe}function Gn(n,e){qn(e);let t=os();if(t){n.src=t.createScriptURL(e);return}try{n.src=e}catch(i){throw jn&&P.error(`Unable to load ${e} because this page requires Trusted Types for scripts but does not allow the "${bt}" Trusted Types policy. To fix this, add "${bt}" to the trusted-types directive of the page's Content-Security-Policy.`),i}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */rs("");var as="firebase",cs="13.5.1";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */x(as,cs,"app");/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function di(){return{"dependent-sdk-initialized-before-auth":"Another Firebase SDK was initialized and is trying to use Auth before Auth is initialized. Please be sure to call `initializeAuth` or `getAuth` before starting any other Firebase SDK."}}var hi=di,fi=new k("auth","Firebase",di());/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var xe=new Z("@firebase/auth");function ce(n,...e){xe.logLevel<=p.WARN&&xe.warn(`Auth (${De}): ${n}`,...e)}function Me(n,...e){xe.logLevel<=p.ERROR&&xe.error(`Auth (${De}): ${n}`,...e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function V(n,...e){throw Kt(n,...e)}function B(n,...e){return Kt(n,...e)}function Fe(n,e,t){let i={...hi(),[e]:t};return new k("auth","Firebase",i).create(e,{appName:n.name})}function D(n){return Fe(n,"operation-not-supported-in-this-environment","Operations that alter the current user are not supported in conjunction with FirebaseServerApp")}function Kt(n,...e){if(typeof n!="string"){let t=e[0],i=[...e.slice(1)];return i[0]&&(i[0].appName=n.name),n._errorFactory.create(t,...i)}return fi.create(n,...e)}function u(n,e,...t){if(!n)throw Kt(e,...t)}function R(n){let e="INTERNAL ASSERTION FAILED: "+n;throw Me(e),new Error(e)}function fe(n,e){n||R(e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ls(){return Kn()==="http:"||Kn()==="https:"}function Kn(){return typeof self<"u"&&self.location?.protocol||null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function us(){return typeof navigator<"u"&&navigator&&"onLine"in navigator&&typeof navigator.onLine=="boolean"&&(ls()||En()||"connection"in navigator)?navigator.onLine:!0}function ds(){if(typeof navigator>"u")return null;let n=navigator;return n.languages&&n.languages[0]||n.language||null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var z=class{constructor(e,t){this.shortDelay=e,this.longDelay=t,fe(t>e,"Short delay should be less than long delay!"),this.isMobile=_n()||yn()}get(){return us()?this.isMobile?this.longDelay:this.shortDelay:Math.min(5e3,this.shortDelay)}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function hs(n,e){fe(n.emulator,"Emulator should always be set here");let{url:t}=n.emulator;return e?`${t}${e.startsWith("/")?e.slice(1):e}`:t}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ve=class{static initialize(e,t,i){this.fetchImpl=e,t&&(this.headersImpl=t),i&&(this.responseImpl=i)}static fetch(){if(this.fetchImpl)return this.fetchImpl;if(typeof self<"u"&&"fetch"in self)return self.fetch;if(typeof globalThis<"u"&&globalThis.fetch)return globalThis.fetch;if(typeof fetch<"u")return fetch;R("Could not find fetch implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static headers(){if(this.headersImpl)return this.headersImpl;if(typeof self<"u"&&"Headers"in self)return self.Headers;if(typeof globalThis<"u"&&globalThis.Headers)return globalThis.Headers;if(typeof Headers<"u")return Headers;R("Could not find Headers implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static response(){if(this.responseImpl)return this.responseImpl;if(typeof self<"u"&&"Response"in self)return self.Response;if(typeof globalThis<"u"&&globalThis.Response)return globalThis.Response;if(typeof Response<"u")return Response;R("Could not find Response implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var fs={CREDENTIAL_MISMATCH:"custom-token-mismatch",MISSING_CUSTOM_TOKEN:"internal-error",INVALID_IDENTIFIER:"invalid-email",MISSING_CONTINUE_URI:"internal-error",INVALID_PASSWORD:"wrong-password",MISSING_PASSWORD:"missing-password",INVALID_LOGIN_CREDENTIALS:"invalid-credential",EMAIL_EXISTS:"email-already-in-use",PASSWORD_LOGIN_DISABLED:"operation-not-allowed",INVALID_IDP_RESPONSE:"invalid-credential",INVALID_PENDING_TOKEN:"invalid-credential",FEDERATED_USER_ID_ALREADY_LINKED:"credential-already-in-use",MISSING_REQ_TYPE:"internal-error",EMAIL_NOT_FOUND:"user-not-found",RESET_PASSWORD_EXCEED_LIMIT:"too-many-requests",EXPIRED_OOB_CODE:"expired-action-code",INVALID_OOB_CODE:"invalid-action-code",MISSING_OOB_CODE:"internal-error",CREDENTIAL_TOO_OLD_LOGIN_AGAIN:"requires-recent-login",INVALID_ID_TOKEN:"invalid-user-token",TOKEN_EXPIRED:"user-token-expired",USER_NOT_FOUND:"user-token-expired",TOO_MANY_ATTEMPTS_TRY_LATER:"too-many-requests",PASSWORD_DOES_NOT_MEET_REQUIREMENTS:"password-does-not-meet-requirements",INVALID_CODE:"invalid-verification-code",INVALID_SESSION_INFO:"invalid-verification-id",INVALID_TEMPORARY_PROOF:"invalid-credential",MISSING_SESSION_INFO:"missing-verification-id",SESSION_EXPIRED:"code-expired",MISSING_ANDROID_PACKAGE_NAME:"missing-android-pkg-name",UNAUTHORIZED_DOMAIN:"unauthorized-continue-uri",INVALID_OAUTH_CLIENT_ID:"invalid-oauth-client-id",ADMIN_ONLY_OPERATION:"admin-restricted-operation",INVALID_MFA_PENDING_CREDENTIAL:"invalid-multi-factor-session",MFA_ENROLLMENT_NOT_FOUND:"multi-factor-info-not-found",MISSING_MFA_ENROLLMENT_ID:"missing-multi-factor-info",MISSING_MFA_PENDING_CREDENTIAL:"missing-multi-factor-session",SECOND_FACTOR_EXISTS:"second-factor-already-in-use",SECOND_FACTOR_LIMIT_EXCEEDED:"maximum-second-factor-count-exceeded",BLOCKING_FUNCTION_ERROR_RESPONSE:"internal-error",RECAPTCHA_NOT_ENABLED:"recaptcha-not-enabled",MISSING_RECAPTCHA_TOKEN:"missing-recaptcha-token",INVALID_RECAPTCHA_TOKEN:"invalid-recaptcha-token",INVALID_RECAPTCHA_ACTION:"invalid-recaptcha-action",MISSING_CLIENT_TYPE:"missing-client-type",MISSING_RECAPTCHA_VERSION:"missing-recaptcha-version",INVALID_RECAPTCHA_VERSION:"invalid-recaptcha-version",INVALID_REQ_TYPE:"invalid-req-type"};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ps=["/v1/accounts:signInWithCustomToken","/v1/accounts:signInWithEmailLink","/v1/accounts:signInWithIdp","/v1/accounts:signInWithPassword","/v1/accounts:signInWithPhoneNumber","/v1/token"],ms=new z(3e4,6e4),pi=new WeakMap;function gs(n){return n instanceof w?pi.get(n):void 0}function g(n,e){return n.tenantId&&!e.tenantId?{...e,tenantId:n.tenantId}:e}async function E(n,e,t,i,r={}){return mi(n,r,async()=>{let s={},o={};i&&(e==="GET"?o=i:s={body:JSON.stringify(i)});let c=Pe({...o,key:n.config.apiKey}).slice(1),a=await n._getAdditionalHeaders();a["Content-Type"]="application/json",n.languageCode&&(a["X-Firebase-Locale"]=n.languageCode);let l={method:e,headers:a,...s};return In()||(l.referrerPolicy="strict-origin-when-cross-origin"),n.emulatorConfig&&Re(n.emulatorConfig.host)&&(l.credentials="include"),Ve.fetch()(await gi(n,n.config.apiHost,t,c),l)})}async function mi(n,e,t){n._canInitEmulator=!1;let i={...fs,...e};try{let r=new Ot(n),s=await Promise.race([t(),r.promise]);r.clearNetworkTimeout();let o=await s.json();if("needConfirmation"in o)throw ae(n,"account-exists-with-different-credential",o);if(s.ok&&!("errorMessage"in o))return o;{let c=s.ok?o.errorMessage:o.error.message,[a,l]=c.split(" : "),d;if(a==="FEDERATED_USER_ID_ALREADY_LINKED")d=ae(n,"credential-already-in-use",o);else if(a==="EMAIL_EXISTS")d=ae(n,"email-already-in-use",o);else if(a==="USER_DISABLED")d=ae(n,"user-disabled",o);else{let f=i[a]||a.toLowerCase().replace(/[_\s]+/g,"-");d=l?Fe(n,f,l):B(n,f)}throw s.ok||pi.set(d,s.status),d}}catch(r){if(r instanceof w)throw r;V(n,"network-request-failed",{message:String(r)})}}async function L(n,e,t,i,r={}){let s=await E(n,e,t,i,r);return"mfaPendingCredential"in s&&V(n,"multi-factor-auth-required",{_serverResponse:s}),s}async function gi(n,e,t,i){let r=`${e}${t}?${i}`,s=n,o=s.config.emulator?hs(n.config,r):`${n.config.apiScheme}://${r}`;return ps.includes(t)&&(await s._persistenceManagerAvailable,s._getPersistenceType()==="COOKIE")?s._getPersistence()._getFinalTarget(o).toString():o}function _s(n){switch(n){case"ENFORCE":return"ENFORCE";case"AUDIT":return"AUDIT";case"OFF":return"OFF";default:return"ENFORCEMENT_STATE_UNSPECIFIED"}}var Ot=class{clearNetworkTimeout(){clearTimeout(this.timer)}constructor(e){this.auth=e,this.timer=null,this.promise=new Promise((t,i)=>{this.timer=setTimeout(()=>i(B(this.auth,"network-request-failed")),ms.get())})}};function ae(n,e,t){let i={appName:n.name};t.email&&(i.email=t.email),t.phoneNumber&&(i.phoneNumber=t.phoneNumber);let r=B(n,e,i);return r.customData._tokenResponse=t,r}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Jn(n){return n!==void 0&&n.enterprise!==void 0}var He=class{constructor(e){if(this.siteKey="",this.recaptchaEnforcementState=[],e.recaptchaKey===void 0)throw new Error("recaptchaKey undefined");this.siteKey=e.recaptchaKey.split("/")[3],this.recaptchaEnforcementState=e.recaptchaEnforcementState}getProviderEnforcementState(e){if(!this.recaptchaEnforcementState||this.recaptchaEnforcementState.length===0)return null;for(let t of this.recaptchaEnforcementState)if(t.provider&&t.provider===e)return _s(t.enforcementState);return null}isProviderEnabled(e){return this.getProviderEnforcementState(e)==="ENFORCE"||this.getProviderEnforcementState(e)==="AUDIT"}isAnyProviderEnabled(){return this.isProviderEnabled("EMAIL_PASSWORD_PROVIDER")||this.isProviderEnabled("PHONE_PROVIDER")}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function _i(n,e){return E(n,"GET","/v2/recaptchaConfig",g(n,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Is(n,e){return E(n,"POST","/v1/accounts:delete",e)}async function We(n,e){return E(n,"POST","/v1/accounts:lookup",e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function le(n){if(n)try{let e=new Date(Number(n));if(!isNaN(e.getTime()))return e.toUTCString()}catch{}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Ii(n,e=!1){let t=O(n),i=await t.getIdToken(e),r=Jt(i);u(r&&r.exp&&r.auth_time&&r.iat,t.auth,"internal-error");let s=typeof r.firebase=="object"?r.firebase:void 0,o=s?.sign_in_provider;return{claims:r,token:i,authTime:le(At(r.auth_time)),issuedAtTime:le(At(r.iat)),expirationTime:le(At(r.exp)),signInProvider:o||null,signInSecondFactor:s?.sign_in_second_factor||null}}function At(n){return Number(n)*1e3}function Jt(n){let[e,t,i]=n.split(".");if(e===void 0||t===void 0||i===void 0)return Me("JWT malformed, contained fewer than 3 sections"),null;try{let r=Se(t);return r?JSON.parse(r):(Me("Failed to decode base64 JWT payload"),null)}catch(r){return Me("Caught error parsing JWT payload as JSON",r?.toString()),null}}function Yn(n){let e=Jt(n);return u(e,"internal-error"),u(typeof e.exp<"u","internal-error"),u(typeof e.iat<"u","internal-error"),Number(e.exp)-Number(e.iat)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function pe(n,e,t=!1){if(t)return e;try{return await e}catch(i){throw Yt(i)&&n.auth.currentUser===n&&await n.auth.signOut(),i}}function Yt(n){return n instanceof w?n.code==="auth/user-disabled"||n.code==="auth/user-token-expired":!1}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Nt=class{constructor(e){this.user=e,this.isRunning=!1,this.timerId=null,this.errorBackoff=3e4,this.runId=0}_start(){this.isRunning||(this.isRunning=!0,this.runId++,this.schedule(this.runId))}_stop(){this.isRunning&&(this.isRunning=!1,this.runId++,this.timerId!==null&&(clearTimeout(this.timerId),this.timerId=null))}getInterval(e){if(e){let t=this.errorBackoff;return this.errorBackoff=Math.min(this.errorBackoff*2,96e4),t}else{this.errorBackoff=3e4;let i=(this.user.stsTokenManager.expirationTime??0)-Date.now()-3e5;return Math.max(0,i)}}schedule(e,t=!1){if(!this.isRunning||e!==this.runId)return;this.timerId!==null&&(clearTimeout(this.timerId),this.timerId=null);let i=this.getInterval(t);this.timerId=setTimeout(async()=>{this.timerId=null,await this.iteration(e)},i)}isRetryableError(e){if(Yt(e))return!1;let t=e?.code;if(t==="auth/network-request-failed"||t==="auth/too-many-requests"||t==="auth/quota-exceeded"||t==="auth/try-again-later")return!0;let i=gs(e);return i!==void 0&&(i===429||i>=500&&i<600)}async iteration(e){if(!(!this.isRunning||e!==this.runId)){try{await this.user.getIdToken(!0)}catch(t){if(!this.isRunning||e!==this.runId)return;this.isRetryableError(t)?this.schedule(e,!0):this._stop();return}this.schedule(e)}}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var me=class{constructor(e,t){this.createdAt=e,this.lastLoginAt=t,this._initializeTime()}_initializeTime(){this.lastSignInTime=le(this.lastLoginAt),this.creationTime=le(this.createdAt)}_copy(e){this.createdAt=e.createdAt,this.lastLoginAt=e.lastLoginAt,this._initializeTime()}toJSON(){return{createdAt:this.createdAt,lastLoginAt:this.lastLoginAt}}};/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Be(n){let e=n.auth,t=await n.getIdToken(),i=await pe(n,We(e,{idToken:t}));u(i?.users.length,e,"internal-error");let r=i.users[0];n._notifyReloadListener(r);let s=r.providerUserInfo?.length?yi(r.providerUserInfo):[],o=Es(n.providerData,s),c=n.isAnonymous,a=!(n.email&&r.passwordHash)&&!o?.length,l=c?a:!1,d={uid:r.localId,displayName:r.displayName||null,photoURL:r.photoUrl||null,email:r.email||null,emailVerified:r.emailVerified||!1,phoneNumber:r.phoneNumber||null,tenantId:r.tenantId||null,providerData:o,metadata:new me(r.createdAt,r.lastLoginAt),isAnonymous:l};Object.assign(n,d)}async function Ei(n){let e=O(n);await Be(e),await e.auth._persistUserIfCurrent(e),e.auth._notifyListenersIfCurrent(e)}function Es(n,e){return[...n.filter(i=>!e.some(r=>r.providerId===i.providerId)),...e]}function yi(n){return n.map(({providerId:e,...t})=>({providerId:e,uid:t.rawId||"",displayName:t.displayName||null,email:t.email||null,phoneNumber:t.phoneNumber||null,photoURL:t.photoUrl||null}))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function ys(n,e){let t=await mi(n,{},async()=>{let i=Pe({grant_type:"refresh_token",refresh_token:e}).slice(1),{tokenApiHost:r,apiKey:s}=n.config,o=await gi(n,r,"/v1/token",`key=${s}`),c=await n._getAdditionalHeaders();c["Content-Type"]="application/x-www-form-urlencoded";let a={method:"POST",headers:c,body:i};return n.emulatorConfig&&Re(n.emulatorConfig.host)&&(a.credentials="include"),Ve.fetch()(o,a)});return{accessToken:t.access_token,expiresIn:t.expires_in,refreshToken:t.refresh_token}}async function ws(n,e){return E(n,"POST","/v2/accounts:revokeToken",g(n,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ue=class n{constructor(){this.refreshToken=null,this.accessToken=null,this.expirationTime=null}get isExpired(){return!this.expirationTime||Date.now()>this.expirationTime-3e5}updateFromServerResponse(e){u(e.idToken,"internal-error"),u(typeof e.idToken<"u","internal-error"),u(typeof e.refreshToken<"u","internal-error");let t="expiresIn"in e&&typeof e.expiresIn<"u"?Number(e.expiresIn):Yn(e.idToken);this.updateTokensAndExpiration(e.idToken,e.refreshToken,t)}updateFromIdToken(e){u(e.length!==0,"internal-error");let t=Yn(e);this.updateTokensAndExpiration(e,null,t)}async getToken(e,t=!1){return!t&&this.accessToken&&!this.isExpired?this.accessToken:(u(this.refreshToken,e,"user-token-expired"),this.refreshToken?(await this.refresh(e,this.refreshToken),this.accessToken):null)}clearRefreshToken(){this.refreshToken=null}async refresh(e,t){let{accessToken:i,refreshToken:r,expiresIn:s}=await ys(e,t);this.updateTokensAndExpiration(i,r,Number(s))}updateTokensAndExpiration(e,t,i){this.refreshToken=t||null,this.accessToken=e||null,this.expirationTime=Date.now()+i*1e3}static fromJSON(e,t){let{refreshToken:i,accessToken:r,expirationTime:s}=t,o=new n;return i&&(u(typeof i=="string","internal-error",{appName:e}),o.refreshToken=i),r&&(u(typeof r=="string","internal-error",{appName:e}),o.accessToken=r),s&&(u(typeof s=="number","internal-error",{appName:e}),o.expirationTime=s),o}toJSON(){return{refreshToken:this.refreshToken,accessToken:this.accessToken,expirationTime:this.expirationTime}}_assign(e){this.accessToken=e.accessToken,this.refreshToken=e.refreshToken,this.expirationTime=e.expirationTime}_clone(){return Object.assign(new n,this.toJSON())}_performRefresh(){return R("not implemented")}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function F(n,e){u(typeof n=="string"||typeof n>"u","internal-error",{appName:e})}var N=class n{constructor({uid:e,auth:t,stsTokenManager:i,...r}){this.providerId="firebase",this.proactiveRefresh=new Nt(this),this.reloadUserInfo=null,this.reloadListener=null,this.uid=e,this.auth=t,this.stsTokenManager=i,this.accessToken=i.accessToken,this.displayName=r.displayName||null,this.email=r.email||null,this.emailVerified=r.emailVerified||!1,this.phoneNumber=r.phoneNumber||null,this.photoURL=r.photoURL||null,this.isAnonymous=r.isAnonymous||!1,this.tenantId=r.tenantId||null,this.providerData=r.providerData?[...r.providerData]:[],this.metadata=new me(r.createdAt||void 0,r.lastLoginAt||void 0)}async getIdToken(e){let t=await pe(this,this.stsTokenManager.getToken(this.auth,e));if(u(t,this.auth,"internal-error"),this.accessToken!==t){this.accessToken=t;try{await this.auth._persistUserIfCurrent(this)}catch(i){ce(`Failed to persist refreshed token: ${i}`)}this.auth._notifyListenersIfCurrent(this)}return t}getIdTokenResult(e){return Ii(this,e)}reload(){return Ei(this)}_assign(e){this!==e&&(u(this.uid===e.uid,this.auth,"internal-error"),this.displayName=e.displayName,this.photoURL=e.photoURL,this.email=e.email,this.emailVerified=e.emailVerified,this.phoneNumber=e.phoneNumber,this.isAnonymous=e.isAnonymous,this.tenantId=e.tenantId,this.providerData=e.providerData.map(t=>({...t})),this.metadata._copy(e.metadata),this.stsTokenManager._assign(e.stsTokenManager),this.accessToken=this.stsTokenManager.accessToken)}_clone(e){let t=new n({...this,auth:e,stsTokenManager:this.stsTokenManager._clone()});return t.metadata._copy(this.metadata),t}_onReload(e){u(!this.reloadListener,this.auth,"internal-error"),this.reloadListener=e,this.reloadUserInfo&&(this._notifyReloadListener(this.reloadUserInfo),this.reloadUserInfo=null)}_notifyReloadListener(e){this.reloadListener?this.reloadListener(e):this.reloadUserInfo=e}_startProactiveRefresh(){this.proactiveRefresh._start()}_stopProactiveRefresh(){this.proactiveRefresh._stop()}async _updateTokensIfNecessary(e,t=!1){let i=!1;e.idToken&&e.idToken!==this.stsTokenManager.accessToken&&(this.stsTokenManager.updateFromServerResponse(e),i=!0),t&&await Be(this),await this.auth._persistUserIfCurrent(this),i&&this.auth._notifyListenersIfCurrent(this)}async delete(){if(T(this.auth.app))return Promise.reject(D(this.auth));let e=await this.getIdToken();return await pe(this,Is(this.auth,{idToken:e})),this.stsTokenManager.clearRefreshToken(),this.auth.signOut()}toJSON(){return{uid:this.uid,email:this.email||void 0,emailVerified:this.emailVerified,displayName:this.displayName||void 0,isAnonymous:this.isAnonymous,photoURL:this.photoURL||void 0,phoneNumber:this.phoneNumber||void 0,tenantId:this.tenantId||void 0,providerData:this.providerData.map(e=>({...e})),stsTokenManager:this.stsTokenManager.toJSON(),_redirectEventId:this._redirectEventId,...this.metadata.toJSON(),apiKey:this.auth.config.apiKey,appName:this.auth.name}}get refreshToken(){return this.stsTokenManager.refreshToken||""}static _fromJSON(e,t){let i=t.displayName??void 0,r=t.email??void 0,s=t.phoneNumber??void 0,o=t.photoURL??void 0,c=t.tenantId??void 0,a=t._redirectEventId??void 0,l=t.createdAt??void 0,d=t.lastLoginAt??void 0,{uid:f,emailVerified:m,isAnonymous:_,providerData:h,stsTokenManager:I}=t;u(f&&I,e,"internal-error");let b=ue.fromJSON(this.name,I);u(typeof f=="string",e,"internal-error"),F(i,e.name),F(r,e.name),u(typeof m=="boolean",e,"internal-error"),u(typeof _=="boolean",e,"internal-error"),F(s,e.name),F(o,e.name),F(c,e.name),F(a,e.name),F(l,e.name),F(d,e.name);let v=new n({uid:f,auth:e,email:r,emailVerified:m,displayName:i,isAnonymous:_,photoURL:o,phoneNumber:s,tenantId:c,stsTokenManager:b,createdAt:l,lastLoginAt:d});return h&&Array.isArray(h)&&(v.providerData=h.map(rt=>({...rt}))),a&&(v._redirectEventId=a),v}static async _fromIdTokenResponse(e,t,i=!1){let r=new ue;r.updateFromServerResponse(t);let s=new n({uid:t.localId,auth:e,stsTokenManager:r,isAnonymous:i});return await Be(s),s}static async _fromGetAccountInfoResponse(e,t,i){let r=t.users[0];u(r.localId!==void 0,"internal-error");let s=r.providerUserInfo!==void 0?yi(r.providerUserInfo):[],o=!(r.email&&r.passwordHash)&&!s?.length,c=new ue;c.updateFromIdToken(i);let a=new n({uid:r.localId,auth:e,stsTokenManager:c,isAnonymous:o}),l={uid:r.localId,displayName:r.displayName||null,photoURL:r.photoUrl||null,email:r.email||null,emailVerified:r.emailVerified||!1,phoneNumber:r.phoneNumber||null,tenantId:r.tenantId||null,providerData:s,metadata:new me(r.createdAt,r.lastLoginAt),isAnonymous:!(r.email&&r.passwordHash)&&!s?.length};return Object.assign(a,l),a}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Xn=new Map;function W(n){fe(n instanceof Function,"Expected a class definition");let e=Xn.get(n);return e?(fe(e instanceof n,"Instance stored in cache mismatched with class"),e):(e=new n,Xn.set(n,e),e)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var $e=class{constructor(){this.type="NONE",this.storage={}}async _isAvailable(){return!0}async _set(e,t){this.storage[e]=t}async _get(e){let t=this.storage[e];return t===void 0?null:t}async _remove(e){delete this.storage[e]}_addListener(e,t){}_removeListener(e,t){}};$e.type="NONE";var Dt=$e;/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function St(n,e,t){return`firebase:${n}:${e}:${t}`}var de=class n{constructor(e,t,i,r=null){this.persistence=e,this.auth=t,this.userKey=i;let{config:s,name:o}=this.auth;this.fullUserKey=St(this.userKey,s.apiKey,o),this.fullPersistenceKey=St("persistence",s.apiKey,o),this.initialUser=r,this.boundEventHandler=()=>{Promise.resolve(t._onStorageEvent()).catch(()=>{})};try{this.persistence._addListener(this.fullUserKey,this.boundEventHandler)}catch{}}clearInitialUser(){this.initialUser=null}_consumeInitialUser(){let e=this.initialUser;return this.clearInitialUser(),e}setCurrentUser(e){return this.clearInitialUser(),this.persistence._set(this.fullUserKey,e.toJSON())}async setCurrentUserIfSameUid(e){if(this.clearInitialUser(),!this.persistence._setIf)return await this.persistence._set(this.fullUserKey,e.toJSON()),{persisted:!0};let t=await this.persistence._setIf(this.fullUserKey,e.toJSON(),r=>typeof r=="object"&&r!==null&&r.uid===e.uid);if(t.persisted)return{persisted:!0};let i=t.existingValue??null;if(!i||typeof i!="object")return{persisted:!1,storedUser:null};try{return{persisted:!1,storedUser:N._fromJSON(this.auth,i)}}catch{return{persisted:!1,storedUser:null}}}async getCurrentUser(){this.clearInitialUser();let e=await this.persistence._get(this.fullUserKey);if(!e)return null;if(typeof e=="string"){let t=await We(this.auth,{idToken:e}).catch(()=>{});return t?N._fromGetAccountInfoResponse(this.auth,t,e):null}return N._fromJSON(this.auth,e)}removeCurrentUser(){return this.clearInitialUser(),this.persistence._remove(this.fullUserKey)}savePersistenceForRedirect(){return this.persistence._set(this.fullPersistenceKey,this.persistence.type)}async setPersistence(e){if(this.persistence===e)return;this.clearInitialUser();let t=await this.getCurrentUser();if(await this.removeCurrentUser(),this.persistence=e,t)return this.setCurrentUser(t)}delete(){this.clearInitialUser();try{this.persistence._removeListener(this.fullUserKey,this.boundEventHandler)}catch{}}static async create(e,t,i="authUser"){if(!t.length)return new n(W(Dt),e,i);let r=St(i,e.config.apiKey,e.name),s=null,o=null,c=new Set;for(let h of t){let I=null;try{I=await h._get(r)}catch{c.add(h);continue}if(I)try{let b;if(typeof I=="string"){let v=await We(e,{idToken:I}).catch(()=>{});if(!v)break;b=await N._fromGetAccountInfoResponse(e,v,I)}else b=N._fromJSON(e,I);s=b,o=h;break}catch{}}let a=new Set,l=(await Promise.all(t.map(async h=>{try{if(h._probeAvailability){let{available:I,timedOut:b}=await h._probeAvailability();if(I)return h;b&&(c.add(h),a.add(h));return}if(await h._isAvailable())return h}catch{return}}))).filter(h=>h),d=l[0]||W(Dt),f=null;o&&s&&(o!==d&&(f=s),d=o);let m=a.has(d)?s:null,_=l.filter(h=>h._shouldAllowMigration);return!d._shouldAllowMigration||!_.length&&!a.has(d)?new n(d,e,i,m):(a.has(d)||(d=_[0],f&&await d._set(r,f.toJSON())),await Promise.all(t.map(async h=>{if(h!==d&&!c.has(h))try{await h._remove(r)}catch{}})),new n(d,e,i,m))}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Qn(n){let e=n.toLowerCase();if(e.includes("opera/")||e.includes("opr/")||e.includes("opios/"))return"Opera";if(wi(e))return"IEMobile";if(e.includes("msie")||e.includes("trident/"))return"IE";if(e.includes("edge/"))return"Edge";if(Ts(e))return"Firefox";if(e.includes("silk/"))return"Silk";if(vi(e))return"Blackberry";if(bi(e))return"Webos";if(vs(e))return"Safari";if((e.includes("chrome/")||bs(e))&&!e.includes("edge/"))return"Chrome";if(Ti(e))return"Android";{let t=/([a-zA-Z\d\.]+)\/[a-zA-Z\d\.]*$/,i=n.match(t);if(i?.length===2)return i[1]}return"Other"}function Ts(n=y()){return/firefox\//i.test(n)}function vs(n=y()){let e=n.toLowerCase();return e.includes("safari/")&&!e.includes("chrome/")&&!e.includes("crios/")&&!e.includes("android")}function bs(n=y()){return/crios\//i.test(n)}function wi(n=y()){return/iemobile/i.test(n)}function Ti(n=y()){return/android/i.test(n)}function vi(n=y()){return/blackberry/i.test(n)}function bi(n=y()){return/webos/i.test(n)}function As(n=y()){return/iphone|ipad|ipod/i.test(n)||/macintosh/i.test(n)&&/mobile/i.test(n)}function Ss(){return wn()&&document.documentMode===10}function Ps(n=y()){return As(n)||Ti(n)||bi(n)||vi(n)||/windows phone/i.test(n)||wi(n)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ai(n,e=[]){let t;switch(n){case"Browser":t=Qn(y());break;case"Worker":t=`${Qn(y())}-${n}`;break;default:t=n}let i=e.length?e.join(","):"FirebaseCore-web";return`${t}/JsCore/${De}/${i}`}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Lt=class{constructor(e){this.auth=e,this.queue=[]}pushCallback(e,t){let i=s=>new Promise((o,c)=>{try{let a=e(s);o(a)}catch(a){c(a)}});i.onAbort=t,this.queue.push(i);let r=this.queue.length-1;return()=>{this.queue[r]=()=>Promise.resolve()}}async runMiddleware(e){if(this.auth.currentUser===e)return;let t=[];try{for(let i of this.queue)await i(e),i.onAbort&&t.push(i.onAbort)}catch(i){t.reverse();for(let r of t)try{r()}catch{}throw this.auth._errorFactory.create("login-blocked",{originalMessage:i?.message})}}};/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Rs(n,e={}){return E(n,"GET","/v2/passwordPolicy",g(n,e))}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Cs=6,Mt=class{constructor(e){let t=e.customStrengthOptions;this.customStrengthOptions={},this.customStrengthOptions.minPasswordLength=t.minPasswordLength??Cs,t.maxPasswordLength&&(this.customStrengthOptions.maxPasswordLength=t.maxPasswordLength),t.containsLowercaseCharacter!==void 0&&(this.customStrengthOptions.containsLowercaseLetter=t.containsLowercaseCharacter),t.containsUppercaseCharacter!==void 0&&(this.customStrengthOptions.containsUppercaseLetter=t.containsUppercaseCharacter),t.containsNumericCharacter!==void 0&&(this.customStrengthOptions.containsNumericCharacter=t.containsNumericCharacter),t.containsNonAlphanumericCharacter!==void 0&&(this.customStrengthOptions.containsNonAlphanumericCharacter=t.containsNonAlphanumericCharacter),this.enforcementState=e.enforcementState,this.enforcementState==="ENFORCEMENT_STATE_UNSPECIFIED"&&(this.enforcementState="OFF"),this.allowedNonAlphanumericCharacters=e.allowedNonAlphanumericCharacters?.join("")??"",this.forceUpgradeOnSignin=e.forceUpgradeOnSignin??!1,this.schemaVersion=e.schemaVersion}validatePassword(e){let t={isValid:!0,passwordPolicy:this};return this.validatePasswordLengthOptions(e,t),this.validatePasswordCharacterOptions(e,t),t.isValid&&(t.isValid=t.meetsMinPasswordLength??!0),t.isValid&&(t.isValid=t.meetsMaxPasswordLength??!0),t.isValid&&(t.isValid=t.containsLowercaseLetter??!0),t.isValid&&(t.isValid=t.containsUppercaseLetter??!0),t.isValid&&(t.isValid=t.containsNumericCharacter??!0),t.isValid&&(t.isValid=t.containsNonAlphanumericCharacter??!0),t}validatePasswordLengthOptions(e,t){let i=this.customStrengthOptions.minPasswordLength,r=this.customStrengthOptions.maxPasswordLength;i&&(t.meetsMinPasswordLength=e.length>=i),r&&(t.meetsMaxPasswordLength=e.length<=r)}validatePasswordCharacterOptions(e,t){this.updatePasswordCharacterOptionsStatuses(t,!1,!1,!1,!1);let i;for(let r=0;r<e.length;r++)i=e.charAt(r),this.updatePasswordCharacterOptionsStatuses(t,i>="a"&&i<="z",i>="A"&&i<="Z",i>="0"&&i<="9",this.allowedNonAlphanumericCharacters.includes(i))}updatePasswordCharacterOptionsStatuses(e,t,i,r,s){this.customStrengthOptions.containsLowercaseLetter&&(e.containsLowercaseLetter||(e.containsLowercaseLetter=t)),this.customStrengthOptions.containsUppercaseLetter&&(e.containsUppercaseLetter||(e.containsUppercaseLetter=i)),this.customStrengthOptions.containsNumericCharacter&&(e.containsNumericCharacter||(e.containsNumericCharacter=r)),this.customStrengthOptions.containsNonAlphanumericCharacter&&(e.containsNonAlphanumericCharacter||(e.containsNonAlphanumericCharacter=s))}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ut=class{constructor(e,t,i,r){this.app=e,this.heartbeatServiceProvider=t,this.appCheckServiceProvider=i,this.config=r,this.currentUser=null,this.emulatorConfig=null,this.operations=Promise.resolve(),this.authStateSubscription=new ze(this),this.idTokenSubscription=new ze(this),this.beforeStateQueue=new Lt(this),this.redirectUser=null,this.isProactiveRefreshEnabled=!1,this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION=1,this._canInitEmulator=!0,this._isInitialized=!1,this._deleted=!1,this._initializationPromise=null,this._popupRedirectResolver=null,this._errorFactory=fi,this._agentRecaptchaConfig=null,this._tenantRecaptchaConfigs={},this._projectPasswordPolicy=null,this._tenantPasswordPolicies={},this._resolvePersistenceManagerAvailable=void 0,this.lastNotifiedUid=void 0,this.languageCode=null,this.tenantId=null,this.settings={appVerificationDisabledForTesting:!1},this.frameworks=[],this.name=e.name,this.clientVersion=r.sdkClientVersion,this._persistenceManagerAvailable=new Promise(s=>this._resolvePersistenceManagerAvailable=s)}_initializeWithPersistence(e,t){return t&&(this._popupRedirectResolver=W(t)),this._initializationPromise=this.queue(async()=>{if(!this._deleted){try{this.persistenceManager=await de.create(this,e)}catch(i){ce(`Failed to initialize persistence: ${i}`),this.persistenceManager=await de.create(this,[])}finally{this._resolvePersistenceManagerAvailable?.()}if(!this._deleted){if(this._popupRedirectResolver?._shouldInitProactively)try{await this._popupRedirectResolver._initialize(this)}catch{}try{await this.initializeCurrentUser(t)}catch(i){ce(`Failed to initialize current user: ${i}`)}this.lastNotifiedUid=this.currentUser?.uid||null,!this._deleted&&(this._isInitialized=!0)}}}),this._initializationPromise}async _onStorageEvent(){if(this._deleted)return;let e=null;await this.queue(async()=>{if(this._deleted)return;let t=await this.assertedPersistence.getCurrentUser();if(!this._deleted&&!(!this.currentUser&&!t)){if(this.currentUser&&t&&this.currentUser.uid===t.uid){let i=this._currentUser.stsTokenManager.accessToken;if(this._currentUser._assign(t),this._currentUser.stsTokenManager.accessToken&&!this._currentUser.stsTokenManager.isExpired){i!==this._currentUser.stsTokenManager.accessToken&&this.notifyAuthListeners();return}e=this._currentUser;return}t&&u(this.tenantId===t.tenantId,this,"tenant-id-mismatch"),await this.directlySetCurrentUser(t,!1,!0),this.notifyAuthListeners()}}),e&&!this._deleted&&await e.getIdToken()}async initializeCurrentUserFromIdToken(e){try{let t=await We(this,{idToken:e}),i=await N._fromGetAccountInfoResponse(this,t,e);await this.directlySetCurrentUser(i)}catch(t){console.warn("FirebaseServerApp could not login user with provided authIdToken: ",t),await this.directlySetCurrentUser(null)}}async initializeCurrentUser(e){if(T(this.app)){let o=this.app.settings.authIdToken;return o?new Promise(c=>{setTimeout(()=>this.initializeCurrentUserFromIdToken(o).then(c,c))}):this.directlySetCurrentUser(null)}let t=this.assertedPersistence._consumeInitialUser()??await this.assertedPersistence.getCurrentUser(),i=t?JSON.stringify(t.toJSON()):null,r=t,s=!1;if(e&&this.config.authDomain){await this.getOrInitRedirectPersistenceManager();let o=this.redirectUser?._redirectEventId,c=r?._redirectEventId,a=await this.tryRedirectSignIn(e);(!o||o===c)&&a?.user&&(r=a.user,s=!0)}if(!r)return this.directlySetCurrentUser(null);if(!r._redirectEventId){if(s)try{await this.beforeStateQueue.runMiddleware(r)}catch(o){r=t,this._popupRedirectResolver._overrideRedirectResult(this,()=>Promise.reject(o))}return r?this.reloadAndSetCurrentUserOrClear(r,r===t?i:null):this.directlySetCurrentUser(null)}return u(this._popupRedirectResolver,this,"argument-error"),await this.getOrInitRedirectPersistenceManager(),this.redirectUser&&this.redirectUser._redirectEventId===r._redirectEventId?this.directlySetCurrentUser(r,!1,r===t):this.reloadAndSetCurrentUserOrClear(r,r===t?i:null)}async tryRedirectSignIn(e){let t=null;try{t=await this._popupRedirectResolver._completeRedirectFn(this,e,!0)}catch{await this._setRedirectUser(null)}return t}async reloadAndSetCurrentUserOrClear(e,t=null){try{await Be(e)}catch(s){if(Yt(s))return this.directlySetCurrentUser(null)}let i=t!==null,r=i&&JSON.stringify(e.toJSON())===t;return!i||r?this.directlySetCurrentUser(e,!1,r):(await this.directlySetCurrentUser(e,!1,!0),this.directlyPersistUserIfSameUid(e))}useDeviceLanguage(){this.languageCode=ds()}async _delete(){this._deleted=!0}async updateCurrentUser(e){if(T(this.app))return Promise.reject(D(this));let t=e?O(e):null;return t&&u(t.auth.config.apiKey===this.config.apiKey,this,"invalid-user-token"),this._updateCurrentUser(t&&t._clone(this))}async _updateCurrentUser(e,t=!1){if(!this._deleted)return e&&u(this.tenantId===e.tenantId,this,"tenant-id-mismatch"),t||await this.beforeStateQueue.runMiddleware(e),this.queue(async()=>{this._deleted||(await this.directlySetCurrentUser(e,!0),this.notifyAuthListeners())})}async signOut(){return T(this.app)?Promise.reject(D(this)):(await this.beforeStateQueue.runMiddleware(null),(this.redirectPersistenceManager||this._popupRedirectResolver)&&await this._setRedirectUser(null),this._updateCurrentUser(null,!0))}setPersistence(e){return T(this.app)?Promise.reject(D(this)):this.queue(async()=>{await this.assertedPersistence.setPersistence(W(e))})}_getRecaptchaConfig(){return this.tenantId==null?this._agentRecaptchaConfig:this._tenantRecaptchaConfigs[this.tenantId]}async validatePassword(e){this._getPasswordPolicyInternal()||await this._updatePasswordPolicy();let t=this._getPasswordPolicyInternal();return t.schemaVersion!==this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION?Promise.reject(this._errorFactory.create("unsupported-password-policy-schema-version",{})):t.validatePassword(e)}_getPasswordPolicyInternal(){return this.tenantId===null?this._projectPasswordPolicy:this._tenantPasswordPolicies[this.tenantId]}async _updatePasswordPolicy(){let e=await Rs(this),t=new Mt(e);this.tenantId===null?this._projectPasswordPolicy=t:this._tenantPasswordPolicies[this.tenantId]=t}_getPersistenceType(){return this.assertedPersistence.persistence.type}_getPersistence(){return this.assertedPersistence.persistence}_updateErrorMap(e){this._errorFactory=new k("auth","Firebase",e())}onAuthStateChanged(e,t,i){return this.registerStateListener(this.authStateSubscription,e,t,i)}beforeAuthStateChanged(e,t){return this.beforeStateQueue.pushCallback(e,t)}onIdTokenChanged(e,t,i){return this.registerStateListener(this.idTokenSubscription,e,t,i)}authStateReady(){return new Promise((e,t)=>{if(this.currentUser)e();else{let i=this.onAuthStateChanged(()=>{i(),e()},t)}})}async revokeAccessToken(e){if(this.currentUser){let t=await this.currentUser.getIdToken(),i={providerId:"apple.com",tokenType:"ACCESS_TOKEN",token:e,idToken:t};this.tenantId!=null&&(i.tenantId=this.tenantId),await ws(this,i)}}toJSON(){return{apiKey:this.config.apiKey,authDomain:this.config.authDomain,appName:this.name,currentUser:this._currentUser?.toJSON()}}async _setRedirectUser(e,t){let i=await this.getOrInitRedirectPersistenceManager(t);return e===null?i.removeCurrentUser():i.setCurrentUser(e)}async getOrInitRedirectPersistenceManager(e){if(!this.redirectPersistenceManager){let t=e&&W(e)||this._popupRedirectResolver;u(t,this,"argument-error"),this.redirectPersistenceManager=await de.create(this,[W(t._redirectPersistence)],"redirectUser"),this.redirectUser=await this.redirectPersistenceManager.getCurrentUser()}return this.redirectPersistenceManager}async _redirectUserForId(e){return this._isInitialized&&await this.queue(async()=>{}),this._currentUser?._redirectEventId===e?this._currentUser:this.redirectUser?._redirectEventId===e?this.redirectUser:null}async directlyPersistUserIfSameUid(e){if(e!==this.currentUser||this._deleted||!this.persistenceManager)return;let t;try{t=await this.persistenceManager.setCurrentUserIfSameUid(e)}catch(i){let r=i?.message||String(i),s=Fe(this,"internal-error",`An internal AuthError has occurred: ${r}`);throw s.customData={originalError:i},s}if(!(this._deleted||e!==this.currentUser)&&!t.persisted){let i=t.storedUser??null;i&&u(this.tenantId===i.tenantId,this,"tenant-id-mismatch"),await this.directlySetCurrentUser(i,!1,!0),this.notifyAuthListeners()}}async _persistUserIfCurrent(e){if(e===this.currentUser)return this.queue(()=>this.directlyPersistUserIfSameUid(e))}_notifyListenersIfCurrent(e){e===this.currentUser&&this.notifyAuthListeners()}_key(){return`${this.config.authDomain}:${this.config.apiKey}:${this.name}`}_startProactiveRefresh(){this.isProactiveRefreshEnabled=!0,this.currentUser&&this._currentUser._startProactiveRefresh()}_stopProactiveRefresh(){this.isProactiveRefreshEnabled=!1,this.currentUser&&this._currentUser._stopProactiveRefresh()}get _currentUser(){return this.currentUser}notifyAuthListeners(){if(!this._isInitialized||this._deleted)return;this.idTokenSubscription.next(this.currentUser);let e=this.currentUser?.uid??null;this.lastNotifiedUid!==e&&(this.lastNotifiedUid=e,this.authStateSubscription.next(this.currentUser))}registerStateListener(e,t,i,r){if(this._deleted)return()=>{};let s=typeof t=="function"?t:t.next.bind(t),o=!1,c=this._isInitialized?Promise.resolve():this._initializationPromise;if(u(c,this,"internal-error"),c.then(()=>{o||s(this.currentUser)}).catch(a=>{if(!o)if(typeof t!="function"&&t.error)t.error(a);else if(i)i(a);else throw a}),typeof t=="function"){let a=e.addObserver(t,i,r);return()=>{o=!0,a()}}else{let a=e.addObserver(t);return()=>{o=!0,a()}}}async directlySetCurrentUser(e,t=!1,i=!1){let r=()=>{this.currentUser&&this.currentUser!==e&&this._currentUser._stopProactiveRefresh(),e&&this.isProactiveRefreshEnabled&&!this._deleted&&e._startProactiveRefresh(),this.currentUser=e};if((!t||i)&&r(),this.persistenceManager&&!i)try{e?await this.persistenceManager.setCurrentUser(e):await this.persistenceManager.removeCurrentUser()}catch(s){let o=s?.message||String(s),c=Fe(this,"internal-error",`An internal AuthError has occurred: ${o}`);throw c.customData={originalError:s},c}if(t&&!i){if(this._deleted){this.currentUser&&this._currentUser._stopProactiveRefresh();return}r()}}queue(e){return this.operations=this.operations.then(e,e),this.operations}get assertedPersistence(){return u(this.persistenceManager,this,"internal-error"),this.persistenceManager}_logFramework(e){!e||this.frameworks.includes(e)||(this.frameworks.push(e),this.frameworks.sort(),this.clientVersion=Ai(this.config.clientPlatform,this._getFrameworks()))}_getFrameworks(){return this.frameworks}async _getAdditionalHeaders(){let e={"X-Client-Version":this.clientVersion};this.app.options.appId&&(e["X-Firebase-gmpid"]=this.app.options.appId);let t=await this.heartbeatServiceProvider.getImmediate({optional:!0})?.getHeartbeatsHeader();t&&(e["X-Firebase-Client"]=t);let i=await this._getAppCheckToken();return i&&(e["X-Firebase-AppCheck"]=i),e}async _getAppCheckToken(){if(T(this.app)&&this.app.settings.appCheckToken)return this.app.settings.appCheckToken;let e=await this.appCheckServiceProvider.getImmediate({optional:!0})?.getToken();return e?.error&&ce(`Error while retrieving App Check token: ${e.error}`),e?.token}};function C(n){return O(n)}var ze=class{constructor(e){this.auth=e,this.observer=null,this.addObserver=bn(t=>this.observer=t)}get next(){return u(this.observer,this.auth,"internal-error"),this.observer.next.bind(this.observer)}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Xt={async loadJS(){throw new Error("Unable to load external scripts")},recaptchaV2Script:"",recaptchaEnterpriseScript:"",gapiScript:""};function ks(n){Xt=n}function Os(n){return Xt.loadJS(n)}function Ns(){return Xt.recaptchaEnterpriseScript}function Ds(n){return`__${n}${Math.floor(Math.random()*1e6)}`}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var xt=class{constructor(){this.enterprise=new Ft}ready(e){e()}execute(e,t){return Promise.resolve("token")}render(e,t){return""}},Ft=class{ready(e){e()}execute(e,t){return Promise.resolve("token")}render(e,t){return""}};/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ls="recaptcha-enterprise",he="NO_RECAPTCHA",Zn="onFirebaseAuthREInstanceReady",ge=class n{constructor(e){this.type=Ls,this.auth=C(e)}async verify(e="verify",t=!1){async function i(s){if(!t){if(s.tenantId==null&&s._agentRecaptchaConfig!=null)return s._agentRecaptchaConfig.siteKey;if(s.tenantId!=null&&s._tenantRecaptchaConfigs[s.tenantId]!==void 0)return s._tenantRecaptchaConfigs[s.tenantId].siteKey}return new Promise(async(o,c)=>{_i(s,{clientType:"CLIENT_TYPE_WEB",version:"RECAPTCHA_ENTERPRISE"}).then(a=>{if(a.recaptchaKey===void 0)c(new Error("recaptcha Enterprise site key undefined"));else{let l=new He(a);return s.tenantId==null?s._agentRecaptchaConfig=l:s._tenantRecaptchaConfigs[s.tenantId]=l,o(l.siteKey)}}).catch(a=>{c(a)})})}function r(s,o,c){let a=window.grecaptcha;Jn(a)?a.enterprise.ready(()=>{a.enterprise.execute(s,{action:e}).then(l=>{o(l)}).catch(()=>{o(he)})}):c(Error("No reCAPTCHA enterprise script loaded."))}return this.auth.settings.appVerificationDisabledForTesting?new xt().execute("siteKey",{action:"verify"}):new Promise((s,o)=>{i(this.auth).then(async c=>{if(!t&&Jn(window.grecaptcha)&&n.scriptInjectionDeferred)await n.scriptInjectionDeferred.promise,r(c,s,o);else{if(typeof window>"u"){o(new Error("RecaptchaVerifier is only supported in browser"));return}let a=Ns();a.length!==0&&(a+=c+`&onload=${Zn}`),n.scriptInjectionDeferred=new Y,window[Zn]=()=>{n.scriptInjectionDeferred?.resolve()},Os(a).then(()=>n.scriptInjectionDeferred?.promise).then(()=>{r(c,s,o)}).catch(l=>{o(l)})}}).catch(c=>{o(c)})})}};ge.scriptInjectionDeferred=null;async function oe(n,e,t,i=!1,r=!1){let s=new ge(n),o;if(r)o=he;else try{o=await s.verify(t)}catch{o=await s.verify(t,!0)}let c={...e};if(t==="mfaSmsEnrollment"||t==="mfaSmsSignIn"){if("phoneEnrollmentInfo"in c){let a=c.phoneEnrollmentInfo.phoneNumber,l=c.phoneEnrollmentInfo.recaptchaToken;Object.assign(c,{phoneEnrollmentInfo:{phoneNumber:a,recaptchaToken:l,captchaResponse:o,clientType:"CLIENT_TYPE_WEB",recaptchaVersion:"RECAPTCHA_ENTERPRISE"}})}else if("phoneSignInInfo"in c){let a=c.phoneSignInInfo.recaptchaToken;Object.assign(c,{phoneSignInInfo:{recaptchaToken:a,captchaResponse:o,clientType:"CLIENT_TYPE_WEB",recaptchaVersion:"RECAPTCHA_ENTERPRISE"}})}return c}return i?Object.assign(c,{captchaResp:o}):Object.assign(c,{captchaResponse:o}),Object.assign(c,{clientType:"CLIENT_TYPE_WEB"}),Object.assign(c,{recaptchaVersion:"RECAPTCHA_ENTERPRISE"}),c}async function $(n,e,t,i,r){if(r==="EMAIL_PASSWORD_PROVIDER")if(n._getRecaptchaConfig()?.isProviderEnabled("EMAIL_PASSWORD_PROVIDER")){let s=await oe(n,e,t,t==="getOobCode");return i(n,s)}else return i(n,e).catch(async s=>{if(s.code==="auth/missing-recaptcha-token"){console.log(`${t} is protected by reCAPTCHA Enterprise for this project. Automatically triggering the reCAPTCHA flow and restarting the flow.`);let o=await oe(n,e,t,t==="getOobCode");return i(n,o)}else return Promise.reject(s)});else if(r==="PHONE_PROVIDER")if(n._getRecaptchaConfig()?.isProviderEnabled("PHONE_PROVIDER")){let s=await oe(n,e,t);return i(n,s).catch(async o=>{if(n._getRecaptchaConfig()?.getProviderEnforcementState("PHONE_PROVIDER")==="AUDIT"&&(o.code==="auth/missing-recaptcha-token"||o.code==="auth/invalid-app-credential")){console.log(`Failed to verify with reCAPTCHA Enterprise. Automatically triggering the reCAPTCHA v2 flow to complete the ${t} flow.`);let c=await oe(n,e,t,!1,!0);return i(n,c)}return Promise.reject(o)})}else{let s=await oe(n,e,t,!1,!0);return i(n,s)}else return Promise.reject(r+" provider is not supported.")}async function Ms(n){let e=C(n),t=await _i(e,{clientType:"CLIENT_TYPE_WEB",version:"RECAPTCHA_ENTERPRISE"}),i=new He(t);e.tenantId==null?e._agentRecaptchaConfig=i:e._tenantRecaptchaConfigs[e.tenantId]=i,i.isAnyProviderEnabled()&&new ge(e).verify().catch(()=>{})}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Qt(n,e){let t=Hn(n,"auth");if(t.isInitialized()){let r=t.getImmediate(),s=t.getOptions();if(M(s,e??{}))return r;V(r,"already-initialized")}return t.initialize({options:e})}function Us(n,e){let t=e?.persistence||[],i=(Array.isArray(t)?t:[t]).map(W);e?.errorMap&&n._updateErrorMap(e.errorMap),n._initializeWithPersistence(i,e?.popupRedirectResolver)}function Zt(n,e,t){let i=C(n);u(/^https?:\/\//.test(e),i,"invalid-emulator-scheme");let r=!!t?.disableWarnings,s=Si(e),{host:o,port:c}=xs(e),a=c===null?"":`:${c}`,l={url:`${s}//${o}${a}/`},d=Object.freeze({host:o,port:c,protocol:s.replace(":",""),options:Object.freeze({disableWarnings:r})});if(!i._canInitEmulator){u(i.config.emulator&&i.emulatorConfig,i,"emulator-config-failed"),u(M(l,i.config.emulator)&&M(d,i.emulatorConfig),i,"emulator-config-failed");return}i.config.emulator=l,i.emulatorConfig=d,i.settings.appVerificationDisabledForTesting=!0,Re(o)?An(`${s}//${o}${a}`):r||Fs()}function Si(n){let e=n.indexOf(":");return e<0?"":n.substr(0,e+1)}function xs(n){let e=Si(n),t=/(\/\/)?([^?#/]+)/.exec(n.substr(e.length));if(!t)return{host:"",port:null};let i=t[2].split("@").pop()||"",r=/^(\[[^\]]+\])(:|$)/.exec(i);if(r){let s=r[1];return{host:s,port:ei(i.substr(s.length+1))}}else{let[s,o]=i.split(":");return{host:s,port:ei(o)}}}function ei(n){if(!n)return null;let e=Number(n);return isNaN(e)?null:e}function Fs(){function n(){let e=document.createElement("p"),t=e.style;e.innerText="Running in emulator mode. Do not use with production credentials.",t.position="fixed",t.width="100%",t.backgroundColor="#ffffff",t.border=".1em solid #000000",t.color="#b50000",t.bottom="0px",t.left="0px",t.margin="0px",t.zIndex="10000",t.textAlign="center",e.classList.add("firebase-emulator-warning"),document.body.appendChild(e)}typeof console<"u"&&typeof console.info=="function"&&console.info("WARNING: You are using the Auth Emulator, which is intended for local testing only.  Do not use with production credentials."),typeof window<"u"&&typeof document<"u"&&(document.readyState==="loading"?window.addEventListener("DOMContentLoaded",n):n())}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var j=class{constructor(e,t){this.providerId=e,this.signInMethod=t}toJSON(){return R("not implemented")}_getIdTokenResponse(e){return R("not implemented")}_linkToIdToken(e,t){return R("not implemented")}_getReauthenticationResolver(e){return R("not implemented")}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Vs(n,e){return E(n,"POST","/v1/accounts:signUp",e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Hs(n,e){return L(n,"POST","/v1/accounts:signInWithPassword",g(n,e))}async function Pi(n,e){return E(n,"POST","/v1/accounts:sendOobCode",g(n,e))}async function Ws(n,e){return Pi(n,e)}async function Bs(n,e){return Pi(n,e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function $s(n,e){return L(n,"POST","/v1/accounts:signInWithEmailLink",g(n,e))}async function zs(n,e){return L(n,"POST","/v1/accounts:signInWithEmailLink",g(n,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var _e=class n extends j{constructor(e,t,i,r=null){super("password",i),this._email=e,this._password=t,this._tenantId=r}static _fromEmailAndPassword(e,t){return new n(e,t,"password")}static _fromEmailAndCode(e,t,i=null){return new n(e,t,"emailLink",i)}toJSON(){return{email:this._email,password:this._password,signInMethod:this.signInMethod,tenantId:this._tenantId}}static fromJSON(e){let t=typeof e=="string"?JSON.parse(e):e;if(t?.email&&t?.password){if(t.signInMethod==="password")return this._fromEmailAndPassword(t.email,t.password);if(t.signInMethod==="emailLink")return this._fromEmailAndCode(t.email,t.password,t.tenantId)}return null}async _getIdTokenResponse(e){switch(this.signInMethod){case"password":let t={returnSecureToken:!0,email:this._email,password:this._password,clientType:"CLIENT_TYPE_WEB"};return $(e,t,"signInWithPassword",Hs,"EMAIL_PASSWORD_PROVIDER");case"emailLink":return $s(e,{email:this._email,oobCode:this._password});default:V(e,"internal-error")}}async _linkToIdToken(e,t){switch(this.signInMethod){case"password":let i={idToken:t,returnSecureToken:!0,email:this._email,password:this._password,clientType:"CLIENT_TYPE_WEB"};return $(e,i,"signUpPassword",Vs,"EMAIL_PASSWORD_PROVIDER");case"emailLink":return zs(e,{idToken:t,email:this._email,oobCode:this._password});default:V(e,"internal-error")}}_getReauthenticationResolver(e){return this._getIdTokenResponse(e)}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function te(n,e){return L(n,"POST","/v1/accounts:signInWithIdp",g(n,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var js="http://localhost",q=class n extends j{constructor(){super(...arguments),this.pendingToken=null}static _fromParams(e){let t=new n(e.providerId,e.signInMethod);return e.idToken||e.accessToken?(e.idToken&&(t.idToken=e.idToken),e.accessToken&&(t.accessToken=e.accessToken),e.nonce&&!e.pendingToken&&(t.nonce=e.nonce),e.pendingToken&&(t.pendingToken=e.pendingToken)):e.oauthToken&&e.oauthTokenSecret?(t.accessToken=e.oauthToken,t.secret=e.oauthTokenSecret):V("argument-error"),t}toJSON(){return{idToken:this.idToken,accessToken:this.accessToken,secret:this.secret,nonce:this.nonce,pendingToken:this.pendingToken,providerId:this.providerId,signInMethod:this.signInMethod}}static fromJSON(e){let t=typeof e=="string"?JSON.parse(e):e,{providerId:i,signInMethod:r,...s}=t;if(!i||!r)return null;let o=new n(i,r);return o.idToken=s.idToken||void 0,o.accessToken=s.accessToken||void 0,o.secret=s.secret,o.nonce=s.nonce,o.pendingToken=s.pendingToken||null,o}_getIdTokenResponse(e){let t=this.buildRequest();return te(e,t)}_linkToIdToken(e,t){let i=this.buildRequest();return i.idToken=t,te(e,i)}_getReauthenticationResolver(e){let t=this.buildRequest();return t.autoCreate=!1,te(e,t)}buildRequest(){let e={requestUri:js,returnSecureToken:!0};if(this.pendingToken)e.pendingToken=this.pendingToken;else{let t={};this.idToken&&(t.id_token=this.idToken),this.accessToken&&(t.access_token=this.accessToken),this.secret&&(t.oauth_token_secret=this.secret),t.providerId=this.providerId,this.nonce&&!this.pendingToken&&(t.nonce=this.nonce),e.postBody=Pe(t)}return e}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function ti(n,e){return E(n,"POST","/v1/accounts:sendVerificationCode",g(n,e))}async function qs(n,e){return L(n,"POST","/v1/accounts:signInWithPhoneNumber",g(n,e))}async function Gs(n,e){let t=await L(n,"POST","/v1/accounts:signInWithPhoneNumber",g(n,e));if(t.temporaryProof)throw ae(n,"account-exists-with-different-credential",t);return t}var Ks={USER_NOT_FOUND:"user-not-found"};async function Js(n,e){let t={...e,operation:"REAUTH"};return L(n,"POST","/v1/accounts:signInWithPhoneNumber",g(n,t),Ks)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ie=class n extends j{constructor(e){super("phone","phone"),this.params=e}static _fromVerification(e,t){return new n({verificationId:e,verificationCode:t})}static _fromTokenResponse(e,t){return new n({phoneNumber:e,temporaryProof:t})}_getIdTokenResponse(e){return qs(e,this._makeVerificationRequest())}_linkToIdToken(e,t){return Gs(e,{idToken:t,...this._makeVerificationRequest()})}_getReauthenticationResolver(e){return Js(e,this._makeVerificationRequest())}_makeVerificationRequest(){let{temporaryProof:e,phoneNumber:t,verificationId:i,verificationCode:r}=this.params;return e&&t?{temporaryProof:e,phoneNumber:t}:{sessionInfo:i,code:r}}toJSON(){let e={providerId:this.providerId};return this.params.phoneNumber&&(e.phoneNumber=this.params.phoneNumber),this.params.temporaryProof&&(e.temporaryProof=this.params.temporaryProof),this.params.verificationCode&&(e.verificationCode=this.params.verificationCode),this.params.verificationId&&(e.verificationId=this.params.verificationId),e}static fromJSON(e){typeof e=="string"&&(e=JSON.parse(e));let{verificationId:t,verificationCode:i,phoneNumber:r,temporaryProof:s}=e;return!i&&!t&&!r&&!s?null:new n({verificationId:t,verificationCode:i,phoneNumber:r,temporaryProof:s})}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ys(n){switch(n){case"recoverEmail":return"RECOVER_EMAIL";case"resetPassword":return"PASSWORD_RESET";case"signIn":return"EMAIL_SIGNIN";case"verifyEmail":return"VERIFY_EMAIL";case"verifyAndChangeEmail":return"VERIFY_AND_CHANGE_EMAIL";case"revertSecondFactorAddition":return"REVERT_SECOND_FACTOR_ADDITION";default:return null}}function Xs(n){let e=X(Q(n)).link,t=e?X(Q(e)).deep_link_id:null,i=X(Q(n)).deep_link_id;return(i?X(Q(i)).link:null)||i||t||e||n}var je=class n{constructor(e){let t=X(Q(e)),i=t.apiKey??null,r=t.oobCode??null,s=Ys(t.mode??null);u(i&&r&&s,"argument-error"),this.apiKey=i,this.operation=s,this.code=r,this.continueUrl=t.continueUrl??null,this.languageCode=t.lang??null,this.tenantId=t.tenantId??null}static parseLink(e){let t=Xs(e);try{return new n(t)}catch{return null}}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var G=class n{constructor(){this.providerId=n.PROVIDER_ID}static credential(e,t){return _e._fromEmailAndPassword(e,t)}static credentialWithLink(e,t){let i=je.parseLink(t);return u(i,"argument-error"),_e._fromEmailAndCode(e,i.code,i.tenantId)}};G.PROVIDER_ID="password";G.EMAIL_PASSWORD_SIGN_IN_METHOD="password";G.EMAIL_LINK_SIGN_IN_METHOD="emailLink";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Vt=class{constructor(e){this.providerId=e,this.defaultLanguageCode=null,this.customParameters={}}setDefaultLanguage(e){this.defaultLanguageCode=e}setCustomParameters(e){return this.customParameters=e,this}getCustomParameters(){return this.customParameters}};/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ie=class extends Vt{constructor(){super(...arguments),this.scopes=[]}addScope(e){return this.scopes.includes(e)||this.scopes.push(e),this}getScopes(){return[...this.scopes]}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ee=class n extends ie{constructor(){super("facebook.com")}static credential(e){return q._fromParams({providerId:n.PROVIDER_ID,signInMethod:n.FACEBOOK_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return n.credentialFromTaggedObject(e)}static credentialFromError(e){return n.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return n.credential(e.oauthAccessToken)}catch{return null}}};Ee.FACEBOOK_SIGN_IN_METHOD="facebook.com";Ee.PROVIDER_ID="facebook.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ye=class n extends ie{constructor(){super("google.com"),this.addScope("profile")}static credential(e,t){return q._fromParams({providerId:n.PROVIDER_ID,signInMethod:n.GOOGLE_SIGN_IN_METHOD,idToken:e,accessToken:t})}static credentialFromResult(e){return n.credentialFromTaggedObject(e)}static credentialFromError(e){return n.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;let{oauthIdToken:t,oauthAccessToken:i}=e;if(!t&&!i)return null;try{return n.credential(t,i)}catch{return null}}};ye.GOOGLE_SIGN_IN_METHOD="google.com";ye.PROVIDER_ID="google.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var we=class n extends ie{constructor(){super("github.com")}static credential(e){return q._fromParams({providerId:n.PROVIDER_ID,signInMethod:n.GITHUB_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return n.credentialFromTaggedObject(e)}static credentialFromError(e){return n.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return n.credential(e.oauthAccessToken)}catch{return null}}};we.GITHUB_SIGN_IN_METHOD="github.com";we.PROVIDER_ID="github.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Te=class n extends ie{constructor(){super("twitter.com")}static credential(e,t){return q._fromParams({providerId:n.PROVIDER_ID,signInMethod:n.TWITTER_SIGN_IN_METHOD,oauthToken:e,oauthTokenSecret:t})}static credentialFromResult(e){return n.credentialFromTaggedObject(e)}static credentialFromError(e){return n.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;let{oauthAccessToken:t,oauthTokenSecret:i}=e;if(!t||!i)return null;try{return n.credential(t,i)}catch{return null}}};Te.TWITTER_SIGN_IN_METHOD="twitter.com";Te.PROVIDER_ID="twitter.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Qs(n,e){return L(n,"POST","/v1/accounts:signUp",g(n,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var K=class n{constructor(e){this.user=e.user,this.providerId=e.providerId,this._tokenResponse=e._tokenResponse,this.operationType=e.operationType}static async _fromIdTokenResponse(e,t,i,r=!1){let s=await N._fromIdTokenResponse(e,i,r),o=ni(i);return new n({user:s,providerId:o,_tokenResponse:i,operationType:t})}static async _forOperation(e,t,i){await e._updateTokensIfNecessary(i,!0);let r=ni(i);return new n({user:e,providerId:r,_tokenResponse:i,operationType:t})}};function ni(n){return n.providerId?n.providerId:"phoneNumber"in n?"phone":null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ht=class n extends w{constructor(e,t,i,r){super(t.code,t.message),this.operationType=i,this.user=r,Object.setPrototypeOf(this,n.prototype),this.customData={appName:e.name,tenantId:e.tenantId??void 0,_serverResponse:t.customData._serverResponse,operationType:i}}static _fromErrorAndOperation(e,t,i,r){return new n(e,t,i,r)}};function Ri(n,e,t,i){return(e==="reauthenticate"?t._getReauthenticationResolver(n):t._getIdTokenResponse(n)).catch(s=>{throw s.code==="auth/multi-factor-auth-required"?Ht._fromErrorAndOperation(n,s,e,i):s})}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Zs(n,e,t=!1){let i=await pe(n,e._linkToIdToken(n.auth,await n.getIdToken()),t);return K._forOperation(n,"link",i)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function eo(n,e,t=!1){let{auth:i}=n;if(T(i.app))return Promise.reject(D(i));let r="reauthenticate";try{let s=await pe(n,Ri(i,r,e,n),t);u(s.idToken,i,"internal-error");let o=Jt(s.idToken);u(o,i,"internal-error");let{sub:c}=o;return u(n.uid===c,i,"user-mismatch"),K._forOperation(n,r,s)}catch(s){throw s?.code==="auth/user-not-found"&&V(i,"user-mismatch"),s}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Ci(n,e,t=!1){if(T(n.app))return Promise.reject(D(n));let i="signIn",r=await Ri(n,i,e),s=await K._fromIdTokenResponse(n,i,r);return t||await n._updateCurrentUser(s.user),s}async function ki(n,e){return Ci(C(n),e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function to(n,e){return L(n,"POST","/v1/accounts:signInWithCustomToken",g(n,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function en(n,e){if(T(n.app))return Promise.reject(D(n));let t=C(n),i=await to(t,{token:e,returnSecureToken:!0}),r=await K._fromIdTokenResponse(t,"signIn",i);return await t._updateCurrentUser(r.user),r}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Oi(n,e,t){u(t.url?.length>0,n,"invalid-continue-uri"),u(typeof t.dynamicLinkDomain>"u"||t.dynamicLinkDomain.length>0,n,"invalid-dynamic-link-domain"),u(typeof t.linkDomain>"u"||t.linkDomain.length>0,n,"invalid-hosting-link-domain"),e.continueUrl=t.url,e.dynamicLinkDomain=t.dynamicLinkDomain,e.linkDomain=t.linkDomain,e.canHandleCodeInApp=t.handleCodeInApp,t.iOS&&(u(t.iOS.bundleId.length>0,n,"missing-ios-bundle-id"),e.iOSBundleId=t.iOS.bundleId),t.android&&(u(t.android.packageName.length>0,n,"missing-android-pkg-name"),e.androidInstallApp=t.android.installApp,e.androidMinimumVersionCode=t.android.minimumVersion,e.androidPackageName=t.android.packageName)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Ni(n){let e=C(n);e._getPasswordPolicyInternal()&&await e._updatePasswordPolicy()}async function tn(n,e,t){let i=C(n),r={requestType:"PASSWORD_RESET",email:e,clientType:"CLIENT_TYPE_WEB"};t&&Oi(i,r,t),await $(i,r,"getOobCode",Bs,"EMAIL_PASSWORD_PROVIDER")}async function nn(n,e,t){if(T(n.app))return Promise.reject(D(n));let i=C(n),o=await $(i,{returnSecureToken:!0,email:e,password:t,clientType:"CLIENT_TYPE_WEB"},"signUpPassword",Qs,"EMAIL_PASSWORD_PROVIDER").catch(a=>{throw a.code==="auth/password-does-not-meet-requirements"&&Ni(n),a}),c=await K._fromIdTokenResponse(i,"signIn",o);return await i._updateCurrentUser(c.user),c}function rn(n,e,t){return T(n.app)?Promise.reject(D(n)):ki(O(n),G.credential(e,t)).catch(async i=>{throw i.code==="auth/password-does-not-meet-requirements"&&Ni(n),i})}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function sn(n,e){let t=O(n),r={requestType:"VERIFY_EMAIL",idToken:await n.getIdToken()};e&&Oi(t.auth,r,e);let{email:s}=await Ws(t.auth,r);s!==n.email&&await n.reload()}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function on(n){return O(n).signOut()}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ii(n,e){return E(n,"POST","/v2/accounts/mfaEnrollment:start",g(n,e))}function no(n,e){return E(n,"POST","/v2/accounts/mfaEnrollment:finalize",g(n,e))}function io(n,e){return E(n,"POST","/v2/accounts/mfaEnrollment:start",g(n,e))}function ro(n,e){return E(n,"POST","/v2/accounts/mfaEnrollment:finalize",g(n,e))}var qe="__sak";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ge=class{constructor(e,t){this.storageRetriever=e,this.type=t}_isAvailable(){try{return this.storage?(this.storage.setItem(qe,"1"),this.storage.removeItem(qe),Promise.resolve(!0)):Promise.resolve(!1)}catch{return Promise.resolve(!1)}}_set(e,t){return this.storage.setItem(e,JSON.stringify(t)),Promise.resolve()}_get(e){let t=this.storage.getItem(e);return Promise.resolve(t?JSON.parse(t):null)}_remove(e){return this.storage.removeItem(e),Promise.resolve()}get storage(){return this.storageRetriever()}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var so=1e3,oo=10,Ke=class extends Ge{constructor(){super(()=>window.localStorage,"LOCAL"),this.boundEventHandler=(e,t)=>this.onStorageEvent(e,t),this.listeners={},this.localCache={},this.pollTimer=null,this.fallbackToPolling=Ps(),this._shouldAllowMigration=!0}forAllChangedKeys(e){for(let t of Object.keys(this.listeners)){let i=this.storage.getItem(t),r=this.localCache[t];i!==r&&e(t,r,i)}}onStorageEvent(e,t=!1){if(!e.key){this.forAllChangedKeys((o,c,a)=>{this.notifyListeners(o,a)});return}let i=e.key;t?this.detachListener():this.stopPolling();let r=()=>{let o=this.storage.getItem(i);!t&&this.localCache[i]===o||this.notifyListeners(i,o)},s=this.storage.getItem(i);Ss()&&s!==e.newValue&&e.newValue!==e.oldValue?setTimeout(r,oo):r()}notifyListeners(e,t){this.localCache[e]=t;let i=this.listeners[e];if(i)for(let r of Array.from(i))r(t&&JSON.parse(t))}startPolling(){this.stopPolling(),this.pollTimer=setInterval(()=>{this.forAllChangedKeys((e,t,i)=>{this.onStorageEvent(new StorageEvent("storage",{key:e,oldValue:t,newValue:i}),!0)})},so)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}attachListener(){window.addEventListener("storage",this.boundEventHandler)}detachListener(){window.removeEventListener("storage",this.boundEventHandler)}_addListener(e,t){Object.keys(this.listeners).length===0&&(this.fallbackToPolling?this.startPolling():this.attachListener()),this.listeners[e]||(this.listeners[e]=new Set,this.localCache[e]=this.storage.getItem(e)),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.detachListener(),this.stopPolling())}async _set(e,t){await super._set(e,t),this.localCache[e]=JSON.stringify(t)}async _get(e){let t=await super._get(e);return this.localCache[e]=JSON.stringify(t),t}async _remove(e){await super._remove(e),delete this.localCache[e]}};Ke.type="LOCAL";var an=Ke;/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ao=1e3;function Pt(n){let e=n.replace(/[\\^$.*+?()[\]{}|]/g,"\\$&"),t=RegExp(`${e}=([^;]+)`);return document.cookie.match(t)?.[1]??null}function Rt(n){return`${window.location.protocol==="http:"?"__dev_":"__HOST-"}FIREBASE_${n.split(":")[3]}`}var Wt=class{constructor(){this.type="COOKIE",this.listenerUnsubscribes=new Map}_getFinalTarget(e){if(typeof window===void 0)return e;let t=new URL(`${window.location.origin}/__cookies__`);return t.searchParams.set("finalTarget",e),t}async _isAvailable(){return typeof isSecureContext=="boolean"&&!isSecureContext||typeof navigator>"u"||typeof document>"u"?!1:navigator.cookieEnabled??!0}async _set(e,t){}async _get(e){if(!this._isAvailable())return null;let t=Rt(e);return window.cookieStore?(await window.cookieStore.get(t))?.value:Pt(t)}async _remove(e){if(!this._isAvailable()||!await this._get(e))return;let i=Rt(e);document.cookie=`${i}=;Max-Age=34560000;Partitioned;Secure;SameSite=Strict;Path=/;Priority=High`,await fetch("/__cookies__",{method:"DELETE"}).catch(()=>{})}_addListener(e,t){if(!this._isAvailable())return;let i=Rt(e);if(window.cookieStore){let c=(l=>{let d=l.changed.find(m=>m.name===i);d&&t(d.value),l.deleted.find(m=>m.name===i)&&t(null)}),a=()=>window.cookieStore.removeEventListener("change",c);return this.listenerUnsubscribes.set(t,a),window.cookieStore.addEventListener("change",c)}let r=Pt(i),s=setInterval(()=>{let c=Pt(i);c!==r&&(t(c),r=c)},ao),o=()=>clearInterval(s);this.listenerUnsubscribes.set(t,o)}_removeListener(e,t){let i=this.listenerUnsubscribes.get(t);i&&(i(),this.listenerUnsubscribes.delete(t))}};Wt.type="COOKIE";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Bt=class extends Ge{constructor(){super(()=>window.sessionStorage,"SESSION")}_addListener(e,t){}_removeListener(e,t){}};Bt.type="SESSION";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function co(n){return Promise.all(n.map(async e=>{try{return{fulfilled:!0,value:await e}}catch(t){return{fulfilled:!1,reason:t}}}))}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Je=class n{constructor(e){this.eventTarget=e,this.handlersMap={},this.boundEventHandler=this.handleEvent.bind(this)}static _getInstance(e){let t=this.receivers.find(r=>r.isListeningto(e));if(t)return t;let i=new n(e);return this.receivers.push(i),i}isListeningto(e){return this.eventTarget===e}async handleEvent(e){let t=e,{eventId:i,eventType:r,data:s}=t.data,o=this.handlersMap[r];if(!o?.size)return;t.ports[0].postMessage({status:"ack",eventId:i,eventType:r});let c=Array.from(o).map(async l=>l(t.origin,s)),a=await co(c);t.ports[0].postMessage({status:"done",eventId:i,eventType:r,response:a})}_subscribe(e,t){Object.keys(this.handlersMap).length===0&&this.eventTarget.addEventListener("message",this.boundEventHandler),this.handlersMap[e]||(this.handlersMap[e]=new Set),this.handlersMap[e].add(t)}_unsubscribe(e,t){this.handlersMap[e]&&t&&this.handlersMap[e].delete(t),(!t||this.handlersMap[e].size===0)&&delete this.handlersMap[e],Object.keys(this.handlersMap).length===0&&this.eventTarget.removeEventListener("message",this.boundEventHandler)}};Je.receivers=[];/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Di(n="",e=10){let t="";for(let i=0;i<e;i++)t+=Math.floor(Math.random()*10);return n+t}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var $t=class{constructor(e){this.target=e,this.handlers=new Set}removeMessageHandler(e){e.messageChannel&&(e.messageChannel.port1.removeEventListener("message",e.onMessage),e.messageChannel.port1.close()),this.handlers.delete(e)}async _send(e,t,i=50){let r=typeof MessageChannel<"u"?new MessageChannel:null;if(!r)throw new Error("connection_unavailable");let s,o;return new Promise((c,a)=>{let l=Di("",20);r.port1.start();let d=setTimeout(()=>{a(new Error("unsupported_event"))},i);o={messageChannel:r,onMessage(f){let m=f;if(m.data.eventId===l)switch(m.data.status){case"ack":clearTimeout(d),s=setTimeout(()=>{a(new Error("timeout"))},3e3);break;case"done":clearTimeout(s),c(m.data.response);break;default:clearTimeout(d),clearTimeout(s),a(new Error("invalid_response"));break}}},this.handlers.add(o),r.port1.addEventListener("message",o.onMessage),this.target.postMessage({eventType:e,eventId:l,data:t},[r.port2])}).finally(()=>{o&&this.removeMessageHandler(o)})}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ri(){return window}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Li(){return typeof ri().WorkerGlobalScope<"u"&&typeof ri().importScripts=="function"}async function lo(){if(!navigator?.serviceWorker)return null;try{return(await navigator.serviceWorker.ready).active}catch{return null}}function uo(){return navigator?.serviceWorker?.controller||null}function ho(){return Li()?self:null}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Mi="firebaseLocalStorageDb",fo=1,re="firebaseLocalStorage",Ye="fbase_key",si="firebase:auth:idb",po=800,mo=3,oi=800,Ae=2500,ne="DB_TIMEOUT",J=class{constructor(e){this.request=e}toPromise(e=Ae){return new Promise((t,i)=>{let r=!1,s=setTimeout(()=>{if(!r){r=!0;try{this.request.transaction?.abort()}catch{}i(new Error(ne))}},e);this.request.addEventListener("success",()=>{r||(r=!0,clearTimeout(s),t(this.request.result))}),this.request.addEventListener("error",()=>{r||(r=!0,clearTimeout(s),i(this.request.error))})})}};function it(n,e){return n.transaction([re],e?"readwrite":"readonly").objectStore(re)}function go(){let n=indexedDB.deleteDatabase(Mi);return new J(n).toPromise()}function Ui(){let n=indexedDB.open(Mi,fo);return new Promise((e,t)=>{let i=!1,r=setTimeout(()=>{i||(i=!0,t(new Error(ne)))},Ae);n.addEventListener("error",()=>{i||(i=!0,clearTimeout(r),t(n.error))}),n.addEventListener("upgradeneeded",()=>{let s=n.result;try{s.createObjectStore(re,{keyPath:Ye})}catch(o){i||(i=!0,clearTimeout(r),t(o))}}),n.addEventListener("success",async()=>{let s=n.result;if(i){s.close();return}if(clearTimeout(r),s.objectStoreNames.contains(re))i=!0,e(s);else{s.close();try{await go();let o=await Ui();i=!0,e(o)}catch(o){i||(i=!0,t(o))}}})})}async function _o(n,e,t,i=Ae){let r=it(n,!0).put({[Ye]:e,value:t});return new J(r).toPromise(i)}async function Io(n,e){let t=it(n,!1).get(e),i=await new J(t).toPromise();return i===void 0?null:i.value}function Eo(n,e,t=Ae){let i=it(n,!0).delete(e);return new J(i).toPromise(t)}function yo(n){return n.error?n.error:typeof DOMException=="function"?new DOMException("Transaction aborted","AbortError"):new Error("Transaction aborted")}function ai(n,e){if(n===void 0)return!0;try{return JSON.stringify(n.value)!==JSON.stringify(e)}catch{return!0}}function Ct(n,e,t,i=Ae){let r=n.transaction([re],"readwrite"),s=r.objectStore(re);return new Promise((o,c)=>{let a=!1,l=!1,d={changed:!0,skipped:!1,existingValue:null},f=setTimeout(()=>{if(!a){a=!0;try{r.abort()}catch{}c(new Error(ne))}},i),m=h=>{a||(a=!0,clearTimeout(f),o(h))},_=h=>{a||(a=!0,clearTimeout(f),c(h))};try{r.addEventListener("complete",()=>{l&&m(d)}),r.addEventListener("error",()=>_(r.error??new Error("IndexedDB transaction error"))),r.addEventListener("abort",()=>_(yo(r)));let h=s.get(e);h.addEventListener("error",()=>_(h.error)),h.addEventListener("success",()=>{if(!a)try{let I=h.result,b=I?.value??null,{request:v,changed:rt}=t(s,I);if(!v){d={changed:!1,skipped:!0,existingValue:b},l=!0;return}d={changed:rt,skipped:!1,existingValue:b},v.addEventListener("error",()=>_(v.error)),v.addEventListener("success",()=>{l=!0})}catch(I){try{r.abort()}catch{}_(I)}})}catch(h){_(h)}})}var Xe=class{resumeSync(){this.isClosing=!1,Object.keys(this.listeners).length>0&&(this.startSync(),this.schedulePoll())}registerLifecycleListeners(){typeof window<"u"&&typeof window.addEventListener=="function"&&(window.addEventListener("pagehide",this.onPageHide),window.addEventListener("pageshow",this.onPageShow),window.addEventListener("focus",this.onFocus)),typeof document<"u"&&typeof document.addEventListener=="function"&&document.addEventListener("visibilitychange",this.onVisibilityChange)}unregisterLifecycleListeners(){typeof window<"u"&&typeof window.removeEventListener=="function"&&(window.removeEventListener("pagehide",this.onPageHide),window.removeEventListener("pageshow",this.onPageShow),window.removeEventListener("focus",this.onFocus)),typeof document<"u"&&typeof document.removeEventListener=="function"&&document.removeEventListener("visibilitychange",this.onVisibilityChange)}constructor(){this.type="LOCAL",this.dbPromise=null,this._shouldAllowMigration=!0,this.listeners={},this.localCache={},this.pollTimer=null,this.broadcastChannel=null,this.activePollPromise=null,this.pollQueued=!1,this.pollPendingAfterWrite=!1,this.pollGeneration=0,this.isClosing=!1,this.pendingWrites=0,this.receiver=null,this.sender=null,this.serviceWorkerReceiverAvailable=!1,this.activeServiceWorker=null,this.onPageHide=()=>{this.isClosing=!0,this.stopSync(),this.dbPromise&&(this.dbPromise.then(e=>e.close()).catch(()=>{}),this.dbPromise=null)},this.onPageShow=()=>{this.isClosing&&this.resumeSync()},this.onVisibilityChange=()=>{typeof document<"u"&&document.visibilityState==="visible"&&Object.keys(this.listeners).length>0&&(this.isClosing?this.resumeSync():this.broadcastChannel&&this.schedulePoll())},this.onFocus=()=>{!this.isClosing&&this.broadcastChannel&&!this.activePollPromise&&Object.keys(this.listeners).length>0&&this.schedulePoll()},this._workerInitializationPromise=this.initializeServiceWorkerMessaging().then(()=>{},()=>{})}async _openDb(){if(this.dbPromise)return this.dbPromise;let e=Ui();return this.dbPromise=e,e.catch(()=>{this.dbPromise===e&&(this.dbPromise=null)}),e}async _withRetries(e,t=()=>!0){let i=0;for(;;){if(!t())return;let r,s=null;try{let o=this._openDb();return s=this.dbPromise,r=await o,t()?await e(r):void 0}catch(o){if(r)r.close(),s&&this.dbPromise===s&&(this.dbPromise=null);else if(this.dbPromise&&this.dbPromise===s){let a=this.dbPromise;this.dbPromise=null;try{(await a).close()}catch{}}if(o instanceof Error&&o.message===ne||!t()||i++>mo)throw o}}}async initializeServiceWorkerMessaging(){return Li()?this.initializeReceiver():this.initializeSender()}async initializeReceiver(){this.receiver=Je._getInstance(ho()),this.receiver._subscribe("keyChanged",async(e,t)=>({keyProcessed:(await this._poll()).includes(t.key)})),this.receiver._subscribe("ping",async(e,t)=>["keyChanged"])}async initializeSender(){if(this.activeServiceWorker=await lo(),!this.activeServiceWorker)return;this.sender=new $t(this.activeServiceWorker);let e=await this.sender._send("ping",{},800);e&&e[0]?.fulfilled&&e[0]?.value.includes("keyChanged")&&(this.serviceWorkerReceiverAvailable=!0)}async notifyServiceWorker(e){if(!(!this.sender||!this.activeServiceWorker||uo()!==this.activeServiceWorker))try{await this.sender._send("keyChanged",{key:e},this.serviceWorkerReceiverAvailable?800:50)}catch{}}async _probeAvailability(){try{return typeof indexedDB>"u"||!indexedDB?{available:!1,timedOut:!1}:(await this._withRetries(async e=>{await _o(e,qe,"1",oi),await Eo(e,qe,oi)}),{available:!0,timedOut:!1})}catch(e){return{available:!1,timedOut:e instanceof Error&&e.message===ne}}}async _isAvailable(){let{available:e}=await this._probeAvailability();return e}async _withPendingWrite(e){this.pendingWrites++;try{return await e()}finally{this.pendingWrites--,this.pendingWrites===0&&this.pollPendingAfterWrite&&(this.pollPendingAfterWrite=!1,!this.isClosing&&Object.keys(this.listeners).length>0&&this.schedulePoll())}}async _set(e,t){return(await this._withPendingWrite(async()=>{let r=await this._withRetries(s=>Ct(s,e,(o,c)=>({changed:ai(c,t),request:o.put({[Ye]:e,value:t})})));return this.localCache[e]=t,r})).changed&&this.notifyBroadcastChannel(e),this.notifyServiceWorker(e)}async _setIf(e,t,i){let r=await this._withPendingWrite(async()=>{let s=await this._withRetries(o=>Ct(o,e,(c,a)=>{let l=a?.value??null;return i(l)?{changed:ai(a,t),request:c.put({[Ye]:e,value:t})}:{request:null,changed:!1}}));return this.localCache[e]=s.skipped?s.existingValue:t,s});return r.skipped?{persisted:!1,existingValue:r.existingValue}:(r.changed&&this.notifyBroadcastChannel(e),await this.notifyServiceWorker(e),{persisted:!0})}async _get(e){try{let t=await this._withRetries(i=>Io(i,e));return this.localCache[e]=t,t}catch(t){if(t instanceof Error&&t.message===ne&&Object.prototype.hasOwnProperty.call(this.localCache,e))return this.localCache[e];throw t}}async _remove(e){return(await this._withPendingWrite(async()=>{let i=await this._withRetries(r=>Ct(r,e,(s,o)=>({changed:o!==void 0,request:s.delete(e)})));return delete this.localCache[e],i})).changed&&this.notifyBroadcastChannel(e),this.notifyServiceWorker(e)}async _poll(){if(this.isClosing)return[];if(this.pendingWrites!==0)return this.pollPendingAfterWrite=!0,[];let e=this.pollGeneration;try{let t=await this._withRetries(s=>{let o=it(s,!1).getAll();return new J(o).toPromise()},()=>!this.isClosing&&e===this.pollGeneration);if(this.isClosing||e!==this.pollGeneration)return[];if(!t)return[];if(this.pendingWrites!==0)return this.pollPendingAfterWrite=!0,[];let i=[],r=new Set;if(t.length!==0)for(let{fbase_key:s,value:o}of t)r.add(s),JSON.stringify(this.localCache[s])!==JSON.stringify(o)&&(this.notifyListeners(s,o),i.push(s));for(let s of Object.keys(this.localCache))this.localCache[s]&&!r.has(s)&&(this.notifyListeners(s,null),i.push(s));return i}catch(t){return!this.isClosing&&e===this.pollGeneration&&ce(`Firebase Auth cross-tab polling failed with error: ${t}`),[]}}notifyListeners(e,t){this.localCache[e]=t;let i=this.listeners[e];if(i)for(let r of Array.from(i))r(t)}schedulePoll(){if(!(this.isClosing||Object.keys(this.listeners).length===0)){if(this.activePollPromise){this.pollQueued=!0;return}this.activePollPromise=this._poll().then(()=>{}).finally(()=>{this.activePollPromise=null,this.pollQueued&&!this.isClosing&&Object.keys(this.listeners).length>0&&(this.pollQueued=!1,this.schedulePoll())})}}startBroadcastChannel(){if(typeof BroadcastChannel!="function")return!1;try{let e=new BroadcastChannel(si);return e.onmessage=t=>{let i=t.data?.key;typeof i=="string"&&!Object.prototype.hasOwnProperty.call(this.listeners,i)||this.schedulePoll()},this.broadcastChannel=e,!0}catch{return!1}}stopBroadcastChannel(){this.broadcastChannel&&(this.broadcastChannel.onmessage=null,this.broadcastChannel.close(),this.broadcastChannel=null)}notifyBroadcastChannel(e){if(typeof BroadcastChannel=="function")try{if(this.broadcastChannel)this.broadcastChannel.postMessage({key:e});else{let t=new BroadcastChannel(si);try{t.postMessage({key:e})}finally{t.close()}}}catch{}}startSync(){this.stopSync(),!this.startBroadcastChannel()&&this.startPolling()}stopSync(){this.pollGeneration++,this.stopBroadcastChannel(),this.stopPolling(),this.pollQueued=!1,this.pollPendingAfterWrite=!1}startPolling(){this.stopPolling(),this.pollTimer=setInterval(()=>{this.activePollPromise||this.schedulePoll()},po)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}_addListener(e,t){Object.keys(this.listeners).length===0&&(this.isClosing=!1,this.startSync(),this.registerLifecycleListeners()),this.listeners[e]||(this.listeners[e]=new Set,e in this.localCache||this._get(e).catch(()=>{})),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.stopSync(),this.unregisterLifecycleListeners())}};Xe.type="LOCAL";var cn=Xe;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ci(n,e){return E(n,"POST","/v2/accounts/mfaSignIn:start",g(n,e))}function wo(n,e){return E(n,"POST","/v2/accounts/mfaSignIn:finalize",g(n,e))}function To(n,e){return E(n,"POST","/v2/accounts/mfaSignIn:finalize",g(n,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ha=Ds("rcb"),fa=new z(3e4,6e4);/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ue="recaptcha";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function vo(n,e,t){if(!n._getRecaptchaConfig())try{await Ms(n)}catch{console.log("Failed to initialize reCAPTCHA Enterprise config. Triggering the reCAPTCHA v2 verification.")}try{let i;if(typeof e=="string"?i={phoneNumber:e}:i=e,"session"in i){let r=i.session;if("phoneNumber"in i){u(r.type==="enroll",n,"internal-error");let s={idToken:r.credential,phoneEnrollmentInfo:{phoneNumber:i.phoneNumber,clientType:"CLIENT_TYPE_WEB"}};return(await $(n,s,"mfaSmsEnrollment",async(l,d)=>{if(d.phoneEnrollmentInfo.captchaResponse===he){u(t?.type===Ue,l,"argument-error");let f=await kt(l,d,t);return ii(l,f)}return ii(l,d)},"PHONE_PROVIDER").catch(l=>Promise.reject(l))).phoneSessionInfo.sessionInfo}else{u(r.type==="signin",n,"internal-error");let s=i.multiFactorHint?.uid||i.multiFactorUid;u(s,n,"missing-multi-factor-info");let o={mfaPendingCredential:r.credential,mfaEnrollmentId:s,phoneSignInInfo:{clientType:"CLIENT_TYPE_WEB"}};return(await $(n,o,"mfaSmsSignIn",async(d,f)=>{if(f.phoneSignInInfo.captchaResponse===he){u(t?.type===Ue,d,"argument-error");let m=await kt(d,f,t);return ci(d,m)}return ci(d,f)},"PHONE_PROVIDER").catch(d=>Promise.reject(d))).phoneResponseInfo.sessionInfo}}else{let r={phoneNumber:i.phoneNumber,clientType:"CLIENT_TYPE_WEB"};return(await $(n,r,"sendVerificationCode",async(a,l)=>{if(l.captchaResponse===he){u(t?.type===Ue,a,"argument-error");let d=await kt(a,l,t);return ti(a,d)}return ti(a,l)},"PHONE_PROVIDER").catch(a=>Promise.reject(a))).sessionInfo}}finally{t?._reset()}}async function kt(n,e,t){u(t.type===Ue,n,"argument-error");let i=await t.verify();u(typeof i=="string",n,"argument-error");let r={...e};if("phoneEnrollmentInfo"in r){let s=r.phoneEnrollmentInfo.phoneNumber,o=r.phoneEnrollmentInfo.captchaResponse,c=r.phoneEnrollmentInfo.clientType,a=r.phoneEnrollmentInfo.recaptchaVersion;return Object.assign(r,{phoneEnrollmentInfo:{phoneNumber:s,recaptchaToken:i,captchaResponse:o,clientType:c,recaptchaVersion:a}}),r}else if("phoneSignInInfo"in r){let s=r.phoneSignInInfo.captchaResponse,o=r.phoneSignInInfo.clientType,c=r.phoneSignInInfo.recaptchaVersion;return Object.assign(r,{phoneSignInInfo:{recaptchaToken:i,captchaResponse:s,clientType:o,recaptchaVersion:c}}),r}else return Object.assign(r,{recaptchaToken:i}),r}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ve=class n{constructor(e){this.providerId=n.PROVIDER_ID,this.auth=C(e)}verifyPhoneNumber(e,t){return vo(this.auth,e,O(t))}static credential(e,t){return Ie._fromVerification(e,t)}static credentialFromResult(e){let t=e;return n.credentialFromTaggedObject(t)}static credentialFromError(e){return n.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;let{phoneNumber:t,temporaryProof:i}=e;return t&&i?Ie._fromTokenResponse(t,i):null}};ve.PROVIDER_ID="phone";ve.PHONE_SIGN_IN_METHOD="phone";/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var be=class extends j{constructor(e){super("custom","custom"),this.params=e}_getIdTokenResponse(e){return te(e,this._buildIdpRequest())}_linkToIdToken(e,t){return te(e,this._buildIdpRequest(t))}_getReauthenticationResolver(e){return te(e,this._buildIdpRequest())}_buildIdpRequest(e){let t={requestUri:this.params.requestUri,sessionId:this.params.sessionId,postBody:this.params.postBody,tenantId:this.params.tenantId,pendingToken:this.params.pendingToken,returnSecureToken:!0,returnIdpCredential:!0};return e&&(t.idToken=e),t}};function bo(n){return Ci(n.auth,new be(n),n.bypassAuthState)}function Ao(n){let{auth:e,user:t}=n;return u(t,e,"internal-error"),eo(t,new be(n),n.bypassAuthState)}async function So(n){let{auth:e,user:t}=n;return u(t,e,"internal-error"),Zs(t,new be(n),n.bypassAuthState)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var zt=class{constructor(e,t,i,r,s=!1){this.auth=e,this.resolver=i,this.user=r,this.bypassAuthState=s,this.pendingPromise=null,this.eventManager=null,this.isProcessingEvent=!1,this.filter=Array.isArray(t)?t:[t]}execute(){return new Promise(async(e,t)=>{this.pendingPromise={resolve:e,reject:t};try{if(this.eventManager=await this.resolver._initialize(this.auth),!this.pendingPromise||(await this.onExecution(),!this.pendingPromise))return;this.eventManager.registerConsumer(this)}catch(i){this.reject(i)}})}async onAuthEvent(e){if(!this.pendingPromise||this.isProcessingEvent)return;this.isProcessingEvent=!0,this.unregisterConsumer();let{urlResponse:t,sessionId:i,postBody:r,tenantId:s,error:o,type:c}=e;if(o){this.reject(o);return}let a={auth:this.auth,requestUri:t,sessionId:i,tenantId:s||void 0,postBody:r||void 0,user:this.user,bypassAuthState:this.bypassAuthState},l;try{l=await this.getIdpTask(c)(a)}catch(d){this.reject(d);return}this.resolve(l)}onError(e){this.isProcessingEvent||this.reject(e)}getIdpTask(e){switch(e){case"signInViaPopup":case"signInViaRedirect":return bo;case"linkViaPopup":case"linkViaRedirect":return So;case"reauthViaPopup":case"reauthViaRedirect":return Ao;default:V(this.auth,"internal-error")}}resolve(e){if(!this.pendingPromise)return;let{resolve:t}=this.pendingPromise;this.pendingPromise=null,t(e),this.unregisterAndCleanUp()}reject(e){if(!this.pendingPromise)return;let{reject:t}=this.pendingPromise;this.pendingPromise=null,t(e),this.unregisterAndCleanUp()}unregisterConsumer(){this.eventManager&&(this.eventManager.unregisterConsumer(this),this.eventManager=null)}unregisterAndCleanUp(){this.unregisterConsumer(),this.pendingPromise=null,this.cleanUp()}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Po=new z(2e3,1e4);var jt=class n extends zt{constructor(e,t,i,r,s){super(e,t,r,s),this.provider=i,this.authWindow=null,this.pollId=null,this.pollStopped=!1,n.currentPopupAction&&n.currentPopupAction.cancel(),n.currentPopupAction=this}async executeNotNull(){let e=await this.execute();return u(e,this.auth,"internal-error"),e}async onExecution(){fe(this.filter.length===1,"Popup operations only handle one event");let e=Di();if(this.authWindow=await this.resolver._openPopup(this.auth,this.provider,this.filter[0],e),this.pollStopped){this.authWindow.close(),this.authWindow=null;return}this.authWindow.associatedEvent=e,this.resolver._originValidation(this.auth).catch(t=>{this.reject(t)}),this.resolver._isIframeWebStorageSupported(this.auth,t=>{t||this.reject(B(this.auth,"web-storage-unsupported"))}),this.pollUserCancellation()}onAuthEvent(e){return this.stopPolling(),super.onAuthEvent(e)}get eventId(){return this.authWindow?.associatedEvent||null}cancel(){this.reject(B(this.auth,"cancelled-popup-request"))}cleanUp(){this.authWindow&&this.authWindow.close(),this.stopPolling(),this.authWindow=null,n.currentPopupAction===this&&(n.currentPopupAction=null)}stopPolling(){this.pollStopped=!0,this.pollId!==null&&(window.clearTimeout(this.pollId),this.pollId=null)}pollUserCancellation(){let e=()=>{if(!this.pollStopped){if(this.authWindow?.window?.closed){this.pollId=window.setTimeout(()=>{this.pollId=null,!this.pollStopped&&this.reject(B(this.auth,"popup-closed-by-user"))},2e3);return}this.pollId=window.setTimeout(e,Po.get())}};e()}};jt.currentPopupAction=null;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var pa=600*1e3;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ma=new z(3e4,6e4);/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ga=new z(5e3,15e3);/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var _a=encodeURIComponent("fac");/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Qe=class{constructor(e){this.factorId=e}_process(e,t,i){switch(t.type){case"enroll":return this._finalizeEnroll(e,t.credential,i);case"signin":return this._finalizeSignIn(e,t.credential);default:return R("unexpected MultiFactorSessionType")}}},qt=class n extends Qe{constructor(e){super("phone"),this.credential=e}static _fromCredential(e){return new n(e)}_finalizeEnroll(e,t,i){return no(e,{idToken:t,displayName:i,phoneVerificationInfo:this.credential._makeVerificationRequest()})}_finalizeSignIn(e,t){return wo(e,{mfaPendingCredential:t,phoneVerificationInfo:this.credential._makeVerificationRequest()})}},Ze=class{constructor(){}static assertion(e){return qt._fromCredential(e)}};Ze.FACTOR_ID="phone";var et=class{static assertionForEnrollment(e,t){return tt._fromSecret(e,t)}static assertionForSignIn(e,t){return tt._fromEnrollmentId(e,t)}static async generateSecret(e){let t=e;u(typeof t.user?.auth<"u","internal-error");let i=await io(t.user.auth,{idToken:t.credential,totpEnrollmentInfo:{}});return nt._fromStartTotpMfaEnrollmentResponse(i,t.user.auth)}};et.FACTOR_ID="totp";var tt=class n extends Qe{constructor(e,t,i){super("totp"),this.otp=e,this.enrollmentId=t,this.secret=i}static _fromSecret(e,t){return new n(t,void 0,e)}static _fromEnrollmentId(e,t){return new n(t,e)}async _finalizeEnroll(e,t,i){return u(typeof this.secret<"u",e,"argument-error"),ro(e,{idToken:t,displayName:i,totpVerificationInfo:this.secret._makeTotpVerificationInfo(this.otp)})}async _finalizeSignIn(e,t){u(this.enrollmentId!==void 0&&this.otp!==void 0,e,"argument-error");let i={verificationCode:this.otp};return To(e,{mfaPendingCredential:t,mfaEnrollmentId:this.enrollmentId,totpVerificationInfo:i})}},nt=class n{constructor(e,t,i,r,s,o,c){this.sessionInfo=o,this.auth=c,this.secretKey=e,this.hashingAlgorithm=t,this.codeLength=i,this.codeIntervalSeconds=r,this.enrollmentCompletionDeadline=s}static _fromStartTotpMfaEnrollmentResponse(e,t){return new n(e.totpSessionInfo.sharedSecretKey,e.totpSessionInfo.hashingAlgorithm,e.totpSessionInfo.verificationCodeLength,e.totpSessionInfo.periodSec,new Date(e.totpSessionInfo.finalizeEnrollmentTime).toUTCString(),e.totpSessionInfo.sessionInfo,t)}_makeTotpVerificationInfo(e){return{sessionInfo:this.sessionInfo,verificationCode:e}}generateQrCodeUrl(e,t){let i=!1;return(Le(e)||Le(t))&&(i=!0),i&&(Le(e)&&(e=this.auth.currentUser?.email||"unknownuser"),Le(t)&&(t=this.auth.name)),`otpauth://totp/${t}:${e}?secret=${this.secretKey}&issuer=${t}&algorithm=${this.hashingAlgorithm}&digits=${this.codeLength}`}};function Le(n){return typeof n>"u"||n?.length===0}var li="@firebase/auth",ui="1.13.13";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Gt=class{constructor(e){this.auth=e,this.internalListeners=new Map}getUid(){return this.assertAuthConfigured(),this.auth.currentUser?.uid||null}async getToken(e){return this.assertAuthConfigured(),await this.auth._initializationPromise,this.auth.currentUser?{accessToken:await this.auth.currentUser.getIdToken(e)}:null}addAuthTokenListener(e){if(this.assertAuthConfigured(),this.internalListeners.has(e))return;let t=this.auth.onIdTokenChanged(i=>{e(i?.stsTokenManager.accessToken||null)});this.internalListeners.set(e,t),this.updateProactiveRefresh()}removeAuthTokenListener(e){this.assertAuthConfigured();let t=this.internalListeners.get(e);t&&(this.internalListeners.delete(e),t(),this.updateProactiveRefresh())}assertAuthConfigured(){u(this.auth._initializationPromise,"dependent-sdk-initialized-before-auth")}updateProactiveRefresh(){this.internalListeners.size>0?this.auth._startProactiveRefresh():this.auth._stopProactiveRefresh()}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ro(n){switch(n){case"Node":return"node";case"ReactNative":return"rn";case"Worker":return"webworker";case"Cordova":return"cordova";case"WebExtension":return"web-extension";default:return}}function Co(n){ee(new A("auth",(e,{options:t})=>{let i=e.getProvider("app").getImmediate(),r=e.getProvider("heartbeat"),s=e.getProvider("app-check-internal"),{apiKey:o,authDomain:c}=i.options;u(o&&!o.includes(":"),"invalid-api-key",{appName:i.name});let a={apiKey:o,authDomain:c,clientPlatform:n,apiHost:"identitytoolkit.googleapis.com",tokenApiHost:"securetoken.googleapis.com",apiScheme:"https",sdkClientVersion:Ai(n)},l=new Ut(i,r,s,a);return Us(l,t),l},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e,t,i)=>{e.getProvider("auth-internal").initialize()})),ee(new A("auth-internal",e=>{let t=C(e.getProvider("auth").getImmediate());return(i=>new Gt(i))(t)},"PRIVATE").setInstantiationMode("EXPLICIT")),x(li,ui,Ro(n)),x(li,ui,"esm2020")}/**
 * @license
 * Copyright 2026 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ko(){return document.getElementsByTagName("head")?.[0]??document}function Oo(n){return new Promise((e,t)=>{let i=document.createElement("script");try{Gn(i,n)}catch(r){t(r);return}i.onload=e,i.onerror=r=>{let s=B("internal-error");s.customData=r,t(s)},i.type="text/javascript",i.charset="UTF-8",ko().appendChild(i)})}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var No=300,Ia=gn("authIdTokenMaxAge")||No;ks({loadJS:Oo,gapiScript:"https://apis.google.com/js/api.js",recaptchaV2Script:"https://www.google.com/recaptcha/api.js",recaptchaEnterpriseScript:"https://www.google.com/recaptcha/enterprise.js?render="});Co("Browser");return Bi(Do);})();

import * as T from './three.mjs'
const arenaHalf=72
const sites=[[-37,37],[37,-37],[-37,-37],[37,37],[0,41],[0,-41],[41,0],[-41,0]]
const cover=[]
for(let side of [-1,1]){
 for(let sign of [-1,1]){
  cover.push([side*10,sign*10,5.6,3,3.8],[side*17,sign*6,2.4,4,2.7],[side*5,sign*17,3.6,2.6,2.45])
  cover.push([side*24,sign*24,6,6,8.5],[side*24,sign*12,4,8,2.9],
   [side*12,sign*25,8,3,3.2],[side*29,sign*35,7,3.2,3.8],
   [side*37,sign*17,4,9,5.5],[side*17,sign*37,5,4,4.2],
   [side*7,sign*40,3,6,2.6],[side*42,sign*6,5,2.5,2.5],
   [side*42,sign*28,3,4,3.4],[side*26,sign*42,4,2.5,2.4])
 }
 cover.push([side*6,0,2.5,6,3.2],[0,side*7,4.4,2.3,2.25])
 cover.push([side*31,0,3.5,8,4.5],[0,side*31,9,3.5,4.5])
}
// The outer districts share these dimensions with rendering, AI and host collision.
const shafts=[],craters=[],outposts=[]
for(const a of [-1,1]){
 const tunnel=[51*a,0,6,22,5.3,4.15]
 shafts.push(tunnel);cover.push(tunnel)
 cover.push([47*a,0,2,22,5.3],[55*a,0,2,22,5.3],[64*a,0,5,12,8.7])
 cover.push([0,54*a,12,5,6.8],[0,65*a,7,3,3.8])
 sites.push([61*a,0],[0,60*a])
 for(const b of [-1,1]){
  craters.push([54*a,50*b,9.3])
  outposts.push([30*a,56*b])
  sites.push([63*a,62*b])
  cover.push([30*a,56*b,9,10,9.6],[20*a,53*b,4,8,4.6],[41*a,56*b,4,11,3.5],
   [28*a,66*b,15,2.4,2.7],[10*a,62*b,5,4,2.6],[13*a,47*b,8,2,3.6],
   [54*a,23*b,8,6,5.8],[63*a,32*b,4,9,4.1],[48*a,34*b,5,5,3.8],
   [46*a,45*b,5,3.8,2.4],[67*a,51*b,3,9,4.9],[56*a,65*b,11,3,2.5],[62*a,14*b,5,4,3.3])
 }
}
// The outer ring, tunnels, numbered towers and team bases are common to all sectors.
const sectors={
 frontier:{name:'Рубеж',detail:'Базы и тоннели',tint:'#ff925b',mist:0xb57976,key:0xffd0a6,sky:[1,1,1],panels:[0xe54918,0x168396]},
 reactor:{name:'Реактор',detail:'Башни и ближний бой',tint:'#72f5db',mist:0x538da2,key:0xc2f8ff,sky:[.43,1.52,2.1],panels:[0x2a7195,0x098978]},
 docks:{name:'Верфь',detail:'Длинные коридоры',tint:'#c4a4ff',mist:0x84709d,key:0xf7cdff,sky:[.88,.89,2.25],panels:[0x79539d,0xb17937]}
}
let activeSector='frontier'
const originalCover=cover.slice()
function sectorLayout(name){
 if(name==='frontier')return originalCover.slice()
 const layout=originalCover.filter(([x,z])=>Math.max(Math.abs(x),Math.abs(z))>35||Math.abs(x)===24&&Math.abs(z)===24)
 for(const a of [-1,1]){
  if(name==='reactor')layout.push([a*15,0,3,7,5.1],[0,a*15,7,3,5.1],[a*27,0,5,6,3.8],[0,a*27,6,4,3.8])
  else layout.push([a*8,0,2.6,22,3.4],[a*23,0,3,16,6.1],[0,a*30,14,2.4,2.6])
  for(const b of [-1,1]){
   if(name==='reactor'){
    layout.push([a*7,b*7,4.2,4.2,9.3],[a*9,b*16,3,8,2.6],[a*16,b*9,8,3,2.6],
     [a*18,b*18,3.6,3.6,4.1],[a*26,b*10,3.2,8,4.6],[a*11,b*26,8,3.2,4.6],
     [a*33,b*16,3,5,3],[a*17,b*33,5,3,3],[a*30,b*31,7,3.1,5.2])
   }else{
    layout.push([a*4,b*10,2.3,5.2,2.45],[a*6,b*19,3.8,7.2,4.8],[a*16,b*21,2.3,13,3.45],
     [a*16,b*5,2.4,7,2.4],[a*23,b*14,8,2.6,3.1],[a*34,b*11,2.4,14,4.9],
     [a*30,b*27,2.4,10,3.8],[a*21,b*30,8,2.5,3.4],[a*9,b*34,3,2.3,2.5])
   }
  }
 }
 return layout
}
function pilotLevel(stats){return 1+Math.floor((stats.kills+stats.wins*10+stats.played*2)/25)}
// Broad phase for the predictive movement and one-metre navigation grid.
const cells=Array.from({length:18*18},()=>[])
const bucket=x=>Math.max(0,Math.min(17,Math.floor((x+arenaHalf)/8)))
function indexSector(name){
 activeSector=name
 cover.splice(0,cover.length,...sectorLayout(name))
 for(const cell of cells)cell.length=0
 for(const box of cover){
 const [x,z,w,d]=box
 for(let row=bucket(z-d/2-.49);row<=bucket(z+d/2+.49);row++)
 for(let col=bucket(x-w/2-.49);col<=bucket(x+w/2+.49);col++)cells[row*18+col].push(box)
 }
}
indexSector(activeSector)
const guns=[
 {name:'Вектор',type:'Автомат',mag:30,delay:112,power:25,load:1450,range:65,tint:'#ff8755'},
 {name:'Гром',type:'Тяжёлый карабин',mag:7,delay:575,power:68,load:1730,range:85,tint:'#f8c674'},
 {name:'Искра',type:'Пистолет-пулемёт',mag:40,delay:69,power:18,load:1240,range:32,tint:'#4ce9ff'},
 {name:'Полюс',type:'Снайперская винтовка',mag:5,delay:1070,power:94,load:1960,range:140,tint:'#ca97ff'},
 {name:'Вулкан',type:'Дробовик',mag:8,delay:690,power:119,load:1870,range:22,tint:'#ff627b'},
 {name:'Титан',type:'Пулемёт',mag:72,delay:95,power:21,load:2940,range:59,tint:'#b3f37d'},
 {name:'Стриж',type:'Пистолет',mag:17,delay:162,power:28,load:890,range:36,tint:'#6be3cc'},
 {name:'Магма',type:'Тяжёлый пистолет',mag:8,delay:382,power:54,load:1220,range:52,tint:'#ffac71'},
 {name:'Шторм',type:'Скоростной автомат',mag:36,delay:83,power:21,load:1690,range:54,tint:'#88baef'},
 {name:'Оникс',type:'Тяжёлый автомат',mag:24,delay:148,power:35,load:1810,range:80,tint:'#fed65a'},
 {name:'Клык',type:'Боевой нож',melee:true,mag:0,delay:305,power:52,load:0,range:2.45,tint:'#7effd7'},
 {name:'Серп',type:'Плазменный нож',melee:true,mag:0,delay:630,power:103,load:0,range:2.15,tint:'#f8a2ff'},
 {name:'Луч',type:'Резервный бластер',mag:12,delay:238,power:19,load:1100,range:40,tint:'#9aedf4'},
 {name:'Гелиос',type:'Плазменная винтовка',mag:22,delay:172,power:44,load:1750,range:99,tint:'#49ffdf',recoil:.81,beam:true},
 {name:'Буран',type:'Автодробовик',mag:12,delay:394,power:85,load:2210,range:25,tint:'#ffa155',recoil:1.28,spread:.067},
 {name:'Зенит',type:'Рельсовая винтовка',mag:4,delay:1420,power:110,load:2380,range:144,tint:'#f8a5ff',recoil:1.52,beam:true},
 {name:'Кальдера',type:'Импульсный гранатомёт',mag:3,delay:1120,power:106,load:2550,range:46,tint:'#ff6535',recoil:1.55,blast:4.7},
 {name:'Рой',type:'Сверхскоростной ПП',mag:46,delay:57,power:15,load:1360,range:39,tint:'#e1fd6d',recoil:.55}
]
const backup=12
const squads=[
 {name:'Полярис',color:'#64e5ff',armor:0x159fe8},
 {name:'Феникс',color:'#ff916c',armor:0xff4b20}
]
const bases=squads.map((_,side)=>[[-37,37],[37,37],[0,41],[-22,39],[22,39]].map(([x,z])=>[x,side?-z:z]))
// Arena-specific balancing keeps the sustained damage increasing at each step.
const raceTiers=[
 [backup,19,238],[6,22,240],[7,38,372],[0,24,207],[2,16,126],
 [8,20,147],[14,73,499],[9,32,204],[1,61,361],[3,93,519],
 [5,23,121],[17,14,70],[13,40,189],[16,106,475],[0,27,115],
 [2,18,73],[8,22,85],[9,36,132],[14,89,310],[1,71,235],
 [3,102,320],[5,37,110],[17,20,56],[13,49,128],[15,114,279]
].map(([gun,power,delay])=>({...guns[gun],gun,power,delay}))
const killGoal=25
const finishCount=6
const validFinish=value=>Number.isInteger(value)&&value>=0&&value<finishCount?value:0
const normalizeFinishes=values=>guns.map((_,i)=>validFinish(values?.[i]))
const modes={
 classic:{name:'Все против всех',capacity:8,goal:killGoal,info:'25 убийств · до 8 бойцов',hint:'Каждый за себя'},
 team:{name:'Командный бой',capacity:10,teams:true,goal:killGoal,info:'25 убийств · 5 на 5',hint:'Полярис  /  Феникс'},
 race:{name:'Гонка вооружений',capacity:8,goal:killGoal,info:'25 ступеней · до 8 бойцов',hint:'Новое оружие за каждое убийство'},
 control:{name:'Контроль зоны',capacity:10,teams:true,goal:killGoal,info:'5 на 5 · 90 с контроля или 25 убийств',hint:'Удерживай центральное кольцо'},
 flag:{name:'Захват флага',capacity:10,teams:true,goal:killGoal,info:'5 на 5 · 3 флага или 25 убийств',hint:'Доставь чужой флаг на свою базу'},
 lab:{name:'Полигон',capacity:10,goal:killGoal,experimental:true,info:'Ранний доступ · полное снаряжение',hint:'Все виды оружия и запас предметов'},
 survival:{name:'Выживание',capacity:8,goal:killGoal,info:'Одна жизнь · до 8 бойцов',hint:'Останься последним внутри круга'}
}
function rules(mode){return Object.hasOwn(modes,mode)?modes[mode]:modes.classic}
function sameSide(p,q){return p.team>=0&&p.team===q.team}
function smallerTeam(players){
 return players.filter(p=>p.team===0).length<=players.filter(p=>p.team===1).length?0:1
}
function standings(list){
 return [...list].sort((a,b)=>b.points-a.points||a.reached-b.reached||a.index-b.index)
}
function raceWeapon(points){return raceTiers[Math.min(points,raceTiers.length-1)]}
function grantTier(p){
 const tier=raceWeapon(p.points)
 p.override=false;p.gun=tier.gun;p.owned=[tier.gun];p.reload=0
 p.rounds.fill(0);p.reserve.fill(0);p.rounds[p.gun]=tier.mag
}
function scoreKill(p,victim,match,now){
 p.points++;victim.hp=0;victim.dead=now+3000;victim.fire=false;victim.eliminated++
 match.log=p.name+'  ›  '+victim.name;p.reached=++match.events
 const goal=rules(p.mode).goal
 if(p.mode==='race'){
  if(p.points>=goal)match.winner=p.id
  else{
   grantTier(p);p.next=now+190
   notifyPlayer(p,'Уровень '+(p.points+1)+' · '+guns[p.gun].name)
  }
  return
 }
 dropPack(victim,now)
 if(rules(p.mode).teams){
  if(++match.totals[p.team]>=goal){
   match.winningTeam=p.team;match.winner='team-'+p.team
  }
 }else if(p.points>=goal)match.winner=p.id
}
const consumables=[
 {name:'Аптечка',info:'+45 здоровья',color:'#61ffb2'},
 {name:'Бронепластина',info:'+35 брони',color:'#58bfff'},
 {name:'Ускоритель',info:'Быстрый бег на 12 с',color:'#ffbb4a'},
 {name:'Граната',info:'Взрыв через 1,4 с',color:'#ff6942'},
 {name:'Эгида',info:'Щит на 6 с до атаки',color:'#9b91ff'}
]
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
const clean=value=>String(value??'').replace(/[\x00-\x1f<>\u202a-\u202e]/g,'').trim()
const round=n=>Math.round(n*100)/100
function legal(x,z,floor=0){
 return Math.max(Math.abs(x),Math.abs(z))<arenaHalf-.45&&!cells[bucket(z)*18+bucket(x)].some(([a,b,w,d,h,under])=>(!under||floor+2.13>under)&&h+.119>floor&&Math.abs(a-x)<w/2+.48&&Math.abs(b-z)<d/2+.48)
}
function move(p,dx,dz){
 if(legal(p.x+dx,p.z,p.floor))p.x+=dx
 if(legal(p.x,p.z+dz,p.floor))p.z+=dz
}
// Height in metres, sampled from the same ballistic arc on the host and the client.
const jumpMs=720,jumpPeak=1.4
function jumpHeight(age){
 if(!(age>0&&age<jumpMs))return 0
 const u=age/jumpMs
 return 4*jumpPeak*u*(1-u)
}
function elevation(p,now){return p.hp?jumpHeight(now-p.takeoff):0}
function obstacle(x,z,dx,dz,origin=0,slope=0){
 let dist=145
 for(const [a,b,w,d,height,under] of cover){
  const u=(a-x-w/2)/(dx||1e-8),v=(a-x+w/2)/(dx||1e-8)
  const l=(b-z-d/2)/(dz||1e-8),r=(b-z+d/2)/(dz||1e-8)
  let near=Math.max(Math.min(u,v),Math.min(l,r))
  const far=Math.min(Math.max(u,v),Math.max(l,r))
  if(near<0&&(origin>height||under&&origin<under))near=0
  if(near<0||near>far||near>=dist)continue
  if(under&&origin+slope*near<under){
   if(slope<=0)continue
   near=(under-origin)/slope
  }
  if(origin+slope*near>height){
   if(slope>=0)continue
   near=(height-origin)/slope
  }
  if(near<=far)dist=Math.min(dist,near)
 }
 return dist
}
function aimAt(p,q){return Math.atan2(q.x-p.x,p.z-q.z)}
function distance(p,q){return Math.hypot(p.x-q.x,p.z-q.z)}
function respawn(p,players,now){
 const alive=players.filter(q=>q!==p&&q.hp>0)
 const candidates=p.team>=0?bases[p.team]:sites
 const score=point=>Math.min(100,...alive.map(q=>{
  const d=Math.hypot(point[0]-q.x,point[1]-q.z)
  return sameSide(p,q)&&d>3?d+70:d
 }))
 const [x,z]=[...candidates].sort((a,b)=>score(b)-score(a))[0]
 const gun=p.bot?[0,1,2,3,4,5,6,7,8,9,13,14,15,16,17][(p.index+p.life*3)%15]:0
 Object.assign(p,{x,z,a:Math.atan2(-x,z),pitch:0,hp:100,life:p.life+1,shield:now+1450,
  dead:0,gun,owned:[gun,backup],rounds:guns.map((g,i)=>i===gun||i===backup?g.mag:0),
  reserve:guns.map((g,i)=>i===gun?g.mag*3:0),items:consumables.map(()=>0),armor:0,sprint:0,throwUntil:0,
  floor:0,fall:null,hook:null,hookReady:0,grapple:0,crouch:false,
  reload:0,vr:null,magStep:0,magTime:0,next:0,fire:false,dashEnd:0,dashAt:0,jump:0,takeoff:-Infinity,route:null})
 if(p.mode==='race')grantTier(p)
}
function makePlayer(id,name,players,bot=false,mode='classic'){
 const cap=rules(mode).capacity
 if(players.length>=cap)throw Error('Все места заняты')
 let index=0
 while(players.some(p=>p.index===index))index++
 const team=rules(mode).teams?smallerTeam(players):-1
 const p={id,index,name:clean(name).slice(0,16)||'Пилот',bot,life:0,points:0,gun:0,shot:0,hit:0,swap:0,action:0,burst:0,eliminated:0,
  mode,team,reached:0,skin:index%4,pick:0,use:0,dash:0,note:0,message:''}
 respawn(p,players,0)
 return p
}
// The server accepts bounded avatar-relative hand positions. No absolute muzzle coordinates.
function trackedPose(v){
 if(!Array.isArray(v)||v.length!==10||v.some(x=>!Number.isFinite(x)||Math.abs(x)>3.2))return null
 for(const i of [0,3])if(Math.hypot(v[i],v[i+2])>1.16||v[i+1]<.04||v[i+1]>2.55)return null
 if(Math.abs(v[7])>1.58||![0,1].includes(v[9]))return null
 return v.slice()
}
function handOrigin(p,lift){
 const h=eye(p),base=p.floor+lift
 if(!p.vr)return [p.x,base+h,p.z]
 if(!trackedPose(p.vr))return null
 const [x,y,z]=p.vr,len=Math.hypot(x,z)
 if(len>1.16||y>h+.61||Math.abs(p.x+x)>=arenaHalf||Math.abs(p.z+z)>=arenaHalf)return null
 if(len>.001&&obstacle(p.x,p.z,x/len,z/len,h+base,(y-h)/len)<=len+.015)return null
 return [p.x+x,base+y,p.z+z]
}
function magazine(p,d,now){
 if(!p.vr||p.magGun!==p.gun){p.magStep=0;p.magGun=p.gun}
 if(!p.vr||p.reload||guns[p.gun].melee||d.magGun!==p.gun||!Number.isInteger(d.magStep))return
 const g=guns[p.gun]
 if(d.magStep===1&&!p.magStep&&p.rounds[p.gun]<g.mag&&(p.mode==='race'||p.gun===backup||p.reserve[p.gun]>0)){
  p.magStep=1;p.magTime=now
 }else if(d.magStep===2&&p.magStep===1)p.magStep=2
 else if(d.magStep===3&&p.magStep===2){
  p.magStep=0;p.reload=Math.max(now+40,p.magTime+g.load)
 }
}
function reload(p,now){
 if(p.vr)return
 if(!p.reload&&p.hp&&(p.mode==='race'||p.gun===backup||p.reserve[p.gun]>0)&&p.rounds[p.gun]<guns[p.gun].mag)p.reload=now+guns[p.gun].load
}
function combat(p,players,now,match){
 if(p.dead){if(p.mode!=='survival'&&now>=p.dead)respawn(p,players,now);return}
 const race=p.mode==='race',g=race&&!p.override?raceWeapon(p.points):guns[p.gun]
 if(p.reload&&now>=p.reload){
  const amount=Math.min(g.mag-p.rounds[p.gun],p.gun===backup||race?g.mag:p.reserve[p.gun])
  p.rounds[p.gun]+=amount
  if(p.gun!==backup&&!race)p.reserve[p.gun]-=amount
  p.reload=0
 }
 if(!p.fire||now<p.next||p.reload||p.magStep)return
 const muzzlePoint=handOrigin(p,elevation(p,now))
 if(!muzzlePoint)return
 if(!g.melee&&!p.rounds[p.gun]){reload(p,now);return}
 p.shield=0;p.next=now+(p.bot?(race?g.delay*1.65:Math.max(300,g.delay)):g.delay);p.shot++
 p.shotGun=p.gun
 if(!g.melee&&!p.infinite)p.rounds[p.gun]--
 const dx=Math.sin(p.a),dz=-Math.cos(p.a)
 const [ox,origin,oz]=muzzlePoint,slope=Math.tan(p.pitch)
 let best=Math.min(g.range,obstacle(ox,oz,dx,dz,origin,slope)),victim=null,head=false
 for(const q of players){
  if(q===p||q.dead||q.god||q.shield>now||sameSide(p,q))continue
  const x=q.x-ox,z=q.z-oz,along=dx*x+dz*z
  if(along<=0||along>=best)continue
  const lift=elevation(q,now)
  const y=origin+along*slope-lift-q.floor,side=Math.abs(dx*z-dz*x)
  const dip=q.crouch?duckDepth:0
  const spread=g.melee?.35:p.gun===4?along*.047:g.spread?along*g.spread:0
  if(g.melee&&Math.hypot(x,z,p.floor-q.floor)>g.range)continue
  if(y<.03+.23*lift/jumpPeak-spread||y>2.13-dip+spread||side>(y>1.78-dip?.37:.56)+spread)continue
  best=along;victim=q;head=y>1.79-dip
 }
 if(g.blast){
  if(slope<0&&-origin/slope<best){best=-origin/slope;victim=null}
  detonate(p,players,match,now,{x:ox+dx*Math.max(0,best-.08),y:Math.max(.06,origin+slope*Math.max(0,best-.08)),z:oz+dz*Math.max(0,best-.08)},g.blast,g.power)
 }
 p.range=round(best)
 if(victim&&!g.blast){
  const falloff=p.gun===4?clamp(1.25-best/18,.18,1):g.spread?clamp(1.18-best/19,.18,1):1
  const damage=Math.round(g.power*falloff*(head?1.55:1)*(p.bot?.43:1))
  const absorbed=Math.min(victim.armor,damage)
  victim.armor-=absorbed
  p.hit++;victim.hp=Math.max(0,victim.hp-damage+absorbed)
  if(!victim.hp)scoreKill(p,victim,match,now)
 }
 if(!p.rounds[p.gun])reload(p,now)
 if(p.bot&&!race&&!p.reload&&!p.rounds[p.gun])p.gun=backup
}
function botThink(p,players,dt,now,match){
 if(p.dead)return
 const others=players.filter(q=>p!==q&&!q.dead&&!sameSide(p,q)).sort((a,b)=>distance(a,p)-distance(b,p))
 const visible=others.find(q=>{
  const a=aimAt(p,q)
  const slope=(q.floor+eye(q)-1.62)/Math.max(.1,distance(p,q))
  return obstacle(p.x,p.z,Math.sin(a),-Math.cos(a),1.62,slope)>distance(p,q)
 })
 const q=visible||others[0]
 if(!q){p.fire=false;return}
 const a=aimAt(p,q),w=now*.001+p.index*5
 p.a=a+.04*Math.sin(w*4);p.pitch=Math.atan2(q.floor+eye(q)-1.62,Math.max(.1,distance(p,q)))
 p.fire=!!visible&&Math.sin(w*3)>.12&&now>p.shield+1200
 let direction=visible&&distance(p,q)<12?a+Math.sin(w)*1.8:a
 const objective=botGoal(p,match)
 const destination=objective||q
 if(objective&&distance(p,objective)<.8)return
 if(!visible||objective){
  if(!p.route||now>=p.route.expires||p.route.target!==destination.id)p.route=planRoute(p,destination,now)
  while(p.route.steps.length&&distance(p,p.route.steps[0])<.46)p.route.steps.shift()
  if(p.route.steps.length)direction=aimAt(p,p.route.steps[0])
  else direction=aimAt(p,destination)
  if(!visible)p.a=direction
 }
 move(p,Math.sin(direction)*dt*4.55,-Math.cos(direction)*dt*4.55)
}
function applyControl(p,input,dt,now,match){
 if(!p.hp||input.life!==p.life)return
 const a=input.a,pitch=input.pitch
 if(![a,pitch,input.x,input.z].every(Number.isFinite))return
 p.a=a%(2*Math.PI);p.pitch=clamp(pitch,-1.3,1.3)
 p.vr=trackedPose(input.vr)
 if(input.vr!=null&&!p.vr){p.fire=false;return}
 if(!p.flying)verticalStep(p,now)
 p.crouch=!p.flying&&!!input.crouch&&!p.hook
 if(!p.flying&&Number.isSafeInteger(input.grapple)&&input.grapple>p.grapple){
  p.grapple=input.grapple
  if(!pullToRoof(p,now))notifyPlayer(p,'Гарпун не зацепился')
 }
 if(!p.flying&&Number.isSafeInteger(input.jump)&&input.jump>p.jump){
  p.jump=input.jump
  if(!p.hook&&!p.fall&&now-p.takeoff>=jumpMs)p.takeoff=now
 }
 if(Number.isSafeInteger(input.dash)&&input.dash>p.dash){
  p.dash=input.dash
  if(!p.hook&&now>=p.dashAt){p.dashEnd=now+650;p.dashAt=now+1600}
 }
 const d=distance(input,p)
 if(p.flying){
  const step=dt*18+.04,amount=Math.min(1,step/(d||1))
  p.x=clamp(p.x+(input.x-p.x)*amount,-arenaHalf+.5,arenaHalf-.5)
  p.z=clamp(p.z+(input.z-p.z)*amount,-arenaHalf+.5,arenaHalf-.5)
  if(Number.isFinite(input.altitude))p.floor=clamp(input.altitude,Math.max(0,p.floor-step),Math.min(40,p.floor+step))
 }else if(d>0&&!p.hook){
  const limit=dt*(now<p.dashEnd?20:p.crouch?5:now<p.sprint?13:10)+.04
  const factor=Math.min(1,limit/d)
  const n=Math.ceil(Math.min(d,limit)/.28)
  const sx=(input.x-p.x)*factor/n,sz=(input.z-p.z)*factor/n
  for(let i=0;i<n;i++)move(p,sx,sz)
 }
 if(input.swap!==p.swap){
  if(p.owned.includes(input.slot))equipGun(p,input.slot,now)
  p.swap=input.swap
 }
 if(Number.isSafeInteger(input.pick)&&input.pick>p.pick){
  p.pick=input.pick
  takeDrop(p,input.dropId,now)
 }
 if(Number.isSafeInteger(input.use)&&input.use>p.use){
  p.use=input.use
  useItem(p,input.item,now,match)
 }
 magazine(p,input,now)
 if(input.action!==p.action){p.action=input.action;reload(p,now)}
 p.fire=!!input.fire||p.burst!==input.burst;p.burst=input.burst
}
function snapshot(p,now){
 const {id,index,name,life,hp,points,gun,shot,hit,range,bot}=p
 return {id,index,name,life,hp,points,gun,shot,hit,range,bot,skin:p.skin,aq:p.agentQuality??4,fq:p.finishQuality?.[gun]??4,finish:validFinish(p.finishes?.[gun]),armor:p.armor,
  team:p.team,reached:p.reached,shotGun:p.shotGun,...(p.vr?{vr:p.vr,magStep:p.magStep||0}:{}),
  floor:round(p.floor),crouch:p.crouch,grapple:p.grapple,hook:p.hook?[p.hook.x,p.hook.y,p.hook.z]:null,hookWait:Math.max(0,Math.round(p.hookReady-now)),
  air:hp&&now>=p.takeoff&&now-p.takeoff<jumpMs?Math.floor(now-p.takeoff):-1,
  owned:p.owned.slice(),rounds:p.rounds.slice(),reserve:p.reserve.slice(),items:p.items.slice(),
  sprint:Math.max(0,Math.round(p.sprint-now)),note:p.note,message:p.message,
  x:round(p.x),z:round(p.z),a:Math.round(p.a*1000)/1000,pitch:Math.round(p.pitch*1000)/1000,ammo:p.rounds[gun],shield:p.shield>now,guard:p.shield>now?Math.ceil(p.shield-now):0,wait:p.mode==='survival'?0:Math.max(0,p.dead-now),load:Math.max(0,p.reload-now)}
}


// Both the local prediction and the lobby host resolve the hook against real cover.
const hookRange=28,hookCooldown=4800,duckDepth=.61
const eye=p=>1.62-(p.crouch?duckDepth:0)
function roofUnder(x,z,maxY){
 let floor=0
 for(const [a,b,w,d,h] of cover){
  if(h+.12<=maxY+.001&&Math.abs(x-a)<w/2+.48&&Math.abs(z-b)<d/2+.48)floor=Math.max(floor,h+.12)
 }
 return floor
}
function hookTarget(p){
 if(p.hook||p.fall||p.pitch<-.24)return null
 const dx=Math.sin(p.a)||1e-8,dz=-Math.cos(p.a)||1e-8,y=(p.floor||0)+eye(p)
 let nearest=hookRange,goal=null
 for(const [a,b,w,d,h,under] of cover){
  const u=(a-p.x-w/2)/dx,v=(a-p.x+w/2)/dx,l=(b-p.z-d/2)/dz,r=(b-p.z+d/2)/dz
  const enter=Math.max(Math.min(u,v),Math.min(l,r)),exit=Math.min(Math.max(u,v),Math.max(l,r))
  if(enter<0||enter>exit||enter>=nearest)continue
  const line=y+Math.tan(p.pitch)*enter
  if(line>h+1.6||line<-.6||(under&&line<under))continue
  nearest=enter;goal=null
  if(h+.12<=(p.floor||0)+.03||Math.hypot(enter,h-y)>hookRange)continue
  const x=clamp(p.x+dx*(enter+1),a-w/2+.62,a+w/2-.62)
  const z=clamp(p.z+dz*(enter+1),b-d/2+.62,b+d/2-.62)
  goal={x,z,y:h+.12}
 }
 if(!goal)return null
 // Pull vertically clear of the parapet before moving the last metres over its edge.
 const length=distance(p,goal)
 const path={...goal,x0:p.x,z0:p.z,y0:p.floor||0,approach:clamp((nearest-1.6)/length,0,.8),ms:Math.round(560+length*25+goal.y*14)}
 for(let i=1;i<=40;i++){
  const q=onCable(path,i/40)
  if(!legal(q.x,q.z,q.floor))return null
 }
 return path
}
function onCable(path,u){
 const ease=n=>n*n*(3-2*n)
 const lateral=path.approach*ease(Math.min(1,u/.73))+(1-path.approach)*ease(clamp((u-.56)/.44,0,1))
 const up=ease(Math.min(1,u/.62))
 return {x:path.x0+(path.x-path.x0)*lateral,z:path.z0+(path.z-path.z0)*lateral,
  floor:path.y0+(path.y-path.y0)*up+.68*Math.sin(u*Math.PI)}
}
function pullToRoof(p,now){
 if(now<p.hookReady||p.hook||p.fall||now-p.takeoff<jumpMs)return false
 const path=hookTarget(p)
 if(!path)return false
 p.hook={...path,start:now};p.hookReady=now+hookCooldown
 p.crouch=false;p.dashEnd=0
 return true
}
function verticalStep(p,now){
 if(p.hook){
  const u=clamp((now-p.hook.start)/p.hook.ms,0,1)
  Object.assign(p,onCable(p.hook,u))
  if(u>=1){p.floor=p.hook.y;p.hook=null}
  return
 }
 if(!p.floor)return
 const ground=roofUnder(p.x,p.z,p.floor)
 if(p.floor>ground+.001){
  if(!p.fall)p.fall={start:now,y:p.floor}
  p.floor=Math.max(ground,p.fall.y-14*((now-p.fall.start)/1000)**2)
  if(p.floor<=ground+.001){p.floor=ground;p.fall=null}
 }else{p.floor=ground;p.fall=null}
}
function floorLoot(p){
 if(legal(p.x,p.z))return {x:p.x,z:p.z}
 for(let r=.6;r<10;r+=.4)for(let k=0;k<16;k++){
  const x=p.x+r*Math.sin(k*Math.PI/8),z=p.z+r*Math.cos(k*Math.PI/8)
  if(legal(x,z))return {x,z}
 }
 return {x:0,z:0}
}


// The host owns the supply points and the contents of every dropped pack.
const supply=[],packs=[]
let packNumber=0
function resetSupplies(){
 supply.length=0;packs.length=0;packNumber=0
 function add(x,z,kind,variant){
  if(!legal(x,z))throw Error('Недоступная точка снабжения '+x+' '+z)
  supply.push({id:supply.length+1,x,z,kind,variant,ready:0})
 }
 sites.forEach(([x,z],i)=>{
  const angle=Math.atan2(-x,z)
  add(x+Math.sin(angle)*3,z-Math.cos(angle)*3,'gun',1+i%5)
  let side=3.1
  if(!legal(x-Math.cos(angle)*side,z-Math.sin(angle)*side))side=-side
  add(x-Math.cos(angle)*side,z-Math.sin(angle)*side,'item',i%3)
 })
 for(const a of [-1,1])for(const b of [-1,1]){
  add(a*54,b*50,'gun',a===b?16:15)
  add(a*33,b*48,'gun',a===b?14:13)
  add(a*49,b*15,'gun',17)
  add(a*20,b*34,'gun',a===b?13:14)
  add(a*21,b*20,'gun',a===b?17:15)
  add(a*43,b*20,'item',3);add(a*23,b*60,'item',4)
  add(a*57,b*43,'ammo',0);add(a*61,b*23,'item',0)
  add(a*12,b*55,'item',2);add(a*37,b*62,'item',1)
  add(a*12,b*13,'item',4);add(a*31,b*12,'item',3)
  add(a*13,b*16,'ammo',0)
  add(a*32,b*21,'gun',a===b?3:2)
  add(a*22,b*34,'item',1)
  add(a*17,b*12,'item',0)
  add(a*32,b*9,'ammo',0)
  add(a*11,b*31,'gun',a===1?1:4)
  add(a*4,b*4,'gun',5)
  add(a*6,b*25,'item',2)
  add(a*28,b*15,'gun',a===b?6:7)
  add(a*41,b*35,'gun',a===b?8:9)
  add(a*13,b*6,'gun',a===b?11:10)
  add(a*34,b*41,'gun',a===b?10:11)
  add(a*3,b*35,'gun',a===b?7:6)
 }
 for(const sign of [-1,1]){
  add(sign*51,0,'gun',16);add(sign*51,7,'ammo',0);add(sign*51,-7,'item',4)
  add(sign*19,0,'ammo',0);add(0,sign*22,'ammo',0)
 }
}
function dropPack(p,now){
 const weapons=p.owned.filter(i=>i!==backup)
 packs.push({id:1000+packNumber++,kind:'pack',variant:weapons.includes(p.gun)?p.gun:weapons[0],
  ...floorLoot(p),weapons,rounds:p.rounds.slice(),reserve:p.reserve.slice(),items:p.items.slice(),expires:now+60000})
 if(packs.length>24)packs.shift()
 p.owned=[];p.rounds.fill(0);p.reserve.fill(0);p.items.fill(0);p.reload=0
}
function activeDrops(now,mode='classic'){
 for(let i=packs.length-1;i>=0;i--)if(now>=packs[i].expires)packs.splice(i,1)
 return supply.concat(packs).filter(d=>(d.ready??0)<=now&&(mode!=='race'||(d.kind==='item'&&d.variant!==3))).map(d=>({id:d.id,x:round(d.x),z:round(d.z),kind:d.kind,variant:d.variant}))
}
function unpackDrops(list){
 if(!Array.isArray(list))return []
 return list.slice(0,supply.length+24).map(v=>{
  if(Number.isInteger(v))return supply[v-1]
  if(Array.isArray(v)&&v.every(Number.isFinite)&&guns[v[3]])return {id:v[0],x:v[1],z:v[2],kind:'pack',variant:v[3]}
 }).filter(Boolean)
}
function equipGun(p,index,now){
 if(p.gun===index)return
 p.gun=index;p.reload=0;p.next=Math.max(p.next,now+195)
}
function notifyPlayer(p,message){p.note++;p.message=message}
function canReach(p,drop){
 if(p.hook||p.floor>1)return false
 const dist=distance(p,drop)
 if(dist>2.65)return false
 if(dist<.01)return true
 return dist<=obstacle(p.x,p.z,(drop.x-p.x)/dist,(drop.z-p.z)/dist)
}
function takeDrop(p,id,now){
 if(!p.hp)return
 const d=supply.find(s=>s.id===id&&s.ready<=now)||packs.find(s=>s.id===id&&s.expires>now)
 if(p.mode==='race'&&(d?.kind!=='item'||d.variant===3))return
 if(!d||!canReach(p,d))return notifyPlayer(p,'Подойди ближе или выбери другую находку')
 let added=0,ammo=0,gear=0
 function receiveGun(index,loaded,spare){
  if(!p.owned.includes(index)){
   p.owned.push(index);p.rounds[index]=loaded;added++
  }else spare+=loaded
  p.reserve[index]+=spare;ammo+=spare
 }
 switch(d.kind){
  case 'pack':
   for(const i of d.weapons)receiveGun(i,d.rounds[i],d.reserve[i])
   d.items.forEach((v,i)=>{p.items[i]+=v;gear+=v})
   packs.splice(packs.indexOf(d),1)
   notifyPlayer(p,'Трофеи · оружие +'+added+' · патроны +'+ammo+' · предметы +'+gear)
   break
  case 'gun':{
   const i=d.variant
   receiveGun(i,guns[i].mag,2*guns[i].mag)
   if(added)equipGun(p,i,now)
   notifyPlayer(p,guns[i].name+(guns[i].melee?' · '+(added?'в руках':'уже есть'):' · +'+ammo+' в запас'))
   break
  }
  case 'ammo':
   for(const i of p.owned)if(i!==backup){const n=guns[i].mag*2;p.reserve[i]+=n;ammo+=n}
   notifyPlayer(p,'Боезапас +'+ammo)
   break
  case 'item':
   p.items[d.variant]++;notifyPlayer(p,consumables[d.variant].name+' · в рюкзаке')
 }
 if(d.kind!=='pack')d.ready=now+(d.kind==='gun'?32000:21000)
}
function useItem(p,id,now,match){
 if(!p.hp||!Number.isInteger(id)||!p.items[id])return
 if(id===0&&p.hp>=100)return notifyPlayer(p,'Здоровье полное')
 if(id===1&&p.armor>=75)return notifyPlayer(p,'Броня полная')
 if(id===2&&p.sprint>now)return notifyPlayer(p,'Ускоритель уже действует')
 if(id===4&&p.shield>now)return notifyPlayer(p,'Щит уже действует')
 if(id===3){
  if(!match?.ordnance||p.mode==='race'||match.ordnance.length>=16||now<p.throwUntil)return notifyPlayer(p,'Граната пока недоступна')
  throwGrenade(p,match,now)
 }
 p.items[id]--
 if(id===0)p.hp=Math.min(100,p.hp+45)
 if(id===1)p.armor=Math.min(75,p.armor+35)
 if(id===2)p.sprint=now+12000
 if(id===4)p.shield=now+6000
 notifyPlayer(p,consumables[id].name+' · использовано')
}
// A grid with one-metre cells keeps bots moving through the outer hangars.
const navSize=arenaHalf*2-1
const navPoint=i=>({x:i%navSize-arenaHalf+1,z:Math.floor(i/navSize)-arenaHalf+1})
const passable=new Uint8Array(navSize*navSize)
function loadSector(name){
 if(!Object.hasOwn(sectors,name))throw Error('Неизвестная карта')
 indexSector(name)
 for(let i=0;i<passable.length;i++){
  const {x,z}=navPoint(i);passable[i]=legal(x,z)?1:0
 }
 resetSupplies()
}
loadSector(activeSector)
const routeLinks=new Int16Array(passable.length),routeQueue=new Uint16Array(passable.length)
const routeDirs=[-navSize,navSize,-1,1]
function planRoute(p,target,now){
 const cell=q=>clamp(Math.round(q.x)+arenaHalf-1,0,navSize-1)+navSize*clamp(Math.round(q.z)+arenaHalf-1,0,navSize-1)
 const start=cell(p),end=cell(target)
 const previous=routeLinks.fill(-1),queue=routeQueue
 let tail=1;queue[0]=start;previous[start]=start
 let nearest=start,minimum=Infinity
 for(let j=0;j<tail;j++){
  const i=queue[j]
  const d=(i%navSize-arenaHalf+1-target.x)**2+(Math.floor(i/navSize)-arenaHalf+1-target.z)**2
  if(d<minimum){nearest=i;minimum=d}
  if(i===end||d<1.69)break
  for(const delta of routeDirs){
   const next=i+delta
   if(!passable[next]||previous[next]!==-1)continue
   if(Math.abs(next%navSize-i%navSize)>1)continue
   previous[next]=i;queue[tail++]=next
  }
 }
 const steps=[]
 for(let i=nearest;i!==start;i=previous[i])steps.push(navPoint(i))
 return {target:target.id,steps:steps.reverse(),expires:now+1550}
}


// Only the host advances objectives and resolves explosives. Clients receive the same frame.
const flagBases=[{x:0,z:41,id:'south'},{x:0,z:-41,id:'north'}]
const centerGoal={x:0,z:0,id:'center'}
function initMission(game){
 game.ordnance=[];game.blasts=[];game.serial=0
 if(game.mode==='flag'){game.carriers=[null,null];game.captures=[0,0]}
 if(game.mode==='control'){game.hold=[0,0];game.control=-1}
 if(game.mode==='survival')game.radius=102
}
function teamWins(game,team,reason){
 game.winningTeam=team;game.winner='team-'+team;game.reason=reason
}
function botGoal(p,game){
 if(!game)return
 if(game.hold)return centerGoal
 if(game.carriers){
  const away=1-p.team
  if(game.carriers[away]===p.id)return flagBases[p.team]
  if(game.carriers[p.team]&&p.index>=4)return
  if(!game.carriers[away])return flagBases[away]
 }
 if(game.radius&&Math.hypot(p.x,p.z)>game.radius*.7)return centerGoal
}
function throwGrenade(p,game,now){
 p.shield=0;p.throwUntil=now+1550
 const speed=16*Math.cos(p.pitch)
 game.ordnance.push({owner:p.id,x:p.x,z:p.z,y:p.floor+eye(p)+elevation(p,now),
  vx:Math.sin(p.a)*speed,vz:-Math.cos(p.a)*speed,vy:5+14*Math.sin(p.pitch),until:now+1400})
}
function moveGrenade(b,dt){
 const speed=Math.hypot(b.vx,b.vz),dy=b.vy*dt-7*dt*dt
 if(speed>.001){
  const path=speed*dt,nx=b.vx/speed,nz=b.vz/speed
  const gap=obstacle(b.x,b.z,nx,nz,b.y,dy/path)
  if(gap<=path+.1||Math.max(Math.abs(b.x+b.vx*dt),Math.abs(b.z+b.vz*dt))>arenaHalf-.16){
   b.vx=b.vz=0;b.vy=Math.min(b.vy,0)
   return
  }
  b.x+=b.vx*dt;b.z+=b.vz*dt
 }
 const ground=roofUnder(b.x,b.z,b.y+.15)
 b.y=Math.max(ground+.09,b.y+dy);b.vy-=14*dt
 if(b.y<=ground+.091){b.vy=0;b.vx=b.vz=0}
}
function detonate(p,list,game,now,b,radius,power){
 if(game.blasts){
  game.blasts.push({id:++game.serial,x:round(b.x),y:round(b.y),z:round(b.z),until:now+540})
  if(game.blasts.length>10)game.blasts.shift()
 }
 if(!p||game.winner)return
 for(const q of list){
  if(q===p||!q.hp||q.god||q.shield>now||sameSide(p,q))continue
  const h=distance(b,q),height=q.floor+eye(q)+elevation(q,now)-.36-b.y
  const dist=Math.hypot(h,height)
  if(dist>=radius)continue
  if(h>.001&&obstacle(b.x,b.z,(q.x-b.x)/h,(q.z-b.z)/h,b.y,height/h)<h-.001)continue
  const damage=Math.round(power*(1-dist/radius*.88)*(p.bot?.43:1))
  const absorbed=Math.min(q.armor,damage)
  q.armor-=absorbed;q.hp=Math.max(0,q.hp-damage+absorbed);p.hit++
  if(!q.hp)scoreKill(p,q,game,now)
  if(game.winner)break
 }
}
function tickMission(game,list,now,dt){
 if(game.winner||now<game.start)return
 for(let i=game.ordnance.length-1;i>=0;i--){
  const b=game.ordnance[i]
  moveGrenade(b,dt)
  if(b.until<=now){
   game.ordnance.splice(i,1)
   detonate(list.find(p=>p.id===b.owner),list,game,now,b,5.25,141)
   if(game.winner)return
  }
 }
 while(game.blasts.length&&game.blasts[0].until<now)game.blasts.shift()
 if(game.hold){
  let all=0
  for(const p of list)if(p.hp&&p.floor<1&&Math.hypot(p.x,p.z)<=4.2)all|=1<<p.team
  game.control=all===3?-2:all-1
  if(game.control>=0){
   const team=game.control
   game.hold[team]=Math.min(90000,game.hold[team]+Math.round(dt*1000))
   if(game.hold[team]>=90000)teamWins(game,team,'90 с контроля')
  }
 }else if(game.carriers){
  for(let side=0;side<2;side++){
   const flag=flagBases[side]
   let carrier=list.find(p=>p.id===game.carriers[side]&&p.hp)
   if(!carrier){
    carrier=list.find(p=>p.hp&&p.team!==side&&p.floor<1&&distance(p,flag)<2.3)
    game.carriers[side]=carrier?.id??null
   }
   if(carrier&&carrier.floor<1&&distance(carrier,flagBases[carrier.team])<2.3){
    game.carriers[side]=null
    if(++game.captures[carrier.team]>=3)teamWins(game,carrier.team,'3 флага')
    game.log=carrier.name+' · флаг доставлен';game.events++
    if(game.winner)break
   }
  }
 }else if(game.mode==='survival'){
  game.radius=round(clamp(102-(now-game.start-12000)*.00057,1,102))
  let alive=list.filter(p=>p.hp)
  for(const p of alive){
   if(p.god||Math.hypot(p.x,p.z)<=game.radius||p.storm>now)continue
   p.storm=now+1000;p.hp=Math.max(0,p.hp-9)
   if(!p.hp){
    p.dead=now;p.fire=false;p.eliminated++;dropPack(p,now)
    game.events++;game.log=p.name+' · за границей зоны'
    if(alive.filter(q=>q.hp).length<=1)break
   }
  }
  alive=list.filter(p=>p.hp)
  if(alive.length===1){game.winner=alive[0].id;game.reason='Последний выживший'}
  if(!alive.length){game.winner='draw';game.reason='Ничья'}
 }
}
function missionFrame(game){
 if(!game.ordnance)return {}
 return {ordnance:game.ordnance.map(b=>({x:round(b.x),y:round(b.y),z:round(b.z)})),
  blasts:game.blasts.map(({id,x,y,z})=>({id,x,y,z})),
  hold:game.hold?.slice(),carriers:game.carriers?.slice(),captures:game.captures?.slice()}
}
function objectiveLabel(s,p){
 if(s.hold){
  const [a,b]=s.hold.map(n=>Math.floor(n/1000))
  const owner=s.control===-2?'Спорная зона':s.control<0?'Центр':squads[s.control].name
  return owner+' · '+a+' : '+b+' / 90 с'
 }
 if(s.carriers){
  const action=s.carriers.includes(p.id)?'На базу':s.carriers[p.team]?'Перехват':'Флаги'
  return action+' · '+s.captures.join(' : ')+' / 3'
 }
 if(s.radius)return 'Круг '+Math.ceil(s.radius)+' м · '+(Math.hypot(p.x,p.z)>s.radius?'ВЕРНИСЬ!':'одна жизнь')
 return ''
}


const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
function randomCode(n=16){
 return Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>alphabet[v%32]).join('')
}
const servers=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt']
const codec=new TextEncoder(),decoder=new TextDecoder()
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const codeOf=s=>s.toUpperCase().replace(/[-\s]/g,'')
const format=s=>s.match(/.{1,4}/g)?.join('-')||''
let clientId=randomCode()
async function channel(secret){
 if(!globalThis.crypto?.subtle)throw Error('Шифрование недоступно в этой версии WebView.')
 const digest=async suffix=>new Uint8Array(await crypto.subtle.digest('SHA-256',codec.encode('nadir/v1/'+suffix+'/'+secret)))
 const key=await crypto.subtle.importKey('raw',await digest('data'),'AES-GCM',false,['encrypt','decrypt'])
 const topic='nadir/v1/'+Array.from((await digest('path')).slice(0,16),x=>x.toString(16).padStart(2,'0')).join('')
 return {topic,key}
}
async function connectServer(index){
 const routes=new Map()
 const client=mqtt.connect(servers[index],{clientId:'nd'+randomCode(),protocolVersion:4,timerVariant:'native',keepalive:18,connectTimeout:6000,reconnectPeriod:2400,queueQoSZero:false,resubscribe:true})
 client.on('error',()=>{})
 client.on('message',async(topic,bytes)=>{
  const handler=routes.get(topic)
  if(!handler||bytes.length>24000||bytes.length<30)return
  try{
   const body=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},handler.key,bytes.slice(12))
   const data=JSON.parse(decoder.decode(body))
   if(data.from!==clientId&&typeof data.from==='string'&&data.from.length===16)handler.read(data)
  }catch{}
 })
 for(let i=0;i<70&&!client.connected;i++)await sleep(100)
 if(!client.connected){client.end(true);throw Error('Сервер связи недоступен. Проверь интернет.')}
 return {
  ready:()=>client.connected,
  close:()=>client.end(true),
  forget(ch){routes.delete(ch.topic);client.unsubscribe(ch.topic)},
  listen(ch,read){
   routes.set(ch.topic,{key:ch.key,read})
   return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('Нет ответа сервера.')),7000)
    client.subscribe(ch.topic,{qos:0},(e,g)=>{
     clearTimeout(timer)
     if(e||g?.[0]?.qos!==0)reject(Error('Сервер отклонил комнату.'))
     else resolve()
    })
   })
  },
  async send(ch,payload){
   if(!client.connected)return
   const iv=crypto.getRandomValues(new Uint8Array(12))
   const plain=codec.encode(JSON.stringify({...payload,from:clientId}))
   const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv},ch.key,plain)
   const result=new Uint8Array(12+ciphertext.byteLength)
   result.set(iv);result.set(new Uint8Array(ciphertext),12)
   if(client.connected)client.publish(ch.topic,result)
  }
 }
}
// Distinct prefixes keep 3.0 clients from joining maps they cannot simulate.
const guestPrefixes={frontier:'EH',reactor:'RT',docks:'VW'}
function guestSector(code){
 return Object.keys(guestPrefixes).find(k=>guestPrefixes[k].includes(code[0]))||'frontier'
}
async function openRoom(code,onPacket){
 const host=!code
 const prefix=guestPrefixes[activeSector]
 if(!host&&(!/^[EHRTVW][A-HJ-NP-Z2-9]{15}$/.test(code)))throw Error('Нужны 16 символов кода лобби.')
 for(const index of host?[0,1]:[prefix.indexOf(code[0])]){
  let bus
  try{
   const roomCode=host?prefix[index]+randomCode(15):code
   const ch=await channel('arena3.0/'+roomCode)
   bus=await connectServer(index)
   await bus.listen(ch,onPacket)
   return {code:roomCode,ready:bus.ready,close:bus.close,send:packet=>bus.send(ch,packet)}
  }catch(e){bus?.close();if(!host||index===1)throw e}
 }
}


const $=id=>document.getElementById(id)
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1
function read(key,fallback){try{return JSON.parse(localStorage.getItem('nadir.'+key))??fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem('nadir.'+key,JSON.stringify(value))}catch{}}
let nick=read('name','Пилот '+Math.floor(100+Math.random()*900)),toastTimer
function tip(message){
 const parent=document.querySelector('dialog[open]:last-of-type')||[...document.querySelectorAll('dialog[open]')].pop()||document.body
 parent.append($('notice'));$('notice').hidden=false;$('notice').textContent=message
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('notice').hidden=true,3200)
}
async function copy(value){
 try{await navigator.clipboard.writeText(value);tip('Скопировано')}
 catch{
  const area=document.createElement('textarea');area.value=value
  ;(document.querySelector('dialog[open]')||document.body).append(area);area.select()
  const ok=document.execCommand('copy');area.remove();tip(ok?'Скопировано':'Выдели и скопируй код вручную')
 }
}
const modal=()=>document.querySelector('dialog[open]')
let room=null,state=null,me=null,host=false,solo=false,starting=false,leader='',lastHost=0,sequence=0,received=0,lastSent=0
let players=[],match={},dropUntil=0,roundId='',kick=0,moving=false,lastStep=0
const inputs=new Map(),seen=new Map(),flashes=new Map(),listeners=new Map()
const view={x:0,z:0,a:0,pitch:0,floor:0,crouch:false,hook:null,fall:null,takeoff:-Infinity,hookReady:0},buttons=new Set()
let hookCount=0,hookSync=0
let xrInput=null,xrActive=false,xrHeading=0
let firing=false,joyX=0,joyZ=0,swap=0,slot=0,action=0,burst=0,dashUntil=0,dashReady=0
let skin=0,pick=0,dropId=0,use=0,item=0,dashCount=0,zoom=false
let dashX=0,dashZ=0,stickArmed=true
let jumpCount=0,jumpAt=-Infinity,frameAt=0
function validSkin(value){return Number.isInteger(value)&&value>=0&&value<4?value:0}
skin=validSkin(skin)
let finishes=normalizeFinishes([])
function resetKeys(){
 buttons.clear();joyX=joyZ=0;firing=false;moving=false;$('stick').style.transform=''
 zoom=false;stickArmed=true
}
function show(id){
 resetKeys();document.exitPointerLock?.()
 if(!$(id).open){
  $(id).showModal()
  xrDialogs.push($(id));$(id).addEventListener('close',()=>{const i=xrDialogs.indexOf($(id));if(i>=0)xrDialogs.splice(i,1)},{once:true})
 }
}
function isPlaying(){return state?.phase==='battle'&&me?.hp>0&&!modal()&&dropUntil<=performance.now()}
function chat(){
 if(!room)return tip('Чат доступен в сетевой игре')
 show('chat');$('history').scrollTop=$('history').scrollHeight;$('msg').focus()
}
const historyLines=[],feedLines=[]
function logLine(text){
 const msg=clean(text).slice(0,200)
 historyLines.push(msg);if(historyLines.length>80)historyLines.shift()
 $('history').textContent=historyLines.join('\n');$('history').scrollTop=$('history').scrollHeight
 feedLines.push([msg,performance.now()+4700])
 if(feedLines.length>4)feedLines.shift()
 if($('room').open&&!$('chat').open)tip(msg)
}
function say(){
 const text=clean($('msg').value).slice(0,150)
 if(!text||!room)return
 room.send({type:'text',text});logLine(nick+' · '+text);$('msg').value=''
}
$('chatBtn').onclick=$('roomChat').onclick=chat
$('post').onclick=say
$('msg').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)say()}
let ctx,listen=true,stream,processor,source,wanted=false,micTimer
function sound(){
 if(!ctx)ctx=new AudioContext()
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
function shotSound(big){
 if(!ctx||!listen)return
 const osc=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime
 osc.type='triangle';osc.frequency.setValueAtTime(big?215:470,now);osc.frequency.exponentialRampToValueAtTime(38,now+.11)
 gain.gain.setValueAtTime(.32,now);gain.gain.exponentialRampToValueAtTime(.001,now+.19);osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(now+.2)
}
function voice(id,data){
 if(!ctx||!listen||typeof data!=='string'||data.length>5000)return
 let raw
 try{raw=atob(data)}catch{return}
 const audio=ctx.createBuffer(1,raw.length,8000),dest=audio.getChannelData(0)
 for(let i=0;i<raw.length;i++)dest[i]=(raw.charCodeAt(i)-128)/128
 const node=ctx.createBufferSource();node.buffer=audio;node.connect(ctx.destination)
 const when=Math.max(ctx.currentTime+.015,listeners.get(id)||0)
 if(when>ctx.currentTime+.7)return
 node.start(when);listeners.set(id,when+audio.duration)
}
function stopMic(){
 wanted=false;clearTimeout(micTimer)
 stream?.getTracks().forEach(t=>t.stop());stream=null
 if(processor){processor.onaudioprocess=null;processor.disconnect();source.disconnect();processor=null}
 $('mic').classList.remove('live');$('roomMic').classList.remove('live');$('roomMic').textContent='Микр. выкл'
}
async function toggleMic(){
 if(wanted)return stopMic()
 if(!room)return tip('Микрофон доступен в сетевой игре')
 wanted=true
 try{
  sound()
  const audio=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false})
  if(!wanted||!room||document.hidden){audio.getTracks().forEach(t=>t.stop());return}
  stream=audio;source=ctx.createMediaStreamSource(audio);processor=ctx.createScriptProcessor(4096,1,1)
  let buf='',acc=0,sum=0,count=0
  processor.onaudioprocess=e=>{
   for(let v of e.inputBuffer.getChannelData(0)){
    sum+=v;count++;acc+=8000
    if(acc>=ctx.sampleRate){acc-=ctx.sampleRate;buf+=String.fromCharCode(clamp(Math.round(128+sum/count*127),0,255));sum=count=0}
   }
   if(buf.length>=1400){room?.send({type:'voice',data:btoa(buf)});buf=''}
  }
  source.connect(processor);processor.connect(ctx.destination)
  $('mic').classList.add('live');$('roomMic').classList.add('live');$('roomMic').textContent='Микр. вкл'
  micTimer=setTimeout(stopMic,60000)
 }catch{stopMic();tip('Проверь доступ к микрофону в настройках устройства')}
}
$('mic').onclick=$('roomMic').onclick=toggleMic
$('audio').onclick=()=>{listen=!listen;$('audio').classList.toggle('muted',!listen);sound()}
function controls(){
 return {type:'input',seq:++sequence,altitude:view.floor,name:nick,skin,finishes:!host&&!room?.managed?finishes:undefined,round:roundId,x:round(view.x),z:round(view.z),a:view.a,pitch:view.pitch,...xrInput,life:me?.life,fire:firing&&isPlaying(),burst,action,swap,slot,pick,dropId,use,item,dash:dashCount,jump:jumpCount,crouch:view.crouch,grapple:hookCount}
}
const botNames=['Эхо','Барс','Иней','Спектр','Луна','Искатель','Кварц','Орбита','Туман']
function selectMode(value){
 const mode=Object.hasOwn(modes,value)?value:'classic'
 $('mode').value=mode
 $('modeInfo').textContent=rules(mode).info
 $('modeHint').textContent=rules(mode).hint
 save('mode',mode)
}
selectMode(modes[read('mode','classic')]?.experimental?'classic':read('mode','classic'))
$('mode').onchange=()=>selectMode($('mode').value)
$('roomMode').innerHTML=$('mode').innerHTML
function rebuildRoster(list,now){
 const result=[]
 for(const q of list){
  const p=makePlayer(q.id,q.name,result,q.bot,match.mode)
  p.skin=q.skin;p.finishes=q.finishes;p.shield=now+600;result.push(p)
 }
 return result
}
$('roomMode').onchange=()=>{
 if(room?.managed)return useCloud('mode',{mode:$('roomMode').value})
 if(!host||match.phase!=='lobby')return
 const mode=$('roomMode').value
 if(players.length>rules(mode).capacity){
  $('roomMode').value=match.mode
  return tip('Для этого режима в лобби должно быть не больше 8 бойцов')
 }
 selectMode(mode);match.mode=mode
 const now=performance.now()
 players=rebuildRoster(players,now)
 updateState(frameData(now),now);refreshLobby();sendFrame()
}
function disconnectPlayer(id){
 inputs.delete(id);players=players.filter(p=>p.id!==id)
 if(match.phase==='lobby'&&rules(match.mode).teams)players=rebuildRoster(players,performance.now())
}
function receive(data){
 const now=performance.now(),id=data.from
 if(!room)return
 if(data.type==='text'||data.type==='voice'){
  const p=state?.players.find(q=>q.id===id)
  if(!p)return
  if(data.type==='text')logLine(p.name+' · '+clean(data.text).slice(0,150))
  else voice(id,data.data)
  return
 }
 if(host){
  if(data.type==='bye'){disconnectPlayer(id);return}
  if(data.type!=='input'||!Number.isSafeInteger(data.seq))return
  const old=inputs.get(id)
  if(old&&old.seq>=data.seq)return
  if(!old){
   if(match.mode==='survival'&&match.phase==='battle'&&!match.winner){room.send({type:'inProgress',target:id});return}
   if(players.length>=rules(match.mode).capacity){room.send({type:'full',target:id});return}
   const p=makePlayer(id,data.name,players,false,match.mode);p.shield=now+1800;p.skin=0
   players.push(p);logLine(p.name+' подключился')
  }
  const peer=players.find(p=>p.id===id)
  if(peer){peer.skin=0;peer.finishes=normalizeFinishes([])}
  inputs.set(id,{...data,stamp:now})
 }else{
  if(leader&&leader!==id)return
  if(data.type==='inProgress'&&data.target===clientId){leaveGame('Дождись следующего раунда выживания');return}
  if(data.type==='full'&&data.target===clientId){leaveGame('Все места заняты');return}
  if(data.type==='closed'){leaveGame('Ведущий вышел');return}
  if(data.type!=='frame'||data.seq<=received||!Object.hasOwn(modes,data.mode)||!Array.isArray(data.players)||data.players.length>rules(data.mode).capacity||!data.players.some(p=>p.id===clientId))return
  for(const p of data.players)if(!p.bot){p.skin=0;p.finish=0}
  leader=id;received=data.seq;lastHost=now
  data.drops=unpackDrops(data.drops)
  updateState(data,now)
 }
}
function updateState(next,now){
 frameAt=now
 const prev=state
 state=next
 const old=me
 me=next.players.find(p=>p.id===clientId)
 if(!me)return
 const fresh=roundId!==next.round
 if(fresh){
  roundId=next.round;seen.clear();flashes.clear();swap=slot=action=burst=0
  dashReady=dashUntil=kick=pick=use=dashCount=0
  $('bag').close();$('wardrobe').close()
  resetKeys();$('board').hidden=true
  if(next.phase==='battle'){
   $('bagInfo').textContent=next.mode==='race'?'Оружие меняется за каждое очко. Уровень сохраняется после гибели. Запас патронов бесконечный.':'Бой продолжается. После гибели снаряжение остаётся на арене на 60 секунд.'
   $('room').close();$('menu').hidden=true;$('play').hidden=false;$('tools').hidden=false
   $('mic').hidden=$('chatBtn').hidden=solo
   dropUntil=now+($('intro').checked?next.drop:0)
   $('drop').hidden=dropUntil<=now
   $('play').style.visibility=$('tools').style.visibility=dropUntil>now?'hidden':'visible'
  }
 }
 if(!old||old.life!==me.life||fresh){
  Object.assign(view,{x:me.x,z:me.z,a:me.a,pitch:0,floor:me.floor,crouch:false,hook:null,hookReady:0,fall:null,takeoff:-Infinity});firing=false;slot=me.gun
  hookCount=hookSync=0
  dashUntil=dashReady=0;zoom=false;jumpAt=-Infinity;jumpCount=0
 }else if(me.flying){
  view.crouch=false;view.hook=view.fall=null;jumpAt=view.takeoff=-Infinity
  if(!old.flying||Math.abs(me.floor-view.floor)>5||distance(me,view)>6)Object.assign(view,{x:me.x,z:me.z,floor:me.floor})
 }else if(me.grapple===hookCount&&!me.hook){
  if((view.hook&&!me.hookWait)||(!view.hook&&now>hookSync&&(distance(view,me)>(now<dashReady?9:4)||(!view.fall&&Math.abs(view.floor-me.floor)>.8)))){
   Object.assign(view,{x:me.x,z:me.z,floor:me.floor,hook:null,fall:null,hookReady:now+me.hookWait})
  }
 }
 if(!fresh&&old&&me.note!==old.note&&me.message)tip(me.message)
 if(!fresh&&old&&old.gun!==me.gun){slot=me.gun;zoom=false}
 if(!me.hp||next.winner){$('bag').close();zoom=false;dashUntil=0;jumpAt=-Infinity;view.hook=null;view.crouch=false}
 if(old&&!fresh&&(me.hp<old.hp||me.armor<old.armor))$('hurt').style.opacity='.78'
 if(old&&me.hit!==old.hit&&!fresh){$('cross').classList.add('hit');setTimeout(()=>$('cross').classList.remove('hit'),150)}
 if(old&&old.hp===0&&me.hp>0)resetKeys()
 if(next.events!==prev?.events&&next.log)logLine(next.log)
 for(const p of next.players){
  if(seen.has(p.id)&&seen.get(p.id)!==p.shot){
   const fired=p.shotGun??p.gun
   if(!guns[fired].melee){trace(p,now);flashes.set(p.id,now+90)}else swingAt.set(p.id,now)
   if(p.id===clientId){kick=guns[fired].recoil??1;if(!guns[fired].melee)shotSound(fired)}
  }
  seen.set(p.id,p.shot)
 }
 if(next.winner&&!prev?.winner){
  if(solo)soloRecord(next,players.find(p=>p.id===clientId)||me)
  document.exitPointerLock?.();resetKeys();dropUntil=0
  const name=next.players.find(p=>p.id===next.winner)?.name||'Боец'
  if(rules(next.mode).teams){
   const team=squads[next.winningTeam]
   $('end').textContent=(next.winningTeam===me.team?'Победа! ':'Победила команда ')+team.name+' · '+(next.reason||next.totals.join(' — '))
  }else $('end').textContent=next.winner==='draw'?'Ничья':next.winner===clientId?'Победа!':'Победил '+name
  $('end').append(document.createElement('br'))
  const btn=document.createElement('button');btn.textContent='Лобби';btn.onclick=openLobby;$('end').append(btn);$('end').hidden=false
 }
 if(!next.winner)$('end').hidden=true
}
function frameData(now){
 return {type:'frame',seq:++sequence,elapsed:Math.max(0,Math.floor((now-match.start)/1000)),...match,...missionFrame(match),totals:match.totals.slice(),friends:$('allow').checked,phase:match.winner?'over':match.phase,drop:Math.max(0,Math.round((match.start||0)-now)),players:players.map(p=>snapshot(p,now)),drops:match.phase==='battle'?activeDrops(now,match.mode):[]}
}
function simulate(dt,now){
 if(!host||!players.length)return
 for(const [id,input] of inputs)if(now-input.stamp>16000){
  disconnectPlayer(id)
 }
 if(match.phase==='battle'&&!match.winner){
  for(const p of players){
   if(p.bot){if(now>=match.start)botThink(p,players,dt,now,match)}
   else{
    const input=p.id===clientId?controls():inputs.get(p.id)
    if(input&&input.round===match.round&&(!input.stamp||now-input.stamp<650))applyControl(p,input,dt,now,match)
    else{p.fire=false;if(p.hp)verticalStep(p,now)}
   }
   if(now>=match.start){combat(p,players,Math.round(now),match);if(match.winner)break}
  }
  tickMission(match,players,now,dt)
 }
 if(now-lastStep>32){lastStep=now;updateState(frameData(now),now)}
}
function sendFrame(){
 const now=performance.now()
 if(!room)return
 if(host){
  if(inputs.size){
   const frame=frameData(now)
   frame.drops=frame.drops.map(d=>d.kind==='pack'?[d.id,d.x,d.z,d.variant]:d.id)
   room.send(frame)
  }
 }else{
  if(now-lastHost>18000){leaveGame('Нет ответа от ведущего. Проверь код и интернет.');return}
  room.send(controls())
 }
}
setInterval(sendFrame,95)
function start(){
 if(room?.managed)return useCloud('start')
 if(!host||match.phase==='battle'&&!match.winner)return
 if(!solo&&players.length<2)return tip('Пригласи ещё одного бойца по коду')
 const now=performance.now()
 match={mode:match.mode,map:activeSector,totals:[0,0],round:randomCode(8),phase:'battle',start:now+(solo&&!$('intro').checked?0:6000),winner:'',events:0}
 initMission(match);resetSupplies()
 players=rebuildRoster(players,match.start)
 updateState(frameData(now),now);sendFrame();broadcastStatus()
}
async function enter(mode,friendCode){
 if(starting||room||state)return
 if($('account').dataset.busy)return tip('Дождись завершения входа')
 const code=codeOf(friendCode||$('code').value)
 if(mode==='guest'&&!code)return tip('Введи код лобби')
 starting=true;host=mode!=='guest';solo=mode==='solo'
 $('status').textContent=solo?'Подготовка…':'Соединяемся…'
 sound()
 try{
  if(pilot)return await cloudJoin(mode,code)
  if(mode==='guest'&&code.startsWith('N'))throw Error('Для этого лобби войди в аккаунт на том же сервере')
  if(modes[$('mode').value]?.experimental)throw Error('Для раннего доступа нужен вход')
  renderSector(host?$('soloMap').value:guestSector(code))
  if(!solo)room=await openRoom(host?'':code,receive)
  if(host){
   match={mode:$('mode').value,phase:'lobby',round:randomCode(8),totals:[0,0],events:0}
   players=[makePlayer(clientId,nick,[],false,match.mode)];players[0].skin=skin;players[0].finishes=finishes
   if(solo)for(const name of botNames.slice(0,rules(match.mode).capacity-1))players.push(makePlayer(randomCode(),name,players,true,match.mode))
   updateState(frameData(performance.now()),performance.now())
  }else lastHost=performance.now()
  $('social').close();$('menu').hidden=true
  if(solo)start()
  else{openLobby();sendFrame();broadcastStatus()}
 }catch(e){$('menu').hidden=false;tip(e.message);room?.close();room=null;host=solo=false}
 finally{starting=false;$('status').textContent=''}
}
function openLobby(){
 $('roomCode').textContent=room?format(room.code):'Тренировка'
 $('roomCode').hidden=solo||state?.access==='match'
 $('roomCode').disabled=!room
 $('roomChat').hidden=$('roomMic').hidden=$('roomFriends').hidden=solo
 $('allowBox').hidden=solo||state?.access==='match'
 refreshLobby();show('room')
}
function refreshLobby(){
 const mode=state?.mode
 $('roomMode').hidden=!!state?.dedicated||!ownsRoom()||state?.phase!=='lobby'
 if(mode&&$('roomMode').value!==mode)$('roomMode').value=mode
 $('roomTitle').textContent=mode?(state.title||rules(mode).name)+' · '+state.players.length+'/'+rules(mode).capacity:'Лобби'
 $('roomInfo').textContent=mode?sectors[activeSector].name+' · '+(state.title?rules(mode).name+' · ':'')+rules(mode).info+' · '+rules(mode).hint:''
 $('launch').hidden=!ownsRoom()||state?.phase==='battle'
 $('launch').textContent=state?.winner?'Новый бой':'Начать бой'
 $('return').hidden=!state||state.phase==='lobby'
 $('conn').textContent=solo?'Бой с ботами':!room?.ready()?'Восстанавливаем соединение…':!state?'Ищем ведущего…':ownsRoom()?'Нажми код, чтобы скопировать. Ты управляешь доступом для всей комнаты.':state.friends?'Ведущий управляет стартом':'Ведущий ограничил вход по списку друзей'
 $('allow').disabled=!ownsRoom()&&!state?.friends
 if(state?.access==='match')$('conn').textContent='Состав подобран автоматически'
 if(state?.access==='private'||state?.access==='protected')$('conn').textContent+=' · Вход по паролю'
 showRanking('roster')
}
function showRanking(id){
 const box=$(id)
 if(!state){box.replaceChildren();box.dataset.list='';return}
 const list=standings(state.players)
 const line=p=>p.points+'　'+p.name+(p.vr?' · VR':'')+(p.id===clientId?'  ·  ты':p.bot?'  ·  бот':'')+(state.mode==='race'?'  /  '+raceWeapon(p.points).name:'')
 const key=JSON.stringify([state.mode,state.totals,me.team,list.map(p=>[p.team,line(p),room?.managed&&p.badge])])
 if(box.dataset.list===key)return
 box.dataset.list=key
 box.classList.toggle('split',rules(state.mode).teams)
 const playerRow=p=>{
  const row=document.createElement('div')
  row.textContent=line(p)
  if(room?.managed&&(p.badge==='developer'||p.badge==='admin')){
   const tag=document.createElement('span')
   tag.className='rank '+p.badge;tag.textContent=badges[p.badge];row.append(' ',tag)
  }
  return row
 }
 if(!rules(state.mode).teams){
  if(room?.managed)box.replaceChildren(...list.map(playerRow))
  else box.textContent=list.map(line).join('\n')
  return
 }
 box.replaceChildren()
 squads.forEach((s,i)=>{
  const group=list.filter(p=>p.team===i)
  const column=document.createElement('section'),title=document.createElement('strong')
  column.style.setProperty('--squad',s.color)
  title.textContent=(me.team===i?'◆ ':'')+s.name+' · '+state.totals[i]+'  ('+group.length+'/5)'
  column.append(title)
  for(const p of group){
   const row=playerRow(p)
   if(p.id===clientId)row.style.color=s.color
   column.append(row)
  }
  box.append(column)
 })
}
function leaveGame(reason=''){
 if(room){const current=room;current.send({type:host?'closed':'bye'}).finally(()=>setTimeout(current.close,200))}
 room=state=me=null;players=[];match={};inputs.clear();leader=roundId='';received=0;dropUntil=0;host=solo=false
 showRanking('roster');showRanking('board')
 stopMic();resetKeys();document.exitPointerLock?.()
 for(const d of document.querySelectorAll('dialog[open]'))d.close()
 for(const g of actors.values())scene.remove(g.root)
 actors.clear();historyLines.length=feedLines.length=0;$('history').textContent=''
 $('play').hidden=$('tools').hidden=$('drop').hidden=true;$('menu').hidden=false
 broadcastStatus();if(reason)tip(reason)
}
$('room').oncancel=e=>{if(!state||state.phase==='lobby')e.preventDefault()}
$('create').onclick=()=>pilot?openCreator():enter('host')
$('join').onclick=()=>enter('guest')
$('practice').onclick=()=>enter('solo')
$('launch').onclick=start;$('party').onclick=openLobby
$('leave').onclick=()=>leaveGame()
$('roomCode').onclick=()=>copy(room.code)
$('return').onclick=()=>$('room').close()
$('skip').onclick=()=>{dropUntil=0}
$('roomSettings').onclick=$('options').onclick=()=>show('settings')
$('codebar').onclick=()=>{$('board').hidden=!$('board').hidden}
for(const btn of document.querySelectorAll('[data-close]'))btn.onclick=()=>btn.closest('dialog').close()
for(const id of ['sense','intro','allow','dashGesture','autoTake']){
 const el=$(id),prop=el.type==='checkbox'?'checked':'value'
 el[prop]=read(id,el[prop])
 
 el.onchange=()=>{save(id,el[prop]);if(id==='allow'){if(room?.managed&&ownsRoom())useCloud('friends',{enabled:el.checked});broadcastStatus()}}
}
$('touches').hidden=!touch
setInterval(()=>{if($('room').open)refreshLobby()},450)


// The camera looks along -Z. Model dimensions and the eye position share the same sight axis.
function reflex(fov,width,height,mark){
 return {kind:'reflex',fov,width,height,mark,axis:.13+height/2,distance:.275,rear:-.09}
}
function scope(fov){return {kind:'scope',fov,axis:.19}}
function irons(fov){return {kind:'iron',fov,axis:.136,distance:.54,rear:.067}}
const sights=[
 reflex(43,.132,.132,'ring'),scope(27),reflex(47,.157,.122,'chevron'),scope(14),
 reflex(51,.18,.132,'spread'),reflex(42,.147,.117,'ring'),irons(49),irons(46),
 reflex(45,.164,.125,'chevron'),scope(32),null,null,irons(49),
 reflex(39,.148,.135,'chevron'),reflex(52,.18,.124,'spread'),scope(12),reflex(48,.17,.14,'spread'),reflex(46,.14,.12,'ring')
]
function sightSensitivity(){
 const sight=zoom&&sights[me?.gun]
 return sight?Math.tan(sight.fov*Math.PI/360)/Math.tan(67*Math.PI/360):1
}
// Cut out the middle of the housing so the player looks through the actual model.
function sightRim(g,w,h,cut,edge,y,z,depth,color){
 const outline=(path,x,y,c)=>{
  path.moveTo(-x+c,-y);path.lineTo(x-c,-y);path.lineTo(x,-y+c);path.lineTo(x,y-c)
  path.lineTo(x-c,y);path.lineTo(-x+c,y);path.lineTo(-x,y-c);path.lineTo(-x,-y+c);path.closePath()
  return path
 }
 const shape=outline(new T.Shape(),w+edge,h+edge,cut+edge*.65)
 shape.holes.push(outline(new T.Path(),w,h,cut))
 const geo=new T.ExtrudeGeometry(shape,{depth,bevelThickness:.001,bevelSize:.001,bevelSegments:1,curveSegments:1})
 part(g,0,y,z,1,1,1,color,geo)
}
function mountSight(g,index,length,immersive=false){
 const s=sights[index],color=guns[index].tint
 if(s.kind==='scope'){
  part(g,0,.123,-.18,.096,.06,.22,metal)
  if(immersive){
   for(const z of [-.411,-.18,.012])sightRim(g,.064,.064,.038,.019,s.axis,z,.022,dark)
   for(const side of [-1,1])part(g,.074*side,s.axis,-.194,.012,.042,.418,metal)
   return
  }
  part(g,0,s.axis,-.21,.153,.45,.153,dark,tube).rotation.x=Math.PI/2
  for(const z of [-.4,-.17,-.083,-.012])part(g,0,s.axis,z,.175,.038,.175,metal,tube).rotation.x=Math.PI/2
  part(g,0,s.axis,.015,.135,.014,.135,0x163951,tube).rotation.x=Math.PI/2
  part(g,0,s.axis,.023,.109,.003,.109,0x244559,tube).rotation.x=Math.PI/2
  part(g,0,.272,-.19,.077,.064,.08,metal,tube)
  part(g,0,.288,-.19,.079,.006,.082,color,tube)
  return
 }
 if(s.kind==='iron'){
  const front=-length*.81
  part(g,0,.095,s.rear-.018,.105,.017,.041,metal)
  for(const a of [-1,1]){
   part(g,.032*a,s.axis-.017,s.rear,.034,.034,.033,dark)
   part(g,.028*a,s.axis-.01,s.rear+.017,.009,.009,.003,cyan,tube).rotation.x=Math.PI/2
  }
  part(g,0,s.axis-.023,front,.024,.046,.032,dark)
  part(g,0,s.axis-.008,front+.017,.012,.014,.002,color)
  part(g,0,.013,.087,.112,.105,.021,dark)
  for(let k=0;k<4;k++)part(g,0,.049-k*.019,.099,.085,.005,.008,metal)
  return
 }
 const w=s.width/2,h=s.height/2,y=s.axis,z=s.rear
 sightRim(g,w,h,.006,.018,y,z-.053,.053,dark)
 sightRim(g,w+.005,h+.005,.01,.004,y,z+.001,.0018,metal)
 part(g,0,.112,z-.023,s.width+.057,.031,.087,dark)
 part(g,0,.096,z-.017,s.width+.038,.013,.098,metal)
 part(g,0,.111,z+.021,.072,.022,.006,metal)
 part(g,0,.111,z+.025,.064,.014,.004,dark)
 for(let k=-2;k<=2;k++)part(g,k*.011,.111,z+.027,.007,.004,.002,k<2?cyan:metal)
 for(const a of [-1,1]){
  const x=a*(w+.014)
  part(g,x,y,z+.002,.005,.042,.003,metal)
  part(g,x,y,z+.004,.002,.023,.002,color)
  part(g,a*(w+.02),.113,z+.012,.021,.024,.033,metal)
  for(const b of [-1,1]){
   const px=a*(w+.006),py=y+b*(h+.006)
   part(g,px,py,z+.004,.012,.004,.012,metal,tube).rotation.x=Math.PI/2
   part(g,px,py,z+.006,.008,.003,.008,dark,tube).rotation.x=Math.PI/2
   part(g,px,py,z+.008,.005,.0015,.001,metal).rotation.z=a*b*.65
  }
 }
}
function sightGlass(parent){
 const tint=paint(128,(ctx,size)=>{
  const grad=ctx.createRadialGradient(64,64,10,64,64,83)
  grad.addColorStop(0,'#2ea0ce0c');grad.addColorStop(.74,'#18607f32');grad.addColorStop(1,'#0e293fb0')
  ctx.fillStyle=grad;ctx.fillRect(0,0,size,size)
  ctx.fillStyle='#cafaff18';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(66,0);ctx.lineTo(0,51);ctx.fill()
 })
 const glass=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:tint,transparent:true,depthWrite:false,side:T.DoubleSide}))
 parent.add(glass)
 return glass
}
let raised=0,lastHeld=-1
function updateOptics(playing,dt){
 const id=playing?me.gun:-1,sight=sights[id]
 if(id!==lastHeld){lastHeld=id;raised=0}
 const aiming=!!(sight&&zoom),scoped=aiming&&sight.kind==='scope'
 if(!sight||sight.kind==='scope')raised=0
 else raised=clamp(raised+(aiming?1:-1)*dt*8,0,1)
 const visible=aiming&&(scoped||raised===1)
 const hit=$('cross').classList.contains('hit')
 $('scope').hidden=!scoped
 $('scope').classList.toggle('hit',scoped&&hit)
 $('cross').hidden=visible
 const reticle=$('reticle'),mark=visible?sight.mark||'':''
 reticle.hidden=!(visible&&!scoped&&(mark||hit))
 if(reticle.dataset.mark!==mark)reticle.dataset.mark=mark
 reticle.classList.toggle('hit',hit)
 return {sight,aiming,scoped,blend:raised*raised*(3-2*raised)}
}
function alignWeapon(sight,blend,kick){
 glass.visible=sight?.kind==='reflex'
 if(glass.visible){
  glass.position.set(0,sight.axis,sight.rear-.038)
  glass.scale.set(sight.width,sight.height,1)
 }
 if(blend){
  const inv=1-blend
  rig.position.x*=inv
  rig.position.y=rig.position.y*inv-sight.axis*blend
  rig.position.z=rig.position.z*inv+(-sight.distance+kick*.012)*blend
  rig.rotation.set(rig.rotation.x*inv,rig.rotation.y*inv,rig.rotation.z*inv)
 }
 // Keep the first-person model inside the collision radius, even at a wall.
 rig.scale.setScalar(.24)
 rig.position.multiplyScalar(.24)
}


// Vertex colours let all panels in one district share a single shaded draw.
const alloy=new T.MeshStandardMaterial({vertexColors:true}),suitMetal=new T.MeshStandardMaterial({vertexColors:true})
const strips=new T.MeshBasicMaterial({vertexColors:true})
const detailTiles=[]
for(const material of [alloy,suitMetal]){
 const suit=material===suitMetal
 material.customProgramCacheKey=()=>String(suit)+':'+material.userData.high
 material.onBeforeCompile=shader=>{
  if(!material.userData.high)return
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float fres=pow(clamp(1.0-dot(normal,normalize(vViewPosition)),0.,1.),3.);
   float strip=smoothstep(.86,.99,dot(reflect(-normalize(vViewPosition),normal),normalize(vec3(.32,.68,.67))));
   outgoingLight+=${suit?'vec3(.11,.23,.31)':'vec3(.028,.057,.085)'}*fres+vec3(.21,.16,.12)*strip;
   #include <opaque_fragment>`)
 }
}
function mergeParts(root,isWorld=false){
 root.updateWorldMatrix(true,true)
 const inverse=root.matrixWorld.clone().invert(),bins=new Map()
 root.traverse(o=>{
  if(!o.isMesh)return
  const transform=new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld)
  let parent=o,detail=false
  if(isWorld)while(parent&&parent!==root){if(parent.userData.detail)detail=true;parent=parent.parent}
  const x=Math.floor(transform.elements[12]/36),z=Math.floor(transform.elements[14]/36)
  const tile=isWorld?(detail?'d':'s')+x+','+z:'main'
  const mat=o.material.isMeshBasicMaterial?strips:isWorld?alloy:suitMetal
  const key=mat.id+':'+tile
  if(!bins.has(key))bins.set(key,{mat,entries:[],count:0,detail,x,z})
  const bin=bins.get(key)
  bin.entries.push({shape:o.geometry,transform,color:o.material.color})
  bin.count+=o.geometry.index?.count||o.geometry.attributes.position.count
 })
 root.clear()
 const v=new T.Vector3(),normalMatrix=new T.Matrix3()
 for(const {mat,entries,count,detail,x,z} of bins.values()){
  const geo=new T.BufferGeometry(),pos=new Float32Array(count*3),norm=new Float32Array(count*3)
  const uv=new Float32Array(count*2),rgb=new Float32Array(count*3)
  let i=0
  for(const {shape,transform,color} of entries){
   normalMatrix.getNormalMatrix(transform)
   const a=shape.attributes,idx=shape.index?.array,limit=idx?.length||a.position.count
   for(let j=0;j<limit;j++,i++){
    const k=idx?idx[j]:j
    v.fromBufferAttribute(a.position,k).applyMatrix4(transform).toArray(pos,3*i)
    v.fromBufferAttribute(a.normal,k).applyNormalMatrix(normalMatrix).toArray(norm,3*i)
    uv[i*2]=a.uv.getX(k);uv[i*2+1]=a.uv.getY(k)
    color.toArray(rgb,3*i)
   }
  }
  for(const [key,arr] of [['position',pos],['normal',norm],['uv',uv],['color',rgb]])geo.setAttribute(key,new T.BufferAttribute(arr,key==='uv'?2:3))
  const mesh=new T.Mesh(geo,mat)
  if(isWorld){mesh.frustumCulled=true;mesh.userData.detail=detail;geo.computeBoundingSphere()}
  if(detail)detailTiles.push({mesh,x:x*36+18,z:z*36+18})
  root.add(mesh)
 }
}
function etch(ctx,s){
 ctx.fillStyle='#eeeef4';ctx.fillRect(0,0,s,s)
 for(let i=0;i<6200;i++){
  const x=random()*s,y=random()*s
  ctx.fillStyle=i%3?'#3c42511b':'#ffffff66'
  ctx.fillRect(x,y,random()*16+.4,.3+random()*.8)
 }
 for(let i=0;i<120;i++){
  ctx.beginPath();ctx.moveTo(random()*s,random()*s)
  ctx.lineTo(random()*s,random()*s);ctx.lineWidth=.25;ctx.strokeStyle='#4a48521c';ctx.stroke()
 }
 const edge=ctx.createLinearGradient(0,0,0,s)
 edge.addColorStop(0,'#ffffffaa');edge.addColorStop(.035,'#ffffff00')
 edge.addColorStop(.84,'#af643000');edge.addColorStop(1,'#a452314d')
 ctx.fillStyle=edge;ctx.fillRect(0,0,s,s)
}
function detailGun(g,index,length){
 const tint=guns[index].tint
 for(const a of [-1,1]){
  const rail=group(g,a*.082,-.014,-.098)
  part(rail,0,0,0,.012,.085,.36,dark)
  part(rail,a*.006,0,0,.012,.069,.29,metal)
  part(rail,a*.013,0,0,.007,.023,.174,tint)
  for(const b of [-1,1]){
   part(rail,.014*a,0,.129*b,.023,.009,.023,dark,tube).rotation.z=1.57
   part(rail,.02*a,0,.129*b,.012,.002,.003,ivory).rotation.x=.67
  }
  for(let n=0;n<4;n++)part(g,a*.072,.025,-length*(.46+n*.072),.012,.051,.035,dark).rotation.x=.33
 }
 for(let n=0;n<3;n++)part(g,0,.103,.015+n*.046,.16,.009,.018,metal)
 if(index===16){
  part(g,0,-.025,-.67,.234,.54,.234,metal,tube).rotation.x=1.57
  for(let j=0;j<6;j++)part(g,0,-.025,-.56-j*.074,.249,.038,.249,j===5?tint:dark,tube).rotation.x=1.57
  part(g,0,-.19,-.25,.285,.28,.285,dark,tube).rotation.z=1.57
 }else if(guns[index].beam){
  for(let a of [-1,1])part(g,a*.064,.029,-length*.77,.028,.034,length*.65,tint)
  for(let j=0;j<6;j++)part(g,0,0,-length*(.61+j*.073),.18,.026,.18,j%2?tint:metal,tube).rotation.x=1.57
 }else if(index===14){
  for(let a of [-1,1])part(g,.056*a,-.049,-.76,.097,.71,.097,metal,tube).rotation.x=1.57
 }else if(index===17)part(g,0,-.18,-.21,.102,.41,.13,metal).rotation.x=-.19
}
function detailTrooper(chest,head,accent,light){
 part(chest,0,1.53,0,.49,.21,.49,metal,tube)
 part(chest,0,1.59,0,.47,.057,.47,accent,tube)
 for(const a of [-1,1]){
  const plate=group(chest,a*.232,1.365,-.227);plate.rotation.z=a*.19
  part(plate,0,0,0,.17,.27,.11,accent,rockGeo)
  part(plate,0,.057,-.054,.107,.04,.019,light)
  for(let j=0;j<3;j++)part(plate,0,-.008-j*.034,-.058,.113,.015,.022,metal)
  part(chest,a*.315,1.27,.259,.115,.52,.142,metal,tube)
  for(const y of [1.12,1.39])part(chest,a*.315,y,.259,.119,.052,.154,light,tube)
  part(head,.205*a,-.115,-.207,.13,.14,.121,accent,rockGeo)
  part(head,.249*a,.143,-.126,.091,.109,.131,metal,rockGeo)
  part(head,.109*a,.267,-.074,.039,.037,.26,light).rotation.x=.15
 }
 part(head,.31,.169,.04,.023,.237,.023,metal,tube)
 part(head,.31,.29,.04,.034,.052,.034,light,tube)
 part(chest,0,1.307,.432,.27,.046,.017,light)
}


const canvas=$('surface'),renderer=new T.WebGLRenderer({canvas,antialias:!touch,powerPreference:'high-performance'})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(67,1,.04,420)
scene.add(camera)
scene.fog=new T.FogExp2(0xb57976,.0108)
const hemi=new T.HemisphereLight(0xffded1,0xc0869b,1.65)
const keyLight=new T.DirectionalLight(0xffd0a6,2.7),rim=new T.DirectionalLight(0x71dfff,2.2)
keyLight.position.set(-93,138,-120);rim.position.set(20,8,7)
scene.add(hemi,keyLight,rim)
const cube=new T.BoxGeometry(),roundGeo=new T.SphereGeometry(.5,16,11),rockGeo=new T.DodecahedronGeometry(.63,0),tube=new T.CylinderGeometry(.5,.5,1,16),cone=new T.ConeGeometry(.5,1,7)
const matCache=new Map()
function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
function part(parent,x,y,z,w,h,d,color,shape=cube){
 if(!matCache.has(color))matCache.set(color,typeof color==='string'?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.65,metalness:.18}))
 const o=new T.Mesh(shape,matCache.get(color));parent.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);return o
}
const dark=0x142032,metal=0x435467,ivory=0xe6e1d8,orange=0xe54918,cyan='#71fbff',amber='#ff8a45'
const colors=[0xf05825,0x33afbb,0xb05adf,0xe2be43,0x5790ee,0x68bb62,0xff5588,0xbdcabf]
function paint(size,draw){
 const surface=document.createElement('canvas');surface.width=surface.height=size;draw(surface.getContext('2d'),size)
 const tex=new T.CanvasTexture(surface);tex.colorSpace=T.SRGBColorSpace;return tex
}
let seed=7027
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const skyTone={value:new T.Vector3(1,1,1)}
const sky=new T.Mesh(new T.SphereGeometry(290,28,18),new T.ShaderMaterial({
 uniforms:{sectorTone:skyTone},
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;uniform vec3 sectorTone;
 void main(){
 vec3 n=normalize(v);
 vec3 tint=mix(vec3(.94,.39,.20),vec3(.08,.14,.27),smoothstep(-.05,.44,n.y));
 tint=mix(tint,vec3(.012,.036,.105),smoothstep(.32,.85,n.y));
 float d=distance(n,normalize(vec3(-.44,.28,-1.)));
 tint+=vec3(.98,.58,.21)*(.013/(d*d+.009)+1.-smoothstep(.105,.108,d));
 gl_FragColor=vec4(pow(max(tint*sectorTone,vec3(0.)),vec3(2.2)),1.);
 #include <colorspace_fragment>
 }`
}))
scene.add(sky)
const planetTex=paint(1024,(ctx,s)=>{
 const grad=ctx.createLinearGradient(0,0,0,s)
 grad.addColorStop(0,'#86bfd5');grad.addColorStop(.45,'#3b6386');grad.addColorStop(1,'#e88d65')
 ctx.fillStyle=grad;ctx.fillRect(0,0,s,s)
 for(let j=0;j<620;j++){
  const y=random()*s;ctx.fillStyle=random()>.5?'#ffcdaf22':'#19346533'
  ctx.fillRect(0,y,s,random()*7)
 }
})
const planet=new T.Mesh(new T.SphereGeometry(37,44,28),new T.MeshBasicMaterial({map:planetTex,fog:false}))
planet.position.set(59,49,-137);planet.rotation.z=.38;scene.add(planet)
const rings=new T.Mesh(new T.RingGeometry(45,63,100),new T.MeshBasicMaterial({color:0xffc7b1,transparent:true,opacity:.35,side:T.DoubleSide,fog:false}))
planet.add(rings);rings.rotation.x=1.41
const stars=new T.BufferGeometry(),dots=[]
for(let j=0;j<2500;j++){const a=random()*6.28,h=random();dots.push(210*Math.cos(a)*Math.sqrt(1-h*h),210*h,210*Math.sin(a)*Math.sqrt(1-h*h))}
stars.setAttribute('position',new T.Float32BufferAttribute(dots,3))
scene.add(new T.Points(stars,new T.PointsMaterial({color:0xffeddd,size:.4,fog:false})))
const dust=paint(256,(ctx,s)=>{
 const grad=ctx.createRadialGradient(128,128,0,128,128,127)
 grad.addColorStop(0,'#fff');grad.addColorStop(.16,'#ffffffaa');grad.addColorStop(.49,'#ffffff32');grad.addColorStop(1,'#ffffff00')
 ctx.fillStyle=grad;ctx.fillRect(0,0,s,s)
})
function glow(g,x,y,z,size,color){
 const o=new T.Sprite(new T.SpriteMaterial({map:dust,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 g.add(o);o.position.set(x,y,z);o.scale.setScalar(size);return o
}
const shade=paint(128,(ctx,s)=>{
 const grad=ctx.createRadialGradient(64,64,6,64,64,64)
 grad.addColorStop(0,'#090e18de');grad.addColorStop(1,'#090e1800')
 ctx.fillStyle=grad;ctx.fillRect(0,0,s,s)
})
const flat=new T.PlaneGeometry(),shadowMat=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false})
function shadow(g,x,z,w,d){
 const o=new T.Mesh(flat,shadowMat);g.add(o);o.position.set(x,.023,z);o.rotation.x=-Math.PI/2;o.scale.set(w,d,1);return o
}
const brushed=paint(256,etch)
const terrain=paint(1024,(ctx,s)=>{
 ctx.fillStyle='#976855';ctx.fillRect(0,0,s,s)
 for(let j=0;j<29000;j++){
  ctx.fillStyle=random()>.45?'#331b2030':'#ffb59b28'
  ctx.fillRect(random()*s,random()*s,random()*6,random()*3)
 }
 for(let j=0;j<1350;j++){
  const r=random()**3*16+1,x=random()*s,y=random()*s
  ctx.fillStyle='#4925283d';ctx.beginPath();ctx.ellipse(x,y,r,.55*r,0,0,6.29);ctx.fill()
  ctx.fillStyle='#e99c673d';ctx.fillRect(x-r*.7,y-r*.46,r*1.35,1.3)
 }
 for(let j=0;j<100;j++){
  ctx.fillStyle='#25182932';ctx.fillRect(random()*s,random()*s,random()*90,random()*2)
 }
})
terrain.wrapS=terrain.wrapT=T.RepeatWrapping;terrain.repeat.set(19,19);terrain.anisotropy=4
const ground=new T.Mesh(new T.PlaneGeometry(230,230),new T.MeshStandardMaterial({map:terrain,roughness:1}))
ground.rotation.x=-Math.PI/2;scene.add(ground)
const architecture=group(scene),contact=group(scene)
const scenerySeed=seed
function buildDistrict(){
 const theme=sectors[activeSector]
 const previousSeed=seed
 seed=scenerySeed
 skyTone.value.fromArray(theme.sky)
 scene.fog.color.setHex(theme.mist);keyLight.color.setHex(theme.key)
for(let i=0;i<136;i++){
 const a=random()*6.283,r=117+random()*43,h=12+random()**2*36
 const rock=part(architecture,r*Math.sin(a),0,r*Math.cos(a),8+random()*11,h,10,[0x704446,0x82423b,0x744e51][i%3],rockGeo)
 rock.rotation.y=a;rock.rotation.z=random()*.48
}
for(let j=0;j<9;j++){
 const a=j*.698,r=110,h=15+(j%3)*5,tower=group(architecture,r*Math.sin(a),0,r*Math.cos(a))
 part(tower,0,h/2,0,3.8,h,3.8,dark,tube)
 for(let i=0;i<3;i++)part(tower,0,h-i*.68,0,4,.21,4,j%2?amber:cyan,tube)
 part(tower,0,h+1.6,0,.2,3,.2,metal)
 part(tower,0,h+3,0,.27,.25,.27,amber)
}
for(let j=0;j<4;j++){
 const wall=group(architecture);wall.rotation.y=j*Math.PI/2
 part(wall,0,.86,72.6,146,1.72,1.2,dark)
 part(wall,0,1.74,72.6,146,.08,1.2,j%2?cyan:amber)
 for(let k=-72;k<=72;k+=6){
  part(wall,k,1.55,72.5,.65,3.1,1,metal)
  part(wall,k,2.9,72.5,.72,.24,1.08,amber)
  if(k<72)part(wall,k+3,.89,71.98,4.9,.76,.12,metal)
 }
 part(wall,0,.017,70,140,.03,.13,ivory)
}
for(const [x,z,w,d,h,under] of cover){
 if(under){tunnelShell(architecture,x,z,w,d,h,under);continue}
 const block=group(architecture,x,0,z),accent=theme.panels[z<0?0:1]
 shadow(contact,x+.41,z+.36,w*2.15,d*2.15)
 part(block,0,h/2,0,w,h,d,metal)
 part(block,0,h*.54,0,w+.035,h*.61,d+.035,accent)
 for(const a of [-1,1]){
  for(const b of [-1,1])part(block,a*(w*.5-.16),h/2,b*(d*.5-.16),.42,h+.08,.43,dark)
  part(block,0,h*.13*a+h*.45,0,w+.05,.06,d+.05,dark)
 }
 part(block,0,h*.83,0,w+.12,.075,d+.12,z<0?amber:cyan)
 for(let face=0;face<4;face++){
  const side=group(block);side.rotation.y=face*Math.PI/2
  const width=face%2?d:w,depth=(face%2?w:d)/2
  const panel=group(side,0,0,depth+.045);panel.userData.detail=true
  part(panel,0,h*.48,0,width-.69,h*.49,.079,dark)
  const n=Math.max(1,Math.floor(width/1.26)),step=(width-.8)/n
  for(let j=0;j<n;j++){
   const offset=step*(j-(n-1)/2)
   part(panel,offset,h*.48,.04,step-.07,h*.445,.052,j===0?metal:accent)
   part(panel,offset,h*.641,.08,step*.68,.052,.025,dark)
   if(j===0)for(let k=0;k<4;k++)part(panel,offset,h*.49-.108*k,.084,step*.56,.058,.033,dark)
  }
  for(let k=0;k<3;k++)part(panel,width*.5-.5-k*.23,h*.132,.047,.115,.26,.034,ivory).rotation.z=-.42
  part(panel,0,h*.76,.05,width*.39,.062,.047,ivory)
  if(h>5)for(let a of [-1,1])part(panel,(width/2-.28)*a,h*.54,.08,.08,h*.68,.074,z<0?amber:cyan)
 }
 part(block,0,h+.04,0,w+.13,.15,d+.13,metal)
 for(const a of [-1,1]){
  part(block,0,h+.12,a*(d/2-.23),w-.38,.012,.06,z<0?amber:cyan)
  part(block,a*(w/2-.22),h+.12,0,.06,.012,d-.38,z<0?amber:cyan)
 }
 if(h>6)for(let k=-1;k<=1;k++)part(block,k*1.1,h+.124,0,.32,.017,2,ivory).rotation.y=-.44
}
landmarks(architecture)
 mergeParts(architecture,true);batch(contact)
 for(const m of architecture.children){m.castShadow=!m.material.isMeshBasicMaterial&&!m.userData.detail;m.receiveShadow=true}
 renderer.shadowMap.needsUpdate=true
 seed=previousSeed
}
function renderSector(key){
 if(key===activeSector)return
 loadSector(key)
 for(const root of [architecture,contact]){
  for(const m of root.children)m.geometry.dispose()
  root.clear()
 }
 detailTiles.length=0
 buildDistrict()
}
for(const r of [3.4,3.6,4.2]){
 const ring=new T.Mesh(new T.RingGeometry(r,r+.06,72),new T.MeshBasicMaterial({color:r===3.6?0xffbe6e:0xf7dfc7}))
 ring.rotation.x=-Math.PI/2;ring.position.y=.019;scene.add(ring)
}
// Batch static geometry by material for mobile GPUs.
function batch(root){
 root.updateWorldMatrix(true,true)
 const inverse=root.matrixWorld.clone().invert(),buffers=new Map()
 root.traverse(o=>{
  if(!o.isMesh)return
  const transform=new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld)
  const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
  geo.applyMatrix4(transform)
  if(!buffers.has(o.material))buffers.set(o.material,{position:[],normal:[],uv:[]})
  const data=buffers.get(o.material)
  for(const key of ['position','normal','uv'])data[key].push(...geo.attributes[key].array)
  geo.dispose()
 })
 root.clear()
 for(const [mat,data] of buffers){
  const g=new T.BufferGeometry()
  for(const key of ['position','normal'])g.setAttribute(key,new T.Float32BufferAttribute(data[key],3))
  g.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2))
  root.add(new T.Mesh(g,mat))
 }
}
buildDistrict()
const barrels=[.88,1.14,.69,1.37,1.02,1.07,.42,.52,.9,1.05,0,0,.45,1.12,.97,1.50,.84,.68]
const gunFinishes=[
 {name:'Заводской',dark,metal,ivory,orange,trim:'#9ad2ea'},
 {name:'Глетчер',dark:0x142747,metal:0xaed8ee,ivory:0xf7fcff,orange:0x387dde,trim:'#76f5ff'},
 {name:'Разлом',dark:0x310f1a,metal:0xb6252f,ivory:0xffae42,orange:0xe75618,trim:'#ffe69b'},
 {name:'Северное сияние',dark:0x0b2637,metal:0x089079,ivory:0x8fffc1,orange:0x1fccaf,trim:'#bcff5a'},
 {name:'Сверхновая',dark:0x170933,metal:0x753bd4,ivory:0xe1b6ff,orange:0xd647b2,trim:'#ff8ecf'},
 {name:'Затмение',dark:0x10151b,metal:0x886332,ivory:0xffdf8f,orange:0xf6af30,trim:'#ffe8a7'}
]
const agentSuits=[
 {dark:0x142032,metal:0x435467,ivory:0xe6e1d8,accent:0xf05825,trim:'#71fbff'},
 {dark:0x1d1521,metal:0x613047,ivory:0xa93238,accent:0xf7773f,trim:'#ffb160'},
 {dark:0x102e38,metal:0x327383,ivory:0xc2ffe8,accent:0x1dd6ad,trim:'#c6ff6c'},
 {dark:0x101123,metal:0x393e65,ivory:0x624389,accent:0xa186ff,trim:'#edbdff'}
]
function weapon(g,index,finish=0,detachable=false){
 const {dark,metal,ivory,orange,trim}=gunFinishes[finish]
 const length=barrels[index],tint=finish?trim:guns[index].tint
 g.userData.finish=finish
 if(finish&&!guns[index].melee){
  const pistol=length<.6
  for(const a of [-1,1]){
   for(let j=0;j<4;j++){
    const band=part(g,a*(pistol?.065:.083),pistol?.005:-.006,-.028-j*(pistol?.035:.055),.006,pistol?.10:.135,pistol?.016:.024,j===0?trim:ivory)
    band.rotation.x=(finish%2?1:-1)*.43
   }
   if(!pistol)for(let k=0;k<3;k++)part(g,a*.067,.014,-length*(.55+k*.084),.009,.12,.021,k===1?trim:dark).rotation.x=.32
  }
 }
 if(guns[index].melee){
  part(g,0,0,.024,.072,.28,.077,dark,tube).rotation.x=1.57
  for(let k=0;k<6;k++)part(g,0,0,k*.033-.05,.083,.012,.082,k%3?metal:tint,tube).rotation.x=1.57
  part(g,0,0,-.116,.085,.23,.041,metal)
  const blade=group(g,0,0,-.135)
  const curve=index===11?.16:0
  for(let k=0;k<8;k++){
   const y=curve*k*k*.018,height=.112*(1-k*.105)
   part(blade,0,y,-.066*k,.038,height,.087,finish&&k%3===0?orange:index===11?metal:ivory).rotation.x=curve*k*.51
   part(blade,0,y-height*.5,-.066*k,.041,.018,.089,tint).rotation.x=curve*k*.51
  }
  mergeParts(g);return
 }
 if(length<.6){
  part(g,0,-.08,.02,.116,.27,.12,dark).rotation.x=-.25
  part(g,0,.005,-length*.38,.126,.133,length+.067,index===6?ivory:metal)
  part(g,0,.068,-length*.38,.13,.048,length+.05,dark)
  part(g,0,.018,-length*.39,.138,.016,length*.82,tint)
  mountSight(g,index,length,detachable)
  part(g,0,.004,-length,.108,.13,.108,metal,tube).rotation.x=1.57
  if(index===7)part(g,0,-.064,-.26,.105,.087,.24,orange)
  if(index===backup)part(g,0,-.045,-.298,.122,.082,.14,tint)
  mergeParts(g);return
 }
 part(g,0,0,-.12,.16,.19,.53,metal)
 part(g,0,.076,-.12,.17,.055,.56,dark)
 part(g,0,0,-length*.61,.13,.145,length*.52,finish?orange:[orange,ivory,0x128787,metal,0xc43622,0x79824a,0,0,0x306294,0x464351,0,0,0,0x087778,0xb66023,0x65478c,0xcc4e24,0x738a26][index])
 part(g,0,0,-length,.083,.36,.086,dark,tube).rotation.x=Math.PI/2
 part(g,0,0,-length-.15,.098,.047,.098,metal,tube).rotation.x=Math.PI/2
 if(!detachable)part(g,0,-.15,-.21,.115,.26,.18,dark).rotation.x=.22
 part(g,0,-.1,.07,.095,.25,.12,metal)
 for(let a of [-1,1]){
  part(g,a*.081,0,-.13,.01,.035,.23,tint)
  for(let j=0;j<7;j++)part(g,a*.084,.05,-.03-j*.03,.013,.028,.012,dark).rotation.x=.26
 }
 mountSight(g,index,length,detachable)
 for(let j=0;j<6;j++)part(g,0,.068,-.361-j*length*.067,.15,.045,.02,dark)
 if(index===4)part(g,0,-.094,-.83,.085,.62,.086,metal,tube).rotation.x=1.57
 if(!detachable&&index===5)part(g,0,-.218,-.22,.32,.29,.32,metal,tube).rotation.z=1.57
 if(index===2||index===8)part(g,0,0,-length-.05,.121,.34,.121,metal,tube).rotation.x=1.57
 part(g,0,.026,.153,.104,.046,.017,tint)
 detailGun(g,index,length);mergeParts(g)
}
const qualityNames=['Закалённое в боях','Поношенное','После полевых испытаний','Немного поношенное','Прямо с завода']
const wearMaterials=new Map()
function applyWear(model,q){
 if(!Number.isInteger(q)||q<0||q>=4)return
 if(!wearMaterials.has(q)){
  const amount=(4-q)/4
  const map=paint(256,(ctx,n)=>{
   let state=911
   const rand=()=>((state=(state*16807)%2147483647)/2147483647)
   ctx.fillStyle='white';ctx.fillRect(0,0,n,n)
   for(let i=0;i<1150*amount;i++){
    const x=rand()*n,y=rand()*n,edge=Math.min(x,y,n-x,n-y)<18
    ctx.strokeStyle=rand()<.25?'#edd3a9':'#565556'
    ctx.globalAlpha=(edge?.85:.38)*amount
    ctx.lineWidth=.6+rand()*(edge?4:2)
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+rand()*12,y+rand()*6);ctx.stroke()
   }
  })
  const mat=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.48+.48*amount,metalness:.26-.18*amount})
  mat.color.setRGB(1-.17*amount,1-.28*amount,1-.38*amount)
  wearMaterials.set(q,mat)
 }
 model.traverse(o=>{if(o.isMesh&&o.material===suitMetal)o.material=wearMaterials.get(q)})
}
const armory=guns.map((_,i)=>{const model=new T.Group();weapon(model,i);return model})
const paintCache=new Map()
function gunModel(index,value,q=4){
 const finish=validFinish(value)
 if(!finish)return armory[index]
 const key=(index*finishCount+finish)*5+q
 if(!paintCache.has(key)){
  const model=new T.Group();weapon(model,index,finish);model.userData.quality=q;applyWear(model,q);paintCache.set(key,model)
 }
 return paintCache.get(key)
}
function fitWeapon(model,id,style,q=4){
 const finish=validFinish(style)
 if(model.held===id&&model.gun.children[0]?.userData.finish===finish&&(model.gun.children[0]?.userData.quality??4)===q)return
 model.gun.clear();model.gun.add(gunModel(id,finish,q).clone())
 model.held=id;model.flare.position.z=-.52-barrels[id]
}
const guardMaterial=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:'varying float edge;void main(){vec4 p=modelViewMatrix*vec4(position,1.);edge=pow(1.-max(0.,dot(normalize(normalMatrix*normal),normalize(-p.xyz))),2.);gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying float edge;void main(){gl_FragColor=vec4(.19,.62,1.,.04+.56*edge);}'
 })
function trooper(index,skin=0,team=-1,parent=scene,quality=4){
 skin=validSkin(skin)
 const suit=agentSuits[skin],{ivory,metal,dark}=suit
 const root=group(parent),body=group(root),head=group(body,0,1.75,0),legs=[],arms=[],accent=squads[team]?.armor??suit.accent
 const marker=team>=0?part(root,0,2.4,0,.4,.32,.4,squads[team].color,cone):null
 if(marker)marker.rotation.x=Math.PI
 const footprint=shadow(root,0,0,2.3,1.7)
 const chest=group(body)
 part(chest,0,1.15,0,.65,.76,.45,dark,roundGeo)
 part(chest,0,1.36,0,.75,.54,.52,team>=0?accent:ivory,rockGeo)
 part(chest,0,1.4,-.23,.37,.22,.11,dark)
 part(chest,0,1.41,-.3,.28,.044,.02,squads[team]?.color??cyan)
 part(chest,0,1.04,0,.71,.12,.43,metal)
 part(chest,0,1.584,0,.37,.279,.37,dark,tube)
 part(chest,0,1.557,0,.419,.049,.419,accent,tube)
 for(let j=0;j<3;j++)part(chest,0,1.09+j*.06,-.214,.38,.034,.045,metal)
 for(const a of [-1,1]){
  part(chest,.212*a,1.06,-.208,.133,.162,.083,dark)
  part(chest,.212*a,1.083,-.256,.08,.048,.03,accent)
 }
 part(chest,0,1.29,.29,.57,.65,.28,dark)
 if(team>=0){
  part(chest,0,1.29,.438,.46,.49,.032,accent)
  part(chest,0,1.4,.46,.34,.066,.028,squads[team].color)
 }
 part(chest,0,.89,0,.62,.31,.41,dark,roundGeo)
 const shell=team>=0?accent:[ivory,metal,ivory,dark][skin],light=squads[team]?.color??suit.trim
 for(const side of [-1,1]){
  if(skin===1){
   for(let n=0;n<3;n++)part(chest,.34*side,1.38-n*.092,0,.135,.12,.46,n===0?accent:ivory).rotation.z=side*.19
   part(chest,.23*side,1.52,.32,.13,.37,.16,accent,tube)
  }else if(skin===2){
   part(chest,.28*side,1.29,.35,.15,.61,.16,ivory,tube)
   for(const y of [1.1,1.32,1.49])part(chest,.28*side,y,.35,.16,.036,.17,light,tube)
  }else if(skin===3){
   for(let n=0;n<3;n++)part(chest,.24*side,1.16-n*.085,.13,.215,.106,.37,n===1?accent:metal,rockGeo)
   part(head,side*.232,.155,.05,.083,.32,.19,ivory).rotation.z=side*.42
  }
 }
 part(head,0,0,0,.61,.613,.595,shell,roundGeo)
 part(head,0,-.015,-.115,.59,.403,.499,dark,roundGeo)
 if(skin===1){
  for(const a of [-1,1]){
   part(head,a*.129,.026,-.283,.21,.057,.178,light,roundGeo).rotation.z=a*.29
   part(head,a*.21,.22,.006,.097,.25,.149,metal,cone).rotation.z=-a*.3
  }
 }else if(skin===2){
  part(head,0,.032,-.271,.37,.31,.2,shell,roundGeo)
  part(head,0,.032,-.333,.21,.21,.14,light,roundGeo)
  part(head,0,.032,-.379,.085,.085,.075,dark,roundGeo)
 }else{
  part(head,0,.021,-.233,.532,.111,.301,light,roundGeo)
  if(skin===3)part(head,0,-.038,-.338,.065,.247,.097,light,roundGeo)
 }
 part(head,0,-.147,-.23,.295,.185,.16,metal,rockGeo)
 part(head,0,.222,-.119,.09,.13,.33,accent)
 for(const a of [-1,1]){
  part(head,.288*a,-.04,0,.095,.245,.254,accent,roundGeo)
  part(head,.332*a,-.04,0,.044,.154,.165,dark,roundGeo)
  part(head,.351*a,-.04,0,.024,.094,.093,light,roundGeo)
  const leg=group(root,a*.18,.9,0),calf=group(leg,0,-.44,0)
  legs.push({leg,calf})
  part(leg,0,-.21,0,.3,.56,.31,metal,roundGeo)
  part(calf,0,-.17,.01,.259,.46,.305,ivory,roundGeo)
  part(calf,0,-.035,-.106,.227,.226,.166,accent,rockGeo)
  part(calf,0,-.35,-.055,.287,.21,.45,dark,roundGeo)
  part(calf,0,-.399,-.061,.252,.073,.39,metal)
  const arm=group(body,a*.408,1.46,0);arms.push(arm)
  if(skin)part(arm,a*.046,-.06,0,.334,.305,.371,skin===2?ivory:metal,rockGeo)
  if(skin)part(arm,a*.185,-.07,0,.04,.055,.189,light)
  part(arm,0,-.088,0,.32,.32,.36,accent,roundGeo)
  part(arm,0,-.26,0,.227,.42,.26,dark,roundGeo)
  part(arm,-a*.079,-.4,-.136,.211,.23,.47,ivory,roundGeo).rotation.y=a*.45
  part(arm,-a*.15,-.38,-.326,.205,.211,.22,dark,roundGeo)
  part(arm,-a*.195,-.359,-.385,.197,.167,.238,metal,roundGeo).rotation.y=a*.45
  part(arm,0,-.162,0,.30,.036,.34,ivory,tube)
  part(arm,-a*.129,-.369,-.243,.209,.23,.123,metal,roundGeo)
  arm.rotation.x=.56
 }
 const gun=group(body,.15,1.31,-.42);gun.add(armory[0].clone());gun.rotation.y=.27
 detailTrooper(chest,head,accent,light)
 mergeParts(chest);mergeParts(head)
 for(const a of arms)mergeParts(a)
 for(const {leg,calf} of legs){leg.remove(calf);mergeParts(leg);mergeParts(calf);leg.add(calf)}
 const flare=glow(body,0,1.34,-1.51,.94,0xff9623);flare.visible=false
 const guard=new T.Mesh(roundGeo,guardMaterial);guard.position.y=1.1;guard.scale.set(1.46,2.4,1.4);guard.visible=false;body.add(guard)
 if(skin)for(const obj of [chest,head,...arms,...legs.map(l=>l.leg)])applyWear(obj,quality)
 return {root,head,body,legs,arms,gun,flare,guard,skin,quality,held:0,footprint,team,marker}
}
function animate(model,now,run,lift=0,floor=0,duck=0){
 const tuck=lift/jumpPeak
 model.root.position.y=floor+lift
 model.footprint.position.y=.023-lift
 model.footprint.scale.set(2.3-.45*tuck,1.7-.35*tuck,1)
 run*=1-tuck
 const beat=Math.sin(now*.013)
 model.body.position.y=.009*Math.sin(now*.0027)+.042*run*Math.abs(beat)-duck*duckDepth
 model.body.rotation.z=run*.034*beat
 model.legs.forEach(({leg,calf},i)=>{
  const phase=beat*(i?-1:1)
  leg.position.y=.9-duck*duckDepth
  calf.rotation.x=-.11-run*Math.max(0,phase)*.87-1.42*tuck-duck*2.35
  leg.rotation.x=.08+run*(phase*.57+.12)+(i?.61:.98)*tuck+duck*1.12
 })
}
let mascot=trooper(0,skin)
const actors=new Map()
const rig=group(camera),weapons=armory.map(model=>{const g=model.clone();rig.add(g);return g})
const support=group(rig),glass=sightGlass(rig)
part(rig,.035,-.207,.13,.183,.165,.49,dark,roundGeo).rotation.x=.35
part(support,-.205,-.223,-.214,.196,.183,.68,ivory,roundGeo).rotation.y=-.67
part(support,-.061,-.125,-.42,.19,.2,.24,dark,roundGeo)
const muzzle=glow(rig,0,0,-1.03,1.23,0xffad4d)
const exhaust=group(scene)
for(let a of [-1,1]){
 part(exhaust,a*1.76,0,0,1.04,.89,4.5,dark,rockGeo)
 part(exhaust,a*1.76,0,2.26,.62,.62,.88,cyan,roundGeo)
 glow(exhaust,a*1.76,0,2.62,3.6,0x44faff)
 part(exhaust,a*1.27,0,0,2,.29,2.23,orange)
}
part(exhaust,0,0,0,2.75,1.7,5.91,ivory,rockGeo)
part(exhaust,0,.57,-.68,1.95,1.28,3.26,dark,roundGeo)
part(exhaust,0,.36,1.6,.24,2.1,1.7,orange)
let lastDensity=0
function resize(){
 if(xrActive)return
 const w=innerWidth,h=innerHeight
 if(!w||!h)return
 lastDensity=window.devicePixelRatio||1
 const nativeHeight=Math.round(h*lastDensity)
 const autoHeight=touch?[720,720,1080,1440][graphics]:clamp(nativeHeight,1080,1440)
 const res=Math.round((visuals.quality||autoHeight)*visuals.renderScale/100)
 // WebView rounds fractional CSS pixels when Windows scales a 16:9 window.
 const aspect=Math.abs(w-h*16/9)<=1.25?16/9:w/h
 const width=Math.round(res*aspect)
 if(canvas.width!==width||canvas.height!==res)renderer.setSize(width,res,false)
 camera.aspect=aspect;camera.updateProjectionMatrix()
 const gl=renderer.getContext()
 $('presetInfo').textContent='Кадр '+gl.drawingBufferWidth+' × '+gl.drawingBufferHeight+' · '+visuals.renderScale+'%'
}
window.addEventListener('resize',resize)
const cables=Array.from({length:10},()=>part(scene,0,0,0,.02,.02,1,'#80f9ff'))
const grappleTip=part(scene,0,0,0,.15,.15,.15,'#ffb34e',rockGeo)
let duckVisual=0
function showCable(cable,from,to){
 cable.visible=true
 cable.position.copy(from).lerp(to,.5)
 cable.scale.z=from.distanceTo(to)
 cable.lookAt(to)
}
function draw(t,dt){
 if(!xrActive&&lastDensity!==(window.devicePixelRatio||1))resize()
 const active=!!state&&state.phase!=='lobby',movie=active&&dropUntil>t
 const {sight,aiming,scoped,blend}=updateOptics(!xrActive&&active&&!movie&&me?.hp,dt)
 const targetFov=!active||movie?67:aiming?sight.fov:t<dashUntil?79:67
 const fov=xrActive?camera.fov:camera.fov+(targetFov-camera.fov)*(1-Math.exp(-dt*15))
 if(Math.abs(fov-camera.fov)>.002){camera.fov=fov;camera.updateProjectionMatrix()}
 updateBattleFx(t,active&&!movie)
 mascot.root.visible=!active;rig.visible=active&&!movie&&me?.hp>0&&!scoped
 for(const cable of cables)cable.visible=false
 grappleTip.visible=false
 exhaust.visible=!!movie
 for(const [id,g] of actors)g.root.visible=false
 if(!active){
  fitWeapon(mascot,0,finishes[0])
  mascot.root.position.set(0,0,0);mascot.root.rotation.y=Math.PI-.58+.14*Math.sin(t*.00065)
  mascot.head.rotation.y=.24*Math.sin(t*.00086)
  animate(mascot,t,0)
  camera.position.set(0,1.24,2.66)
  camera.lookAt(-.75*camera.aspect,1.3,0)
 }else if(movie){
  const u=1-(dropUntil-t)/6000
  const height=3+51*(1-u)**2
  exhaust.position.set(7*Math.sin(u*3.14),height,20-29*u);exhaust.rotation.z=.53*Math.sin(6*u);exhaust.rotation.x=-.9*(1-u)
  if(u<.36){
   camera.position.copy(exhaust.position);camera.position.add(new T.Vector3(-12+u*18,-3,9))
   camera.lookAt(exhaust.position.x,height+.5,exhaust.position.z-2)
  }else if(u<.76){
   camera.position.copy(exhaust.position);camera.position.add(new T.Vector3(7*Math.cos(u*4),3.7,9))
   camera.lookAt(exhaust.position.x,height-2,exhaust.position.z-4)
  }else{
   camera.position.set(8,2.2,-17);camera.lookAt(exhaust.position)
  }
  $('dropText').textContent=u<.37?'ВХОД В АТМОСФЕРУ':u<.72?'НАДИР  /  СЕКТОР 04':'ВЫСАДКА'
 }else if(me){
  const age=t-jumpAt,lift=jumpHeight(age)
  const run=Number(moving&&me.hp>0&&lift===0)
  const land=age>=jumpMs&&age<jumpMs+130?Math.sin((age-jumpMs)*Math.PI/130):0
  duckVisual+=(Number(view.crouch)-duckVisual)*(1-Math.exp(-dt*22))
  const headY=1.62-duckDepth*(aiming?Number(view.crouch):duckVisual)+lift+(aiming?0:-.043*land+run*.036*Math.sin(t*.018))
  camera.position.set(view.x,view.floor+(me.hp?headY:.54),view.z)
  const melee=guns[me.gun].melee,slash=melee?Math.sin(Math.PI*Math.min(1,Math.max(0,(t-(swingAt.get(clientId)??-500))/270))):0
  camera.rotation.order='YXZ';camera.rotation.set(view.pitch+(melee||aiming?0:kick*.037),-view.a,0)
  if(view.hook){
   const path=view.hook,from=camera.localToWorld(new T.Vector3(-.25,-.17,-.46))
   const target=new T.Vector3(path.x,path.y+.08,path.z)
   grappleTip.visible=true;grappleTip.position.copy(from).lerp(target,clamp((t-path.start)/118,0,1))
   showCable(cables[me.index],from,grappleTip.position)
  }
  for(const p of state.players){
   if(p.id===clientId)continue
   let g=actors.get(p.id)
   if(!g||g.skin!==p.skin||g.quality!==(p.aq??4)||g.team!==p.team){
    if(g)scene.remove(g.root)
    g=trooper(p.index,p.skin,p.team,scene,p.aq);actors.set(p.id,g)
   }
   fitWeapon(g,p.gun,p.finish,p.fq)
   g.gun.rotation.y=.27+(guns[p.gun].melee?Math.sin(Math.PI*clamp((t-(swingAt.get(p.id)??-500))/270,0,1))*1.28:0)
   g.root.visible=!!p.hp
   if(!g.root.visible)continue
   if(g.marker){
    g.marker.visible=sameSide(p,me)
    const scale=clamp(distance(view,p)/15,1,2.2)
    g.marker.scale.set(.4*scale,.32*scale,.4*scale)
    g.marker.position.y=2.24+.25*scale
   }
   const dest=new T.Vector3(p.x,0,p.z),dist=distance(g.root.position,p)
   if(g.life!==p.life||dist>5){g.root.position.copy(dest);g.floor=p.floor;g.duck=Number(p.crouch)}
   else g.root.position.lerp(dest,1-Math.exp(-dt*15))
   g.life=p.life;g.root.rotation.y=-p.a;g.head.rotation.x=p.pitch
   const remoteLift=p.air>=0?jumpHeight(p.air+Math.max(0,t-frameAt)):0
   g.floor=(g.floor??p.floor)+(p.floor-(g.floor??p.floor))*(1-Math.exp(-dt*25))
   g.duck=(g.duck||0)+(Number(p.crouch)-(g.duck||0))*(1-Math.exp(-dt*20))
   animate(g,t,Math.min(1,dist*3),remoteLift,g.floor,g.duck)
   g.guard.visible=!!p.shield;g.footprint.visible=!p.hook&&visuals.shadows>0
   poseRemote(g,p,dt)
   if(p.hook)showCable(cables[p.index],new T.Vector3(p.x,p.floor+1.3,p.z),new T.Vector3(...p.hook))
   g.flare.visible=visuals.shotFx&&t<(flashes.get(p.id)||0)
  }
  if(weapons[me.gun].userData.finish!==validFinish(me.finish)||(weapons[me.gun].userData.quality??4)!==(me.fq??4)){
   rig.remove(weapons[me.gun])
   weapons[me.gun]=gunModel(me.gun,me.finish,me.fq).clone();rig.add(weapons[me.gun])
  }
  weapons.forEach((g,i)=>g.visible=i===me.gun)
  support.visible=barrels[me.gun]>.6
  const reload=me.load?Math.sin(me.load/guns[me.gun].load*Math.PI):0
  rig.position.set(.295+run*.018*Math.sin(t*.009)-slash*.52,-.30-reload*.18+run*.016*Math.cos(t*.018)+slash*.17,-.56+(melee?-.13*slash:.13*kick))
  rig.rotation.set(melee?.76-slash*.77:.13*kick+.04,melee?-.33+slash*1.1:.115,-reload*.87-slash*.85)
  rig.position.y-=.036*lift+.04*land+(view.hook?.14:0)
  rig.rotation.z+=lift*.049
  alignWeapon(sight,blend,kick)
  muzzle.scale.setScalar(aiming?.36:1.23)
  muzzle.visible=visuals.shotFx&&!melee&&kick>.39;muzzle.position.z=-barrels[me.gun]-.16
 }
 if(xrActive)vr.after(t,dt)
 if(xrActive)camera.getWorldPosition(sky.position);else sky.position.copy(camera.position)
 applyEffects(active&&!movie,t)
 present(t)
}


const swingAt=new Map(),lootModels=new Map(),lootTemplates=new Map()
let graphics=clamp(parseInt(read('preset',touch?1:2))||0,0,3)
const baseSky=sky.material,basePlanet=planet.material,baseGround=ground.material
const sunset=new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{clockSec:{value:0},layers:{value:4},sectorTone:skyTone},
 vertexShader:baseSky.vertexShader,
 fragmentShader:`varying vec3 v;
 uniform float clockSec;
 uniform vec3 sectorTone;
 uniform int layers;
 float hash2(vec2 p){
  vec3 t=fract(vec3(p.xyx)*.1031);
  t+=dot(t,t.yzx+33.33);
  return fract((t.x+t.y)*t.z);
 }
 float noise2(vec2 p){
  vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+1.),f.x),f.y);
 }
 void main(){
  vec3 n=normalize(v);
  vec3 tint=mix(vec3(1.,.51,.27),vec3(.39,.21,.38),smoothstep(.0,.32,n.y));
  tint=mix(tint,vec3(.035,.104,.218),smoothstep(.22,.6,n.y));
  tint=mix(tint,vec3(.009,.025,.092),smoothstep(.52,.98,n.y));
  vec2 p=n.xz/max(.06,n.y+.075)*vec2(1.7,3.8)+clockSec*.009;
  float cloud=0.,weight=.52;
  for(int j=0;j<5;j++){
   if(j>=layers)break;
   cloud+=noise2(p)*weight;p=mat2(1.81,-.83,.83,1.81)*p+13.;weight*=.54;
  }
  float d=distance(n,normalize(vec3(-.44,.28,-1.)));
  float band=smoothstep(.02,.15,n.y)*(1.-smoothstep(.26,.64,n.y));
  tint=mix(tint,vec3(.99,.50,.35)+vec3(.32,.33,.24)*cloud,band*smoothstep(.42,.81,cloud)*.68);
  float aurora=n.y-.55-.077*sin(n.x*8.+clockSec*.06+n.z*3.)-.04*cloud;
  tint+=vec3(.035,.45,.44)*exp(-abs(aurora)*13.)*(.24+.4*cloud);
  tint+=vec3(1.,.65,.32)*(.014/(d*d+.009)+1.-smoothstep(.091,.094,d));
  tint=mix(tint,vec3(.97,.63,.47),.31*(1.-smoothstep(.0,.11,abs(n.y))));
  gl_FragColor=vec4(pow(max(tint*sectorTone,vec3(0.)),vec3(2.2)),1.);
  #include <colorspace_fragment>
 }`
})
const atmosphere=new T.ShaderMaterial({
 uniforms:{bands:{value:planetTex}},
 vertexShader:`varying vec3 norm;varying vec3 sight;varying vec2 tex;
 void main(){vec4 pos=modelMatrix*vec4(position,1.);sight=cameraPosition-pos.xyz;norm=mat3(modelMatrix)*normal;tex=uv;gl_Position=projectionMatrix*viewMatrix*pos;}`,
 fragmentShader:`uniform sampler2D bands;varying vec3 norm;varying vec3 sight;varying vec2 tex;
 void main(){
  vec3 n=normalize(norm);
  float edge=pow(1.-max(0.,dot(n,normalize(sight))),2.1);
  float light=smoothstep(-.46,.63,dot(n,normalize(vec3(-.95,.42,.18))));
  vec3 color=texture2D(bands,tex+vec2(0.,.004*sin(tex.x*59.))).rgb;
  color=mix(vec3(.016,.022,.085),color*1.35,light)+vec3(.21,.56,.81)*edge;
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
 }`
})
const deck=new T.MeshStandardMaterial({map:terrain,roughness:.72,metalness:.27})
deck.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec2 deckCoord;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n deckCoord=(modelMatrix*vec4(position,1.)).xz;')
 shader.fragmentShader='varying vec2 deckCoord;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec2 pos2=deckCoord;
 vec2 road=abs(pos2);
 float lane=min(road.x,road.y);
 float along=max(road.x,road.y);
 float width2=max(.013,fwidth(lane));
 vec2 cell=abs(mod(pos2+2.,4.)-2.);
 float plate=max(cell.x,cell.y);
 float groove=smoothstep(1.95-width2,1.97+width2,plate);
 vec3 stone=diffuseColor.rgb;
 float dustEdge=smoothstep(33.,51.,along);
 float crater=length((road-vec2(54.,50.))*vec2(1.,1.02));
 float pits=1.-smoothstep(5.,9.2,crater);
 float lip=exp(-abs(crater-8.6)*1.17);
 stone*=mix(vec3(1.),vec3(1.34,.83,.62),dustEdge)*(1.-.49*pits+lip*.63);
 groove*=1.-dustEdge;
 float pad=(1.-smoothstep(4.0,4.14,lane))*(1.-dustEdge);
 float central=1.-smoothstep(6.6,6.7,length(pos2));
 vec3 floorTint=mix(vec3(.77,.85,1.),vec3(.29,.64,1.18),max(pad,central));
 diffuseColor.rgb=stone*floorTint*(1.-.49*groove);
 float paintLine=(1.-smoothstep(.060,.067+width2,abs(lane-3.68)))*step(6.3,along);
 float stripes=step(3.,lane)*step(lane,3.46)*step(6.3,along)*step(.54,fract((lane+along)*.72));
 float track=(1.-smoothstep(.035,.04+width2,abs(lane-.14)))*step(6.,along)*step(.37,fract(along*.34));
 float corner=step(1.66,min(cell.x,cell.y))*step(plate,1.77);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.43,.12),max(paintLine,stripes)*.74);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.64,.83,.88),max(track,corner*.24)*.67);
 diffuseColor.rgb+=vec3(.045,.15,.19)*exp(-abs(lane-4.)*12.)*pad;
 `)
}
keyLight.shadow.camera.left=keyLight.shadow.camera.bottom=-110
keyLight.shadow.camera.right=keyLight.shadow.camera.top=110
keyLight.shadow.camera.near=.1;keyLight.shadow.camera.far=356;keyLight.shadow.camera.updateProjectionMatrix()
keyLight.shadow.bias=-.00032;keyLight.shadow.normalBias=.043
renderer.shadowMap.type=T.PCFShadowMap
renderer.shadowMap.autoUpdate=false
ground.receiveShadow=true
const signs=group(scene)
for(let i=0;i<4;i++){
 const x=i<2?24:-24,z=i%2?24:-24
 const mark=paint(256,(ctx,s)=>{
  ctx.fillStyle='#111f31';ctx.fillRect(0,0,s,s)
  ctx.fillStyle=z>0?'#64fdff':'#ff9b53';ctx.fillRect(0,0,s,11);ctx.fillRect(0,245,s,11)
  ctx.textAlign='center';ctx.font='bold 30px Arial';ctx.fillText('СЕКТОР',128,56)
  ctx.font='italic 900 142px Arial';ctx.fillStyle='#fef4d4';ctx.fillText('0'+(i+1),119,196)
 })
 const mat=new T.MeshBasicMaterial({map:mark})
 for(let side=0;side<4;side++){
  const sign=new T.Mesh(flat,mat),a=side*Math.PI/2;signs.add(sign)
  sign.position.set(x+Math.sin(a)*3.15,3.96,z+Math.cos(a)*3.15);sign.rotation.y=a;sign.scale.set(3.43,3.43,1)
 }
}
const motes=new T.BufferGeometry(),grains=[]
for(let j=0;j<1550;j++)grains.push(random()*102-51,random()*14,random()*102-51)
motes.setAttribute('position',new T.Float32BufferAttribute(grains,3))
const sparks=new T.Points(motes,new T.PointsMaterial({color:0xffdf98,size:.084,transparent:true,opacity:.66,map:dust,blending:T.AdditiveBlending,depthWrite:false}))
scene.add(sparks)
function supplyModel(d){
 const key=d.kind+d.variant
 if(!lootTemplates.has(key)){
  const model=new T.Group(),tint=dropColor(d)
  if(d.kind==='gun'){
   const gun=armory[d.variant].clone();model.add(gun)
   gun.rotation.y=1.57;gun.position.x=(barrels[d.variant]||.55)*.5
   gun.scale.setScalar(barrels[d.variant]>.6?1.12:1.55)
  }else if(d.kind==='pack'||d.kind==='ammo'){
   const scale=d.kind==='pack'?1.35:1
   part(model,0,0,0,.72,.44,.49,dark)
   part(model,0,.193,0,.77,.1,.51,metal)
   part(model,0,.15,0,.76,.045,.51,tint)
   for(let a of [-1,1])part(model,a*.224,0,0,.062,.5,.534,ivory)
   if(d.kind==='ammo')for(let j=0;j<4;j++)part(model,-.17+j*.11,.28,0,.065,.201,.068,tint,tube)
   else part(model,0,.275,0,.22,.077,.071,tint)
   model.scale.setScalar(scale)
  }else if(d.variant===0){
   part(model,0,0,0,.59,.488,.31,dark)
   part(model,0,0,0,.081,.32,.328,tint)
   part(model,0,0,0,.31,.083,.327,tint)
   part(model,0,.23,0,.61,.038,.33,ivory)
  }else if(d.variant===1){
   part(model,0,0,0,.58,.64,.22,tint,rockGeo)
   part(model,0,0,0,.51,.55,.25,metal,rockGeo)
   part(model,0,.076,0,.31,.08,.32,tint)
  }else if(d.variant===3){
   part(model,0,0,0,.39,.45,.39,dark,roundGeo)
   part(model,0,.019,0,.405,.101,.405,tint,tube)
   part(model,0,.227,0,.16,.135,.16,metal,tube)
   part(model,0,.306,0,.21,.046,.09,ivory)
   part(model,.137,.188,0,.047,.269,.094,ivory).rotation.z=.34
  }else if(d.variant===4){
   part(model,0,0,0,.53,.6,.35,tint,rockGeo)
   part(model,0,0,0,.36,.41,.38,dark,rockGeo)
   part(model,0,0,0,.19,.24,.42,cyan,rockGeo)
   for(const a of [-1,1])part(model,a*.275,0,0,.048,.29,.12,ivory)
  }else{
   part(model,0,0,0,.226,.59,.226,metal,tube)
   part(model,0,0,0,.25,.35,.25,tint,tube)
   part(model,0,.31,0,.18,.091,.18,ivory,tube)
  }
  if(d.kind!=='gun')mergeParts(model)
  const root=new T.Group();root.add(model)
  if(d.kind==='pack'){
   const gun=armory[d.variant].clone();gun.rotation.y=1.57;gun.scale.setScalar(.78)
   gun.position.set((barrels[d.variant]||.5)*.37,.68,0);model.add(gun)
  }
  const base=new T.Mesh(new T.RingGeometry(.48,.525,32),matCache.get(tint)||new T.MeshBasicMaterial({color:tint}))
  root.add(base);base.rotation.x=-Math.PI*.5;base.position.y=.045
  glow(root,0,.3,0,1.83,tint)
  lootTemplates.set(key,root)
 }
 return lootTemplates.get(key).clone()
}
function applyEffects(playing,t){
 sunset.uniforms.clockSec.value=t*.001
 sparks.position.set(1.4*Math.sin(t*.00024),.4*Math.sin(t*.001),1.2*Math.cos(t*.0004))
 for(const tile of detailTiles)tile.mesh.visible=!playing||(tile.x-view.x)**2+(tile.z-view.z)**2<(xrActive?43:visuals.drawRange+20)**2
 for(const plate of signs.children)plate.visible=!playing||plate.position.distanceToSquared(camera.position)<(xrActive?42:visuals.drawRange)**2
 const visible=new Set()
 if(playing){
  const reach=Math.min(xrActive?17:visuals.drawRange,[15,23,31,45][graphics])
  for(const d of state.drops){
   const dist=distance(view,d)
   if(dist>reach||dist<.8||(dist>7&&((d.x-view.x)*Math.sin(xrActive?xrHeading:view.a)-(d.z-view.z)*Math.cos(xrActive?xrHeading:view.a))<-.2*dist))continue
   visible.add(d.id)
   let root=lootModels.get(d.id)
   if(root&&root.userData.key!==d.kind+d.variant){scene.remove(root);root=null}
   if(!root){
    root=supplyModel(d);root.userData.key=d.kind+d.variant;lootModels.set(d.id,root);scene.add(root)
   }
   root.position.set(d.x,0,d.z)
   const obj=root.children[0]
   obj.visible=dist<[10,16,24,36][graphics]
   obj.position.y=(d.kind==='gun'?.93:.55)+.083*Math.sin(t*.0026+d.id)
   obj.rotation.y=t*.0011+d.id
   root.children[2].visible=!obj.visible||graphics>0&&dist<19
  }
 }
 for(const [id,m] of lootModels)if(!visible.has(id)){scene.remove(m);lootModels.delete(id)}
}


const visualPresets=[
 {shaders:0,shadows:0,drawRange:40,shafts:false,rayStrength:45,bloom:false,shotFx:false,grade:false},
 {shaders:1,shadows:1,drawRange:70,shafts:false,rayStrength:55,bloom:false,shotFx:true,grade:true},
 {shaders:2,shadows:2,drawRange:105,shafts:true,rayStrength:65,bloom:true,shotFx:true,grade:true},
 {shaders:2,shadows:3,drawRange:160,shafts:true,rayStrength:90,bloom:true,shotFx:true,grade:true}
]
const visuals={...visualPresets[graphics],renderScale:100,quality:0}
function graphicPage(showGraphics){
 $('controlPage').hidden=showGraphics;$('graphicPage').hidden=!showGraphics
 $('graphicTab').setAttribute('aria-pressed',String(showGraphics))
 $('controlTab').setAttribute('aria-pressed',String(!showGraphics))
 $('settings').scrollTop=0
}
function openGraphics(){show('settings');graphicPage(true)}
$('graphicTab').onclick=()=>graphicPage(true)
$('controlTab').onclick=()=>graphicPage(false)
$('options').onclick=$('roomSettings').onclick=openGraphics
function updateReadout(){
 $('scaleOut').value=visuals.renderScale+'%'
 $('distanceOut').value=visuals.drawRange+' м'
 $('strengthOut').value=visuals.rayStrength+'%'
 $('rayStrength').disabled=!visuals.shafts
 $('rayStrength').parentElement.style.opacity=visuals.shafts?'1':'.53'
}
function configureGraphics(){
 const effects=visuals.shaders>0&&(!xrActive||Number($('xrScale').value)>.75)
 sky.material=effects?sunset:baseSky
 planet.material=effects?atmosphere:basePlanet
 ground.material=effects?deck:baseGround
 sunset.uniforms.layers.value=visuals.shaders===2&&!xrActive?5:2
 sparks.visible=!xrActive&&visuals.shaders===2
 keyLight.castShadow=renderer.shadowMap.enabled=!xrActive&&visuals.shadows>0
 const n=[512,1024,2048,touch?2048:4096][visuals.shadows]
 if(keyLight.shadow.mapSize.x!==n){
  keyLight.shadow.map?.dispose();keyLight.shadow.map=null
  keyLight.shadow.mapSize.set(n,n)
 }
 keyLight.shadow.radius=visuals.shadows===3?2.6:1.55
 renderer.shadowMap.needsUpdate=true
 terrain.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),[1,2,4,8][graphics]);terrain.needsUpdate=true
 contact.visible=visuals.shadows>0
 for(const material of [alloy,suitMetal]){
  material.map=effects?brushed:null
  material.roughness=visuals.shaders===2?.41:.66
  material.metalness=visuals.shaders===2?.32:.13
  material.userData.high=!xrActive&&visuals.shaders===2
  material.needsUpdate=true
 }
 scene.fog.density=.0064+(160-visuals.drawRange)*.000038
 if(!visuals.shotFx)for(const l of tracers)l.visible=false
 updateReadout();resize()
}
function restoreField(id,value){
 const field=$(id)
 if(field.type==='checkbox')field.checked=!!value
 else{
  field.value=String(value)
  if(!field.value)field.value=String(visuals[id])
 }
 visuals[id]=field.type==='checkbox'?field.checked:Number(field.value)
}
function commitVisuals(){
 save('preset',graphics);save('quality',String(visuals.quality));save('visuals3',visuals)
}
function choosePreset(level){
 graphics=level;$('preset').value=String(level)
 for(const [id,value] of Object.entries(visualPresets[level]))restoreField(id,value)
 commitVisuals();configureGraphics()
}
$('preset').value=String(graphics)
$('preset').onchange=()=>choosePreset(Number($('preset').value))
$('eco').onclick=()=>{restoreField('quality',540);restoreField('renderScale',100);choosePreset(0)}
const savedVisuals=read('visuals3',{})
for(const id of Object.keys(visuals)){
 const field=$(id),fallback=id==='quality'?read('quality','0'):id==='shaders'&&!read('shaders',true)?0:visuals[id]
 restoreField(id,savedVisuals[id]??fallback)
 const change=()=>{
  restoreField(id,field.type==='checkbox'?field.checked:field.value)
  commitVisuals()
  if(['shaders','shadows','drawRange'].includes(id))configureGraphics()
  else{
   if(id==='renderScale'||id==='quality')resize()
   if(id==='shotFx'&&!visuals.shotFx)for(const l of tracers)l.visible=false
   updateReadout()
  }
 }
 if(field.type==='range')field.oninput=change
 field.onchange=change
}

// One depth-aware, reduced-resolution light buffer. Alpha carries the sun shafts.
renderer.info.autoReset=false
const postCamera=new T.OrthographicCamera(-1,1,1,-1,0,1)
const postVS='varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}'
const compositeUniforms={picture:{value:null},zBuffer:{value:null},lightMap:{value:null},
 sun:{value:new T.Vector2()},unit:{value:new T.Vector2()},aspectRatio:{value:1},
 strength:{value:0},glare:{value:0},gradeMix:{value:0},samples:{value:12}}
function postPass(shader){
 return new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:compositeUniforms,vertexShader:postVS,fragmentShader:shader})
}
const lightPass=postPass(`
 varying vec2 coord;
 uniform sampler2D picture,zBuffer;
 uniform vec2 sun,unit;
 uniform float strength,glare,aspectRatio;
 uniform int samples;
 vec3 pickLight(vec2 uv){
  vec3 c=texture2D(picture,uv).rgb;
  float peak=max(max(c.r,c.g),c.b);
  return c*smoothstep(.58,.98,peak);
 }
 void main(){
  vec3 bloom=vec3(0.);
  if(glare>0.){
   vec2 d=unit*.4;
   bloom=.25*(pickLight(coord+d)+pickLight(coord-d)+pickLight(coord+vec2(-d.x,d.y))+pickLight(coord+vec2(d.x,-d.y)));
  }
  float rays=0.;
  if(strength>0.){
   vec2 towards=sun-coord;
   float r=length(towards*vec2(aspectRatio,1.));
   vec2 stride=towards/float(samples);
   vec2 p=coord+stride*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
   for(int i=0;i<24;i++){
    if(i>=samples)break;
    float clearSky=step(.999997,texture2D(zBuffer,p).x);
    rays+=clearSky*(.44+.56*float(i)/float(samples));
    p+=stride;
   }
   rays=rays/float(samples)*exp(-r*2.7)*smoothstep(.998,.9995,texture2D(zBuffer,coord).x);
  }
  gl_FragColor=vec4(bloom,rays);
 }`)
const colourPass=postPass(`
 varying vec2 coord;
 uniform sampler2D picture,lightMap;
 uniform vec2 unit;
 uniform float gradeMix,strength,glare;
 void main(){
  vec3 c=texture2D(picture,coord).rgb;
  if(strength+glare>0.){
   vec2 d=unit*.91;
   vec4 lit=.18*texture2D(lightMap,coord);
   lit+=.13*(texture2D(lightMap,coord+vec2(d.x,0.))+texture2D(lightMap,coord-vec2(d.x,0.))+
     texture2D(lightMap,coord+vec2(0.,d.y))+texture2D(lightMap,coord-vec2(0.,d.y)));
   d*=1.63;
   lit+=.075*(texture2D(lightMap,coord+d)+texture2D(lightMap,coord-d)+
    texture2D(lightMap,coord+vec2(-d.x,d.y))+texture2D(lightMap,coord+vec2(d.x,-d.y)));
   c+=glare*lit.rgb+strength*lit.a*vec3(.69,.355,.12);
  }
  if(gradeMix>0.){
   float luma=dot(c,vec3(.2126,.7152,.0722));
   c=mix(vec3(luma),c,1.08);
   c=c*vec3(1.045,1.025,1.04)+vec3(.002,.005,.009)*(1.-smoothstep(.03,.34,luma));
   c*=1.-.12*smoothstep(.12,.55,dot(coord-.5,coord-.5));
   c=c/(1.+.14*max(vec3(0.),c-.60));
  }
  gl_FragColor=vec4(max(c,vec3(0.)),1.);
  #include <colorspace_fragment>
 }`)
const quad=new T.Mesh(new T.PlaneGeometry(2,2),colourPass),sunDir=new T.Vector3(-.44,.28,-1).normalize(),projectedSun=new T.Vector3()
quad.frustumCulled=false
let sceneTarget,lightTarget,frameCount=0,countSince=0
function present(t){
 renderer.info.reset()
 frameCount++
 if(t-countSince>750){
  $('fps').textContent=Math.round(1000*frameCount/(t-countSince))+' FPS'
  countSince=t;frameCount=0
 }
 if(xrActive){renderer.render(scene,camera);return}
 const u=compositeUniforms
 let strength=0
 if(visuals.shafts&&visuals.rayStrength){
  camera.updateMatrixWorld()
  projectedSun.copy(sunDir).transformDirection(camera.matrixWorldInverse)
  if(projectedSun.z<-.01){
   projectedSun.applyMatrix4(camera.projectionMatrix)
   u.sun.value.set(.5+.5*projectedSun.x,.5+.5*projectedSun.y)
   strength=clamp((1.05-Math.max(Math.abs(projectedSun.x),Math.abs(projectedSun.y)))*6,0,1)*visuals.rayStrength*.01
  }
 }
 if(!visuals.grade&&!visuals.bloom&&!strength){renderer.render(scene,camera);return}
 const w=canvas.width,h=canvas.height,div=graphics===3?3:4
 if(!sceneTarget){
  sceneTarget=new T.WebGLRenderTarget(w,h,{colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)})
  lightTarget=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 }
 sceneTarget.setSize(w,h)
 lightTarget.setSize(Math.ceil(w/div),Math.ceil(h/div))
 u.picture.value=sceneTarget.texture;u.zBuffer.value=sceneTarget.depthTexture
 u.lightMap.value=lightTarget.texture;u.unit.value.set(1/lightTarget.width,1/lightTarget.height)
 u.glare.value=visuals.bloom?.30:0;u.gradeMix.value=Number(visuals.grade)
 u.strength.value=strength;u.aspectRatio.value=w/h;u.samples.value=graphics===3?24:12
 renderer.setRenderTarget(sceneTarget);renderer.render(scene,camera)
 if(strength||visuals.bloom){
  quad.material=lightPass;renderer.setRenderTarget(lightTarget);renderer.render(quad,postCamera)
 }
 quad.material=colourPass;renderer.setRenderTarget(null);renderer.render(quad,postCamera)
}


function tunnelShell(parent,x,z,w,d,top,under){
 const tunnel=group(parent,x,0,z)
 part(tunnel,0,(under+top)/2,0,w,top-under,d,metal)
 part(tunnel,0,top+.035,0,w+.12,.15,d+.12,dark)
 part(tunnel,0,.012,0,w,.02,d,0x303f54)
 for(let a of [-1,1]){
  part(tunnel,a*2.35,.032,0,.11,.015,d,amber)
  part(tunnel,a*2.86,1.08,0,.08,.105,d,cyan)
  part(tunnel,a*2.18,top+.12,0,.09,.015,d,amber)
  part(tunnel,0,top-.24,a*(d/2+.065),w,.16,.12,amber)
  part(tunnel,.39*a,top-.74,a*(d/2+.15),.19,.47,.12,ivory).rotation.z=a*.65
  for(let k=-5;k<=5;k++){
   part(tunnel,2.84*a,2,k*2,.24,4,.21,dark)
   part(tunnel,a*.79,under-.07,k*2,1.51,.18,.28,metal).rotation.z=.055*a
   part(tunnel,a*2.2,under-.25,k*2,.12,1.14,.28,metal).rotation.z=a*.93
   part(tunnel,a*.69,under-.19,k*2,.94,.06,.25,cyan)
   part(tunnel,2.71*a,2,k*2,.036,1.32,.122,k%3?amber:cyan)
  }
 }
}
function landmarks(parent){
 for(const [x,z,r] of craters){
  const ring=group(parent,x,0,z);ring.userData.detail=true
  for(let j=0;j<44;j++){
   const a=j*Math.PI/22,b=r*(.86+.17*random()),size=.3+random()*.85
   const stone=part(ring,Math.sin(a)*b,-.043,Math.cos(a)*b,size*1.6,.15+random()*.28,size,j%3?0x893f30:0xca7650,rockGeo)
   stone.rotation.y=a
  }
  // The shallow rim stays below boot height. The walkable floor remains unchanged.
  const relief=new T.RingGeometry(.69*r,1.08*r,64,7),points=relief.attributes.position
  for(let n=0;n<points.count;n++){
   const x=points.getX(n),y=points.getY(n),dist=Math.hypot(x,y)/r,angle=Math.atan2(y,x)
   const ridge=Math.max(0,1-Math.abs(dist-.91)*5.5)
   const wave=.88+.16*Math.sin(angle*7)+.09*Math.sin(angle*21+dist)
   points.setZ(n,-.017+ridge*wave*.195)
  }
  relief.computeVertexNormals()
  part(ring,0,0,0,1,1,1,0x904635,relief).rotation.x=-Math.PI*.5
  for(const k of [.43,.76,1]){
   const band=part(ring,0,.014,0,1,1,1,k===1?0x884331:0x67322a,new T.RingGeometry(r*k-.09,r*k,56))
   band.rotation.x=-Math.PI*.5
  }
 }
 for(const [x,z] of outposts){
  const base=group(parent,x,0,z),tint=z>0?cyan:amber
  for(const a of [-1,1]){
   part(base,0,3.8,5.17*a,5.6,7.44,.15,dark)
   for(let j=0;j<9;j++)part(base,0,.45+.732*j,5.27*a,5.24,.67,.06,0x334354)
   for(let b of [-1,1]){
    part(base,2.75*b,3.35,5.32*a,.12,6.6,.055,tint)
    part(base,3.23*b,4.52,5.23*a,.58,9,.27,metal)
    part(base,1.34*b,7.17,5.27*a,2.41,.2,.08,tint)
   }
   for(let j=-4;j<=4;j++)part(base,.48*j,.034,a*6.1,.22,.02,1.47,ivory).rotation.y=-.55
  }
  for(let j=-4;j<=4;j++)part(base,j*.84,9.74,0,.41,.026,7,0x384554)
 }
}
const tracers=Array.from({length:28},()=>{
 const beam=part(scene,0,0,0,1,1,1,amber)
 beam.material=new T.MeshBasicMaterial({transparent:true,opacity:.94,depthWrite:false,blending:T.AdditiveBlending})
 beam.visible=false;beam.until=0
 return beam
})
const impacts=Array.from({length:18},()=>{
 const root=group(scene),shine=glow(root,0,0,0,.85,0xffffff)
 const geo=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(14*3),3)
 geo.setAttribute('position',positions)
 const motes=new T.Points(geo,new T.PointsMaterial({transparent:true,size:.084,depthWrite:false,blending:T.AdditiveBlending}))
 motes.frustumCulled=false;root.add(motes);root.visible=false
 return {root,shine,motes,positions,start:-Infinity,power:1}
})
let traceIndex=0,impactIndex=0,blastRound='',latestBlast=0
function impact(x,y,z,color,t,power){
 const f=impacts[impactIndex++%impacts.length]
 f.root.position.set(x,y,z);f.root.visible=true;f.start=t;f.power=power
 f.shine.material.color.set(color);f.motes.material.color.set(color)
 f.motes.material.size=power*.078
}
function trace(p,now){
 if(!visuals.shotFx)return
 const g=guns[p.shotGun??p.gun],color=g.beam?g.tint:g.blast?'#ff6023':'#ffb04d'
 const slope=Math.tan(p.pitch),start=handOrigin(p,jumpHeight(p.air));if(!start)return
 const [x0,origin,z0]=start
 const end=Math.min(p.range??g.range,slope<0?-origin/slope:g.range)
 const size=g.beam?.045:g.blast?.055:.018
 if(p.id===clientId)muzzle.material.color.set(color)
 else actors.get(p.id)?.flare.material.color.set(color)
 const l=tracers[traceIndex++%tracers.length]
 l.material.color.set(color);l.until=now+(g.beam?122:76)
 l.visible=end>1.3;l.position.set(x0,origin-(p.vr?0:.1),z0)
 l.rotation.order='YXZ';l.rotation.set(p.pitch,-p.a,0)
 const len=end/Math.cos(p.pitch)
 l.translateZ(-len/2-.56);l.scale.set(size,size,Math.max(.01,len-1.18))
 if(end<g.range-.015&&!g.blast)impact(x0+Math.sin(p.a)*(end-.08),Math.max(.04,origin+slope*end),z0-Math.cos(p.a)*(end-.08),color,now,g.beam?1.38:1)
}
const grenades=Array.from({length:16},()=>{
 const b=group(scene)
 part(b,0,0,0,.29,.29,.29,dark,roundGeo);part(b,0,0,0,.31,.11,.31,amber,tube)
 glow(b,0,0,0,.9,0xff6530);b.visible=false;return b
})
function objectiveRing(radius,color){
 const g=group(scene)
 const ring=part(g,0,.036,0,1,1,1,color,new T.RingGeometry(radius-.09,radius+.09,96))
 ring.rotation.x=-Math.PI/2
 const wall=new T.Mesh(new T.CylinderGeometry(radius,radius,1,96,1,true),new T.MeshBasicMaterial({transparent:true,color,opacity:.17,depthWrite:false,side:T.DoubleSide}))
 wall.position.y=.5;g.add(wall);g.visible=false;return g
}
const zoneRing=objectiveRing(4.2,'#ffb84d'),stormWall=objectiveRing(1,'#ff4054')
stormWall.children[1].scale.y=27;stormWall.children[1].position.y=13.5
stormWall.children[0].visible=false
const flags=flagBases.map(({x,z},side)=>{
 const color=squads[side].color,base=objectiveRing(2.3,color),banner=group(scene)
 base.position.set(x,0,z)
 part(banner,0,1.55,0,.071,3.1,.071,ivory,tube)
 part(banner,.57,2.6,0,1.16,.84,.042,color)
 part(banner,.31,2.6,-.012,.13,.84,.065,ivory)
 glow(banner,0,3.11,0,1.98,color)
 return {base,banner,x,z}
})
function updateBattleFx(t,active){
 const fx=active&&visuals.shotFx
 if(blastRound!==state?.round){
  blastRound=state?.round;latestBlast=0
  for(const l of tracers)l.visible=false
  for(const f of impacts)f.start=-Infinity
 }
 for(const l of tracers){
  if(!fx||t>=l.until)l.visible=false
  else if(l.visible)l.material.opacity=clamp((l.until-t)/65,0,1)
 }
 for(let i=0;i<grenades.length;i++){
  const g=grenades[i],p=active&&state.ordnance?.[i]
  g.visible=!!p
  if(p)g.position.set(p.x,p.y,p.z)
 }
 if(active)for(const b of state.blasts||[]){
  if(b.id<=latestBlast)continue
  latestBlast=b.id
  if(fx)impact(b.x,b.y,b.z,'#ff8234',t,5)
 }
 for(const f of impacts){
  const age=(t-f.start)/(f.power>2?475:236)
  f.root.visible=fx&&age<1
  if(!f.root.visible)continue
  f.shine.scale.setScalar((.68+age*1.5)*f.power);f.shine.material.opacity=1-age
  f.motes.material.opacity=1-age*age
  for(let k=0;k<14;k++){
   const a=k*2.4,r=f.power*age*(.48+.034*k)
   f.positions.setXYZ(k,Math.cos(a)*r,r*(.31+k%4*.52)-age*age*f.power,Math.sin(a)*r)
  }
  f.positions.needsUpdate=true
 }
 zoneRing.visible=active&&!!state.hold
 if(zoneRing.visible)zoneRing.children[1].material.color.set(squads[state.control]?.color||'#ffb84d')
 stormWall.visible=active&&!!state.radius
 if(stormWall.visible)stormWall.scale.set(state.radius,1,state.radius)
 flags.forEach(({base,banner,x,z},i)=>{
  base.visible=banner.visible=active&&!!state.carriers
  if(!base.visible)return
  const p=state.players.find(q=>q.id===state.carriers[i])
  banner.visible=p?.id!==clientId
  banner.position.set(p?.x??x,p?p.floor+.6:0,p?.z??z)
  banner.rotation.y=-view.a+.25*Math.sin(t*.004)
 })
}
configureGraphics()


let socialBus=null,connecting=null
let address=read('invite',randomCode()),friends=read('friends',[])
save('invite',address)
const online=new Map(),pending=new Map(),links=new Map()
let request=null,joinRequest=null
$('invite').textContent=format(address);$('invite').onclick=()=>copy(address)
let contactsEpoch=0
function switchContacts(data){
 const account=data&&!data.guest?data:null
 const next=account?.invite||read('invite',address)
 if(address===next)return
 contactsEpoch++;socialBus?.close();socialBus=connecting=request=joinRequest=null
 online.clear();links.clear();pending.clear()
 address=next;friends=account?account.friends:read('friends',[])
 $('invite').textContent=format(address);$('peer').value=$('friendMsg').textContent=''
 displayFriends()
 if(friends.length||$('social').open)socialConnect().catch(()=>{})
}
function storeFriends(){
 if(!pilot||pilot.guest)save('friends',friends)
 else rpc('contacts',{friends}).catch(e=>{$('friendMsg').textContent=e.message;tip(e.message)})
 displayFriends()
}
function ownStatus(){
 return {version:pilot?3.4:3.0,name:nick,where:room?(state?.phase==='battle'?'В бою':'В лобби'):solo?'Тренируется':'В меню',allowed:!!room&&((host&&!room.managed)||!!state?.friends)&&$('allow').checked&&!state?.winner}
}
function broadcastStatus(){
 if(!socialBus?.ready())return
 for(const ch of links.values())socialBus.send(ch,{kind:'presence',...ownStatus()})
}
async function track(friend){
 const epoch=contactsEpoch,bus=socialBus
 const ch=await channel('pair/'+friend.secret)
 if(epoch!==contactsEpoch||!bus)return
 await bus.listen(ch,data=>{
  if(!friends.includes(friend))return
  if(data.kind==='presence'){
   const first=!online.has(friend)
   online.set(friend,{...data,...(data.version===(pilot?3.4:3.0)?{}:{where:'Другая версия',allowed:false}),stamp:Date.now()})
   friend.name=clean(data.name).slice(0,16)
   if(first)socialBus.send(ch,{kind:'presence',...ownStatus()})
  }
  if(data.kind==='ask'&&ownStatus().allowed)socialBus.send(ch,{kind:'enter',token:data.token,code:room.code})
  if(data.kind==='enter'&&joinRequest?.friend===friend&&data.token===joinRequest.token&&Date.now()<joinRequest.expiry){
   joinRequest=null;enter('guest',data.code)
  }
  if(data.kind==='remove')removeFriend(friend,false)
  displayFriends()
 })
 if(epoch!==contactsEpoch)return
 links.set(friend,ch)
 socialBus.send(ch,{kind:'presence',...ownStatus()})
}
async function addFriend(peer,name,secret){
 if(friends.length>=100){$('friendMsg').textContent='Максимум 100 друзей';return}
 if(friends.some(f=>f.peer===peer))return
 const friend={peer,name:clean(name).slice(0,16),secret}
 friends.push(friend);storeFriends();await track(friend)
}
async function friendPacket(data){
 if(!/^[A-HJ-NP-Z2-9]{16}$/.test(data.peer)||data.peer===address)return
 if(data.kind==='request'&&/^[A-HJ-NP-Z2-9]{24}$/.test(data.secret)&&pending.size<20){
  if(friends.some(f=>f.peer===data.peer))return
  pending.set(data.peer,data);displayFriends()
 }else if(data.kind==='accept'&&request&&request.peer===data.peer&&request.secret===data.secret){
  request=null;await addFriend(data.peer,data.name,data.secret);$('friendMsg').textContent='Запрос принят'
 }
}
async function socialConnect(){
 if(socialBus)return
 if(connecting)return connecting
 const epoch=contactsEpoch
 connecting=(async()=>{
  try{
   const bus=await connectServer(0)
   if(epoch!==contactsEpoch){bus.close();return}
   socialBus=bus
   await bus.listen(await channel('request/'+address),data=>{if(epoch===contactsEpoch)friendPacket(data).catch(()=>{})})
   for(const f of friends){if(epoch!==contactsEpoch)return;await track(f)}
  }catch(e){if(epoch===contactsEpoch){socialBus?.close();socialBus=null;throw e}}
  finally{if(epoch===contactsEpoch)connecting=null}
 })()
 return connecting
}
async function showSocial(){
 show('social');displayFriends();$('friendMsg').textContent='Подключение…'
 try{await socialConnect();$('friendMsg').textContent='';broadcastStatus()}
 catch(e){$('friendMsg').textContent=e.message}
}
$('friends').onclick=$('roomFriends').onclick=showSocial
$('add').onclick=async()=>{
 const peer=codeOf($('peer').value)
 if(peer===address||!/^[A-HJ-NP-Z2-9]{16}$/.test(peer)||friends.some(f=>f.peer===peer))return $('friendMsg').textContent='Проверь код друга'
 try{
  await socialConnect()
  request={peer,secret:randomCode(24)}
  await socialBus.send(await channel('request/'+peer),{kind:'request',name:nick,peer:address,secret:request.secret})
  $('friendMsg').textContent='Запрос отправлен. Друг должен быть в игре.'
 }catch(e){$('friendMsg').textContent=e.message}
}
function removeFriend(f,send=true){
 const ch=links.get(f)
 if(ch&&socialBus){
  if(send)socialBus.send(ch,{kind:'remove'})
  socialBus.forget(ch)
 }
 online.delete(f);links.delete(f);friends.splice(friends.indexOf(f),1);storeFriends()
}
function displayFriends(){
 if(!$('social').open)return
 const area=$('contacts');area.replaceChildren()
 function row(name,title,fn,remove){
  const line=document.createElement('div'),label=document.createElement('span')
  line.className='row';label.textContent=name;line.append(label)
  for(const [text,handler] of [[title,fn],['×',remove]]){
   if(!handler)continue
   const b=document.createElement('button');b.textContent=text;b.style.flex='0 0 auto';b.onclick=handler;line.append(b)
  }
  area.append(line)
 }
 for(const [peer,data] of pending){
  row(clean(data.name).slice(0,16)+' · '+peer.slice(-4),'Принять',async()=>{
   pending.delete(peer)
   await socialBus.send(await channel('request/'+peer),{kind:'accept',name:nick,peer:address,secret:data.secret})
   await addFriend(peer,data.name,data.secret)
  },()=>{pending.delete(peer);displayFriends()})
 }
 for(const friend of friends){
  const p=online.get(friend),active=p&&Date.now()-p.stamp<23000
  const allowed=active&&p.allowed&&!room&&!solo
  row(friend.name+' · '+(active?clean(p.where).slice(0,24):'Не в сети'),'Войти',allowed?()=>{
   joinRequest={friend,token:randomCode(),expiry:Date.now()+8000}
   socialBus.send(links.get(friend),{kind:'ask',token:joinRequest.token})
   $('friendMsg').textContent='Запрос входа отправлен'
  }:null,()=>removeFriend(friend))
 }
 if(!area.children.length)area.textContent='Список пока пуст'
}
setInterval(()=>{broadcastStatus();displayFriends()},7000)
if(friends.length)socialConnect().catch(()=>{})


const skins=['Пионер','Хищник','Призма','Фантом']
function skinLabel(){$('skin').textContent='Инвентарь  ·  '+skins[skin]+'  ›'}
skinLabel()
const samples=[mascot]
function setSkin(index,quality=4){
 mascot.root.visible=false;skin=index
 mascot=samples.find(g=>g.skin===skin&&g.quality===quality)
 if(!mascot){mascot=trooper(0,skin,-1,scene,quality);samples.push(mascot)}
 mascot.root.visible=!state||state.phase==='lobby';skinLabel()
}
let bagKey='',lastTake=-1000,lastId=0
function consume(index){
 if(!isPlaying())return
 if(!me.items[index])return tip(consumables[index].name+' · нет в рюкзаке')
 use++;item=index
 if(!host)sendFrame()
}
function drawBag(){
 const key=JSON.stringify([state.mode,me.owned,me.gun,me.rounds,me.reserve,me.items])
 if(key===bagKey)return
 bagKey=key
 function entry(parent,title,text,hint,color,select){
  const btn=document.createElement('button')
  btn.style.borderLeft='4px solid '+color
  btn.textContent=title
  for(const [tag,line] of [['span',text],['small',hint]]){
   const el=document.createElement(tag);el.textContent=line;btn.append(el)
  }
  btn.onclick=()=>{$('bag').close();select()}
  $(parent).append(btn);return btn
 }
 $('equipment').replaceChildren();$('goods').replaceChildren()
 for(const i of me.owned){
  const g=guns[i],count=g.melee?'Ближний бой':me.rounds[i]+' / '+(state.mode==='race'||i===backup?'∞':me.reserve[i])
  const btn=entry('equipment',(i===me.gun?'✓ ':'')+g.name,g.type,count,g.tint,()=>equip(i))
  btn.classList.toggle('selected',i===me.gun)
 }
 consumables.forEach((g,i)=>{
  entry('goods',g.name+' × '+me.items[i],g.info,touch?'Использовать':['H','B','F','T','X'][i],g.color,()=>consume(i)).disabled=!me.items[i]
 })
}
function openBag(){
 if(!isPlaying())return
 drawBag();show('bag')
}
$('bagBtn').onclick=openBag
function nearestDrop(){
 let best=2.66,result
 for(const d of state.drops){
  const len=distance(view,d)
  if(len<best&&canReach(view,d)){best=len;result=d}
 }
 return result
}
function dropColor(d){
 return d.kind==='item'?consumables[d.variant].color:d.kind==='gun'?guns[d.variant].tint:d.kind==='ammo'?'#ffde87':'#eebbff'
}
function collect(d){
 if(!isPlaying())return
 d=d||nearestDrop()
 if(!d)return
 const now=performance.now()
 if(d.id===lastId&&now-lastTake<560)return
 lastTake=now;lastId=d.id;pick++;dropId=d.id
 if(!host)sendFrame()
}
$('pickup').onclick=()=>collect()
function updateItems(t){
 if($('bag').open)drawBag()
 const d=isPlaying()&&nearestDrop()
 $('pickup').hidden=!d
 if(d){
  const title=d.kind==='gun'?guns[d.variant].name:d.kind==='item'?consumables[d.variant].name:d.kind==='ammo'?'Патроны':'Трофеи · '+guns[d.variant].name
  $('pickup').setAttribute('aria-label','Поднять · '+title)
  $('lootName').textContent=(touch?'':'E · ')+title
  $('pickup').style.borderColor=dropColor(d)
  if($('autoTake').checked&&['ammo','item'].includes(d.kind)&&distance(view,d)<1.65)collect(d)
 }
 $('lootName').hidden=!d
 drawRadar(t)
}
const radar=$('radar').getContext('2d')
function drawRadar(t){
 const c=radar;c.clearRect(0,0,300,300);c.save();c.translate(150,150)
 c.strokeStyle='#a5eaff3f';c.lineWidth=2
 for(const r of [69,139]){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()}
 c.rotate(-(xrActive?xrHeading:view.a));c.scale(5,5);c.translate(-view.x,-view.z)
 c.fillStyle='#7290a3';c.strokeStyle='#fc9778';c.lineWidth=.85;c.strokeRect(-arenaHalf,-arenaHalf,arenaHalf*2,arenaHalf*2)
 for(const [x,z,w,h,,under] of cover)if(!under)c.fillRect(x-w/2,z-h/2,w,h)
 function dot(p,r,color){
  c.fillStyle=color;c.beginPath();c.arc(p.x,p.z,r,0,Math.PI*2);c.fill()
 }
 function beacon(target,tint){
  const k=Math.min(1,25/Math.max(.01,distance(view,target)))
  const point={x:view.x+(target.x-view.x)*k,z:view.z+(target.z-view.z)*k}
  dot(point,2.1,'#031222');dot(point,1.58,tint)
 }
 if(state.hold)beacon(centerGoal,squads[state.control]?.color||'#ffcb61')
 if(state.carriers)flagBases.forEach((base,i)=>{
  const carrier=state.players.find(p=>p.id===state.carriers[i])
  beacon(base,squads[i].color)
  if(carrier&&carrier.id!==clientId)beacon(carrier,'#ffff88')
 })
 if(state.radius){
  c.strokeStyle='#ff6761';c.lineWidth=.64;c.beginPath();c.arc(0,0,state.radius,0,Math.PI*2);c.stroke()
  if(distance(view,centerGoal)>state.radius*.67)beacon(centerGoal,'#7eff99')
 }
 for(const d of state.drops)if(distance(view,d)<31)dot(d,d.kind==='pack'?1.5:1,dropColor(d))
 for(const p of state.players)if(p.id!==clientId&&p.hp){
  if(sameSide(me,p)){
   c.fillStyle=squads[p.team].color;c.strokeStyle='#04142a';c.lineWidth=.42
   c.fillRect(p.x-1.24,p.z-1.24,2.48,2.48);c.strokeRect(p.x-1.24,p.z-1.24,2.48,2.48)
  }else if(flashes.get(p.id)>t-750)dot(p,1.8,'#ff453b')
 }
 c.restore();c.beginPath();c.moveTo(150,128);c.lineTo(163,165);c.lineTo(150,158);c.lineTo(137,165);c.closePath()
 c.fillStyle='#fff';c.fill();c.strokeStyle='#043341';c.lineWidth=3;c.stroke()
}


// Vector glyphs stay crisp at any screen density. Labels are exposed to accessibility tools.
const glyphs={
 pad:['Движение','<circle cx="16" cy="16" r="9" fill="currentColor" opacity=".65"/>'],
 fire:['Огонь','<circle cx="16" cy="16" r="10"/><path d="M16 1v9m0 12v9M1 16h9m12 0h9"/><circle cx="16" cy="16" r="2" fill="currentColor"/>','<path d="M3 29l8-8m-4-4 8 8m-5-5L26 4h3l-2 9-13 10"/>'],
 jump:['Прыжок','<path d="M7 11 16 3l9 8M7 19l9-8 9 8M12 21v5m4-8v11m4-8v5M3 22v2m26-2v2"/>'],
 dash:['Рывок','<circle cx="23" cy="5.6" r="2.7" fill="currentColor"/><path d="m9 12 5-4 6 3-5 8 6 3-2 7m-3-11-7 8H3m16-14 3 4 7-2M2 14h5M4 19h6"/>'],
 crouch:['Присесть / встать','<circle cx="20" cy="6" r="3" fill="currentColor"/><path d="M17 11l-7 7 11 1 4 8m-11-12 6 1 7-3M11 19l-5 7h8M3 30h26"/>'],
 hook:['Гарпун','<path d="m9 23 16-16M14 8l14-4-4 14-3-7zM5 18l9 9M9 23c-9 4-5 9 2 6"/>'],
 aim:['Прицел','<circle cx="16" cy="16" r="11"/><circle cx="16" cy="16" r="5"/><path d="M16 1v6m0 18v6M1 16h6m18 0h6"/>'],
 load:['Перезарядить','<path d="M6 12a11 11 0 1 1-1 8m-2-9 3 4 5-3M14 21V12l2-4 2 4v9zM14 18h4"/>'],
 swap:['Сменить оружие','<path d="M3 10h25l-6-6m6 6-6 6m7 6H4l6-6m-6 6 6 6"/>'],
 pickup:['Поднять','<path d="M4 22v6h24v-6M16 21V4m-7 7 7-7 7 7"/>'],
 bagBtn:['Рюкзак','<rect x="6" y="7" width="20" height="22" rx="5"/><path d="M12 7V4h8v3M10 19h12v6H10zm0-6h12"/>'],
 codebar:['Счёт','<path d="M4 28h24M5 24V14h5v10M14 24V5h5v19M23 24v-6h5v6"/>'],
 audio:['Звук','<path d="M3 12h6l7-7v22l-7-7H3zM21 11q5 5 0 10m4-14q9 9 0 18"/>','<path d="M3 12h6l7-7v22l-7-7H3zM21 12l8 8m0-8-8 8"/>'],
 mic:['Микрофон','<rect x="12" y="3" width="8" height="16" rx="4"/><path d="M7 15a9 9 0 0 0 18 0m-9 9v5M4 3l24 26"/>','<rect x="12" y="3" width="8" height="16" rx="4"/><path d="M7 15a9 9 0 0 0 18 0m-9 9v5"/>'],
 chatBtn:['Чат','<path d="M4 5h24v17H13l-8 6 1-6H4zM10 12h12m-12 5h7"/>'],
 party:['Лобби и настройки','<path d="M5 8h8m7 0h7M5 16h3m7 0h12M5 24h12m7 0h3"/><circle cx="16" cy="8" r="3"/><circle cx="11" cy="16" r="3"/><circle cx="20" cy="24" r="3"/>']
}
function glyph(id){
 const [,normal,alt]=glyphs[id]
 return [normal,alt].map((path,i)=>path?'<svg class="'+(i?'alt':'normal')+'" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>':'').join('')
}
let ticks=''
for(let i=-6;i<=6;i++)if(i){
 const d=i*16,n=i%3?3:6
 ticks+='<path d="M'+d+' -'+n+'v'+2*n+'M-'+n+' '+d+'h'+2*n+'"/>'
}
$('graduation').innerHTML=ticks
const layoutIds=Object.keys(glyphs),proxies={}
let savedLayout=read('hudPositions',{}),draft=null,drag=null
function layoutSize(){
 const w=innerWidth,h=innerHeight,s=clamp(Math.min(h*.133,w*.08),39,83),mini=clamp(Math.min(h*.097,w*.058),31,49)
 const edge=Math.max(w*.026,parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--rightInset'))||0)
 const left=Math.max(w*.022,parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--leftInset'))||0)
 const x=w-edge-.78*s,b=h*.705,y=b-1.34*s,u=b-2.51*s,top=mini*.6+h*.021
 const initial={
  pad:[Math.max(left+s*1.25,w*.145),h*.715,s*2.08],
  fire:[x,b,1.43*s],dash:[x-1.48*s,b,1.18*s],crouch:[x-2.85*s,b,s],
  jump:[x-1.48*s,y,1.13*s],hook:[x-2.85*s,y,s],load:[x,y,.96*s],
  aim:[x,u,s],swap:[x-1.48*s,u,.96*s],
  pickup:[w*.5,h*.71,s],codebar:[left+mini*.5,top,mini],bagBtn:[left+mini*1.67,top,mini]
 }
 ;['party','audio','mic','chatBtn'].forEach((id,i)=>initial[id]=[w-edge-(.5+i*1.12)*mini,top,mini])
 return {w,h,initial,left,edge}
}
function keyBounds(id,layout,frame){
 const {w,h,initial,left,edge}=frame
 const [x,y,size]=initial[id],pos=layout?.[id]
 const cx=Array.isArray(pos)&&Number.isFinite(pos[0])?pos[0]*w:x
 const cy=Array.isArray(pos)&&Number.isFinite(pos[1])?pos[1]*h:y
 return [clamp(cx,left+size/2,w-edge-size/2),clamp(cy,4+size/2,h-5-size/2),size]
}
function placeKeys(edit=false){
 const frame=layoutSize()
 for(const id of layoutIds){
  const el=edit?proxies[id]:$(id)
  const [x,y,size]=keyBounds(id,edit?draft:savedLayout,frame)
  Object.assign(el.style,{left:(x-size/2)+'px',top:(y-size/2)+'px',bottom:'auto',right:'auto',width:size+'px',height:size+'px'})
 }
}
function overlap(id){
 const frame=layoutSize(),[x,y,s]=keyBounds(id,draft,frame)
 return layoutIds.find(other=>{
  if(other===id)return false
  const [a,b,size]=keyBounds(other,draft,frame)
  return Math.hypot(x-a,y-b)<(size+s)*.49
 })
}
function endDrag(e,cancel=false){
 if(!drag||drag.pointer!==e.pointerId)return
 const {id,previous}=drag,other=overlap(id)
 if(other||cancel){
  if(previous)draft[id]=previous
  else delete draft[id]
  $('editPrompt').textContent=cancel?'Перетаскивай кнопки пальцем':'Здесь уже есть кнопка «'+glyphs[other][0]+'»'
 }
 proxies[id].classList.remove('moving')
 $('editor').classList.remove('dragging')
 drag=null;placeKeys(true)
}
for(const id of layoutIds){
 const el=$(id),label=glyphs[id][0]
 el.classList.add('gameKey');el.dataset.key=id;el.setAttribute('aria-label',label)
 if(!touch)el.title=label
 if(id!=='pad')el.innerHTML=glyph(id)
 const proxy=document.createElement('button')
 proxy.className='gameKey';proxy.dataset.key=id;proxy.innerHTML=glyph(id)
 proxy.setAttribute('aria-label',label);proxy.title=label
 $('editStage').append(proxy);proxies[id]=proxy
 proxy.onpointerdown=e=>{
  if(drag)return
  e.preventDefault();proxy.setPointerCapture(e.pointerId)
  const [cx,cy]=keyBounds(id,draft,layoutSize())
  drag={id,pointer:e.pointerId,dx:e.clientX-cx,dy:e.clientY-cy,previous:draft[id]}
  $('editPrompt').textContent=label
  proxy.classList.add('moving')
 }
 proxy.onpointermove=e=>{
  if(drag?.id!==id||drag.pointer!==e.pointerId)return
  $('editor').classList.add('dragging')
  draft[id]=[(e.clientX-drag.dx)/innerWidth,(e.clientY-drag.dy)/innerHeight]
  const [x,y]=keyBounds(id,draft,layoutSize())
  draft[id]=[x/innerWidth,y/innerHeight]
  placeKeys(true)
 }
 proxy.onpointerup=e=>endDrag(e)
 proxy.onpointercancel=proxy.onlostpointercapture=e=>endDrag(e,true)
}
$('editLayout').onclick=()=>{
 draft={...savedLayout}
 $('editPrompt').textContent='Перетащи кнопку. Коснись фона, чтобы сдвинуть меню.'
 $('editDock').classList.remove('lower')
 show('editor');placeKeys(true)
}
$('editStage').onclick=e=>{if(e.target===$('editStage'))$('editDock').classList.toggle('lower')}
$('resetLayout').onclick=()=>{draft={};placeKeys(true);$('editPrompt').textContent='Исходная раскладка'}
$('saveLayout').onclick=()=>{if(drag)return;savedLayout={...draft};save('hudPositions',savedLayout);placeKeys();$('editor').close()}
$('cancelLayout').onclick=()=>$('editor').close()
$('editor').onclose=()=>{if(drag)endDrag({pointerId:drag.pointer},true);draft=null}
window.addEventListener('resize',()=>{placeKeys();if(draft)placeKeys(true)})
placeKeys()


// Registered matches run on the account server. Guest rooms retain the original protocol.
const defaultHub="http://127.0.0.1:8787"
const localRef=clientId
let config=read('firebaseServer',null),session=null,pilot=null,verifier='',firebaseAuth=null
try{localStorage.removeItem('nadir.auth')}catch{}
let socket=null,rpcNumber=0,renewTimer
const pendingCalls=new Map()
function rpc(op,fields={}){
 return new Promise((resolve,reject)=>{
  if(socket?.readyState!==1)return reject(Error('Нет связи с сервером аккаунтов'))
  const req=++rpcNumber
  const timer=setTimeout(()=>{pendingCalls.delete(req);reject(Error('Сервер не ответил'))},17000)
  pendingCalls.set(req,{resolve,reject,timer})
  socket.send(JSON.stringify({...fields,type:'rpc',op,req}))
 })
}
function dropSocket(){
 const old=socket;socket=null;old?.close()
 for(const call of pendingCalls.values()){clearTimeout(call.timer);call.reject(Error('Соединение закрыто'))}
 pendingCalls.clear()
}
function restoreGuest(reason=''){
 clearTimeout(renewTimer)
 resetFinder(true)
 if(room?.managed)leaveGame()
 dropSocket()
 session=pilot=null;clientId=localRef;verifier='';switchContacts(null)
 $('email').value=''
 $('confirm').hidden=true;$('authCode').value=$('authLink').value=$('password').value=''
 $('wardrobe').close();$('staff').close();$('labPanel').close();finishes=normalizeFinishes([])
 nick=read('name',guestName);avatar=read('guestAvatar',0);setSkin(0);updateEarly()
 renderProfile();broadcastStatus()
 if(reason){$('authMsg').textContent=reason;tip(reason)}
}
function cloudFrame(data){
 if(!room?.managed||data.seq<=received||!Object.hasOwn(modes,data.mode)||!data.players.some(p=>p.id===clientId))return
 received=data.seq;lastHost=performance.now();data.drops=unpackDrops(data.drops)
 updateState(data,lastHost)
}
// Optional regional gateways must terminate on this same arena service. Probes carry no credentials.
async function quickestRoute(){
 const primary=config.server
 if(!config.edges?.length)return primary
 const origins=[...new Set([primary,...config.edges])]
 const results=[],sockets=[]
 let finish
 const done=new Promise(resolve=>finish=resolve)
 const cutoff=setTimeout(finish,4200)
 let grace
 await Promise.race([done,Promise.allSettled(origins.map(origin=>new Promise(resolve=>{
  const ws=new WebSocket(origin.replace(/^http/,'ws')+'/arena')
  sockets.push(ws)
  let then,instance,count=0
  const times=[]
  const probe=()=>{then=performance.now();ws.send(JSON.stringify({type:'rpc',op:'probe',req:++count}))}
  ws.onopen=probe;ws.onclose=resolve
  ws.onmessage=e=>{
   const data=JSON.parse(e.data)
   if(data.req!==count||typeof data.result!=='string')return ws.close()
   times.push(performance.now()-then);instance=data.result
   if(count<3)return probe()
   results.push({origin,instance,ping:times.sort((a,b)=>a-b)[1]})
   if(origin===primary)grace=setTimeout(finish,380)
   resolve()
  }
 })))])
 clearTimeout(cutoff);clearTimeout(grace)
 for(const ws of sockets)ws.close()
 const local=results.find(v=>v.origin===primary)
 return local?results.filter(v=>v.instance===local.instance).sort((a,b)=>a.ping-b.ping)[0].origin:primary
}
function rotateCloudSocket(old,key){
 if(old!==socket||old.readyState!==1||typeof key!=='string')return
 const next=new WebSocket(old.url)
 const timer=setTimeout(()=>next.close(),15000)
 next.onclose=()=>clearTimeout(timer)
 next.onopen=()=>{
  if(old!==socket)return next.close()
  next.send(JSON.stringify({type:'switchSocket',key}))
 }
 next.onmessage=e=>{
  if(old!==socket||JSON.parse(e.data).type!=='switched')return next.close()
  clearTimeout(timer)
  next.onmessage=old.onmessage;next.onclose=old.onclose;socket=next
  old.close(1000)
 }
}
async function attachSocket(){
 dropSocket()
 const route=await quickestRoute()
 return new Promise((resolve,reject)=>{
  const conn=socket=new WebSocket(route.replace(/^http/,'ws')+'/arena')
  const timer=setTimeout(()=>{conn.close();reject(Error('Сервер аккаунтов не отвечает'))},11000)
  conn.onopen=()=>{clearTimeout(timer);resolve()}
  conn.onclose=function(){
   clearTimeout(timer);reject(Error('Нет подключения к серверу аккаунтов'))
   if(this===socket){if(pilot)restoreGuest('Связь с сервером прервалась. Войди снова.');else dropSocket()}
  }
  conn.onmessage=function(e){
   if(this!==socket)return
   const d=JSON.parse(e.data)
   if(d.type==='switchOffer')return rotateCloudSocket(this,d.key)
   if(d.type==='result'){
    const call=pendingCalls.get(d.req)
    if(!call)return
    clearTimeout(call.timer);pendingCalls.delete(d.req)
    if(d.error)call.reject(Error(d.error));else call.resolve(d.result)
   }else if(d.type==='expired')restoreGuest(d.reason)
   else if(d.type==='queue')queueEvent(d)
   else if(d.type==='moved'){
    if(room?.managed){room=null;leaveGame()}
    enterArena(d,'moved');tip('Разработчик перенёс тебя в другую комнату')
   }
   else if(d.type==='orders'&&pilot){pilot.pending=d.count;updateOrderCount()}
   else if(d.type==='warning')tip(d.reason)
   else if(d.type==='matched')enterArena(d,'matched')
   else if(d.type==='profile')applyPilot(d.profile)
   else if(d.type==='exit'&&room?.managed)leaveGame(d.reason)
   else if(d.type==='frame')cloudFrame(d)
   else if(room?.managed&&(d.type==='text'||d.type==='voice'))receive(d)
  }
 })
}
async function cloudJoin(mode,code,options={}){
 if(mode==='guest'&&!/^N[A-HJ-NP-Z2-9]{15}$/.test(code))throw Error('Для профиля нужен код сетевого сервера N…')
 let result
 try{result=await rpc(mode==='guest'?'join':'create',{code,mode:$('mode').value,map:$('soloMap').value,practice:mode==='solo',...options})}
 catch(e){
  if(mode==='guest'&&e.message==='Нужен пароль'&&!options.password){askPassword(code);return}
  throw e
 }
 enterArena(result,mode)
}
function enterArena(result,mode){
 resetFinder(true)
 renderSector(result.frame.map||'frontier')
 host=solo=false;received=0;lastHost=performance.now()
 room={managed:true,code:result.code,ready:()=>socket?.readyState===1,
  send:async packet=>{
   if(packet.type==='bye'){await rpc('leave').catch(()=>{});return}
   if(socket?.readyState===1&&socket.bufferedAmount<200000)socket.send(JSON.stringify(packet))
  },close:()=>{}}
 $('social').close();$('labPanel').close();$('account').close();$('menu').hidden=true
 cloudFrame(result.frame)
 if(result.frame.phase==='lobby')openLobby()
 if(ownsRoom()&&mode==='host')rpc('friends',{enabled:$('allow').checked}).catch(e=>tip(e.message))
 sendFrame();broadcastStatus()
}
function ownsRoom(){return host||!!(room?.managed&&state?.lead===clientId)}
function useCloud(op,d){rpc(op,d).catch(e=>tip(e.message))}
function privateGameHost(host){
 const v=host.split('.').map(Number)
 return v.length===4&&v.every(n=>Number.isInteger(n)&&n>=0&&n<=255)&&([10,25,26].includes(v[0])||v[0]===192&&v[1]===168||v[0]===172&&v[1]>=16&&v[1]<=31||v[0]===169&&v[1]===254)
}
async function setupEndpoint(value,auto=false){
 let server
 try{server=new URL(value.trim())}catch{throw Error('Введи полный адрес сервера, начиная с https://')}
 const unsecured=server.protocol==='http:'&&!['localhost','127.0.0.1'].includes(server.hostname)
 if(!['https:','http:'].includes(server.protocol)||unsecured&&!privateGameHost(server.hostname))throw Error('Для внешнего сервера нужен HTTPS')
 if(/^\/play\/?$/.test(server.pathname))server.pathname='/'
 if(server.username||server.password||server.pathname!=='/'||server.search||server.hash)throw Error('Нужен адрес сервера без пути')
 if(unsecured&&window.isSecureContext){
  if(window.chrome?.webview&&!auto){
   window.chrome.webview.postMessage('guest:'+server.origin)
   return
  }
  throw Error('Для гостевой игры открой '+server.origin+'/play/ в браузере')
 }
 const cold=server.hostname.endsWith('.onrender.com')
 const spinner=$(auto?'status':'authMsg'),abort=new AbortController()
 const timer=setTimeout(()=>abort.abort(),cold?95000:auto?2600:10000)
 let canceled=false,notice,details
 if(cold){
  notice=document.createElement('span')
  notice.textContent='Запускаем сервер. Это может занять около минуты. '
  details=document.createElement('button')
  details.type='button';details.textContent=auto?'Пропустить':'Отмена'
  details.onclick=()=>{canceled=true;abort.abort()}
  spinner.replaceChildren(notice,details)
 }
 let response
 try{
  const res=await fetch(server.origin+'/config',{cache:'no-store',redirect:'error',signal:abort.signal})
  if(!res.ok)throw Error('Сервер не ответил')
  response=await res.json()
 }catch(err){
  if(canceled)return
  if(cold)throw Error('Сервер ещё не готов. Повтори вход в профиле или создай лобби без подключения.')
  throw err
 }finally{
  clearTimeout(timer);notice?.remove();details?.remove()
 }
 const {firebase,version,edges,guestOnly}=response
 if(unsecured&&(!guestOnly||firebase))throw Error('Вход в аккаунт требует HTTPS')
 if(auto&&(pilot||room||state||starting))return
 if(auto&&config?.firebase&&(guestOnly||firebase?.projectId!==config.firebase.projectId))throw Error('Проект Firebase изменился. Подтверди адрес сервера в профиле.')
 if(version!=='3.4'||(guestOnly!==true&&(!firebase?.apiKey||!firebase?.authDomain||!firebase?.projectId||!firebase?.appId)))throw Error('Проверь настройки сервера «Надир»')
 const routes=Array.isArray(edges)?edges.filter(v=>typeof v==='string'&&/^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(v)).slice(0,5):[]
 if(firebaseAuth&&config?.server!==server.origin)await NadirFirebase.signOut(firebaseAuth)
 config={server:server.origin,firebase:guestOnly?null:firebase,guestOnly:guestOnly===true,edges:unsecured?[]:routes}
 firebaseAuth=null
 save('firebaseServer',config);verifier='';$('confirm').hidden=true;renderProfile()
 $('authMsg').textContent='Подключён '+server.host
 if(config.guestOnly)await loginVisitor();else await resumeAccount()
}
async function loginVisitor(){
 if(!config?.guestOnly||pilot)return
 await attachSocket()
 try{applyPilot(await rpc('guest',{name:nick}));$('authMsg').textContent='Гостевой вход до отключения от сервера'}
 catch(e){dropSocket();throw e}
}
async function getAccount(){
 if(!config?.firebase)throw Error('Сначала подключи сервер с Firebase')
 if(!firebaseAuth){
  const F=NadirFirebase,name='nadir-'+config.server+'-'+config.firebase.projectId
  const app=F.getApps().find(a=>a.name===name)||F.initializeApp(config.firebase,name)
  firebaseAuth=F.initializeAuth(app,{persistence:[F.indexedDBLocalPersistence,F.browserLocalPersistence]})
  firebaseAuth.languageCode='ru'
 }
 await firebaseAuth.authStateReady()
 return firebaseAuth
}
async function resumeAccount(){
 if(!config?.firebase||pilot||room||state||starting)return
 const auth=await getAccount()
 if(auth.currentUser?.emailVerified&&!pilot&&!room)await logged(auth.currentUser)
}
async function logged(user){
 $('password').value=''
 if(!user?.emailVerified)throw Error('Подтверди почту по ссылке из письма и войди снова.')
 const fresh=!pilot,token=await user.getIdToken(fresh)
 if(firebaseAuth?.currentUser!==user||fresh&&room)return
 if(fresh){await attachSocket();if(room||firebaseAuth?.currentUser!==user){dropSocket();return}}
 let profile
 try{profile=await rpc('auth',{token,name:$('nick').value||nick})}
 catch(e){if(fresh)dropSocket();throw e}
 if(firebaseAuth?.currentUser!==user){dropSocket();return}
 session=user;clearTimeout(renewTimer);applyPilot(profile)
 $('confirm').hidden=true;$('authLink').value=$('authCode').value=verifier=''
 $('authMsg').textContent='Профиль подключён'
 renewTimer=setTimeout(async()=>{
  if(session!==user)return
  try{await user.getIdToken(true);if(session===user)await logged(user)}
  catch{if(session===user)restoreGuest('Не удалось продлить сессию. Проверь подключение.')}
 },45*60*1000)
}
async function authChallenge(secret){
 const digest=await crypto.subtle.digest('SHA-256',codec.encode(secret))
 return btoa(String.fromCharCode(...new Uint8Array(digest))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
}
async function beginGoogle(){
 await getAccount()
 verifier=randomCode(64)
 const url=config.server+'/callback#'+await authChallenge(verifier)
 $('authLink').value=url;$('authCode').value='';$('confirm').hidden=false
 await copy(url);$('authCode').scrollIntoView({block:'nearest'})
}
async function finishGoogle(){
 const code=$('authCode').value.trim()
 if(!verifier||!code)throw Error('Вставь код со страницы входа')
 const auth=await getAccount()
 await attachSocket()
 let key
 try{key=await rpc('exchange',{code,proof:verifier})}finally{dropSocket()}
 const {user}=await NadirFirebase.signInWithCustomToken(auth,key)
 await logged(user)
}


const caseNames=['Орбита','Реактор','Полярная ночь']
const guestName=nick
const badges={developer:'Разработчик',admin:'Администратор',player:'Игрок'}
const avatarTints=['#5df1e6','#ff844b','#a1b5ff','#e5ef74','#ffa2cb','#ffd348','#77baff','#acff8f']
function portrait(i){
 const tint=avatarTints[i]||avatarTints[0]
 const ornaments=[
  '<path d="M33 8h14v22H33z"/>','<path d="m9 10 20 9-11 13zm62 0L51 19l11 13z"/>',
  '<circle cx="40" cy="21" r="10"/>','<path d="M16 21 40 7l24 14-24 10z"/>'
 ]
 const glass=i%2?'<path d="m20 36 17 4v7H24zm40 0-17 4v7h13z"/>':'<rect x="21" y="35" rx="6" width="38" height="10"/>'
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="112" height="112" viewBox="0 0 80 80"><rect width="80" height="80" rx="13" fill="#121e32"/><circle cx="40" cy="42" r="33" fill="'+tint+'" opacity=".22"/><g fill="'+tint+'"><path d="M5 80v-8l23-12h24l23 12v8z"/><rect x="8" y="31" width="64" height="18" rx="6"/><path d="M13 30Q17 12 40 12t27 18v19L52 64H28L13 49z" fill="#c6d9e3"/>'+ornaments[i%4]+'<rect x="15" y="27" width="50" height="27" rx="11" fill="#0b1629"/>'+glass+'<path d="M31 53h18l5 8-7 6H33l-7-6z" fill="#3c5170"/><path d="M34 59h12" stroke="'+tint+'" stroke-width="3"/></g></svg>'
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
}
let avatar=read('guestAvatar',0),editingAvatar=avatar
function chooseAvatar(i){
 editingAvatar=i
 $('pilotPhoto').src=portrait(i)
 Array.from($('faces').children).forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)))
}
avatarTints.forEach((_,i)=>{
 const btn=document.createElement('button'),image=document.createElement('img')
 image.alt='Шлем '+(i+1);image.src=portrait(i);btn.append(image)
 btn.onclick=()=>chooseAvatar(i);$('faces').append(btn)
})
function renderProfile(){
 const dev=pilot?.role==='developer',admin=pilot?.role==='admin',signed=!!pilot
 $('player').textContent=$('pilotName').textContent=nick
 $('profile').querySelector('img').src=portrait(avatar)
 $('nick').value=nick;chooseAvatar(avatar)
 $('identity').textContent=signed?'Уровень '+pilotLevel(pilot.stats)+' · '+(pilot.guest?'Гостевая сессия':pilot.email+(pilot.google?' · Google':'')):'Гостевой профиль на устройстве'
 $('rank').hidden=!admin&&!dev;$('rank').textContent=badges[pilot?.role]||''
 $('copyId').hidden=!pilot?.gameId;$('copyId').textContent=pilot?.gameId?'ID '+pilot.gameId:''
 const stats=pilot?.stats||read('soloStats',{played:0,wins:0,kills:0,deaths:0})
 $('records').replaceChildren()
 for(const [key,label] of [['played','Матчи'],['wins','Победы'],['kills','Убийства'],['deaths','Гибели']]){
  const el=document.createElement('div'),num=document.createElement('b')
  num.textContent=stats[key];el.append(num,label);$('records').append(el)
 }
 $('statScope').textContent=pilot?.guest?'В гостевом режиме уровень и статистика сохраняются до отключения.':signed?'Завершённые сетевые матчи без инструментов тестирования':'Статистика тренировок на этом устройстве'
 $('pilotName').title=nick
 $('collection').hidden=!signed||pilot.guest
 if(signed){
  const inv=pilot.inventory
  $('openCases').replaceChildren()
  inv.cases.forEach((count,i)=>{
   if(!count||pilot.guest)return
   const btn=document.createElement('button')
   btn.textContent='Открыть «'+caseNames[i]+'» · '+['2 аптечки и бронепластина','2 ускорителя и 2 гранаты','бронепластина и 2 щита'][i]
   btn.onclick=async()=>{btn.disabled=true;try{applyPilot(await rpc('openCase',{index:i}));$('authMsg').textContent='Предметы добавлены на склад'}catch(e){$('authMsg').textContent=e.message;btn.disabled=false}}
   $('openCases').append(btn)
  })
  $('balance').textContent=pilot.credits+' кр.'
  $('topupLink').hidden=!pilot.store
  $('stored').textContent=['Оружие · '+(inv.guns.map(i=>guns[i].name).join(', ')||'—'),
   'Агенты · '+inv.agents.map(i=>skins[i]).join(', '),
   'Окраски · '+inv.skins.map(i=>gunFinishes[i].name).join(', '),
   'Кейсы · '+inv.cases.map((n,i)=>caseNames[i]+' × '+n).join(', '),
   'На следующий бой · '+(inv.items.map((n,i)=>n?consumables[i].name+' × '+n:'').filter(Boolean).join(', ')||'—')].join('\n')
 }
 $('openStaff').hidden=$('roomStaff').hidden=!dev&&!admin
 $('openStaff').textContent=$('roomStaff').textContent=dev?'Панель разработчика':'Модерация'
 updateOrderCount()
 $('early').hidden=!dev;$('loginForm').hidden=signed;$('logout').hidden=!signed
 $('visitor').hidden=signed||!config?.guestOnly
 $('credentials').hidden=!!config?.guestOnly
 $('google').hidden=signed||!!config?.guestOnly
 $('logout').textContent=pilot?.guest?'Выйти с сервера':'Выйти из аккаунта'
 $('config').open=!config?.server;$('endpoint').value=config?.server||(location.pathname.startsWith('/play/')?location.origin:defaultHub)
 $('connectionTitle').textContent=config?.server?'Сервер · '+new URL(config.server).host:'Подключить сервер'
}
function updateEarly(){
 for(const id of ['mode','roomMode']){
  const box=$(id),value=box.value
  box.querySelectorAll('[data-early]').forEach(n=>n.remove())
  for(const name of pilot?.early||[]){
   if(!modes[name]?.experimental)continue
   const option=new Option('★ '+rules(name).name,name)
   option.dataset.early='1';box.add(option)
  }
  if([...box.options].some(o=>o.value===value))box.value=value
 }
 if(!state)selectMode($('mode').value)
}
function applyPilot(data){
 const changed=pilot?.role!==data.role
 pilot=data;switchContacts(data);finishes=normalizeFinishes(data.finishes);clientId=data.ref;nick=data.name;avatar=data.avatar
 if(skin!==data.skin||mascot.quality!==data.agentQuality)setSkin(data.skin,data.agentQuality)
 window.dispatchEvent(new Event('nadir:inventory'))
 if(changed){
  $('staff').close();$('labPanel').close()
  updateEarly()
 }
 renderProfile();broadcastStatus()
}
function soloRecord(frame,player){
 const stats=read('soloStats',{played:0,wins:0,kills:0,deaths:0})
 stats.played++;stats.kills+=player.points;stats.deaths+=player.eliminated||0
 if(frame.winner===player.id||frame.winningTeam===player.team)stats.wins++
 save('soloStats',stats)
}
$('profile').onclick=()=>{renderProfile();show('account')}
$('copyId').onclick=()=>copy(pilot.gameId)
function authAction(id,fn){
 $(id).onclick=async()=>{
  if($('account').dataset.busy)return
  $('account').dataset.busy='1';$('authMsg').textContent='';$(id).disabled=true
  try{await fn()}catch(e){$('authMsg').textContent=authError(e)}
  finally{delete $('account').dataset.busy;$(id).disabled=false}
 }
}
authAction('setup',()=>setupEndpoint($('endpoint').value))
authAction('visitor',loginVisitor)
authAction('save',async()=>{
 const name=clean($('nick').value).slice(0,16)
 if(!name)throw Error('Введи позывной')
 if(pilot)applyPilot(await rpc('profile',{name,skin,avatar:editingAvatar}))
 else{nick=name;avatar=editingAvatar;save('guestAvatar',avatar);save('name',name);renderProfile();broadcastStatus()}
 $('editPilot').open=false;$('authMsg').textContent='Изменения сохранены'
})
function authError(e){
 if(!e.code)return e.message
 return ({'auth/invalid-email':'Проверь адрес почты','auth/invalid-credential':'Проверь почту и пароль','auth/user-not-found':'Проверь почту и пароль','auth/wrong-password':'Проверь почту и пароль','auth/weak-password':'Пароль слишком простой','auth/email-already-in-use':'Этот адрес уже зарегистрирован. Войди или восстанови пароль.','auth/too-many-requests':'Подожди немного и повтори вход','auth/network-request-failed':'Нет связи с Firebase','auth/user-disabled':'Вход отключён'})[e.code]||'Ошибка Firebase · '+e.code
}
function enteredEmail(){
 const email=$('email').value.trim()
 if(!email||!$('email').checkValidity())throw Error('Введи почту')
 return email
}
for(const id of ['register','login'])authAction(id,async()=>{
 const email=enteredEmail(),password=$('password').value
 if(!password)throw Error('Введи пароль')
 if(id==='register'&&password.length<8)throw Error('Нужно хотя бы 8 символов в пароле')
 const auth=await getAccount(),F=NadirFirebase
 const {user}=await (id==='register'?F.createUserWithEmailAndPassword:F.signInWithEmailAndPassword)(auth,email,password)
 $('password').value=''
 if(!user.emailVerified){
  try{await F.sendEmailVerification(user)}finally{await F.signOut(auth)}
  $('authMsg').textContent='Подтверди адрес по ссылке из письма и войди с паролем.'
  return
 }
 await logged(user)
})
authAction('resetPassword',async()=>{
 const email=enteredEmail()
 try{await NadirFirebase.sendPasswordResetEmail(await getAccount(),email)}
 catch(e){if(e.code!=='auth/user-not-found')throw e}
 $('authMsg').textContent='Если аккаунт существует, письмо для сброса пароля будет отправлено на эту почту.'
})
authAction('google',beginGoogle);authAction('finish',finishGoogle)
$('copyAuth').onclick=()=>copy($('authLink').value)
authAction('logout',async()=>{
 if(firebaseAuth)await NadirFirebase.signOut(firebaseAuth)
 restoreGuest()
 $('authMsg').textContent='Выход выполнен'
})
$('account').addEventListener('close',()=>{$('password').value=''})
async function copyShop(sku=''){
 try{
  const key=await rpc('shopPass')
  await copy(config.server+'/topup#'+new URLSearchParams({pass:key,sku}))
  $('authMsg').textContent='Личная ссылка на магазин действует 15 минут. Не пересылай её.'
 }catch(e){$('authMsg').textContent=e.message}
}
$('topupLink').onclick=()=>copyShop()
function updateOrderCount(){
 const count=pilot?.pending||0
 $('ordersTab').textContent=count?'Заявки · '+count:'Заявки'
 $('openStaff').textContent=(pilot?.role==='developer'?'Панель разработчика':'Модерация')+(count?' · '+count:'')
}
renderProfile()
setTimeout(async()=>{
 if(pilot||room||state||starting||$('account').dataset.busy)return
 const page=location.pathname.startsWith('/play/')
 const origin=page?location.origin:config?.server||defaultHub
 $('account').dataset.busy='1'
 try{
  await setupEndpoint(origin,true)
  if(pilot?.guest)$('status').textContent='Гостевой вход · '+new URL(origin).host
 }catch(e){
  if(config?.server||page)$('authMsg').textContent=authError(e)
 }finally{delete $('account').dataset.busy}
},0)


// The server decides permissions and resolves names to stable account IDs.
let targetPilot=null,staffBusy=false
const isDeveloper=()=>pilot?.role==='developer'
function staffNote(message=''){
 $('staffNotice').textContent=message
 if(message&&$('testing').hidden)$('staffNotice').scrollIntoView({block:'nearest'})
}
function cancelStaff(){
 $('confirmAction').hidden=true;$('agree').onclick=null
}
function confirmStaff(question,callback){
 $('askAction').textContent=question
 $('confirmAction').hidden=false
 $('agree').onclick=()=>{cancelStaff();runStaff(callback)}
 $('confirmAction').scrollIntoView({block:'nearest'})
}
$('cancelAction').onclick=cancelStaff
async function runStaff(task){
 if(staffBusy)return
 staffBusy=true;cancelStaff();staffNote()
 $('staff').setAttribute('aria-busy','true')
 try{await task()}catch(e){staffNote(e.message)}
 finally{staffBusy=false;$('staff').removeAttribute('aria-busy')}
}
function displayTarget(player){
 cancelStaff();targetPilot=player;$('targetPane').hidden=!player
 if(!player)return
 $('queryPilot').value=player.name
 $('foundName').textContent=player.name+' · '+badges[player.role]
 $('foundInfo').textContent=player.id+(player.ban?'\n'+player.ban:'')
 $('moderate').hidden=player.id===pilot.id||player.role==='developer'||(!isDeveloper()&&player.role==='admin')
 $('rolePilot').hidden=$('issueGear').hidden=!isDeveloper()
 $('rolePilot').textContent=player.role==='admin'?'Снять права админа':'Назначить админом'
 $('unblockPilot').hidden=!player.ban
 $('blockPilot').textContent=player.ban?'Изменить бан':'Заблокировать'
 $('banReason').value=''
}
function searchPilot(target){
 if(staffBusy)return
 displayTarget(null)
 runStaff(async()=>displayTarget(await rpc('find',{target})))
}
$('queryPilot').oninput=()=>{displayTarget(null);staffNote()}
$('queryPilot').onkeydown=e=>{if(e.key==='Enter')$('lookup').click()}
$('lookup').onclick=()=>searchPilot($('queryPilot').value.trim())
$('myself').onclick=()=>searchPilot(pilot.id)
$('duration').onchange=()=>{$('customMinutes').hidden=$('duration').value!=='custom';cancelStaff()}
$('banReason').oninput=$('customMinutes').oninput=cancelStaff
function moderatePilot(op,question,fields={}){
 const {id:target,name}=targetPilot
 confirmStaff(question+' · '+name+'?',async()=>{
  displayTarget(await rpc(op,{target,...fields}))
  staffNote('Изменения применены')
 })
}
$('blockPilot').onclick=()=>{
 const reason=$('banReason').value.trim(),custom=$('duration').value==='custom'
 const minutes=Number(custom?$('customMinutes').value:$('duration').value)
 if(!reason||!Number.isInteger(minutes)||minutes<(custom?1:0)||minutes>5256000)return staffNote('Укажи причину и срок блокировки')
 moderatePilot('ban','Заблокировать '+(minutes?'на '+minutes+' мин':'навсегда')+' за «'+reason+'»',{reason,minutes})
}
$('unblockPilot').onclick=()=>moderatePilot('unban','Снять блокировку')
$('rolePilot').onclick=()=>moderatePilot('role',$('rolePilot').textContent,{admin:targetPilot.role!=='admin'})
$('giftGun').replaceChildren(...guns.map((g,i)=>new Option(g.name,i)))
$('giftKind').onchange=()=>{
 const kind=$('giftKind').value
 $('qty').hidden=!['item','case'].includes(kind)
 $('giftGun').hidden=kind!=='finish'
 $('gift').replaceChildren(...({gun:guns,agent:skins,finish:gunFinishes,case:caseNames,item:consumables}[kind]).map((v,i)=>new Option(v.name||v,i)))
}
$('giftKind').onchange()
$('givePilot').onclick=()=>runStaff(async()=>{
 const kind=$('giftKind').value,index=Number($('gift').value),count=['item','case'].includes(kind)?Number($('qty').value):1
 const label=$('gift').selectedOptions[0].textContent
 const res=await rpc('grant',{target:targetPilot.id,kind,index,count,weapon:Number($('giftGun').value)})
 staffNote(res.player.name+' · '+label+' × '+count+(res.applied?' · выдано в игре':' · добавлено на склад'))
})
function staffButton(text,fn){
 const b=document.createElement('button')
 b.textContent=text;b.onclick=fn
 return b
}
async function loadServers(){
 const data=await rpc('list')
 $('counts').textContent='Комнат '+data.servers.length+' · Онлайн '+data.players.length
 $('serverList').replaceChildren();$('pilotList').replaceChildren()
 for(const a of data.servers){
  const card=document.createElement('div'),desc=document.createElement('p'),row=document.createElement('div')
  row.className='row';card.className='serverCard'
  desc.textContent=a.title+' · '+format(a.code)+' · '+sectors[a.map].name+' · '+rules(a.mode).name+' · '+({over:'Финал',lobby:'Лобби',battle:'Бой'}[a.phase])+
   (a.locked?' · Закрыто':'')+'\nВедущий — '+a.owner+'\n'+a.players.map(p=>p.name+(p.bot?' (бот)':'')).join(', ')
  card.append(desc,row)
  row.append(staffButton('Код',()=>copy(a.code)))
  if(isDeveloper())for(const [action,label] of [[a.locked?'unlock':'lock',a.locked?'Открыть вход':'Запретить вход'],['restart','Перезапустить'],['close','Закрыть сервер']]){
   row.append(staffButton(label,()=>confirmStaff(label+' · '+format(a.code)+'?',async()=>{
    await rpc('server',{code:a.code,action});await loadServers()
   })))
  }
  $('serverList').append(card)
 }
 for(const p of data.players){
  const row=document.createElement('div');row.className='row'
  row.append(staffButton(p.name+' · '+badges[p.role]+' · '+(p.ping==null?'…':p.ping+' мс')+' · '+(p.room?format(p.room):'Меню'),()=>{staffTab('people');searchPilot(p.id)}))
  if(p.room&&p.role!=='developer'&&(isDeveloper()||p.role==='player')){
   row.append(staffButton('Отключить',()=>confirmStaff('Отключить от матча · '+p.name+'?',async()=>{
    await rpc('kick',{target:p.id});await loadServers()
   })))
  }
  const targets=data.servers.filter(a=>a.canMove&&a.code!==p.room)
  if(isDeveloper()&&targets.length){
   const select=document.createElement('select')
   select.setAttribute('aria-label','Перенести '+p.name)
   select.replaceChildren(...targets.map(a=>new Option(a.title+' · '+a.code.slice(-4),a.code)))
   row.append(select,staffButton('Перенести',()=>{
    const code=select.value
    confirmStaff('Перенести '+p.name+' в '+select.selectedOptions[0].textContent+'?',async()=>{
     await rpc('move',{target:p.id,code});await loadServers()
    })
   }))
  }
  $('pilotList').append(row)
 }
}
async function loadOrders(){
 const {count,rows}=await rpc('orders')
 if(!pilot)return
 pilot.pending=count;updateOrderCount()
 $('orderList').textContent=rows.length?'':'Заявок пока нет'
 for(const r of rows){
  const card=document.createElement('div'),desc=document.createElement('p')
  card.className='serverCard'
  const product=r.sku?r.title+' · '+r.sku:r.credits+' кр.'
  desc.textContent=(r.gameId?'ID '+r.gameId+' · ':'')+r.name+' · '+product+' · '+r.rub+' ₽\n'+r.player+'\n'+r.id+' · '+new Date(r.submitted).toLocaleString()+' · '+({pending:'Ожидает',credited:'Зачислено',rejected:'Отклонено'})[r.state]
  card.append(desc);$('orderList').append(card)
  if(r.state!=='pending'||r.player===pilot.id||r.sku&&(pilot.role!=='developer'||r.buyer===pilot.id))continue
  const label=document.createElement('input'),buttons=document.createElement('div')
  label.placeholder='Метка перевода';label.maxLength=48
  buttons.className='row'
  for(const approve of [true,false]){
   buttons.append(staffButton(approve?(r.sku?'Выдать':'Зачислить'):'Отклонить',()=>{
    const receipt=label.value
    confirmStaff((approve?'Поступление '+r.rub+' ₽ проверено. Выдать '+product:'Отклонить заявку')+' · '+r.name+' · '+r.id+'?',async()=>{
     await rpc('review',{order:r.id,approve,rub:r.rub,credits:r.credits,sku:r.sku,receipt})
     await loadOrders();staffNote('Заявка обработана')
    })
   }))
  }
  card.append(label,buttons)
 }
}
$('refreshOrders').onclick=()=>runStaff(loadOrders)
$('reloadList').onclick=()=>runStaff(loadServers)
$('forwardPoint').onclick=()=>{
 $('pointX').value=clamp(view.x+5*Math.sin(view.a),-71,71).toFixed(1)
 $('pointZ').value=clamp(view.z-5*Math.cos(view.a),-71,71).toFixed(1)
}
$('spawn').onclick=()=>runStaff(async()=>{
 const x=$('pointX').valueAsNumber,z=$('pointZ').valueAsNumber,roof=$('roof').checked
 if(!Number.isFinite(x)||!Number.isFinite(z))throw Error('Нужны обе координаты')
 await rpc('bot',{x,z,roof})
 staffNote('Бот на позиции · '+x+', '+z)
})
function syncFlags(){
 $('fly').checked=!!me?.flying;$('god').checked=!!me?.god;$('infinite').checked=!!me?.infinite
}
for(const id of ['fly','god','infinite'])$(id).onchange=()=>runStaff(async()=>{
 const fields={flying:$('fly').checked,god:$('god').checked,infinite:$('infinite').checked}
 const controls=['fly','god','infinite'].map($)
 controls.forEach(c=>c.disabled=true)
 try{
  await rpc('tools',fields)
  $('testState').textContent='Применено до конца раунда. Матч не учитывается в статистике.'+
   (state?.players.length>=rules(state?.mode).capacity&&state?.players.some(p=>p.bot)?' Новый бот заменит одного из дронов.':'')
 }catch(e){syncFlags();$('testState').textContent=e.message}
 finally{controls.forEach(c=>c.disabled=false)}
})
function staffTab(tab){
 if(!isDeveloper()&&tab==='testing')tab='people'
 cancelStaff();staffNote()
 for(const b of $('staffTabs').children){
  const key=b.dataset.pane
  b.hidden=key==='testing'&&!isDeveloper()
  b.setAttribute('aria-pressed',String(tab===key));$(key).hidden=tab!==key
 }
 if(tab==='orders')runStaff(loadOrders)
 if(tab==='servers')runStaff(loadServers)
 if(tab==='testing'){
  const available=room?.managed&&state?.phase==='battle'
  $('testFields').hidden=!available
  $('testState').textContent=available?'При использовании инструментов матч не учитывается в статистике.'+(state.players.length>=rules(state.mode).capacity&&state.players.some(p=>p.bot)?' Все места заняты. Новый бот заменит одного из дронов.':''):'Начни бой на сервере и открой панель из лобби или по F8.'
  syncFlags();$('forwardPoint').onclick()
 }
 $('staff').scrollTop=0
}
for(const tab of $('staffTabs').children)tab.onclick=()=>staffTab(tab.dataset.pane)
function openStaff(tab='people'){
 if(!isDeveloper()&&pilot?.role!=='admin')return
 $('staffTitle').textContent=isDeveloper()?'Панель разработчика':'Модерация'
 displayTarget(null);$('queryPilot').value=''
 show('staff');staffTab(tab)
}
$('staff').addEventListener('close',()=>{cancelStaff();displayTarget(null);$('serverList').replaceChildren();$('pilotList').replaceChildren()})
$('openStaff').onclick=$('roomStaff').onclick=()=>openStaff()
$('labTools').onclick=()=>openStaff('testing')
$('early').onclick=()=>{
 if(!isDeveloper())return
 $('experiments').replaceChildren()
 for(const key of pilot.early){
  if(!modes[key]?.experimental)continue
  const p=document.createElement('p')
  p.textContent=rules(key).info
  $('experiments').append(p,staffButton(rules(key).name+' · С ботами',()=>{selectMode(key);enter('solo')}),staffButton(rules(key).name+' · Пустая арена',async()=>{
   selectMode(key);await enter('host')
   if(room?.managed&&ownsRoom()&&state?.mode===key)start()
  }))
 }
 show('labPanel')
}



// Matchmaking uses the live account/visitor socket. The broker rooms remain code-only.
const casualModes=Object.fromEntries(Object.entries(modes).filter(([,v])=>!v.experimental))
const arenaNames=Object.keys(sectors)
let lobbyRows=[],roomQueryId=0,findTab='quick',findBusy=false,offer=null,queueAt=null,listingTimer,searchTicker,passCode=''
let lastPing=null,lookupTimer
function sectorPlan(key){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','-85 -45 170 90');svg.setAttribute('aria-hidden','true')
 svg.classList.add('mapDiagram');svg.style.setProperty('--ink',sectors[key].tint)
 const shape=(type,props)=>{
  const el=document.createElementNS(svg.namespaceURI,type)
  for(const [k,v] of Object.entries(props))el.setAttribute(k,v)
  svg.append(el)
 }
 let grid=''
 for(let i=-80;i<=80;i+=10)grid+='M'+i+' -45v90M-85 '+i+'h170'
 shape('path',{d:grid,stroke:'currentColor',opacity:.14,'stroke-width':.45})
 shape('path',{d:'M-70 0H70M0 -43V43',stroke:'currentColor',opacity:.23,'stroke-width':2,'stroke-dasharray':'2 2'})
 let low='',high=''
 for(const [x,z,w,d,h] of sectorLayout(key)){
  const box='M'+(x-w/2)+' '+(z-d/2)+'h'+w+'v'+d+'h-'+w+'Z'
  if(h>4)high+=box;else low+=box
 }
 shape('path',{d:low,fill:'currentColor',opacity:.47})
 shape('path',{d:high,fill:'currentColor',opacity:.95})
 for(const r of [4,35])shape('circle',{r,stroke:'white',fill:'none','stroke-width':.47,opacity:r===4?.96:.44})
 shape('path',{d:'M0 -3 2 2 0 1 -2 2Z',fill:'#fff'})
 return svg
}
function mapOptions(box){
 for(const [id,value] of Object.entries(sectors))box.add(new Option(value.name,id))
}
for(const id of ['soloMap','filterMap','createMap'])mapOptions($(id))
$('soloMap').value=Object.hasOwn(sectors,read('soloSector',''))?read('soloSector',''):'frontier'
$('soloMap').onchange=()=>save('soloSector',$('soloMap').value)
for(const [id,v] of Object.entries(casualModes))$('filterMode').add(new Option(v.name,id))
function selectedOptions(container){
 return [...$(container).querySelectorAll('input:checked')].map(e=>e.value)
}
function updateChecks(){
 const selected=selectedOptions('searchModes'),maps=selectedOptions('searchMaps')
 for(const e of $('quickPane').querySelectorAll('.ticks input'))e.parentElement.classList.toggle('selected',e.checked)
 $('allModes').textContent=selected.length===Object.keys(casualModes).length?'Снять все':'Выбрать все'
 $('allMaps').textContent=maps.length===arenaNames.length?'Снять все':'Выбрать все'
 $('startSearch').disabled=!selected.length||!maps.length
 $('summarySearch').textContent=$('startSearch').disabled?'Выбери режим и карту':'Режимы · '+selected.length+'   /   Карты · '+maps.length
 if(!$('startSearch').disabled){save('searchModes',selected);save('searchMaps',maps)}
}
function populateChecks(id,choices,button,defaults){
 const list=read(id,defaults)
 for(const [key,value] of Object.entries(choices)){
  const label=document.createElement('label'),tick=document.createElement('input')
  tick.type='checkbox';tick.value=key;tick.checked=Array.isArray(list)&&list.includes(key)
  tick.onchange=updateChecks
  if(id==='searchMaps'){
   const name=document.createElement('b'),caption=document.createElement('span')
   name.textContent=value.name;caption.textContent=value.detail;label.style.setProperty('--ink',value.tint)
   label.append(sectorPlan(key),tick,name,caption)
  }else label.append(tick,value.name)
  $(id).append(label)
 }
 $(button).onclick=()=>{
  const all=selectedOptions(id).length!==Object.keys(choices).length
  for(const el of $(id).querySelectorAll('input'))el.checked=all
  updateChecks()
 }
}
populateChecks('searchModes',casualModes,'allModes',[Object.hasOwn(casualModes,$('mode').value)?$('mode').value:'classic'])
populateChecks('searchMaps',sectors,'allMaps',arenaNames)
updateChecks()
const pingText=v=>Number.isFinite(v)?v+' мс':'—'
function findNotice(text=''){$('findMessage').textContent=text}
function networkStatus(ping){
 if(ping!==undefined)lastPing=ping
 $('findLogin').hidden=!!pilot
 $('findLogin').textContent=config?.server?'Войти':'Подключить сервер'
 $('findNetwork').classList.toggle('online',!!pilot)
 const online=pilot&&socket?.readyState===1
 $('findNetwork').textContent=online?'Ур. '+pilotLevel(pilot.stats)+(lastPing?'  ·  '+pingText(lastPing):'')+'  /  '+nick+(innerHeight>425?'  /  '+new URL(socket.url).host:''):
  config?.server?'Нужно войти на сервер':'Для сетевой игры укажи адрес сервера'
}
function selectFindTab(page){
 if(queueAt!==null||findBusy)return
 findTab=page;findNotice();networkStatus()
 const quick=page==='quick'
 $('quickTab').setAttribute('aria-pressed',String(quick))
 $('roomsTab').setAttribute('aria-pressed',String(!quick))
 $('quickPane').hidden=!quick;$('roomPane').hidden=quick
 $('finder').scrollTop=0
 clearInterval(listingTimer);clearTimeout(lookupTimer);roomQueryId++
 if(!quick)renderDirectory()
 if(pilot){
  refreshDirectory()
  if(!quick)listingTimer=setInterval(()=>refreshDirectory(),4800)
 }
}
function openFinder(page){
 if(room||state||starting)return
 show('finder');selectFindTab(page)
}
$('showQuick').onclick=()=>openFinder('quick')
$('showRooms').onclick=()=>openFinder('rooms')
$('quickTab').onclick=()=>selectFindTab('quick')
$('roomsTab').onclick=()=>selectFindTab('rooms')
$('findLogin').onclick=()=>$('profile').click()
$('account').addEventListener('close',()=>{
 if($('finder').open&&!room){lobbyRows=[];selectFindTab(findTab)}
})
function resetFinder(close=false){
 clearInterval(searchTicker)
 queueAt=offer=null;findBusy=false
 $('readyMatch').close()
 $('findContent').hidden=false;$('queuePane').hidden=true
 for(const id of ['quickTab','roomsTab','finderBack','stopSearch','declineMatch'])$(id).disabled=false
 $('startSearch').disabled=!selectedOptions('searchModes').length||!selectedOptions('searchMaps').length
 if(close){
  clearInterval(listingTimer);clearTimeout(lookupTimer);roomQueryId++
  for(const id of ['unlockRoom','creator','finder'])$(id).close()
  lobbyRows=[];lastPing=null;passCode=''
 }
}
$('finder').oncancel=e=>{e.preventDefault();if(!findBusy&&queueAt===null)resetFinder(true)}
$('finderBack').onclick=()=>{if(!findBusy&&queueAt===null)resetFinder(true)}
$('readyMatch').oncancel=e=>e.preventDefault()
function searchClock(){
 const now=performance.now()
 if(queueAt!==null){
  const n=Math.max(0,Math.floor((now-queueAt)/1000))
  $('searchTime').textContent=String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
 }
 if(!offer)return
 const ms=Math.max(0,offer.until-now)
 $('offerStatus').textContent='Приняли '+offer.ready+' из '+offer.count+'   ·   '+Math.ceil(ms/1000)+' с'
 $('readyClock').firstElementChild.style.transform='scaleX('+ms/10000+')'
 if(!ms)$('acceptMatch').disabled=true
}
function queueEvent(d){
 if(!pilot||room)return
 if(d.state==='idle'){
  resetFinder();findNotice(d.message);return
 }
 if(!$('finder').open)show('finder')
 findBusy=false
 $('findContent').hidden=true;$('queuePane').hidden=false
 for(const id of ['quickTab','roomsTab','finderBack'])$(id).disabled=true
 if(d.state==='searching'){
  $('readyMatch').close();offer=null;queueAt=performance.now()-d.elapsed
  $('stopSearch').disabled=false
  $('waitingDetails').textContent='Уровень '+d.level+' · Пинг '+pingText(d.ping)+' · Ждём других игроков'
  findNotice(d.message)
  clearInterval(searchTicker);searchTicker=setInterval(searchClock,100);searchClock()
 }else if(d.state==='found'){
  const first=d.id!==offer?.id
  const until=performance.now()+Math.max(0,d.left-(d.ping||0)/2)
  offer={...d,until:first?until:Math.min(offer.until,until)}
  if(first){
   $('readyBlueprint').replaceChildren(sectorPlan(d.map))
   $('offerNetwork').textContent='Уровень '+d.level+'   /   '+pingText(d.ping)
   $('offerName').textContent=rules(d.mode).name+' · '+sectors[d.map].name
   $('declineMatch').disabled=false;show('readyMatch')
  }
  $('offerSlots').replaceChildren(...Array.from({length:d.count},(_,i)=>{
   const el=document.createElement('i');if(i<d.ready)el.className='ready';return el
  }))
  $('acceptMatch').disabled=d.accepted
  $('acceptMatch').textContent=d.accepted?'Принято ✓':'Принять'
  searchClock()
 }
}
$('startSearch').onclick=async()=>{
 if(!pilot)return $('findLogin').click()
 if(findBusy||queueAt!==null)return
 sound();findBusy=true;findNotice();$('startSearch').disabled=true
 try{await rpc('search',{modes:selectedOptions('searchModes'),maps:selectedOptions('searchMaps')})}
 catch(e){resetFinder();findNotice(e.message)}
}
$('acceptMatch').onclick=async()=>{
 if(!offer||offer.accepted)return
 const id=offer.id
 $('acceptMatch').disabled=true
 try{await rpc('accept',{id})}catch(e){if(id===offer?.id){$('acceptMatch').disabled=false;tip(e.message)}}
}
$('stopSearch').onclick=$('declineMatch').onclick=async()=>{
 $('declineMatch').disabled=$('stopSearch').disabled=true
 try{await rpc('cancel')}catch(e){$('declineMatch').disabled=$('stopSearch').disabled=false;tip(e.message)}
}
function filterRows(){
 const query=$('roomQuery').value.trim().toLowerCase(),mode=$('filterMode').value,map=$('filterMap').value,limit=Number($('filterPing').value)
 return lobbyRows.filter(a=>
  (!mode||mode===a.mode)&&(!map||map===a.map)&&(!limit||a.ping!=null&&a.ping<=limit)&&
  (!$('vacant').checked||a.status==='open')&&(!$('unlocked').checked||!a.password)&&(!$('lobbyOnly').checked||a.phase==='lobby')&&
  (!query||a.title.toLowerCase().includes(query)||a.code.includes(codeOf(query))))
 .sort((a,b)=>Number(b.status==='open')-Number(a.status==='open')||(a.ping??9999)-(b.ping??9999)||b.total-a.total||a.title.localeCompare(b.title))
}
function renderDirectory(){
 const list=filterRows()
 $('roomCount').textContent='Комнат · '+list.length+' / '+lobbyRows.length
 $('noneListed').hidden=!!list.length
 $('noneListed').textContent=!pilot?'Подключись к серверу, чтобы увидеть комнаты.':lobbyRows.length?'Нет комнат с такими параметрами.':'Пока нет открытых комнат. Создай свою или введи код.'
 const rows=document.createDocumentFragment()
 for(const a of list){
  const tr=document.createElement('tr')
  function cell(text){
   const el=document.createElement('td');el.textContent=text;tr.append(el);return el
  }
  const title=cell(a.title+(a.port?' · '+a.port:'')),detail=document.createElement('span')
  detail.textContent=(a.password?'С паролем · ':'')+(a.phase==='battle'?'Идёт бой':'Лобби')
  title.append(detail)
  cell(rules(a.mode).name);cell(sectors[a.map].name);cell(a.total+'/'+a.capacity);cell(pingText(a.ping))
  const btn=document.createElement('button')
  btn.disabled=a.status!=='open'
  btn.textContent=({full:'Заполнен',locked:'Закрыт',watch:'Идёт раунд'})[a.status]||'Подключиться'
  btn.onclick=()=>a.password?askPassword(a.code,a.title):joinListed(a.code)
  cell('').append(btn);rows.append(tr)
 }
 $('publicRows').replaceChildren(rows)
}
async function refreshDirectory(){
 if(!pilot||room||!$('finder').open||queueAt!==null)return
 const seq=++roomQueryId,query=codeOf($('roomQuery').value)
 try{
  const result=await rpc('browse',{code:/^N[A-HJ-NP-Z2-9]{15}$/.test(query)?query:''})
  if(seq!==roomQueryId||!pilot||room)return
  networkStatus(result.ping)
  lobbyRows=result.rooms
  if(findTab==='rooms')renderDirectory()
 }catch(e){if(seq===roomQueryId)findNotice(e.message)}
}
$('roomQuery').oninput=()=>{
 renderDirectory();clearTimeout(lookupTimer)
 lookupTimer=setTimeout(refreshDirectory,340)
}
for(const id of ['filterMode','filterMap','filterPing','vacant','unlocked','lobbyOnly'])$(id).onchange=renderDirectory
$('clearFilters').onclick=()=>{
 $('roomQuery').value=''
 for(const id of ['filterMode','filterMap','filterPing'])$(id).selectedIndex=0
 for(const id of ['vacant','unlocked','lobbyOnly'])$(id).checked=false
 renderDirectory();refreshDirectory()
}
$('reloadRooms').onclick=()=>{findNotice();if(!pilot)return $('findLogin').click();refreshDirectory()}
function askPassword(code,title=''){
 passCode=code
 $('unlockTitle').textContent=title||format(code)
 $('roomPassword').value=$('unlockNote').textContent=''
 show('unlockRoom');$('roomPassword').focus()
}
async function joinListed(code,password){
 if(starting||room||!pilot)return
 starting=true;sound();findNotice();$('unlockJoin').disabled=true
 try{await cloudJoin('guest',code,{password})}
 catch(e){
  if($('unlockRoom').open)$('unlockNote').textContent=e.message
  else findNotice(e.message)
  refreshDirectory()
 }finally{starting=false;$('unlockJoin').disabled=false}
}
$('roomPassword').onkeydown=e=>{if(e.key==='Enter')$('unlockJoin').click()}
$('unlockJoin').onclick=()=>{
 if(!$('roomPassword').value){$('unlockNote').textContent='Введи пароль';return}
 joinListed(passCode,$('roomPassword').value)
}
$('unlockRoom').addEventListener('close',()=>{$('roomPassword').value='';passCode=''})
function openCreator(){
 if(!pilot)return $('findLogin').click()
 if(room||starting||queueAt!==null)return
 $('createTitle').value='Отряд '+nick
 $('createNote').textContent=$('createPassword').value=''
 $('createMap').value=$('soloMap').value
 $('createMode').replaceChildren(...Array.from($('mode').options,o=>new Option(o.text,o.value)))
 $('createMode').value=$('mode').value
 $('createAccess').value='public';$('createAccess').onchange()
 show('creator')
}
$('openCreate').onclick=openCreator
$('createAccess').onchange=()=>{
 const access=$('createAccess').value
 $('createPassword').hidden=access==='public'
 if(access==='public')$('createPassword').value=''
 $('accessInfo').textContent=({public:'Комната видна всем. Вход без пароля.',protected:'Комната видна в списке. Для входа нужен пароль.',private:'В общем списке комнаты нет. Передай друзьям код и пароль.'})[access]
}
$('creator').addEventListener('close',()=>{$('createPassword').value=''})
$('createRoom').onclick=async()=>{
 if(!pilot||room||starting)return
 const access=$('createAccess').value,title=$('createTitle').value.trim(),password=$('createPassword').value
 if(title.length<2){$('createNote').textContent='Укажи название сервера';return}
 if(access!=='public'&&password.trim().length<4){$('createNote').textContent='Пароль от 4 символов';return}
 sound();starting=true;$('createRoom').disabled=true;$('createNote').textContent='Создаём комнату…'
 try{
  const map=$('createMap').value,mode=$('createMode').value
  await cloudJoin('host','',{access,title,password,map,mode})
  $('soloMap').value=map;$('soloMap').onchange();selectMode(mode)
 }catch(e){$('createNote').textContent=e.message}
 finally{starting=false;$('createRoom').disabled=false}
}



// Preview models share the geometry and materials used in matches. No continuous render loop.
{
 const canvas=$('previewCanvas'),panel=$('wardrobe'),weapons=$('model34'),root=new T.Group()
 const studio=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,.01,30),agents=[]
 let renderer,agent=true,choice=0,yaw,pitch,scale,size,drag,busy=false
 const current=()=>agent?skin:finishes[weapons.selectedIndex]
 const wear=$('styleQuality')
 const code=(i,q)=>(agent?'agent':'finish')+'-'+i+'-q'+q
 const owned=(i,q)=>i===0||!!pilot?.inventory?.variants?.includes(code(i,q))
 const unlocked=i=>owned(i,Number(wear.value))
 const equipped=()=>agent?(pilot?.agentQuality??4):(pilot?.finishQuality?.[weapons.selectedIndex]??4)
 const selected=()=>current()===choice&&(!choice||equipped()===Number(wear.value))
 function access(){
  const allowed=unlocked(choice)
  $('equip34').disabled=!allowed||selected()||busy
  $('equip34').textContent=!allowed?'Закрыто':selected()?'Выбрано':'Применить'
  $('shop34').hidden=allowed||!pilot?.store
  $('wardrobeMessage').textContent=allowed?(selected()?'Выбрано · ':'Сейчас · ')+label(current()):
   !pilot||pilot.guest?'Предпросмотр. Для покупки нужен аккаунт Firebase.':pilot.store?'Доступно в магазине':'Предпросмотр. Магазин пока отключён.'
 }
 $('shop34').onclick=()=>copyShop(code(choice,Number(wear.value)))
 const label=i=>agent?skins[i]:gunFinishes[i].name
 const light=(color,power,x,y,z)=>{
  const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);studio.add(l)
 }
 studio.add(root,new T.HemisphereLight(0xdbf8ff,0xa0bdd7,1.3))
 light(0xffeed9,2,4,5,4);light(0x61dfff,3,-4,2,-3)
 lens.position.z=8
 weapons.replaceChildren(...guns.map((g,i)=>new Option(g.name,i)))
 function draw(){
  if(!panel.open||!size)return
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  if(!renderer){
   renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
   renderer.setPixelRatio(Math.min(1.7,devicePixelRatio))
  }
  renderer.setSize(w,h,false)
  const aspect=w/h,span=.66*Math.max(size.y,size.x/aspect,size.z/aspect)/scale
  lens.left=-span*aspect;lens.right=span*aspect;lens.top=span;lens.bottom=-span;lens.updateProjectionMatrix()
  root.rotation.set(pitch,yaw,0)
  renderer.render(studio,lens)
 }
 function viewDefault(){yaw=agent?Math.PI-.42:Math.PI*.56;pitch=.12;scale=1;draw()}
 function select(i,keep=false){
  const q=keep?Number(wear.value):i===current()?equipped():[4,3,2,1,0].find(v=>owned(i,v))??4
  wear.replaceChildren(...qualityNames.map((name,j)=>new Option((owned(i,j)?'':'🔒 ')+name,j)))
  wear.value=String(q);wear.hidden=i===0
  choice=i
  root.clear()
  if(agent){
   const idx=i*5+q
   if(!agents[idx]){
    const suit=trooper(0,i,-1,new T.Group(),q)
    suit.footprint.visible=suit.guard.visible=suit.flare.visible=suit.gun.visible=false
    suit.arms.forEach(a=>a.rotation.x=.22)
    suit.root.position.y=-1.05
    agents[idx]=suit.root
   }
   root.add(agents[idx]);size=new T.Vector3(1.22,2.1,1)
  }else{
   const model=gunModel(weapons.selectedIndex,i,q).clone()
   model.visible=true
   const box=new T.Box3().setFromObject(model)
   model.position.sub(box.getCenter(new T.Vector3()))
   size=box.getSize(new T.Vector3())
   root.add(model)
  }
  Array.from($('variants').children).forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)))
  $('previewName').textContent=label(i)
  Array.from($('variants').children).forEach((el,j)=>{el.lastChild.textContent=([0,1,2,3,4].some(v=>owned(j,v))?'':'🔒 ')+label(j)})
  access()
  draw()
 }
 function tab(isAgent){
  agent=isAgent
  $('agents34').setAttribute('aria-pressed',String(agent))
  $('weapons34').setAttribute('aria-pressed',String(!agent))
  weapons.hidden=agent
  $('variants').replaceChildren()
  ;(agent?agentSuits:gunFinishes).forEach((style,i)=>{
   const b=document.createElement('button'),stripe=document.createElement('i')
   const color=n=>'#'+new T.Color(n).getHexString()
   stripe.style.background='linear-gradient(115deg,'+color(style.metal)+' 0 46%,'+color(style.ivory)+' 46% 70%,'+style.trim+' 70%)'
   b.append(stripe,(unlocked(i)?'':'🔒 ')+label(i));b.onclick=()=>select(i)
   $('variants').append(b)
  })
  viewDefault();select(current())
 }
 wear.onchange=()=>select(choice,true)
 $('equip34').onclick=async()=>{
  if(busy||!unlocked(choice))return
  const weapon=weapons.selectedIndex,index=choice,kind=agent?'agent':'weapon'
  busy=true;$('equip34').disabled=true
  try{
   if(pilot)applyPilot(await rpc('style',{kind,weapon,index,quality:Number(wear.value)}))
   else if(agent){setSkin(index);save('skin',skin)}
   else{finishes[weapon]=index;save('finishes',finishes)}
   if(host){
    const player=players.find(p=>p.id===clientId)
    if(player){player.skin=skin;player.finishes=finishes}
   }else if(room&&!room.managed)sendFrame()
   $('wardrobeMessage').textContent='Сохранено · '+label(current())
  }catch(e){$('wardrobeMessage').textContent=e.message}
  finally{busy=false;access()}
 }
 const resize=n=>{scale=clamp(scale*n,.55,2.4);draw()}
 $('near34').onclick=()=>resize(1.2);$('far34').onclick=()=>resize(1/1.2)
 $('home34').onclick=viewDefault
 canvas.onwheel=e=>{e.preventDefault();resize(e.deltaY<0?1.12:.9)}
 canvas.onpointerdown=e=>{drag=e;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{
  if(drag?.pointerId!==e.pointerId)return
  yaw+=(e.clientX-drag.clientX)*.013;pitch=clamp(pitch+(e.clientY-drag.clientY)*.011,-1.4,1.4)
  drag=e;draw()
 }
 canvas.onlostpointercapture=()=>drag=null
 new ResizeObserver(draw).observe(canvas)
 $('agents34').onclick=()=>tab(true);$('weapons34').onclick=weapons.onchange=()=>tab(false)
 window.addEventListener('nadir:inventory',()=>{if(panel.open){const old=choice;tab(agent);select(old)}})
 $('skin').onclick=$('accountStyle').onclick=$('bagStyle').onclick=()=>{
  show('wardrobe');weapons.selectedIndex=me?.gun??0;tab(!$('bag').open)
 }
}


// Spatial interface. Actions go through the same buttons, validation and RPCs as the screen client.
const xrDialogs=[]
function makeXRPanel(parent){
 const surface=document.createElement('canvas'),ctx=surface.getContext('2d')
 surface.width=1280;surface.height=864
 const map=new T.CanvasTexture(surface);map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter
 const anchor=group(parent),panel=new T.Mesh(new T.PlaneGeometry(1.64,1.107),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,depthTest:false,fog:false}))
 anchor.add(panel);anchor.visible=false;panel.renderOrder=990
 panel.position.set(0,-.055,-1.34)
 const pointer=new T.Raycaster(),forward=new T.Vector3(),start=new T.Vector3(),q=new T.Quaternion()
 let numberDraft='',links=[],page=0,mode='',picker=null,field=null,latin=true,upper=false,dirty=true,last='',next=0,screen=null
 let preview=null,previewKey=''
 const pages={account:'Профиль',staff:'Управление',settings:'Настройки',finder:'Подбор и серверы',wardrobe:'Инвентарь',readyMatch:'Игра найдена',bag:'Рюкзак',room:'Лобби',chat:'Чат',social:'Друзья',creator:'Создать сервер',labPanel:'Тестовые фишки',unlockRoom:'Пароль комнаты',menu:'Главное меню',pause:'Быстрые действия',dead:'Выбыл из боя',over:'Итоги матча',help:'Управление в VR',drop:'Высадка'}
 const titles={mode:'Режим',soloMap:'Карта',roomMode:'Режим',preset:'Графика',model34:'Модель',pointX:'X',pointZ:'Z',roof:'На крыше',authLink:'Ссылка',permit:'Доступ',allow:'Вход друзьям',far34:'Отдалить',home34:'Сбросить вид',near34:'Приблизить',intro:'Высадка'}
 const cleanText=s=>String(s||'').replace(/\s+/g,' ').trim()
 const entry=(name,fn,muted=false,hot=false)=>({name:cleanText(name),fn,muted,hot})
 const top=()=>xrDialogs.filter(d=>d.open).at(-1)||[...document.querySelectorAll('dialog[open]')].at(-1)
 function context(){
  const dialog=top()
  if(dialog)return dialog.id
  if(!state)return mode==='help'?'help':'menu'
  if(state.winner)return 'over'
  if(me&&!me.hp&&!mode)return 'dead'
  if(state.phase==='lobby')return 'room'
  if(dropUntil>performance.now())return 'drop'
  return mode
 }
 function reset(){page=0;picker=field=null;dirty=true}
 function open(nextMode='pause'){mode=nextMode;reset();screen=null;resetKeys()}
 function back(){
  if(field||picker){field=picker=null;dirty=true;return}
  const d=top()
  if(d){
   if(d.id==='room'&&state?.phase==='lobby'||d.id==='readyMatch')return
   const close=[...d.querySelectorAll('button[data-close],#finderBack,#return,#cancelLayout')].find(b=>!b.hidden)
   if(close)close.click();else d.close()
  }else if(mode)open('')
 }
 function choose(el){
  if(el.tagName==='SELECT'||el.type==='range'){picker=el;field=null;page=0}
  else if(el.tagName==='INPUT'&&!['checkbox','radio','button'].includes(el.type)){
   if(el.readOnly){copy(el.value);return}
   field=el;numberDraft=el.type==='number'?el.value:'';picker=null;latin=true;upper=false
  }else el.click()
  dirty=true
 }
 function describe(el){
  const label=el.closest('label')
  const title=titles[el.id]||el.getAttribute('aria-label')||el.placeholder||cleanText(label?.firstChild?.textContent)||el.id
  if(el.tagName==='SELECT')return title+'  ·  '+(el.selectedOptions[0]?.textContent||'—')
  if(el.tagName==='INPUT'){
   if(el.type==='checkbox'||el.type==='radio')return (el.checked?'✓  ':'○  ')+(titles[el.id]||label?.textContent||title)
   if(el.type==='password')return title+'  '+('•'.repeat(Math.min(el.value.length,16)))
   return title+(el.value?'  ·  '+el.value:'')
  }
  if(el.closest('#pilotList')&&['Перенести','Отключить'].includes(el.textContent))return el.textContent+' · '+el.parentElement.firstChild.textContent.split(' · ')[0]
  if(el.closest('tr'))return [...el.closest('tr').cells].map(c=>c.textContent).join(' · ')
  if(el.closest('#faces'))return el.firstChild.alt
  return titles[el.id]||el.innerText||el.textContent||title
 }
 function rows(id){
  if(picker){
   const el=picker
   function set(value){el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));reset()}
   if(el.tagName==='SELECT')return [...el.options].map(opt=>entry(opt.textContent,()=>set(opt.value),opt.disabled,opt.selected))
   const min=+el.min,max=+el.max,step=+el.step||1
   return Array.from({length:1+Math.floor((max-min)/step)},(_,i)=>entry(String(min+i*step),()=>set(min+i*step),false,+el.value===min+i*step))
  }
  const action=(title,fn)=>entry(title,()=>{open('');fn()})
  if(id==='pause')return [
   action('Вернуться в бой',()=>{}),action('Рюкзак и оружие',openBag),action('Лобби',openLobby),action('Настройки',openGraphics),
   action('Взять предмет',()=>collect()),action('Гарпун',grapple),action('Присесть / встать',duck),action('Сменить оружие',()=>switchWeapon()),
   ...(solo?[]:[action('Чат',chat),action('Микрофон',toggleMic)]),...(isDeveloper()||pilot?.role==='admin'?[action('Панель',()=>openStaff('testing'))]:[]),
   entry('Схема управления',()=>open('help')),action('Выйти из VR',()=>renderer.xr.getSession()?.end())]
  if(id==='drop')return [entry('К началу боя · '+Math.ceil((dropUntil-performance.now())/1000)+' с',null),entry('Пропустить высадку',()=>$('skip').click())]
  if(id==='dead')return [entry($('respawn').textContent||'Ожидание возрождения',null),entry('Лобби',openLobby)]
  if(id==='over')return [entry($('end').firstChild?.textContent,null),entry('Открыть лобби',openLobby),entry('В главное меню',()=>leaveGame())]
  if(id==='help')return [
   'Левый стик — идти. Нажатие — рывок.','Правый стик — поворот. Нажатие — прыжок.',
   'Правый курок — огонь. B — сменить оружие.','Левый хват под стволом — удерживать двумя руками.',
   'A — сброс магазина. Возьми новый левым хватом у левого бедра.','Поднеси к гнезду. Отпусти хват, возьмись за затвор и потяни.',
   'Правый хват у бедра — пистолет, у груди — основное оружие.','Справа на поясе — нож. Слева на груди — граната, курок бросает.',
   'X — подобрать. Y — меню. Оба курка работают с панелью.','В меню нажми правый стик, чтобы вернуть панель перед собой.'
  ].map(s=>entry(s,null)).concat(entry('Назад',()=>open(state?'pause':'')))
  const root=$(id),items=[]
  if(id==='settings')items.push(entry('Выйти из VR',()=>renderer.xr.getSession()?.end()))
  if(!root)return items
  if(id==='menu')items.push(entry('Схема управления',()=>open('help')),entry('Выйти из VR',()=>renderer.xr.getSession()?.end()))
  const selector='button,input,select,summary,p,#pilotName,#rank,#records,#roster,#history,#offerName,#offerStatus,#offerNetwork,#searchTime,#waitingDetails,#findNetwork,#counts,#foundName,#summarySearch,#roomCount,#playerInfo,#contacts .row>span,#stored,#staffNotice,#authMsg,#foundInfo,#balance,#playerId,#foundStats,#offerCountdown,#modeInfo,#modeHint'
  for(const el of root.querySelectorAll(selector)){
   if(el.closest('[hidden],#launchMode,#screenRow')||!el.getClientRects().length&&el.type!=='checkbox')continue
   if(el.id==='switchXR'||el.id==='editLayout'||el.id==='customLayout'||el.type==='hidden')continue
   if(el.closest('details:not([open])')&&el.tagName!=='SUMMARY')continue
   if(el.matches('button,input,select,summary')){
    const name=describe(el)
    if(!name)continue
    items.push(entry(name,()=>choose(el),el.disabled,el.checked||el.classList.contains('prime')||el.getAttribute('aria-pressed')==='true'))
   }else{
    const s=cleanText(el.innerText||el.textContent)
    if(s)for(let k=0;k<s.length;k+=68)items.push(entry(s.slice(k,k+68),null))
   }
  }
  return items
 }
 function rect(x,y,w,h,r,fill){
  ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
 }
 function textAt(s,x,y,size,color,width,center=false){
  ctx.textBaseline='middle';ctx.textAlign=center?'center':'left';ctx.fillStyle=color
  ctx.font='600 '+size+'px Arial,sans-serif'
  ctx.fillText(s,x,y,width)
 }
 function box(x,y,w,h,item){
  const active=item.fn&&!item.muted
  rect(x,y,w,h,13,item.hot?'#174b55':active?'#18324b':'#102237')
  if(item.hot)rect(x+1,y+10,5,h-20,2,'#60ffe4')
  const tint=item.muted?'#7790a3':item.hot?'#82fff0':active?'#f2f7fa':'#adc6d6'
  const s=item.name
  if(s.length>31&&w>440){
   const cut=s.lastIndexOf(' ',34),i=cut>12?cut:31
   textAt(s.slice(0,i),x+18,y+h*.34,25,tint,w-36);textAt(s.slice(i).trim(),x+18,y+h*.69,24,tint,w-36)
  }else textAt(s,x+w/2,y+h/2,29,tint,w-22,true)
  if(active)links.push({x,y,w,h,click:item.fn,name:item.name})
 }
 function keys(){
  const numeric=field.type==='number'
  const value=numeric?numberDraft:field.type==='password'?'•'.repeat(field.value.length):field.value
  textAt((field.placeholder||field.id)+'   '+value.slice(-42),48,160,36,'white',1180)
  const lines=latin?['1234567890','qwertyuiop','asdfghjkl','zxcvbnm']:['1234567890','йцукенгшщзхъ','фывапролджэ','ячсмитьбю']
  lines.push('@.-_:/?!#+%&=')
  function change(c){
   if(numeric){
    const text=c===null?numberDraft.slice(0,-1):numberDraft+c
    if(!/^-?\d{0,8}(\.\d{0,3})?$/.test(text))return
    numberDraft=text;field.value=text
   }else if(c===null)field.value=field.value.slice(0,-1)
   else if(field.maxLength<0||field.value.length<field.maxLength)field.value+=c
   field.dispatchEvent(new Event('input',{bubbles:true}));dirty=true
  }
  lines.forEach((s,i)=>[...s].forEach((ch,j)=>{
   const w=1200/s.length,c=upper?ch.toUpperCase():ch
   box(40+j*w,217+i*96,w-7,84,entry(c,()=>change(c)))
  }))
  const bottom=[entry(latin?'РУС':'ABC',()=>latin=!latin),entry('⇧',()=>upper=!upper,false,upper),entry('Пробел',()=>change(' ')),entry('⌫',()=>change(null)),entry('Готово',()=>{field=null},false,true)]
  bottom.forEach((item,i)=>box(40+240*i,731,232,88,item))
 }
 function showPreview(id,dt,spin){
  if(id!=='wardrobe'){if(preview)preview.visible=false;return}
  const name=$('previewName').textContent,agent=$('agents34').getAttribute('aria-pressed')==='true'
  const i=$('model34').selectedIndex,q=Number($('styleQuality').value),key=name+i+':'+q
  if(key!==previewKey){
   if(preview)anchor.remove(preview)
   preview=group(anchor,1.04,-.04,-1.39)
   if(agent){
    const suit=trooper(0,skins.indexOf(name),-1,preview,q)
    suit.gun.visible=suit.flare.visible=suit.guard.visible=suit.footprint.visible=false
    suit.root.position.y=-1.05;preview.rotation.y=Math.PI-.4;preview.scale.setScalar(.32)
   }else{
    const gun=gunModel(i,gunFinishes.findIndex(s=>s.name===name),q).clone()
    const bounds=new T.Box3().setFromObject(gun)
    gun.position.sub(bounds.getCenter(new T.Vector3()));gun.visible=true;preview.add(gun)
    preview.scale.setScalar(.52/Math.max(.4,bounds.getSize(new T.Vector3()).z));preview.rotation.y=1.75
   }
   previewKey=key
  }
  preview.visible=true;preview.rotation.y+=dt*(Math.abs(spin)>.12?spin*3:.32)
 }
 function update(id,heading,t,dt,spin){
  anchor.visible=!!id
  if(screen!==id){screen=id;reset();anchor.rotation.y=-heading}
  if(!id)return
  showPreview(id,dt,spin)
  if(t<next&&!dirty)return
  next=t+180
  const items=field?[]:rows(id)
  page=clamp(page,0,Math.max(0,Math.ceil(items.length/12)-1))
  const key=JSON.stringify([id,!!field,!!picker,page,items.map(r=>[r.name,r.muted,r.hot])])
  if(!dirty&&key===last&&!['staff','finder','social','bag','wardrobe','account'].includes(id))return
  last=key;dirty=false;links=[]
  ctx.clearRect(0,0,surface.width,surface.height)
  rect(0,0,1280,864,38,'#45717d');rect(3,3,1274,858,36,'#081728')
  rect(38,37,8,50,3,'#ff7749');textAt('НАДИР',64,63,38,'#f3f5ff',190)
  textAt(picker?'Выбор параметра':pages[id]||'Управление',255,63,33,'#70f5e1',750)
  if(field||picker||id!=='menu'&&id!=='readyMatch'&&id!=='over'&&id!=='drop'&&id!=='dead'&&!(id==='room'&&state?.phase==='lobby'))
   box(1054,26,186,72,entry('Назад',back))
  if(field)keys()
  else{
   items.slice(page*12,page*12+12).forEach((r,i)=>box(40+i%2*604,119+Math.floor(i/2)*103,590,92,r))
   if(page)box(40,755,202,78,entry('‹  Ранее',()=>page--))
   if(items.length>(page+1)*12)box(1038,755,202,78,entry('Далее  ›',()=>page++,false,true))
   const footer=!$('notice').hidden?$('notice').textContent:id==='wardrobe'?'Правый стик вращает модель':id==='menu'?'Наведи луч и нажми курок':$('fps').textContent
   textAt((page+1)+' / '+Math.max(1,Math.ceil(items.length/12))+'    ·    '+footer,640,795,25,'#adc7d9',760,true)
  }
  map.needsUpdate=true
 }
 function aim(ray,pressed){
  if(!anchor.visible||!ray.visible)return null
  ray.getWorldPosition(start);ray.getWorldQuaternion(q)
  pointer.set(start,forward.set(0,0,-1).applyQuaternion(q))
  const hit=pointer.intersectObject(panel,false)[0]
  if(!hit)return null
  const x=hit.uv.x*1280,y=(1-hit.uv.y)*864
  const link=links.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)
  if(link&&pressed){link.click();dirty=true}
  return {distance:hit.distance,active:!!link}
 }
 return {anchor,open,back,context,update,aim,recenter(yaw){anchor.rotation.y=-yaw},reset(){mode='';screen=null;reset()}}
}


// The OpenXR/WebXR head pose lives in a reference space separate from the authoritative avatar.
// A distant pilot keeps team colours and weapon silhouette without drawing every limb twice per eye.
const xrDistantModels=new Map()
function detailPilot(g,p){
 const simple=xrActive&&distance(view,p)>24
 if(!simple&&!g.lod)return
 if(simple&&!g.lod){
  const key=p.skin+':'+p.team
  if(!xrDistantModels.has(key)){
   const template=new T.Group(),suit=agentSuits[validSkin(p.skin)],tint=squads[p.team]?.armor??suit.accent
   part(template,0,1.19,0,.68,.78,.42,tint,rockGeo)
   part(template,0,1.77,0,.53,.55,.49,suit.ivory,rockGeo)
   part(template,0,1.79,-.245,.4,.118,.043,suit.trim)
   for(const sign of [-1,1]){
    part(template,.37*sign,1.31,-.13,.218,.36,.53,suit.metal,rockGeo)
    part(template,.19*sign,.44,0,.25,.88,.32,suit.dark)
   }
   part(template,.145,1.34,-.6,.165,.18,.88,suit.metal)
   mergeParts(template)
   xrDistantModels.set(key,template)
  }
  g.lod=xrDistantModels.get(key).clone();g.root.add(g.lod)
 }
 g.body.visible=!simple;g.lod.visible=simple
 g.lod.scale.y=1-(p.crouch?.22:0)
 if(g.tracking&&simple)g.tracking.visible=false
}
function poseRemote(g,p,dt){
 detailPilot(g,p)
 if(!g.body.visible)return
 const v=trackedPose(p.vr)
 if(!v){
  if(g.tracking?.visible||g.wasTracking){
   g.wasTracking=false
   g.tracking.visible=false;g.arms.forEach(a=>a.visible=true)
   g.gun.position.set(.15,1.31,-.42);g.gun.rotation.x=g.gun.rotation.z=g.head.rotation.z=g.head.rotation.y=0
   g.gun.scale.setScalar(1);g.flare.position.set(0,1.34,-.52-barrels[p.gun])
  }
  return
 }
 if(!g.tracking){
  const tracking=g.tracking=group(g.root)
  tracking.limbs=[-1,1].map(side=>({
   side,shoulder:new T.Vector3(side*.37,1.44,0),hand:part(tracking,0,0,0,.15,.15,.17,dark,roundGeo),
   upper:part(tracking,0,0,0,.19,.19,.4,metal,roundGeo),fore:part(tracking,0,0,0,.16,.17,.4,ivory,roundGeo)
  }))
 }
 g.wasTracking=true;g.tracking.visible=true;g.arms.forEach(a=>a.visible=false)
 g.head.rotation.x=v[7];g.root.rotation.y=-v[6]
 const inv=new T.Quaternion().setFromAxisAngle(T.Object3D.DEFAULT_UP,v[6]),right=new T.Vector3(v[0],v[1],v[2]).applyQuaternion(inv)
 g.gun.scale.setScalar(.68);g.gun.position.copy(right);g.gun.position.y-=g.body.position.y
 g.gun.rotation.set(p.pitch,v[6]-p.a,v[8],'YXZ')
 g.flare.position.set(0,0,-.68*(barrels[p.gun]+.16)).applyQuaternion(g.gun.quaternion).add(g.gun.position)
 function segment(obj,a,b){
  obj.position.copy(a).lerp(b,.5);obj.scale.z=a.distanceTo(b)+.085
  obj.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3().subVectors(b,a).normalize())
 }
 for(const arm of g.tracking.limbs){
  const s=arm.shoulder;s.y=1.44+g.body.position.y
  const h=arm.hand.position
  if(arm.side>0)h.set(0,-.07,.04).applyQuaternion(g.gun.quaternion).add(right)
  else h.set(v[3],v[4],v[5]).applyQuaternion(inv)
  const elbow=s.clone().lerp(h,.48);elbow.x+=arm.side*.11;elbow.y-=Math.sqrt(Math.max(.01,.17-s.distanceToSquared(h)*.25))
  segment(arm.upper,s,elbow);segment(arm.fore,elbow,h)
 }
}
function vrGearSlot(point,h){
 const sites=[['pistol',.27,h-.72,0],['primary',.15,h-.32,-.21],['primary',.21,h-.13,.15],['knife',.15,h-.6,-.26],['grenade',-.17,h-.34,-.21],['magazine',-.24,h-.64,-.13]]
 let nearest='',distance=.205
 for(const  [name,x,y,z] of sites){
  const d=Math.hypot(point.x-x,point.y-y,point.z-z)
  if(d<distance){nearest=name;distance=d}
 }
 return nearest
}
function xrTurnStep(axis,snap,locked,dt){
 if(!snap)return [Math.abs(axis)>.16?axis*dt*1.94:0,false]
 if(Math.abs(axis)<.35)return [0,false]
 if(Math.abs(axis)>.72&&!locked)return [Math.sign(axis)*snap*Math.PI/180,true]
 return [0,locked]
}
const vr=(()=>{
 const V=T.Vector3,Q=T.Quaternion,up=new V(0,1,0)
 const base=group(scene),space=group(base),hud=group(base),body=group(base)
 base.visible=false
 const ui=makeXRPanel(hud)
 const head=new V(),prior=new V(),yawQ=new Q(),headQ=new Q(),gunQ=new Q(),delta=new V(),tmp=new V(),tmp2=new V(),rot=new T.Euler(0,0,0,'YXZ')
 const weaponRoot=group(base),gunOffset=group(weaponRoot),weaponCache=new Map()
 weaponRoot.scale.setScalar(.68)
 const flare=glow(weaponRoot,0,0,-1,.78,0xff9836)
 const optic=group(weaponRoot)
 const dot=part(optic,0,0,0,.009,.009,.009,'#ff5538',roundGeo)
 const halo=part(optic,0,0,0,.052,.052,1,'#ff8164',new T.RingGeometry(.45,.5,20))
 const bolt=part(weaponRoot,.093,.076,-.086,.072,.044,.135,'#96ffd7')
 const createMag=parent=>{
  const g=group(parent)
  part(g,0,0,0,.109,.254,.155,0x243447)
  part(g,0,-.112,0,.119,.052,.164,0xc0e2e4)
  part(g,0,.06,0,.113,.025,.16,cyan)
  mergeParts(g);return g
 }
 const attached=createMag(weaponRoot),held=createMag(base),discard=createMag(base)
 held.scale.setScalar(.68);discard.scale.setScalar(.68)
 const spark=part(base,0,0,0,.094,.114,.094,0xd66c36,rockGeo)
 const dots=[]
 for(const  [name,x,y,z,c] of [['pistol',.27,-.72,0,metal],['primary',.15,-.32,-.21,metal],['knife',.15,-.60,-.26,ivory],['grenade',-.17,-.34,-.21,0xe4723b],['magazine',-.24,-.64,-.13,dark]]){
  const g=group(body,x,y,z)
  const sphere=name==='grenade',clip=name==='magazine'
  part(g,0,0,0,.109,sphere?.115:.147,.09,c,sphere?rockGeo:cube)
  part(g,0,.046,0,.114,.018,.095,clip?amber:cyan)
  if(name==='pistol'||name==='knife')part(g,0,.085,.023,.078,.115,.068,dark).rotation.x=.48
  if(name==='primary')part(g,0,0,0,.216,.072,.068,0x3e5966)
  mergeParts(g);dots.push({name,g})
 }
 function controller(side){
  const hand=group(base),ray=group(base),sign=side==='right'?1:-1
  const glove=group(hand)
  part(glove,0,0,0,.093,.105,.147,0x182940,roundGeo)
  part(glove,sign*.028,.012,.014,.066,.071,.104,0x64798b,rockGeo)
  part(glove,-sign*.041,.016,-.016,.043,.044,.098,0x344c60,roundGeo).rotation.y=sign*.41
  for(let i=0;i<4;i++)part(glove,-sign*.02,.032-i*.023,-.053,.074,.026,.057,0x314d64,roundGeo)
  part(glove,0,.007,.084,.093,.099,.085,0x30445b,tube).rotation.x=Math.PI/2
  part(glove,0,.007,.056,.098,.101,.017,cyan,tube).rotation.x=Math.PI/2
  mergeParts(glove)
  const line=part(ray,0,0,-.5,.002,.002,1,side==='right'?'#ff8b4e':'#64fff5')
  const point=part(ray,0,0,-1,.018,.018,.018,'#f2ffff',roundGeo)
  for(const a of [line,point]){
   a.material=a.material.clone();a.material.transparent=true;a.material.depthTest=false;a.material.depthWrite=false;a.renderOrder=998
  }
  return {hand,ray,line,point,side,down:[],tap:[],x:0,y:0}
 }
 const L=controller('left'),R=controller('right')
 const watchCanvas=document.createElement('canvas')
 watchCanvas.width=576;watchCanvas.height=304
 const watchMap=new T.CanvasTexture(watchCanvas);watchMap.colorSpace=T.SRGBColorSpace;watchMap.generateMipmaps=false;watchMap.minFilter=T.LinearFilter
 const display=new T.Mesh(new T.PlaneGeometry(.148,.078),new T.MeshBasicMaterial({map:watchMap,fog:false}))
 const watch=group(L.hand,0,.061,.099);watch.add(display);display.position.z=.006
 part(watch,0,0,-.009,.161,.09,.019,0x0b1621)
 watch.rotation.x=-.89
 const paintWatch=watchCanvas.getContext('2d')
 let lastWatch=0,clockStart=0,hint='',hintEnd=0
 function message(s){hint=s;hintEnd=performance.now()+2000;lastWatch=0}
 function updateWatch(t){
  if(t-lastWatch<100||!me||!watch.visible)return
  lastWatch=t
  const c=paintWatch
  const elapsed=state.elapsed??Math.max(0,Math.floor((t-clockStart)/1000))
  const time=String(Math.floor(elapsed/60)).padStart(2,'0')+':'+String(elapsed%60).padStart(2,'0')
  c.fillStyle='#061522';c.fillRect(0,0,576,304)
  c.fillStyle='#174255';c.fillRect(0,0,576,54)
  c.fillStyle='#d3ffff';c.font='bold 34px Arial';c.fillText('НАДИР  /  '+time,16,39)
  c.fillStyle='#ffae72';c.fillText(me.points+'   ·   '+$('fps').textContent,320,39,240)
  c.font='bold 42px Arial'
  for(const  [n,title,value,color] of [[0,'HP',me.hp,'#7affc4'],[1,'БР',me.armor,'#7adaff'],[2,'БК',me.ammo+' / '+(me.infinite||me.gun===backup||state.mode==='race'?'∞':me.reserve[me.gun]),'#ffae6f']]){
   const y=103+n*60
   c.fillStyle=color;c.fillText(title,16,y);c.fillText(value,101,y,195)
  }
  c.drawImage($('radar'),313,50,239,239)
  c.fillStyle='#e2ffff';c.font='bold 29px Arial'
  const note=me.load?'Перезарядка':stage===1?(holding?'Вставь магазин':'Хват · левый пояс'):stage===2?'Хват · потяни затвор':stage===3?'Затвор':!me.ammo&&!guns[me.gun].melee?'A · снять магазин':$('lootName').hidden?guns[me.gun].name:'X · '+$('lootName').textContent.replace('E · ','')
  c.fillText(t<hintEnd?hint:note,16,282,360);watchMap.needsUpdate=true
 }
 let session=null,yaw=0,locked=false,spawnKey='',height=1.62,physicalDuck=false,steady=false,grenade=false,stage=0,holding=false,pulling=false,pullAt=0,release=false
 let block=true,weaponKey='',dropTime=-9999,tracked=false,lastShot=-1,needOrigin=true,active=false
 function pulse(h,power=.35){try{h.source?.gamepad?.hapticActuators?.[0]?.pulse(power,45)?.catch(()=>{})}catch{}}
 function clearGun(){
  stage=0;holding=pulling=steady=release=grenade=false
  attached.visible=held.visible=discard.visible=spark.visible=false
  dropTime=-9999;bolt.position.z=-.086
 }
 function setGun(){
  const key=me.gun+':'+me.finish+':'+me.fq
  if(weaponKey===key)return
  if(weaponKey.split(':')[0]!==String(me.gun))clearGun()
  weaponKey=key
  if(!weaponCache.has(key)){
   const model=new T.Group()
   weapon(model,me.gun,validFinish(me.finish),true);applyWear(model,me.fq)
   weaponCache.set(key,model)
  }
  gunOffset.clear();gunOffset.add(weaponCache.get(key))
  const small=barrels[me.gun]<.6
  attached.position.set(0,small?-.16:-.15,small?.022:-.21)
  attached.rotation.x=small?-.25:.22
  attached.scale.setScalar(small?.65:1)
  bolt.position.x=small?.069:.095
  flare.position.z=-barrels[me.gun]-.18
  const s=sights[me.gun]
  optic.visible=!!s&&s.kind!=='iron'
  if(optic.visible)optic.position.set(0,s.axis,s.kind==='scope'?-.36:s.rear-.026)
 }
 function place(node,pose){
  const p=pose.transform.position,o=pose.transform.orientation
  node.position.set(p.x,p.y,p.z).sub(head).applyQuaternion(yawQ)
  node.position.y+=height
  node.quaternion.set(o.x,o.y,o.z,o.w).premultiply(yawQ)
 }
 function readController(h,frame,reference){
  const s=h.source
  const ray=s&&frame.getPose(s.targetRaySpace,reference)
  const grip=s?.gripSpace&&frame.getPose(s.gripSpace,reference)
  h.ray.visible=h.hand.visible=!!(ray&&s.gamepad)
  if(h.hand.visible){place(h.hand,grip||ray);place(h.ray,ray)}
  const gamepad=h.hand.visible?s.gamepad:null
  for(let i=0;i<7;i++){
   const pressed=!!gamepad?.buttons[i]?.pressed||gamepad?.buttons[i]?.value>.67
   h.tap[i]=pressed&&!h.down[i];h.down[i]=!!pressed
  }
  const axes=gamepad?.axes
  const axis=i=>Math.abs(axes?.[i])>.15?axes[i]:0
  h.x=axis(axes?.length>=4?2:0);h.y=axis(axes?.length>=4?3:1)
 }
 function zone(hand){return vrGearSlot(tmp.copy(hand.position).applyAxisAngle(up,xrHeading),height)}
 function selectSlot(name){
  if(name==='grenade'){
   if(!me.items[3]||state.mode==='race'||stage){message('Нет гранат');return}
   grenade=!grenade;pulse(R);return
  }
  const sidearm=i=>i===backup||i===6||i===7
  const list=me.owned.filter(i=>name==='knife'?guns[i].melee:name==='pistol'?sidearm(i):name==='primary'?!guns[i].melee&&!sidearm(i):false)
  if(!list.length){if(name)message('Слот пуст');return}
  grenade=false
  const i=list[(list.indexOf(me.gun)+1)%list.length]
  equip(i);message(guns[i].name);pulse(R)
 }
 function physicalReload(now){
  const g=guns[me.gun],small=barrels[me.gun]<.6
  if(g.melee||grenade){magGuide.visible=attached.visible=held.visible=bolt.visible=false;return}
  if(me.load)stage=0
  if(stage===2&&me.magStep===0&&!me.load){stage=1;pulling=holding=false}
  if(stage===3&&me.magStep===0)stage=0
  if(!stage&&me.magStep&&!me.load)stage=me.magStep
  if(R.tap[4]&&!stage&&!me.load){
   if(me.ammo===g.mag)message('Магазин полон')
   else if(!me.reserve[me.gun]&&me.gun!==backup&&state.mode!=='race')message('Нужны патроны')
   else{
    stage=1;dropTime=now;steady=false;pulse(R)
    discard.position.copy(attached.position).multiplyScalar(.68).applyQuaternion(weaponRoot.quaternion).add(weaponRoot.position)
    discard.quaternion.copy(weaponRoot.quaternion)
   }
  }
  const age=(now-dropTime)/1000
  discard.visible=age<.45
  if(discard.visible){discard.position.y-=Math.max(.001,now-previousFrame)*.001*(.62+age*7);discard.rotateX(.04)}
  const grip=L.hand.visible&&L.down[1]
  const local=tmp2.copy(L.hand.position).sub(weaponRoot.position).applyQuaternion(inverse.copy(weaponRoot.quaternion).invert()).multiplyScalar(1/.68)
  if(stage===1){
   if(grip&&zone(L.hand)==='magazine')holding=true
   if(!grip)holding=false
   if(holding&&me.magStep===1&&local.distanceTo(attached.position)<.191){
    holding=false;stage=2;release=true;pulse(L,.6);pulse(R,.5)
   }
  }
  if(stage===2){
   if(!grip){release=false;pulling=false;bolt.position.z=-.086}
   else if(!release&&!pulling&&local.distanceTo(bolt.position)<.179){pullAt=local.z;pulling=true;pulse(L)}
   if(pulling){
    bolt.position.z=-.086+clamp(local.z-pullAt,0,.132)
    if(me.magStep===2&&local.z-pullAt>.104){
     stage=3;pulling=false;bolt.position.z=-.086;pulse(R,.75);message('Заряжено')
    }
   }
  }
  held.visible=holding&&grip
  if(held.visible){held.position.copy(L.hand.position);held.quaternion.copy(L.hand.quaternion)}
  attached.visible=stage!==1;bolt.visible=true
  bolt.material=stage===2?accentBolt:normalBolt
  magGuide.visible=stage===1
  magGuide.position.copy(attached.position)
 }
 const inverse=new Q(),normalBolt=bolt.material,accentBolt=new T.MeshBasicMaterial({color:0xff9a34})
 const magGuide=part(weaponRoot,0,0,0,.13,.23,.17,'#70ffff')
 magGuide.material=new T.MeshBasicMaterial({color:0x74ffe5,wireframe:true,transparent:true,opacity:.6})
 let previousFrame=0,lastSentStep=0
 function poseWeapon(dt,now,live){
  setGun()
  const origin=weaponRoot.position
  const support=live&&L.hand.visible&&L.down[1]&&!grenade&&!stage&&!guns[me.gun].melee
  const reach=delta.copy(L.hand.position).sub(R.hand.position),length=reach.length()
  tmp.set(0,0,-1).applyQuaternion(R.ray.quaternion)
  const locked=support&&length>.11&&length<.85&&reach.normalize().dot(tmp)>(steady?.38:.70)
  if(locked){
   const target=inverse.setFromUnitVectors(tmp,reach).multiply(R.ray.quaternion)
   if(!steady)pulse(L,.16)
   gunQ.slerp(target,1-Math.exp(-dt*23))
  }else gunQ.copy(R.ray.quaternion)
  steady=locked
  weaponRoot.quaternion.copy(gunQ).multiply(inverse.setFromAxisAngle(new V(1,0,0),kick*(locked?.027:.091)))
  origin.set(0,.073,-.038+kick*(locked?.008:.022)).applyQuaternion(weaponRoot.quaternion).add(R.hand.position)
  rot.setFromQuaternion(weaponRoot.quaternion,'YXZ')
  view.a=-rot.y;view.pitch=clamp(rot.x,-1.3,1.3)
  if(live){
   if(R.tap[1]&&!stage)selectSlot(zone(R.hand))
   if(R.tap[5]){if(grenade)grenade=false;else switchWeapon()}
   if(L.tap[4])collect()
   if(L.tap[3])dash()
   if(R.tap[3])jump()
   if(L.tap[0]&&!steady&&!stage)grapple()
   physicalReload(now)
  }
  const left=L.hand.visible?L.hand.position:tmp.set(-.25,-.53,0).applyAxisAngle(up,-xrHeading).setY(height-.53)
  const pose=[round(origin.x),round(origin.y),round(origin.z),round(left.x),round(left.y),round(left.z),round(xrHeading),round(headPitch),round(rot.z),steady?1:0]
  const valid=trackedPose(pose)
  const canShoot=live&&valid&&!stage&&!me.load&&!block&&Math.abs(rot.x)<=1.30
  if(valid)xrInput={vr:pose,magGun:me.gun,magStep:stage}
  else xrInput=null
  if(valid&&live&&lastSentStep!==stage){lastSentStep=stage;if(!host)sendFrame()}
  firing=false
  if(canShoot&&R.down[0]){
   if(grenade){
    if(R.tap[0]){consume(3);grenade=false;block=true}
   }else if(R.tap[0])shoot()
   else firing=true
  }
  if(me.shot!==lastShot){if(lastShot>=0)pulse(R,steady?.22:.48);lastShot=me.shot}
  weaponRoot.visible=!grenade;flare.visible=visuals.shotFx&&!guns[me.gun].melee&&kick>.32
  spark.visible=grenade;spark.position.copy(R.hand.position)
 }
 let headPitch=0
 function before(frame,dt,t){
  const ref=renderer.xr.getReferenceSpace()
  const viewer=ref&&frame.getViewerPose(ref)
  tracked=!!viewer&&session?.visibilityState!=='hidden'
  if(!tracked){resetKeys();clearGun();xrInput=null;block=true;needOrigin=true;base.visible=false;return}
  base.visible=true
  const v=viewer.transform||viewer.views[0].transform
  const pos=v.position,ori=v.orientation
  head.set(pos.x,pos.y,pos.z);headQ.set(ori.x,ori.y,ori.z,ori.w)
  rot.setFromQuaternion(headQ,'YXZ')
  const rawYaw=-rot.y;headPitch=rot.x
  const key=(state?.round||'menu')+'-'+(me?.life||0)
  active=state?.phase==='battle'&&!!me&&dropUntil<=t
  if(spawnKey!==key||needOrigin){
   if(spawnKey!==key){clearGun();ui.reset();clockStart=t+Math.max(0,dropUntil-t);lastShot=-1}
   yaw=(active||state?.phase==='battle'?view.a:0)-rawYaw
   spawnKey=key;needOrigin=false;prior.copy(head);block=true;locked=false
   restY=pos.y;physicalDuck=false
  }
  let id=ui.context()
  const snap=Number($('xrTurn').value)
  if(!id&&active){
   const step=xrTurnStep(R.x,snap,locked,dt);yaw+=step[0];locked=step[1]
  }
  xrHeading=Math.atan2(Math.sin(rawYaw+yaw),Math.cos(rawYaw+yaw))
  yawQ.setFromAxisAngle(up,-yaw)
  if(!id&&isPlaying()&&!view.hook&&!me.flying){
   delta.copy(head).sub(prior).applyQuaternion(yawQ)
   if(delta.lengthSq()<.09)move(view,delta.x,delta.z)
   if(restY-pos.y>.36&&!physicalDuck){physicalDuck=true;view.crouch=true}
   if(restY-pos.y<.21&&physicalDuck){physicalDuck=false;view.crouch=false}
  }
  prior.copy(head)
  height=1.62+(view.crouch&&!physicalDuck?-duckDepth:clamp(pos.y-restY,-.63,.32))
  hud.position.y=body.position.y=height;body.rotation.y=-xrHeading
  space.quaternion.copy(yawQ);space.position.copy(head).applyQuaternion(yawQ).negate();space.position.y+=height
  L.source=R.source=null
  for(const src of session.inputSources)if(src.targetRayMode==='tracked-pointer'){
   if(src.handedness==='left')L.source=src
   if(src.handedness==='right')R.source=src
  }
  readController(L,frame,ref);readController(R,frame,ref)
  if(L.tap[5]){
   if(id)ui.back();else ui.open()
   id=ui.context();block=true
  }
  if(id&&R.tap[3])ui.recenter(xrHeading)
  ui.update(id,xrHeading,t,dt,R.x)
  const live=active&&!id&&isPlaying()&&session.visibilityState==='visible'
  if(!live||!R.hand.visible)block=true
  else if(!R.down[0])block=false
  joyX=live?L.x:0;joyZ=live?L.y:0;firing=false
  body.visible=watch.visible=active&&!id&&!!me.hp
  if(me&&R.hand.visible&&me.hp&&(active||state.phase==='lobby')){
   poseWeapon(dt,t,live)
  }else{xrInput=null;held.visible=discard.visible=spark.visible=false}
  weaponRoot.visible=weaponRoot.visible&&live&&R.hand.visible
  if(!live){held.visible=spark.visible=discard.visible=false;steady=false}
  if(!R.hand.visible)clearGun()
  if(!L.hand.visible)holding=pulling=steady=false
  if(live&&!R.hand.visible){message('Нет правого контроллера')}
  if(live){
   const selected=R.hand.visible?zone(R.hand):''
   const reachMag=stage===1&&L.hand.visible&&zone(L.hand)==='magazine'
   for(const {name,g} of dots)g.scale.setScalar((name==='magazine'?reachMag:name===selected)?1.21:1)
  }
  if(!R.hand.visible||!active){view.a=xrHeading;view.pitch=headPitch}
  if(xrInput&&me&&!active){xrInput.magStep=0}
  if(!active&&state?.phase!=='lobby')xrInput=null
  base.updateMatrixWorld(true)
  let clicked=false
  for(const h of [R,L]){
   h.line.visible=h.point.visible=!!(h.ray.visible&&id)
   if(!h.line.visible)continue
   const press=!clicked&&h.tap[0]
   const hit=ui.aim(h.ray,press)
   const d=hit?.distance||1.35
   h.line.scale.z=d;h.line.position.z=-d*.5;h.point.position.z=-d+.01
   h.point.material.color.set(hit?.active?0x5affc9:0xe9f9ff)
   h.point.scale.setScalar(hit?.active?.029:.018)
   if(press&&hit?.active){pulse(h,.18);clicked=true}
  }
  updateWatch(t);previousFrame=t
 }
 let restY=1.62
 function after(t,dt){
  rig.visible=exhaust.visible=false
  if(active&&me){
   base.position.set(view.x,view.floor+jumpHeight(t-jumpAt),view.z)
   if(view.hook&&R.hand.visible)showCable(cables[me.index],tmp.copy(R.hand.position).add(base.position),grappleTip.position)
  }else base.position.set(0,0,3.8)
  camera.position.copy(head);camera.quaternion.copy(headQ)
  camera.updateMatrixWorld()
  if(!tracked)base.visible=false
 }
 function finish(){
  if(!session)return
  ui.anchor.visible=false
  session=null;xrActive=false;xrInput=null;resetKeys();clearGun();ui.reset();base.visible=false
  scene.add(camera);camera.rotation.set(0,0,0);renderer.xr.enabled=false
  camera.fov=67;camera.updateProjectionMatrix();configureGraphics();resize()
  $('switchXR').textContent='Войти в VR';$('xrStart').disabled=false;tracked=false;active=false;spawnKey=''
  if(!state&&!modal())launchMode()
  detect()
 }
 async function start(){
  if(session){await session.end();return}
  if(window.chrome?.webview&&location.hostname==='game.nadir.invalid'&&!available){
   window.chrome.webview.postMessage('vr:launch')
   $('xrState').textContent='Откроется окно VR. Оставь игру запущенной и подтверди вход в шлеме.'
   return
  }
  if(!navigator.xr||!window.isSecureContext){
   const msg='Для Quest открой HTTPS-адрес сервера с /play/ в браузере шлема. На ПК нужен браузер с WebXR.'
   $('xrState').textContent=msg;if(modal())tip(msg);return
  }
  $('xrStart').disabled=true
  try{
   const next=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','bounded-floor']})
   session=next;needOrigin=true;spawnKey='';previousFrame=performance.now()
   resetKeys();document.exitPointerLock?.();xrActive=true
   renderer.xr.enabled=true
   renderer.xr.setFramebufferScaleFactor(Number($('xrScale').value))
   renderer.xr.setReferenceSpaceType('local')
   configureGraphics()
   renderer.xr.setFoveation(.65)
   space.add(camera)
   next.addEventListener('visibilitychange',()=>{resetKeys();block=true;needOrigin=true})
   try{await renderer.xr.setSession(next)}catch(e){try{await next.end()}catch{}finish();throw e}
   next.addEventListener('end',finish,{once:true})
   renderer.xr.getReferenceSpace()?.addEventListener('reset',()=>{needOrigin=true})
   $('settings').close();$('switchXR').textContent='Выйти из VR'
   flatStart()
  }catch(e){
   const message=e.name==='NotAllowedError'?'Вход отменён. Нажми VR, чтобы повторить.':'Шлем недоступен. Проверь подключение и активный OpenXR runtime.'
   $('xrState').textContent=message;if(modal())tip(message)
   $('xrStart').disabled=false
  }
 }
 function flatStart(){
  $('launchMode').hidden=true;$('menu').classList.remove('choosing')
  if(!config?.server&&location.pathname.startsWith('/play/'))$('endpoint').value=location.origin
 }
 function launchMode(){$('launchMode').hidden=false;$('menu').classList.add('choosing')}
 let available=false
 async function detect(){
  if(session)return
  try{available=!!(navigator.xr&&await navigator.xr.isSessionSupported('immersive-vr'))}catch{available=false}
  if(session)return
  $('xrState').classList.toggle('online',available)
  $('flatStart').classList.toggle('chosen',!available);$('xrStart').classList.toggle('chosen',available)
  $('xrState').textContent=available?'Шлем доступен. Нажми VR для входа.':window.chrome?.webview&&location.hostname==='game.nadir.invalid'?'VR откроется в отдельном окне с проверкой шлема.':'Шлем не обнаружен. Подключи его и повтори вход в VR.'
 }
 for(const id of ['xrScale','xrTurn']){
  const control=$(id),n=read(id,control.value)
  if([...control.options].some(o=>o.value===n))control.value=n
  control.onchange=()=>save(id,control.value)
 }
 $('xrStart').onclick=$('switchXR').onclick=start;$('flatStart').onclick=flatStart
 navigator.xr?.addEventListener('devicechange',detect)
 window.addEventListener('focus',detect);detect()
 return {before,after,start,detect,flatStart}
})()



function look(dx,dy,phone=false){
 const scale=Number($('sense').value)*(phone?.00048:.0002)*sightSensitivity()
 view.a+=dx*scale;view.pitch=clamp(view.pitch-dy*scale,-1.28,1.28)
}
function shoot(){if(isPlaying()){sound();firing=true;burst++;if(!host)sendFrame()}}
function equip(i){
 if(!isPlaying()||!me.owned.includes(i)||i===slot)return
 slot=i;swap++;zoom=false
 if(!host)sendFrame()
}
function switchWeapon(delta=1){
 if(!isPlaying())return
 const list=me.owned
 equip(list[(list.indexOf(slot)+list.length+delta)%list.length])
}
function direction(){
 const x=joyX+Number(buttons.has('KeyD'))-Number(buttons.has('KeyA'))
 const z=-joyZ+Number(buttons.has('KeyW'))-Number(buttons.has('KeyS'))
 const a=xrActive?xrHeading:view.a
 return [x*Math.cos(a)+z*Math.sin(a),x*Math.sin(a)-z*Math.cos(a)]
}
function jump(){
 if(me?.flying&&isPlaying()){view.floor=Math.min(40,view.floor+1.5);sendFrame();return}
 const now=performance.now()
 if(!isPlaying()||view.hook||view.fall||now-jumpAt<jumpMs+65)return
 jumpAt=view.takeoff=now;jumpCount++;view.crouch=false
 if(!host)sendFrame()
}
function duck(){
 if(me?.flying&&isPlaying()){view.floor=Math.max(0,view.floor-1.5);sendFrame();return}
 if(!isPlaying()||view.hook)return
 view.crouch=!view.crouch
 if(!host)sendFrame()
}
function grapple(){
 if(!isPlaying()||me.flying)return
 const now=performance.now()
 if(now<view.hookReady)return tip('Гарпун · '+Math.ceil((view.hookReady-now)/1000)+' с')
 if(!pullToRoof(view,now))return tip('Наведи на здание в пределах 28 м')
 hookCount++;hookSync=now+view.hook.ms+290;zoom=false;dashUntil=0
 if(!host)sendFrame()
}
function dash(){
 const t=performance.now()
 if(!isPlaying()||me.flying||view.hook||t<dashReady)return false
 view.crouch=false
 const [x,z]=direction(),len=Math.hypot(x,z)
 dashX=len>.08?x/len:Math.sin(view.a);dashZ=len>.08?z/len:-Math.cos(view.a)
 dashUntil=t+480;dashReady=t+1750;dashCount++
 if(!host)sendFrame()
 return true
}
function bindDrag(el,start,drag,up){
 let pointer=null,x,y
 el.onpointerdown=e=>{
  if(pointer!==null)return
  if(el!==canvas||e.pointerType!=='mouse')e.preventDefault()
  pointer=e.pointerId;x=e.clientX;y=e.clientY
  try{el.setPointerCapture(pointer)}catch{}
  start(e)
 }
 el.onpointermove=e=>{
  if(pointer!==e.pointerId)return
  drag(e,e.clientX-x,e.clientY-y);x=e.clientX;y=e.clientY
 }
 el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>{
  if(pointer!==e.pointerId)return
  pointer=null;up()
 }
}
function stick(e,start=false){
 const r=$('pad').getBoundingClientRect(),radius=r.width*.4
 let x=(e.clientX-r.left-r.width/2)/radius,z=(e.clientY-r.top-r.height/2)/radius
 const length=Math.hypot(x,z),len=Math.max(1,length);joyX=x/len;joyZ=z/len
 if(start)stickArmed=length<=.85
 else if(length<.8)stickArmed=true
 if(!start&&stickArmed&&length>1.7&&$('dashGesture').checked){stickArmed=false;dash()}
 $('stick').style.transform='translate('+joyX*radius+'px,'+joyZ*radius+'px)'
}
bindDrag($('pad'),e=>stick(e,true),e=>stick(e),()=>{joyX=joyZ=0;stickArmed=false;$('stick').style.transform=''})
bindDrag($('fire'),shoot,(e,x,y)=>look(x,y,true),()=>firing=false)
bindDrag($('jump'),jump,(e,x,y)=>{if(isPlaying())look(x,y,true)},()=>{})
bindDrag(canvas,e=>{
 if(!isPlaying()||e.pointerType==='touch')return
 if(!document.pointerLockElement)canvas.requestPointerLock?.()?.catch(()=>{})
},(e,x,y)=>{if(isPlaying()&&!document.pointerLockElement)look(x,y,e.pointerType==='touch')},()=>{})
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onmousedown=e=>{
 if(!isPlaying()||e.sourceCapabilities?.firesTouchEvents)return
 if(e.button===0)shoot()
 if(e.button===2&&!guns[me.gun].melee)zoom=true
}
canvas.onwheel=e=>switchWeapon(e.deltaY<0?-1:1)
document.addEventListener('mousemove',e=>{if(document.pointerLockElement&&isPlaying())look(e.movementX,e.movementY)})
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement)resetKeys()})
document.addEventListener('mouseup',e=>{if(e.button===0)firing=false;if(e.button===2)zoom=false})
$('load').onclick=()=>action++;$('swap').onclick=()=>switchWeapon()
function bindTap(el,fn){
 let press=null
 el.onpointerdown=e=>{
  if(press||e.button!==0||!isPlaying())return
  const r=el.getBoundingClientRect()
  if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)>r.width*.50)return
  e.preventDefault();press=e.pointerId
  try{el.setPointerCapture(press)}catch{}
 }
 el.onpointercancel=el.onlostpointercapture=e=>{if(press===e.pointerId)press=null}
 el.onpointerup=e=>{
  if(e.pointerId!==press)return
  press=null
  const r=el.getBoundingClientRect()
  if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<=r.width*.52)fn()
 }
}
bindTap($('dash'),dash);bindTap($('crouch'),duck);bindTap($('hook'),grapple)
$('bagHook').onclick=()=>{$('bag').close();grapple()}
$('aim').onclick=()=>{if(isPlaying()&&!guns[me.gun].melee)zoom=!zoom}
window.onkeydown=e=>{
 if(e.code==='F8'&&!e.repeat&&(isDeveloper()||pilot?.role==='admin')){
  e.preventDefault()
  if($('staff').open)return $('staff').close()
  if(!modal()||$('room').open||$('account').open)openStaff(state?.phase==='battle'?'testing':'people')
  return
 }
 if(me?.flying&&(e.code==='Space'||e.code==='KeyC')&&isPlaying()){e.preventDefault();buttons.add(e.code);return}
 if(e.code==='Space'&&state?.phase==='battle'&&!modal()){
  e.preventDefault()
  if(!e.repeat)jump()
  return
 }
 if(e.code==='KeyI'&&$('bag').open&&!e.repeat)return $('bag').close()
 if(!state||modal()||state.phase==='lobby'||e.repeat)return
 if(e.code==='Escape'&&dropUntil>performance.now())dropUntil=0
 if(e.code==='Enter')return chat()
 if(e.code==='Tab'){e.preventDefault();$('board').hidden=false}
 if(e.code==='KeyV')toggleMic()
 if(e.code==='KeyQ')switchWeapon()
 if(e.code==='KeyC')duck()
 if(e.code==='KeyG')grapple()
 if(e.code==='KeyR')action++
 if(e.code==='KeyE')collect()
 if(e.code==='KeyI')return openBag()
 if(e.code==='KeyH')consume(0)
 if(e.code==='KeyB')consume(1)
 if(e.code==='KeyF')consume(2)
 if(e.code==='KeyT')consume(3)
 if(e.code==='KeyX')consume(4)
 if(e.code==='KeyP'){openGraphics();return}
 if(e.code.startsWith('Digit'))equip(Number(e.code.slice(5))-1)
 if(e.code==='ShiftLeft'||e.code==='ShiftRight')dash()
 if(e.code==='KeyL')openLobby()
 buttons.add(e.code)
}
window.onkeyup=e=>{
 buttons.delete(e.code)
 if(e.code==='Tab')$('board').hidden=true
 if(e.code==='Space'&&state?.phase==='battle'&&!modal())e.preventDefault()
}
window.addEventListener('blur',resetKeys)
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopMic();resetKeys()}})
window.addEventListener('pagehide',stopMic)
function drive(dt,t){
 if(me?.hp&&!me.flying&&state.phase==='battle')verticalStep(view,t)
 if(view.hook){moving=false;return}
 if(!isPlaying()){moving=false;return}
 const [x,z]=direction(),len=Math.hypot(x,z)
 if(me.flying){
  const step=dt*10/Math.max(1,len),forward=x*Math.sin(view.a)-z*Math.cos(view.a)
  view.x=clamp(view.x+x*step,-arenaHalf+.5,arenaHalf-.5)
  view.z=clamp(view.z+z*step,-arenaHalf+.5,arenaHalf-.5)
  view.floor=clamp(view.floor+step*forward*Math.sin(view.pitch)+dt*9*(Number(buttons.has('Space'))-Number(buttons.has('KeyC'))),0,40)
  moving=false;return
 }
 const speed=dt*(view.crouch?2.85:me.sprint?8.8:5.8)/Math.max(1,len)
 const dashTime=Math.max(0,Math.min(dt,(dashUntil-t+dt*1000)/1000,(t-dashUntil+480)/1000))
 const dx=dashTime?dashX*dashTime*16.4:x*speed,dz=dashTime?dashZ*dashTime*16.4:z*speed
 moving=len>.05||dashTime>0
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.25))
 for(let i=0;i<steps;i++)move(view,dx/steps,dz/steps)
}
let scoreCache=''
function renderScore(){
 const mode=state.mode,goal=rules(mode).goal
 const top=standings(state.players)[0],countdown=Math.ceil(state.drop/1000)
 const objective=objectiveLabel(state,me),alive=state.players.filter(p=>p.hp).length
 const key=JSON.stringify([mode,me.team,me.points,top.name,top.points,state.totals,countdown,objective,alive])
 if(key===scoreCache)return
 scoreCache=key
 const race=mode==='race'
 $('score').className=mode
 $('tierInfo').hidden=$('tierTrack').hidden=!race
 if(rules(mode).teams){
  const [a,b]=state.totals
  $('score').style.setProperty('--side',squads[me.team].color)
  $('scoreMain').textContent=squads[0].name+'  '+a+'  —  '+b+'  '+squads[1].name
  $('scoreDetail').textContent=objective||'Ты за «'+squads[me.team].name+'» · до '+goal
 }else{
  $('scoreMain').textContent=race?'Гонка · Уровень '+Math.min(goal,me.points+1)+' / '+goal:'Ты  '+me.points+' / '+goal
  $('scoreDetail').textContent='Лидер · '+top.name+' · '+top.points
  if(race){
   $('tierInfo').textContent=me.points>=goal?'Финиш':me.points===goal-1?'Последнее очко до победы':'Далее · '+raceWeapon(me.points+1).name
   $('tierFill').style.width=Math.min(100,100*me.points/goal)+'%'
  }
 }
 if(mode==='survival'){$('scoreMain').textContent='В живых · '+alive;$('scoreDetail').textContent=objective}
 if(countdown>0)$('scoreMain').textContent='Старт · '+countdown
}
function hud(t){
 $('drop').hidden=t>=dropUntil
 $('play').style.visibility=$('tools').style.visibility=t<dropUntil?'hidden':'visible'
 if(!me||state.phase==='lobby')return
 renderScore()
 $('vitals').textContent=(me.flying?'↑ ':'')+(me.god?'✚ ∞':(me.shield?'ЩИТ '+Math.ceil(me.guard/1000)+'с · ✚ ':'✚  ')+me.hp)+'  ◇ '+me.armor+(me.sprint?'  » '+Math.ceil(me.sprint/1000)+'с':'')
 $('ammo').textContent=guns[me.gun].name+'   '+(me.infinite||guns[me.gun].melee?'∞':me.load?'•••':me.ammo+' / '+(me.gun===backup||state.mode==='race'?'∞':me.reserve[me.gun]))
 $('respawn').textContent=state.mode==='survival'&&!me.hp&&!state.winner?'Ты выбыл · дождись финала':me.wait?'Возрождение · '+Math.ceil(me.wait/1000):room&&(!room.ready()||!host&&t-lastHost>3500)?'Связь…':''
 $('feed').textContent=feedLines.filter(v=>v[1]>t).map(v=>v[0]).join('\n')
 $('dash').style.opacity=t<dashReady?'.58':'1'
 $('cool').textContent=touch?'':me.flying?'ПОЛЁТ · ПРОБЕЛ ↑　C ↓　F8':(view.crouch?'C · ВСТАТЬ':'C · ПРИСЕСТЬ')+'　'+(t<dashReady?'» '+((dashReady-t)*.001).toFixed(1):'SHIFT · РЫВОК')+'　G · '+(t<view.hookReady?Math.ceil((view.hookReady-t)*.001)+' с':'ГАРПУН')
 $('cool').hidden=touch
 $('crouch').classList.toggle('lit',view.crouch)
 $('hook').classList.toggle('charging',t<view.hookReady)
 $('hook').classList.toggle('ready',t>=view.hookReady&&!!hookTarget(view))
 $('bagHook').textContent=t<view.hookReady?'Гарпун · '+Math.ceil((view.hookReady-t)/1000)+' с':'Гарпун · на крышу до 28 м'
 $('bagHook').disabled=t<view.hookReady
 $('pad').classList.toggle('lit',t<dashUntil)
 $('jump').classList.toggle('air',t-jumpAt<jumpMs+65)
 $('aim').classList.toggle('lit',zoom)
 $('load').hidden=$('aim').hidden=!!guns[me.gun].melee
 $('swap').hidden=state.mode==='race'
 $('fire').classList.toggle('blade',!!guns[me.gun].melee)
 updateItems(t)
 if(!$('board').hidden)showRanking('board')
}
let previous=performance.now(),lastHUD=0
function loop(now,frame){
 const dt=clamp((now-previous)/1000,.001,.064);previous=now
 kick*=Math.exp(-dt*17)
 if(Number($('hurt').style.opacity)>.01)$('hurt').style.opacity*=Math.exp(-dt*6)
 if(xrActive&&!frame)return
 if(xrActive)vr.before(frame,dt,now)
 drive(dt,now);simulate(dt,now)
 if(now-lastHUD>67){hud(now);lastHUD=now}
 draw(now,dt)
}
resize();renderer.setAnimationLoop(loop)
