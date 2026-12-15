(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},t={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},n=1e3,r=1001,i=1002,a=1003,o=1004,s=1005,c=1006,l=1007,u=1008,d=1009,f=1010,p=1011,m=1012,h=1013,g=1014,_=1015,v=1016,y=1017,b=1018,x=1020,S=35902,C=35899,w=1021,T=1022,E=1023,D=1026,O=1027,k=1028,A=1029,j=1030,ee=1031,M=1033,te=33776,N=33777,P=33778,ne=33779,re=35840,F=35841,ie=35842,ae=35843,oe=36196,I=37492,se=37496,ce=37488,le=37489,ue=37490,de=37491,fe=37808,pe=37809,me=37810,he=37811,ge=37812,_e=37813,ve=37814,ye=37815,be=37816,xe=37817,Se=37818,Ce=37819,we=37820,Te=37821,Ee=36492,L=36494,De=36495,Oe=36283,ke=36284,R=36285,Ae=36286,z=2300,je=2301,Me=2302,Ne=2303,Pe=2400,Fe=2401,Ie=2402,Le=3200,Re=`srgb`,ze=`srgb-linear`,Be=`linear`,Ve=`srgb`,He=7680,Ue=35044,We=2e3;function Ge(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function Ke(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function qe(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function Je(){let e=qe(`canvas`);return e.style.display=`block`,e}var Ye={};function Xe(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function Ze(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function B(...e){e=Ze(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function V(...e){e=Ze(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function Qe(...e){let t=e.join(` `);t in Ye||(Ye[t]=!0,B(...e))}function $e(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var et={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3},tt=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},nt=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),rt=1234567,it=Math.PI/180,at=180/Math.PI;function ot(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(nt[e&255]+nt[e>>8&255]+nt[e>>16&255]+nt[e>>24&255]+`-`+nt[t&255]+nt[t>>8&255]+`-`+nt[t>>16&15|64]+nt[t>>24&255]+`-`+nt[n&63|128]+nt[n>>8&255]+`-`+nt[n>>16&255]+nt[n>>24&255]+nt[r&255]+nt[r>>8&255]+nt[r>>16&255]+nt[r>>24&255]).toLowerCase()}function H(e,t,n){return Math.max(t,Math.min(n,e))}function st(e,t){return(e%t+t)%t}function ct(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)}function lt(e,t,n){return e===t?0:(n-e)/(t-e)}function ut(e,t,n){return(1-n)*e+n*t}function dt(e,t,n,r){return ut(e,t,1-Math.exp(-n*r))}function ft(e,t=1){return t-Math.abs(st(e,t*2)-t)}function pt(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function mt(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}function ht(e,t){return e+Math.floor(Math.random()*(t-e+1))}function gt(e,t){return e+Math.random()*(t-e)}function _t(e){return e*(.5-Math.random())}function vt(e){e!==void 0&&(rt=e);let t=rt+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function yt(e){return e*it}function bt(e){return e*at}function xt(e){return!(e&e-1)&&e!==0}function St(e){return 2**Math.ceil(Math.log(e)/Math.LN2)}function Ct(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function wt(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:B(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}}function Tt(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return e/0xffffffff;case Uint16Array:return e/65535;case Uint8Array:return e/255;case Int32Array:return Math.max(e/0x7fffffff,-1);case Int16Array:return Math.max(e/32767,-1);case Int8Array:return Math.max(e/127,-1);default:throw Error(`Invalid component type.`)}}function Et(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return Math.round(e*0xffffffff);case Uint16Array:return Math.round(e*65535);case Uint8Array:return Math.round(e*255);case Int32Array:return Math.round(e*0x7fffffff);case Int16Array:return Math.round(e*32767);case Int8Array:return Math.round(e*127);default:throw Error(`Invalid component type.`)}}var U={DEG2RAD:it,RAD2DEG:at,generateUUID:ot,clamp:H,euclideanModulo:st,mapLinear:ct,inverseLerp:lt,lerp:ut,damp:dt,pingpong:ft,smoothstep:pt,smootherstep:mt,randInt:ht,randFloat:gt,randFloatSpread:_t,seededRandom:vt,degToRad:yt,radToDeg:bt,isPowerOfTwo:xt,ceilPowerOfTwo:St,floorPowerOfTwo:Ct,setQuaternionFromProperEuler:wt,normalize:Et,denormalize:Tt},W=class e{constructor(t=0,n=0){e.prototype.isVector2=!0,this.x=t,this.y=n}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=H(this.x,e.x,t.x),this.y=H(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=H(this.x,e,t),this.y=H(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(H(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Dt=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:B(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(H(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},G=class e{constructor(t=0,n=0,r=0){e.prototype.isVector3=!0,this.x=t,this.y=n,this.z=r}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(kt.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(kt.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=H(this.x,e.x,t.x),this.y=H(this.y,e.y,t.y),this.z=H(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=H(this.x,e,t),this.y=H(this.y,e,t),this.z=H(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Ot.copy(this).projectOnVector(e),this.sub(Ot)}reflect(e){return this.sub(Ot.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(H(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Ot=new G,kt=new Dt,At=class e{constructor(t,n,r,i,a,o,s,c,l){e.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,n,r,i,a,o,s,c,l)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(jt.makeScale(e,t)),this}rotate(e){return this.premultiply(jt.makeRotation(-e)),this}translate(e,t){return this.premultiply(jt.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},jt=new At,Mt=new At().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Nt=new At().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Pt(){let e={enabled:!0,workingColorSpace:ze,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=It(e.r),e.g=It(e.g),e.b=It(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=Lt(e.r),e.g=Lt(e.g),e.b=Lt(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?Be:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[t].toXYZ).multiply(this.spaces[n].fromXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(t,n){return Qe(`ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace().`),e.workingToColorSpace(t,n)},toWorkingColorSpace:function(t,n){return Qe(`ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking().`),e.colorSpaceToWorking(t,n)}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[ze]:{primaries:t,whitePoint:r,transfer:Be,toXYZ:Mt,fromXYZ:Nt,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:Re},outputColorSpaceConfig:{drawingBufferColorSpace:Re}},[Re]:{primaries:t,whitePoint:r,transfer:Ve,toXYZ:Mt,fromXYZ:Nt,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:Re}}}),e}var Ft=Pt();function It(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function Lt(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var Rt,zt=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Rt===void 0&&(Rt=qe(`canvas`)),Rt.width=e.width,Rt.height=e.height;let t=Rt.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=Rt}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=qe(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=It(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(It(t[e]/255)*255):t[e]=It(t[e]);return{data:t,width:e.width,height:e.height}}return B(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},Bt=0,Vt=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Bt++}),this.uuid=ot(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t===null?e.set(0,0,0):e.set(t.width,t.height,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Ht(r[t].image)):e.push(Ht(r[t]))}else e=Ht(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Ht(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?zt.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(B(`Texture: Unable to serialize Texture.`),{})}var Ut=0,Wt=new G,Gt=class e extends tt{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,i=r,a=r,o=c,s=u,l=E,f=d,p=e.DEFAULT_ANISOTROPY,m=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ut++}),this.uuid=ot(),this.name=``,this.source=new Vt(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=i,this.wrapT=a,this.magFilter=o,this.minFilter=s,this.anisotropy=p,this.format=l,this.internalFormat=null,this.type=f,this.offset=new W(0,0),this.repeat=new W(1,1),this.center=new W(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new At,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=m,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Wt).x}get height(){return this.source.getSize(Wt).y}get depth(){return this.source.getSize(Wt).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){B(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?B(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case n:e.x-=Math.floor(e.x);break;case r:e.x=e.x<0?0:1;break;case i:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case n:e.y-=Math.floor(e.y);break;case r:e.y=e.y<0?0:1;break;case i:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Gt.DEFAULT_IMAGE=null,Gt.DEFAULT_MAPPING=300,Gt.DEFAULT_ANISOTROPY=1;var Kt=class e{constructor(t=0,n=0,r=0,i=1){e.prototype.isVector4=!0,this.x=t,this.y=n,this.z=r,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=H(this.x,e.x,t.x),this.y=H(this.y,e.y,t.y),this.z=H(this.z,e.z,t.z),this.w=H(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=H(this.x,e,t),this.y=H(this.y,e,t),this.z=H(this.z,e,t),this.w=H(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},qt=class extends tt{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:c,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Kt(0,0,e,t),this.scissorTest=!1,this.viewport=new Kt(0,0,e,t),this.textures=[];let r=new Gt({width:e,height:t,depth:n.depth}),i=n.count;for(let e=0;e<i;e++)this.textures[e]=r.clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){let t={minFilter:c,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Vt(n)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:`dispose`})}},Jt=class extends qt{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Yt=class extends Gt{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=a,this.minFilter=a,this.wrapR=r,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},Xt=class extends Gt{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=a,this.minFilter=a,this.wrapR=r,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Zt=class e{constructor(t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g){e.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinant()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinant()===0)return this.identity();let t=this.elements,n=e.elements,r=1/Qt.setFromMatrixColumn(e,0).length(),i=1/Qt.setFromMatrixColumn(e,1).length(),a=1/Qt.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(en,e,tn)}lookAt(e,t,n){let r=this.elements;return an.subVectors(e,t),an.lengthSq()===0&&(an.z=1),an.normalize(),nn.crossVectors(n,an),nn.lengthSq()===0&&(Math.abs(n.z)===1?an.x+=1e-4:an.z+=1e-4,an.normalize(),nn.crossVectors(n,an)),nn.normalize(),rn.crossVectors(an,nn),r[0]=nn.x,r[4]=rn.x,r[8]=an.x,r[1]=nn.y,r[5]=rn.y,r[9]=an.y,r[2]=nn.z,r[6]=rn.z,r[10]=an.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],ee=r[14],M=r[3],te=r[7],N=r[11],P=r[15];return i[0]=a*x+o*T+s*k+c*M,i[4]=a*S+o*E+s*A+c*te,i[8]=a*C+o*D+s*j+c*N,i[12]=a*w+o*O+s*ee+c*P,i[1]=l*x+u*T+d*k+f*M,i[5]=l*S+u*E+d*A+f*te,i[9]=l*C+u*D+d*j+f*N,i[13]=l*w+u*O+d*ee+f*P,i[2]=p*x+m*T+h*k+g*M,i[6]=p*S+m*E+h*A+g*te,i[10]=p*C+m*D+h*j+g*N,i[14]=p*w+m*O+h*ee+g*P,i[3]=_*x+v*T+y*k+b*M,i[7]=_*S+v*E+y*A+b*te,i[11]=_*C+v*D+y*j+b*N,i[15]=_*w+v*O+y*ee+b*P,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinant();if(i===0)return n.set(1,1,1),t.identity(),this;let a=Qt.set(r[0],r[1],r[2]).length(),o=Qt.set(r[4],r[5],r[6]).length(),s=Qt.set(r[8],r[9],r[10]).length();i<0&&(a=-a),$t.copy(this);let c=1/a,l=1/o,u=1/s;return $t.elements[0]*=c,$t.elements[1]*=c,$t.elements[2]*=c,$t.elements[4]*=l,$t.elements[5]*=l,$t.elements[6]*=l,$t.elements[8]*=u,$t.elements[9]*=u,$t.elements[10]*=u,t.setFromRotationMatrix($t),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=We,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=We,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Qt=new G,$t=new Zt,en=new G(0,0,0),tn=new G(1,1,1),nn=new G,rn=new G,an=new G,on=new Zt,sn=new Dt,cn=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(H(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-H(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(H(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-H(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(H(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-H(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:B(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return on.makeRotationFromQuaternion(e),this.setFromRotationMatrix(on,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return sn.setFromEuler(this),this.setFromQuaternion(sn,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};cn.DEFAULT_ORDER=`XYZ`;var ln=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},un=0,dn=new G,fn=new Dt,pn=new Zt,mn=new G,hn=new G,gn=new G,_n=new Dt,vn=new G(1,0,0),yn=new G(0,1,0),bn=new G(0,0,1),xn={type:`added`},Sn={type:`removed`},Cn={type:`childadded`,child:null},wn={type:`childremoved`,child:null},Tn=class e extends tt{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:un++}),this.uuid=ot(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new G,n=new cn,r=new Dt,i=new G(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Zt},normalMatrix:{value:new At}}),this.matrix=new Zt,this.matrixWorld=new Zt,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ln,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return fn.setFromAxisAngle(e,t),this.quaternion.multiply(fn),this}rotateOnWorldAxis(e,t){return fn.setFromAxisAngle(e,t),this.quaternion.premultiply(fn),this}rotateX(e){return this.rotateOnAxis(vn,e)}rotateY(e){return this.rotateOnAxis(yn,e)}rotateZ(e){return this.rotateOnAxis(bn,e)}translateOnAxis(e,t){return dn.copy(e).applyQuaternion(this.quaternion),this.position.add(dn.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(vn,e)}translateY(e){return this.translateOnAxis(yn,e)}translateZ(e){return this.translateOnAxis(bn,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(pn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?mn.copy(e):mn.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),hn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?pn.lookAt(hn,mn,this.up):pn.lookAt(mn,hn,this.up),this.quaternion.setFromRotationMatrix(pn),r&&(pn.extractRotation(r.matrixWorld),fn.setFromRotationMatrix(pn),this.quaternion.premultiply(fn.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(V(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(xn),Cn.child=e,this.dispatchEvent(Cn),Cn.child=null):V(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Sn),wn.child=e,this.dispatchEvent(wn),wn.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),pn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),pn.multiply(e.parent.matrixWorld)),e.applyMatrix4(pn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(xn),Cn.child=e,this.dispatchEvent(Cn),Cn.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(hn,e,gn),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(hn,_n,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let e=this.children;for(let t=0,n=e.length;t<n;t++)e[t].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,this.name!==``&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),this.static!==!1&&(r.static=this.static),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),e.pivot!==null&&(this.pivot=e.pivot.clone()),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}};Tn.DEFAULT_UP=new G(0,1,0),Tn.DEFAULT_MATRIX_AUTO_UPDATE=!0,Tn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var En=class extends Tn{constructor(){super(),this.isGroup=!0,this.type=`Group`}},Dn={type:`move`},On=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new En,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new En,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new G,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new G),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new En,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new G,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new G),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.rotation,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.rotation,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Dn)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new En;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},kn={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},An={h:0,s:0,l:0},jn={h:0,s:0,l:0};function Mn(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var K=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Re){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ft.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Ft.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ft.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Ft.workingColorSpace){if(e=st(e,1),t=H(t,0,1),n=H(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=Mn(i,r,e+1/3),this.g=Mn(i,r,e),this.b=Mn(i,r,e-1/3)}return Ft.colorSpaceToWorking(this,r),this}setStyle(e,t=Re){function n(t){t!==void 0&&parseFloat(t)<1&&B(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseInt(i[1],10))/100,Math.min(100,parseInt(i[2],10))/100,Math.min(100,parseInt(i[3],10))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:B(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);B(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Re){let n=kn[e.toLowerCase()];return n===void 0?B(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=It(e.r),this.g=It(e.g),this.b=It(e.b),this}copyLinearToSRGB(e){return this.r=Lt(e.r),this.g=Lt(e.g),this.b=Lt(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Re){return Ft.workingToColorSpace(Nn.copy(this),e),Math.round(H(Nn.r*255,0,255))*65536+Math.round(H(Nn.g*255,0,255))*256+Math.round(H(Nn.b*255,0,255))}getHexString(e=Re){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ft.workingColorSpace){Ft.workingToColorSpace(Nn.copy(this),t);let n=Nn.r,r=Nn.g,i=Nn.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=Ft.workingColorSpace){return Ft.workingToColorSpace(Nn.copy(this),t),e.r=Nn.r,e.g=Nn.g,e.b=Nn.b,e}getStyle(e=Re){Ft.workingToColorSpace(Nn.copy(this),e);let t=Nn.r,n=Nn.g,r=Nn.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(An),this.setHSL(An.h+e,An.s+t,An.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(An),e.getHSL(jn);let n=ut(An.h,jn.h,t),r=ut(An.s,jn.s,t),i=ut(An.l,jn.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Nn=new K;K.NAMES=kn;var Pn=class e{constructor(e,t=25e-5){this.isFogExp2=!0,this.name=``,this.color=new K(e),this.density=t}clone(){return new e(this.color,this.density)}toJSON(){return{type:`FogExp2`,name:this.name,color:this.color.getHex(),density:this.density}}},Fn=class extends Tn{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new cn,this.environmentIntensity=1,this.environmentRotation=new cn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},In=new G,Ln=new G,Rn=new G,zn=new G,Bn=new G,Vn=new G,Hn=new G,Un=new G,Wn=new G,Gn=new G,Kn=new Kt,qn=new Kt,Jn=new Kt,Yn=class e{constructor(e=new G,t=new G,n=new G){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),In.subVectors(e,t),r.cross(In);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){In.subVectors(r,t),Ln.subVectors(n,t),Rn.subVectors(e,t);let a=In.dot(In),o=In.dot(Ln),s=In.dot(Rn),c=Ln.dot(Ln),l=Ln.dot(Rn),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,zn)!==null&&zn.x>=0&&zn.y>=0&&zn.x+zn.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,zn)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,zn.x),s.addScaledVector(a,zn.y),s.addScaledVector(o,zn.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return Kn.setScalar(0),qn.setScalar(0),Jn.setScalar(0),Kn.fromBufferAttribute(e,t),qn.fromBufferAttribute(e,n),Jn.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Kn,i.x),a.addScaledVector(qn,i.y),a.addScaledVector(Jn,i.z),a}static isFrontFacing(e,t,n,r){return In.subVectors(n,t),Ln.subVectors(e,t),In.cross(Ln).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return In.subVectors(this.c,this.b),Ln.subVectors(this.a,this.b),In.cross(Ln).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Bn.subVectors(r,n),Vn.subVectors(i,n),Un.subVectors(e,n);let s=Bn.dot(Un),c=Vn.dot(Un);if(s<=0&&c<=0)return t.copy(n);Wn.subVectors(e,r);let l=Bn.dot(Wn),u=Vn.dot(Wn);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0)return a=s/(s-l),t.copy(n).addScaledVector(Bn,a);Gn.subVectors(e,i);let f=Bn.dot(Gn),p=Vn.dot(Gn);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Vn,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return Hn.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(Hn,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Bn,a).addScaledVector(Vn,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Xn=class{constructor(e=new G(1/0,1/0,1/0),t=new G(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Qn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Qn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Qn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,Qn):Qn.fromBufferAttribute(r,t),Qn.applyMatrix4(e.matrixWorld),this.expandByPoint(Qn);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),$n.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),$n.copy(e.boundingBox)),$n.applyMatrix4(e.matrixWorld),this.union($n)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Qn),Qn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(or),sr.subVectors(this.max,or),er.subVectors(e.a,or),tr.subVectors(e.b,or),nr.subVectors(e.c,or),rr.subVectors(tr,er),ir.subVectors(nr,tr),ar.subVectors(er,nr);let t=[0,-rr.z,rr.y,0,-ir.z,ir.y,0,-ar.z,ar.y,rr.z,0,-rr.x,ir.z,0,-ir.x,ar.z,0,-ar.x,-rr.y,rr.x,0,-ir.y,ir.x,0,-ar.y,ar.x,0];return!ur(t,er,tr,nr,sr)||(t=[1,0,0,0,1,0,0,0,1],!ur(t,er,tr,nr,sr))?!1:(cr.crossVectors(rr,ir),t=[cr.x,cr.y,cr.z],ur(t,er,tr,nr,sr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Qn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Qn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(Zn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Zn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Zn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Zn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Zn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Zn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Zn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Zn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Zn)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Zn=[new G,new G,new G,new G,new G,new G,new G,new G],Qn=new G,$n=new Xn,er=new G,tr=new G,nr=new G,rr=new G,ir=new G,ar=new G,or=new G,sr=new G,cr=new G,lr=new G;function ur(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){lr.fromArray(e,a);let o=i.x*Math.abs(lr.x)+i.y*Math.abs(lr.y)+i.z*Math.abs(lr.z),s=t.dot(lr),c=n.dot(lr),l=r.dot(lr);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var dr=new G,fr=new W,pr=0,mr=class{constructor(e,t,n=!1){if(Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:pr++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=Ue,this.updateRanges=[],this.gpuType=_,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)fr.fromBufferAttribute(this,t),fr.applyMatrix3(e),this.setXY(t,fr.x,fr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)dr.fromBufferAttribute(this,t),dr.applyMatrix3(e),this.setXYZ(t,dr.x,dr.y,dr.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)dr.fromBufferAttribute(this,t),dr.applyMatrix4(e),this.setXYZ(t,dr.x,dr.y,dr.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)dr.fromBufferAttribute(this,t),dr.applyNormalMatrix(e),this.setXYZ(t,dr.x,dr.y,dr.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)dr.fromBufferAttribute(this,t),dr.transformDirection(e),this.setXYZ(t,dr.x,dr.y,dr.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Tt(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Et(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Tt(t,this.array)),t}setX(e,t){return this.normalized&&(t=Et(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Tt(t,this.array)),t}setY(e,t){return this.normalized&&(t=Et(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Tt(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Et(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Tt(t,this.array)),t}setW(e,t){return this.normalized&&(t=Et(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Et(t,this.array),n=Et(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=Et(t,this.array),n=Et(n,this.array),r=Et(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=Et(t,this.array),n=Et(n,this.array),r=Et(r,this.array),i=Et(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==``&&(e.name=this.name),this.usage!==35044&&(e.usage=this.usage),e}},hr=class extends mr{constructor(e,t,n){super(new Uint16Array(e),t,n)}},gr=class extends mr{constructor(e,t,n){super(new Uint32Array(e),t,n)}},_r=class extends mr{constructor(e,t,n){super(new Float32Array(e),t,n)}},vr=new Xn,yr=new G,br=new G,xr=class{constructor(e=new G,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?vr.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;yr.subVectors(e,this.center);let t=yr.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(yr,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(br.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(yr.copy(e.center).add(br)),this.expandByPoint(yr.copy(e.center).sub(br))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Sr=0,Cr=new Zt,wr=new Tn,Tr=new G,Er=new Xn,Dr=new Xn,Or=new G,kr=class e extends tt{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Sr++}),this.uuid=ot(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(Ge(e)?gr:hr)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new At().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Cr.makeRotationFromQuaternion(e),this.applyMatrix4(Cr),this}rotateX(e){return Cr.makeRotationX(e),this.applyMatrix4(Cr),this}rotateY(e){return Cr.makeRotationY(e),this.applyMatrix4(Cr),this}rotateZ(e){return Cr.makeRotationZ(e),this.applyMatrix4(Cr),this}translate(e,t,n){return Cr.makeTranslation(e,t,n),this.applyMatrix4(Cr),this}scale(e,t,n){return Cr.makeScale(e,t,n),this.applyMatrix4(Cr),this}lookAt(e){return wr.lookAt(e),wr.updateMatrix(),this.applyMatrix4(wr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Tr).negate(),this.translate(Tr.x,Tr.y,Tr.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new _r(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&B(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Xn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)V(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new G(-1/0,-1/0,-1/0),new G(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Er.setFromBufferAttribute(n),this.morphTargetsRelative?(Or.addVectors(this.boundingBox.min,Er.min),this.boundingBox.expandByPoint(Or),Or.addVectors(this.boundingBox.max,Er.max),this.boundingBox.expandByPoint(Or)):(this.boundingBox.expandByPoint(Er.min),this.boundingBox.expandByPoint(Er.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&V(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new xr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)V(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new G,1/0);else if(e){let n=this.boundingSphere.center;if(Er.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Dr.setFromBufferAttribute(n),this.morphTargetsRelative?(Or.addVectors(Er.min,Dr.min),Er.expandByPoint(Or),Or.addVectors(Er.max,Dr.max),Er.expandByPoint(Or)):(Er.expandByPoint(Dr.min),Er.expandByPoint(Dr.max))}Er.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)Or.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(Or));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)Or.fromBufferAttribute(a,t),o&&(Tr.fromBufferAttribute(e,t),Or.add(Tr)),r=Math.max(r,n.distanceToSquared(Or))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&V(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){V(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv;this.hasAttribute(`tangent`)===!1&&this.setAttribute(`tangent`,new mr(new Float32Array(4*n.count),4));let a=this.getAttribute(`tangent`),o=[],s=[];for(let e=0;e<n.count;e++)o[e]=new G,s[e]=new G;let c=new G,l=new G,u=new G,d=new W,f=new W,p=new W,m=new G,h=new G;function g(e,t,r){c.fromBufferAttribute(n,e),l.fromBufferAttribute(n,t),u.fromBufferAttribute(n,r),d.fromBufferAttribute(i,e),f.fromBufferAttribute(i,t),p.fromBufferAttribute(i,r),l.sub(c),u.sub(c),f.sub(d),p.sub(d);let a=1/(f.x*p.y-p.x*f.y);isFinite(a)&&(m.copy(l).multiplyScalar(p.y).addScaledVector(u,-f.y).multiplyScalar(a),h.copy(u).multiplyScalar(f.x).addScaledVector(l,-p.x).multiplyScalar(a),o[e].add(m),o[t].add(m),o[r].add(m),s[e].add(h),s[t].add(h),s[r].add(h))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)g(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let v=new G,y=new G,b=new G,x=new G;function S(e){b.fromBufferAttribute(r,e),x.copy(b);let t=o[e];v.copy(t),v.sub(b.multiplyScalar(b.dot(t))).normalize(),y.crossVectors(x,t);let n=y.dot(s[e])<0?-1:1;a.setXYZW(e,v.x,v.y,v.z,n)}for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)S(e.getX(t+0)),S(e.getX(t+1)),S(e.getX(t+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0)n=new mr(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new G,i=new G,a=new G,o=new G,s=new G,c=new G,l=new G,u=new G;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Or.fromBufferAttribute(e,t),Or.normalize(),e.setXYZ(t,Or.x,Or.y,Or.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new mr(a,r,i)}if(this.index===null)return B(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.type,this.name!==``&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:`dispose`})}},Ar=0,jr=class extends tt{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ar++}),this.uuid=ot(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new K(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=He,this.stencilZFail=He,this.stencilZPass=He,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){B(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?B(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,this.name!==``&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(n.blending=this.blending),this.side!==0&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==204&&(n.blendSrc=this.blendSrc),this.blendDst!==205&&(n.blendDst=this.blendDst),this.blendEquation!==100&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==7680&&(n.stencilFail=this.stencilFail),this.stencilZFail!==7680&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==7680&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.allowOverride===!1&&(n.allowOverride=!1),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==`round`&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==`round`&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},Mr=new G,Nr=new G,Pr=new G,Fr=new G,Ir=new G,Lr=new G,Rr=new G,zr=class{constructor(e=new G,t=new G(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Mr)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Mr.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Mr.copy(this.origin).addScaledVector(this.direction,t),Mr.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){Nr.copy(e).add(t).multiplyScalar(.5),Pr.copy(t).sub(e).normalize(),Fr.copy(this.origin).sub(Nr);let i=e.distanceTo(t)*.5,a=-this.direction.dot(Pr),o=Fr.dot(this.direction),s=-Fr.dot(Pr),c=Fr.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(Nr).addScaledVector(Pr,d),f}intersectSphere(e,t){Mr.subVectors(e.center,this.origin);let n=Mr.dot(this.direction),r=Mr.dot(Mr)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Mr)!==null}intersectTriangle(e,t,n,r,i){Ir.subVectors(t,e),Lr.subVectors(n,e),Rr.crossVectors(Ir,Lr);let a=this.direction.dot(Rr),o;if(a>0){if(r)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Fr.subVectors(this.origin,e);let s=o*this.direction.dot(Lr.crossVectors(Fr,Lr));if(s<0)return null;let c=o*this.direction.dot(Ir.cross(Fr));if(c<0||s+c>a)return null;let l=-o*Fr.dot(Rr);return l<0?null:this.at(l/a,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Br=class extends jr{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new K(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new cn,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Vr=new Zt,Hr=new zr,Ur=new xr,Wr=new G,Gr=new G,Kr=new G,qr=new G,Jr=new G,Yr=new G,Xr=new G,Zr=new G,q=class extends Tn{constructor(e=new kr,t=new Br){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){Yr.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(Jr.fromBufferAttribute(s,e),a?Yr.addScaledVector(Jr,r):Yr.addScaledVector(Jr.sub(t),r))}t.add(Yr)}return t}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ur.copy(n.boundingSphere),Ur.applyMatrix4(i),Hr.copy(e.ray).recast(e.near),Ur.containsPoint(Hr.origin)===!1&&(Hr.intersectSphere(Ur,Wr)===null||Hr.origin.distanceToSquared(Wr)>(e.far-e.near)**2)||(Vr.copy(i).invert(),Hr.copy(e.ray).applyMatrix4(Vr),(n.boundingBox===null||Hr.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,Hr)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=$r(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=$r(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=$r(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=$r(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function Qr(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;Zr.copy(s),Zr.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(Zr);return l<n.near||l>n.far?null:{distance:l,point:Zr.clone(),object:e}}function $r(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,Gr),e.getVertexPosition(c,Kr),e.getVertexPosition(l,qr);let u=Qr(e,t,n,r,Gr,Kr,qr,Xr);if(u){let e=new G;Yn.getBarycoord(Xr,Gr,Kr,qr,e),i&&(u.uv=Yn.getInterpolatedAttribute(i,s,c,l,e,new W)),a&&(u.uv1=Yn.getInterpolatedAttribute(a,s,c,l,e,new W)),o&&(u.normal=Yn.getInterpolatedAttribute(o,s,c,l,e,new G),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new G,materialIndex:0};Yn.getNormal(Gr,Kr,qr,t.normal),u.face=t,u.barycoord=e}return u}var ei=class extends Gt{constructor(e=null,t=1,n=1,r,i,o,s,c,l=a,u=a,d,f){super(null,o,s,c,l,u,r,i,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},ti=new G,ni=new G,ri=new At,ii=class{constructor(e=new G(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=ti.subVectors(n,t).cross(ni.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(ti),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let i=-(e.start.dot(this.normal)+this.constant)/r;return i<0||i>1?null:t.copy(e.start).addScaledVector(n,i)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||ri.getNormalMatrix(e),r=this.coplanarPoint(ti).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},ai=new xr,oi=new W(.5,.5),si=new G,ci=class{constructor(e=new ii,t=new ii,n=new ii,r=new ii,i=new ii,a=new ii){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=We,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ai.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ai.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ai)}intersectsSprite(e){return ai.center.set(0,0,0),ai.radius=.7071067811865476+oi.distanceTo(e.center),ai.applyMatrix4(e.matrixWorld),this.intersectsSphere(ai)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(si.x=r.normal.x>0?e.max.x:e.min.x,si.y=r.normal.y>0?e.max.y:e.min.y,si.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(si)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},li=class extends jr{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new K(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},ui=new G,di=new G,fi=new Zt,pi=new zr,mi=new xr,hi=new G,gi=new G,_i=class extends Tn{constructor(e=new kr,t=new li){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)ui.fromBufferAttribute(t,e-1),di.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=ui.distanceTo(di);e.setAttribute(`lineDistance`,new _r(n,1))}else B(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),mi.copy(n.boundingSphere),mi.applyMatrix4(r),mi.radius+=i,e.ray.intersectsSphere(mi)===!1)return;fi.copy(r).invert(),pi.copy(e.ray).applyMatrix4(fi);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=vi(this,e,pi,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=vi(this,e,pi,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=vi(this,e,pi,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=vi(this,e,pi,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function vi(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(ui.fromBufferAttribute(s,i),di.fromBufferAttribute(s,a),n.distanceSqToSegment(ui,di,hi,gi)>r)return;hi.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(hi);if(!(c<t.near||c>t.far))return{distance:c,point:gi.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var yi=class extends _i{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type=`LineLoop`}},bi=class extends Gt{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},xi=class extends Gt{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Si=class extends Gt{constructor(e,t,n=g,r,i,o,s=a,c=a,l,u=D,d=1){if(u!==1026&&u!==1027)throw Error(`DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:d},r,i,o,s,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Vt(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Ci=class extends Si{constructor(e,t=g,n=301,r,i,o=a,s=a,c,l=D){let u={width:e,height:e,depth:1},d=[u,u,u,u,u,u];super(e,e,t,n,r,i,o,s,c,l),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},wi=class extends Gt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},J=class e extends kr{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new _r(c,3)),this.setAttribute(`normal`,new _r(l,3)),this.setAttribute(`uv`,new _r(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new G;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Ti=class e extends kr{constructor(e=1,t=1,n=4,r=8,i=1){super(),this.type=`CapsuleGeometry`,this.parameters={radius:e,height:t,capSegments:n,radialSegments:r,heightSegments:i},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),r=Math.max(3,Math.floor(r)),i=Math.max(1,Math.floor(i));let a=[],o=[],s=[],c=[],l=t/2,u=Math.PI/2*e,d=t,f=2*u+d,p=n*2+i,m=r+1,h=new G,g=new G;for(let _=0;_<=p;_++){let v=0,y=0,b=0,x=0;if(_<=n){let t=_/n,r=t*Math.PI/2;y=-l-e*Math.cos(r),b=e*Math.sin(r),x=-e*Math.cos(r),v=t*u}else if(_<=n+i){let r=(_-n)/i;y=-l+r*t,b=e,x=0,v=u+r*d}else{let t=(_-n-i)/n,r=t*Math.PI/2;y=l+e*Math.sin(r),b=e*Math.cos(r),x=e*Math.sin(r),v=u+d+t*u}let S=Math.max(0,Math.min(1,v/f)),C=0;_===0?C=.5/r:_===p&&(C=-.5/r);for(let e=0;e<=r;e++){let t=e/r,n=t*Math.PI*2,i=Math.sin(n),a=Math.cos(n);g.x=-b*a,g.y=y,g.z=b*i,o.push(g.x,g.y,g.z),h.set(-b*a,x,b*i),h.normalize(),s.push(h.x,h.y,h.z),c.push(t+C,S)}if(_>0){let e=(_-1)*m;for(let t=0;t<r;t++){let n=e+t,r=e+t+1,i=_*m+t,o=_*m+t+1;a.push(n,r,i),a.push(r,o,i)}}}this.setIndex(a),this.setAttribute(`position`,new _r(o,3)),this.setAttribute(`normal`,new _r(s,3)),this.setAttribute(`uv`,new _r(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},Y=class e extends kr{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new _r(u,3)),this.setAttribute(`normal`,new _r(d,3)),this.setAttribute(`uv`,new _r(f,2));function _(){let a=new G,_=new G,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new W,m=new G,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ei=class e extends Y{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Di=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){B(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),c=n[r]-a,c<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new W:new G);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new G,r=[],i=[],a=[],o=new G,s=new Zt;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new G)}i[0]=new G,a[0]=new G;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(H(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(H(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Oi=class extends Di{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new W){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},ki=class extends Oi{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function Ai(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var ji=new G,Mi=new Ai,Ni=new Ai,Pi=new Ai,Fi=class extends Di{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new G){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1);let c,l;this.closed||o>0?c=r[(o-1)%i]:(ji.subVectors(r[0],r[1]).add(r[0]),c=ji);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(ji.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=ji),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),Mi.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),Ni.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),Pi.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(Mi.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),Ni.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),Pi.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(Mi.calc(s),Ni.calc(s),Pi.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new G().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Ii(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function Li(e,t){let n=1-e;return n*n*t}function Ri(e,t){return 2*(1-e)*e*t}function zi(e,t){return e*e*t}function Bi(e,t,n,r){return Li(e,t)+Ri(e,n)+zi(e,r)}function Vi(e,t){let n=1-e;return n*n*n*t}function Hi(e,t){let n=1-e;return 3*n*n*e*t}function Ui(e,t){return 3*(1-e)*e*e*t}function Wi(e,t){return e*e*e*t}function Gi(e,t,n,r,i){return Vi(e,t)+Hi(e,n)+Ui(e,r)+Wi(e,i)}var Ki=class extends Di{constructor(e=new W,t=new W,n=new W,r=new W){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new W){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(Gi(e,r.x,i.x,a.x,o.x),Gi(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},qi=class extends Di{constructor(e=new G,t=new G,n=new G,r=new G){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new G){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(Gi(e,r.x,i.x,a.x,o.x),Gi(e,r.y,i.y,a.y,o.y),Gi(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ji=class extends Di{constructor(e=new W,t=new W){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new W){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new W){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Yi=class extends Di{constructor(e=new G,t=new G){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new G){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new G){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Xi=class extends Di{constructor(e=new W,t=new W,n=new W){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new W){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(Bi(e,r.x,i.x,a.x),Bi(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Zi=class extends Di{constructor(e=new G,t=new G,n=new G){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new G){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(Bi(e,r.x,i.x,a.x),Bi(e,r.y,i.y,a.y),Bi(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Qi=class extends Di{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new W){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(Ii(o,s.x,c.x,l.x,u.x),Ii(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new W().fromArray(n))}return this}},$i=Object.freeze({__proto__:null,ArcCurve:ki,CatmullRomCurve3:Fi,CubicBezierCurve:Ki,CubicBezierCurve3:qi,EllipseCurve:Oi,LineCurve:Ji,LineCurve3:Yi,QuadraticBezierCurve:Xi,QuadraticBezierCurve3:Zi,SplineCurve:Qi}),ea=class extends Di{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new $i[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new $i[n.type]().fromJSON(n))}return this}},ta=class extends ea{constructor(e){super(),this.type=`Path`,this.currentPoint=new W,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new Ji(this.currentPoint.clone(),new W(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new Xi(this.currentPoint.clone(),new W(e,t),new W(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new Ki(this.currentPoint.clone(),new W(e,t),new W(n,r),new W(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new Qi([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new Oi(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},na=class extends ta{constructor(e){super(e),this.uuid=ot(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new ta().fromJSON(n))}return this}};function ra(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=ia(e,0,i,n,!0),o=[];if(!a||a.next===a.prev)return o;let s,c,l;if(r&&(a=da(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return oa(a,o,n,s,c,l,0),o}function ia(e,t,n,r,i){let a;if(i===Fa(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=Ma(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=Ma(i/r|0,e[i],e[i+1],a);return a&&wa(a,a.next)&&(Na(a),a=a.next),a}function aa(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(wa(n,n.next)||Ca(n.prev,n,n.next)===0)){if(Na(n),n=t=n.prev,n===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function oa(e,t,n,r,i,a,o){if(!e)return;!o&&a&&ga(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?ca(e,r,i,a):sa(e))t.push(c.i,e.i,l.i),Na(e),e=l.next,s=l.next;else if(e=l,e===s){o?o===1?(e=la(aa(e),t),oa(e,t,n,r,i,a,2)):o===2&&ua(e,t,n,r,i,a):oa(aa(e),t,n,r,i,a,1);break}}}function sa(e){let t=e.prev,n=e,r=e.next;if(Ca(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=Math.min(i,a,o),d=Math.min(s,c,l),f=Math.max(i,a,o),p=Math.max(s,c,l),m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&xa(i,s,a,c,o,l,m.x,m.y)&&Ca(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function ca(e,t,n,r){let i=e.prev,a=e,o=e.next;if(Ca(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=Math.min(s,c,l),m=Math.min(u,d,f),h=Math.max(s,c,l),g=Math.max(u,d,f),_=va(p,m,t,n,r),v=va(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&xa(s,u,c,d,l,f,y.x,y.y)&&Ca(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&xa(s,u,c,d,l,f,b.x,b.y)&&Ca(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&xa(s,u,c,d,l,f,y.x,y.y)&&Ca(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&xa(s,u,c,d,l,f,b.x,b.y)&&Ca(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function la(e,t){let n=e;do{let r=n.prev,i=n.next.next;!wa(r,i)&&Ta(r,n,n.next,i)&&ka(r,i)&&ka(i,r)&&(t.push(r.i,n.i,i.i),Na(n),Na(n.next),n=e=i),n=n.next}while(n!==e);return aa(n)}function ua(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&Sa(o,e)){let s=ja(o,e);o=aa(o,o.next),s=aa(s,s.next),oa(o,t,n,r,i,a,0),oa(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function da(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=ia(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(ya(o))}i.sort(fa);for(let e=0;e<i.length;e++)n=pa(i[e],n);return n}function fa(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y,n===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x))),n}function pa(e,t){let n=ma(e,t);if(!n)return t;let r=ja(n,e);return aa(r,r.next),aa(n,n.next)}function ma(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(wa(e,n))return n;do{if(wa(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&ba(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);ka(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&ha(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}function ha(e,t){return Ca(e.prev,e,t.prev)<0&&Ca(t.next,e,e.next)<0}function ga(e,t,n,r){let i=e;do i.z===0&&(i.z=va(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,_a(i)}function _a(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ,o);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}function va(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function ya(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function ba(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function xa(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&ba(e,t,n,r,i,a,o,s)}function Sa(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!Oa(e,t)&&(ka(e,t)&&ka(t,e)&&Aa(e,t)&&(Ca(e.prev,e,t.prev)||Ca(e,t.prev,t))||wa(e,t)&&Ca(e.prev,e,e.next)>0&&Ca(t.prev,t,t.next)>0)}function Ca(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function wa(e,t){return e.x===t.x&&e.y===t.y}function Ta(e,t,n,r){let i=Da(Ca(e,t,n)),a=Da(Ca(e,t,r)),o=Da(Ca(n,r,e)),s=Da(Ca(n,r,t));return!!(i!==a&&o!==s||i===0&&Ea(e,n,t)||a===0&&Ea(e,r,t)||o===0&&Ea(n,e,r)||s===0&&Ea(n,t,r))}function Ea(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function Da(e){return e>0?1:e<0?-1:0}function Oa(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&Ta(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function ka(e,t){return Ca(e.prev,e,e.next)<0?Ca(e,t,e.next)>=0&&Ca(e,e.prev,t)>=0:Ca(e,t,e.prev)<0||Ca(e,e.next,t)<0}function Aa(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function ja(e,t){let n=Pa(e.i,e.x,e.y),r=Pa(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function Ma(e,t,n,r){let i=Pa(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function Na(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function Pa(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Fa(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var Ia=class{static triangulate(e,t,n=2){return ra(e,t,n)}},La=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];Ra(e),za(n,e);let a=e.length;t.forEach(Ra);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,za(n,t[e]);let o=Ia.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function Ra(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function za(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var Ba=class e extends kr{constructor(e=new na([new W(.5,.5),new W(-.5,.5),new W(-.5,-.5),new W(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++)a(e[t]);this.setAttribute(`position`,new _r(r,3)),this.setAttribute(`uv`,new _r(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?Va:t.UVGenerator,g,_=!1,v,y,b,x;if(m){g=m.getSpacedPoints(s),_=!0,l=!1;let e=m.isCatmullRomCurve3?m.closed:!1;v=m.computeFrenetFrames(s,e),y=new G,b=new G,x=new G}l||(p=0,u=0,d=0,f=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;if(!La.isClockWise(C)){C=C.reverse();for(let e=0,t=w.length;e<t;e++){let t=w[e];La.isClockWise(t)&&(w[e]=t.reverse())}}function T(e){let t=e[0];for(let n=1;n<=e.length;n++){let r=n%e.length,i=e[r],a=i.x-t.x,o=i.y-t.y,s=a*a+o*o,c=Math.max(Math.abs(i.x),Math.abs(i.y),Math.abs(t.x),Math.abs(t.y));s<=10000000000000001e-36*c*c?(e.splice(r,1),n--):t=i}}T(C),w.forEach(T);let E=w.length,D=C;for(let e=0;e<E;e++){let t=w[e];C=C.concat(t)}function O(e,t,n){return t||V(`ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let k=C.length;function A(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new W(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new W(r/a,i/a)}let j=[];for(let e=0,t=D.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),j[e]=A(D[e],D[n],D[r]);let ee=[],M,te=j.concat();for(let e=0,t=E;e<t;e++){let t=w[e];M=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),M[e]=A(t[e],t[r],t[i]);ee.push(M),te=te.concat(M)}let N;if(p===0)N=La.triangulateShape(D,w);else{let e=[],t=[];for(let n=0;n<p;n++){let r=n/p,i=u*Math.cos(r*Math.PI/2),a=d*Math.sin(r*Math.PI/2)+f;for(let t=0,n=D.length;t<n;t++){let n=O(D[t],j[t],a);ae(n.x,n.y,-i),r===0&&e.push(n)}for(let e=0,n=E;e<n;e++){let n=w[e];M=ee[e];let o=[];for(let e=0,t=n.length;e<t;e++){let t=O(n[e],M[e],a);ae(t.x,t.y,-i),r===0&&o.push(t)}r===0&&t.push(o)}}N=La.triangulateShape(e,t)}let P=N.length,ne=d+f;for(let e=0;e<k;e++){let t=l?O(C[e],te[e],ne):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),ae(x.x,x.y,x.z)):ae(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<k;t++){let n=l?O(C[t],te[t],ne):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),ae(x.x,x.y,x.z)):ae(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=D.length;e<t;e++){let t=O(D[e],j[e],r);ae(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];M=ee[e];for(let e=0,i=t.length;e<i;e++){let i=O(t[e],M[e],r);_?ae(i.x,i.y+g[s-1].y,g[s-1].x+n):ae(i.x,i.y,c+n)}}}re(),F();function re(){let e=r.length/3;if(l){let e=0,t=k*e;for(let e=0;e<P;e++){let n=N[e];oe(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=k*e;for(let e=0;e<P;e++){let n=N[e];oe(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<P;e++){let t=N[e];oe(t[2],t[1],t[0])}for(let e=0;e<P;e++){let t=N[e];oe(t[0]+k*s,t[1]+k*s,t[2]+k*s)}}n.addGroup(e,r.length/3-e,0)}function F(){let e=r.length/3,t=0;ie(D,t),t+=D.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];ie(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}function ie(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=k*e,a=k*(e+1);I(t+r+n,t+i+n,t+i+a,t+r+a)}}}function ae(e,t,n){a.push(e),a.push(t),a.push(n)}function oe(e,t,i){se(e),se(t),se(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);ce(o[0]),ce(o[1]),ce(o[2])}function I(e,t,i,a){se(e),se(t),se(a),se(t),se(i),se(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);ce(s[0]),ce(s[1]),ce(s[3]),ce(s[1]),ce(s[2]),ce(s[3])}function se(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function ce(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return Ha(this.parameters.shapes,this.parameters.options,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new $i[i.type]().fromJSON(i)),new e(r,t.options)}},Va={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new W(a,o),new W(s,c),new W(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new W(o,1-c),new W(l,1-d),new W(f,1-m),new W(h,1-_)]:[new W(s,1-c),new W(u,1-d),new W(p,1-m),new W(g,1-_)]}};function Ha(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}var Ua=class e extends kr{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new _r(p,3)),this.setAttribute(`normal`,new _r(m,3)),this.setAttribute(`uv`,new _r(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},Wa=class e extends kr{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new G,p=new W;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r,a=r+n+1,s=r+n+2,c=r+1;o.push(i,a,c),o.push(a,s,c)}}this.setIndex(o),this.setAttribute(`position`,new _r(s,3)),this.setAttribute(`normal`,new _r(c,3)),this.setAttribute(`uv`,new _r(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},Ga=class e extends kr{constructor(e=new na([new W(0,.5),new W(-.5,-.5),new W(.5,-.5)]),t=12){super(),this.type=`ShapeGeometry`,this.parameters={shapes:e,curveSegments:t};let n=[],r=[],i=[],a=[],o=0,s=0;if(Array.isArray(e)===!1)c(e);else for(let t=0;t<e.length;t++)c(e[t]),this.addGroup(o,s,t),o+=s,s=0;this.setIndex(n),this.setAttribute(`position`,new _r(r,3)),this.setAttribute(`normal`,new _r(i,3)),this.setAttribute(`uv`,new _r(a,2));function c(e){let o=r.length/3,c=e.extractPoints(t),l=c.shape,u=c.holes;La.isClockWise(l)===!1&&(l=l.reverse());for(let e=0,t=u.length;e<t;e++){let t=u[e];La.isClockWise(t)===!0&&(u[e]=t.reverse())}let d=La.triangulateShape(l,u);for(let e=0,t=u.length;e<t;e++){let t=u[e];l=l.concat(t)}for(let e=0,t=l.length;e<t;e++){let t=l[e];r.push(t.x,t.y,0),i.push(0,0,1),a.push(t.x,t.y)}for(let e=0,t=d.length;e<t;e++){let t=d[e],r=t[0]+o,i=t[1]+o,a=t[2]+o;n.push(r,i,a),s+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return Ka(this.parameters.shapes,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}return new e(r,t.curveSegments)}};function Ka(e,t){if(t.shapes=[],Array.isArray(e))for(let n=0,r=e.length;n<r;n++){let r=e[n];t.shapes.push(r.uuid)}else t.shapes.push(e.uuid);return t}var qa=class e extends kr{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new G,d=new G,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=0;f===0&&a===0?v=.5/t:f===n&&s===Math.PI&&(v=-.5/t);for(let n=0;n<=t;n++){let s=n/t;u.x=-e*Math.cos(r+s*i)*Math.sin(a+_*o),u.y=e*Math.cos(a+_*o),u.z=e*Math.sin(r+s*i)*Math.sin(a+_*o),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(s+v,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new _r(p,3)),this.setAttribute(`normal`,new _r(m,3)),this.setAttribute(`uv`,new _r(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function Ja(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(B(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone():Array.isArray(i)?t[n][r]=i.slice():t[n][r]=i}}return t}function Ya(e){let t={};for(let n=0;n<e.length;n++){let r=Ja(e[n]);for(let e in r)t[e]=r[e]}return t}function Xa(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function Za(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Ft.workingColorSpace}var Qa={clone:Ja,merge:Ya},$a=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,eo=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,to=class extends jr{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=$a,this.fragmentShader=eo,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ja(e.uniforms),this.uniformsGroups=Xa(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},no=class extends to{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},ro=class extends jr{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new K(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new K(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new W(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new cn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},io=class extends jr{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=Le,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ao=class extends jr{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function oo(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}var so=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`call to abstract method`)}intervalChanged_(){}},co=class extends so{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Pe,endingEnd:Pe}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case Fe:i=e,o=2*t-n;break;case Ie:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case Fe:a=e,s=2*n-t;break;case Ie:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},lo=class extends so{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},uo=class extends so{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},fo=class extends so{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.settings||this.DefaultSettings_,u=l.inTangents,d=l.outTangents;if(!u||!d){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let f=o*2,p=e-1;for(let l=0;l!==o;++l){let o=a[c+l],m=a[s+l],h=p*f+l*2,g=d[h],_=d[h+1],v=e*f+l*2,y=u[v],b=u[v+1],x=(n-t)/(r-t),S,C,w,T,E;for(let e=0;e<8;e++){S=x*x,C=S*x,w=1-x,T=w*w,E=T*w;let e=E*t+3*T*x*g+3*w*S*y+C*r-n;if(Math.abs(e)<1e-10)break;let i=3*T*(g-t)+6*w*x*(y-g)+3*S*(r-y);if(Math.abs(i)<1e-10)break;x-=e/i,x=Math.max(0,Math.min(1,x))}i[l]=E*o+3*T*x*_+3*w*S*b+C*m}return i}},po=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=oo(t,this.TimeBufferType),this.values=oo(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:oo(e.times,Array),values:oo(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new uo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new lo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new co(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new fo(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.settings=this.settings),t}setInterpolation(e){let t;switch(e){case z:t=this.InterpolantFactoryMethodDiscrete;break;case je:t=this.InterpolantFactoryMethodLinear;break;case Me:t=this.InterpolantFactoryMethodSmooth;break;case Ne:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return B(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return z;case this.InterpolantFactoryMethodLinear:return je;case this.InterpolantFactoryMethodSmooth:return Me;case this.InterpolantFactoryMethodBezier:return Ne}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(V(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(V(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){V(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){V(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&Ke(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){V(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===Me,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,n}};po.prototype.ValueTypeName=``,po.prototype.TimeBufferType=Float32Array,po.prototype.ValueBufferType=Float32Array,po.prototype.DefaultInterpolation=je;var mo=class extends po{constructor(e,t,n){super(e,t,n)}};mo.prototype.ValueTypeName=`bool`,mo.prototype.ValueBufferType=Array,mo.prototype.DefaultInterpolation=z,mo.prototype.InterpolantFactoryMethodLinear=void 0,mo.prototype.InterpolantFactoryMethodSmooth=void 0;var ho=class extends po{constructor(e,t,n,r){super(e,t,n,r)}};ho.prototype.ValueTypeName=`color`;var go=class extends po{constructor(e,t,n,r){super(e,t,n,r)}};go.prototype.ValueTypeName=`number`;var _o=class extends so{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)Dt.slerpFlat(i,0,a,c-o,a,c,s);return i}},vo=class extends po{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new _o(this.times,this.values,this.getValueSize(),e)}};vo.prototype.ValueTypeName=`quaternion`,vo.prototype.InterpolantFactoryMethodSmooth=void 0;var yo=class extends po{constructor(e,t,n){super(e,t,n)}};yo.prototype.ValueTypeName=`string`,yo.prototype.ValueBufferType=Array,yo.prototype.DefaultInterpolation=z,yo.prototype.InterpolantFactoryMethodLinear=void 0,yo.prototype.InterpolantFactoryMethodSmooth=void 0;var bo=class extends po{constructor(e,t,n,r){super(e,t,n,r)}};bo.prototype.ValueTypeName=`vector`;var xo=class extends Tn{constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new K(e),this.intensity=t}dispose(){this.dispatchEvent({type:`dispose`})}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},So=class extends xo{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(Tn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new K(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Co=new Zt,wo=new G,To=new G,Eo=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new W(512,512),this.mapType=d,this.map=null,this.mapPass=null,this.matrix=new Zt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ci,this._frameExtents=new W(1,1),this._viewportCount=1,this._viewports=[new Kt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;wo.setFromMatrixPosition(e.matrixWorld),t.position.copy(wo),To.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(To),t.updateMatrixWorld(),Co.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Co,t.coordinateSystem,t.reversedDepth),t.coordinateSystem===2001||t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Co)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Do=new G,Oo=new Dt,ko=new G,Ao=class extends Tn{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new Zt,this.projectionMatrix=new Zt,this.projectionMatrixInverse=new Zt,this.coordinateSystem=We,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Do,Oo,ko),ko.x===1&&ko.y===1&&ko.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Do,Oo,ko.set(1,1,1)).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorld.decompose(Do,Oo,ko),ko.x===1&&ko.y===1&&ko.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Do,Oo,ko.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},jo=new G,Mo=new W,No=new W,Po=class extends Ao{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=at*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(it*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return at*2*Math.atan(Math.tan(it*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){jo.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(jo.x,jo.y).multiplyScalar(-e/jo.z),jo.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(jo.x,jo.y).multiplyScalar(-e/jo.z)}getViewSize(e,t){return this.getViewBounds(e,Mo,No),t.subVectors(No,Mo)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(it*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Fo=class extends Ao{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Io=class extends Eo{constructor(){super(new Fo(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Lo=class extends xo{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(Tn.DEFAULT_UP),this.updateMatrix(),this.target=new Tn,this.shadow=new Io}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},Ro=-90,zo=1,Bo=class extends Tn{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Po(Ro,zo,e,t);r.layers=this.layers,this.add(r);let i=new Po(Ro,zo,e,t);i.layers=this.layers,this.add(i);let a=new Po(Ro,zo,e,t);a.layers=this.layers,this.add(a);let o=new Po(Ro,zo,e,t);o.layers=this.layers,this.add(o);let s=new Po(Ro,zo,e,t);s.layers=this.layers,this.add(s);let c=new Po(Ro,zo,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.generateMipmaps=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Vo=class extends Po{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}},Ho=`\\[\\]\\.:\\/`,Uo=RegExp(`[\\[\\]\\.:\\/]`,`g`),Wo=`[^\\[\\]\\.:\\/]`,Go=`[^`+Ho.replace(`\\.`,``)+`]`,Ko=`((?:WC+[\\/:])*)`.replace(`WC`,Wo),qo=`(WCOD+)?`.replace(`WCOD`,Go),Jo=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,Wo),Yo=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,Wo),Xo=RegExp(`^`+Ko+qo+Jo+Yo+`$`),Zo=[`material`,`materials`,`bones`,`map`],Qo=class{constructor(e,t,n){let r=n||$o.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},$o=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(Uo,``)}static parseTrackName(e){let t=Xo.exec(e);if(t===null)throw Error(`PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);Zo.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){B(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){V(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){V(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){V(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){V(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){V(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){V(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){V(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){V(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){V(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){V(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};$o.Composite=Qo,$o.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},$o.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},$o.prototype.GetterByBindingType=[$o.prototype._getValue_direct,$o.prototype._getValue_array,$o.prototype._getValue_arrayElement,$o.prototype._getValue_toArray],$o.prototype.SetterByBindingTypeAndVersioning=[[$o.prototype._setValue_direct,$o.prototype._setValue_direct_setNeedsUpdate,$o.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[$o.prototype._setValue_array,$o.prototype._setValue_array_setNeedsUpdate,$o.prototype._setValue_array_setMatrixWorldNeedsUpdate],[$o.prototype._setValue_arrayElement,$o.prototype._setValue_arrayElement_setNeedsUpdate,$o.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[$o.prototype._setValue_fromArray,$o.prototype._setValue_fromArray_setNeedsUpdate,$o.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var es=new Zt,ts=class{constructor(e,t,n=0,r=1/0){this.ray=new zr(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new ln,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):V(`Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return es.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(es),this}intersectObject(e,t=!0,n=[]){return rs(e,this,n,t),n.sort(ns),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)rs(e[r],this,n,t);return n.sort(ns),n}};function ns(e,t){return e.distance-t.distance}function rs(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)rs(r[e],t,n,!0)}}var is=class{constructor(e=1,t=0,n=0){this.radius=e,this.phi=t,this.theta=n}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){let e=1e-6;return this.phi=H(this.phi,e,Math.PI-e),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(H(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}},as=class extends tt{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){e===void 0?B(`Controls: connect() now requires an element.`):(this.domElement!==null&&this.disconnect(),this.domElement=e)}disconnect(){}dispose(){}update(){}};function os(e,t,n,r){let i=ss(r);switch(n){case w:return e*t;case k:case A:return e*t/i.components*i.byteLength;case j:case ee:return e*t*2/i.components*i.byteLength;case T:return e*t*3/i.components*i.byteLength;case E:case M:return e*t*4/i.components*i.byteLength;case te:case N:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case P:case ne:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case F:case ae:return Math.max(e,16)*Math.max(t,8)/4;case re:case ie:return Math.max(e,8)*Math.max(t,8)/2;case oe:case I:case ce:case le:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case se:case ue:case de:case fe:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case pe:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case me:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case he:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case ge:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case _e:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case ve:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case ye:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case be:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case xe:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case Se:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Ce:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case we:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Te:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Ee:case L:case De:return Math.ceil(e/4)*Math.ceil(t/4)*16;case Oe:case ke:return Math.ceil(e/4)*Math.ceil(t/4)*8;case R:case Ae:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function ss(e){switch(e){case d:case f:return{byteLength:1,components:1};case m:case p:case v:return{byteLength:2,components:1};case y:case b:return{byteLength:2,components:4};case g:case h:case _:return{byteLength:4,components:1};case S:case C:return{byteLength:4,components:3}}throw Error(`Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`183`}})),typeof window<`u`&&(window.__THREE__?B(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`183`);function cs(){let e=null,t=!1,n=null,r=null;function i(t,a){n(t,a),r=e.requestAnimationFrame(i)}return{start:function(){t!==!0&&n!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function ls(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var X={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
		vec3 iridescenceFresnelDielectric;
		vec3 iridescenceFresnelMetallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return v;
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
vec3 BRDF_GGX_Multiscatter( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 dfgV = texture2D( dfgLUT, vec2( material.roughness, dotNV ) ).rg;
	vec2 dfgL = texture2D( dfgLUT, vec2( material.roughness, dotNL ) ).rg;
	vec3 FssEss_V = material.specularColorBlended * dfgV.x + material.specularF90 * dfgV.y;
	vec3 FssEss_L = material.specularColorBlended * dfgL.x + material.specularF90 * dfgL.y;
	float Ess_V = dfgV.x + dfgV.y;
	float Ess_L = dfgL.x + dfgL.y;
	float Ems_V = 1.0 - Ess_V;
	float Ems_L = 1.0 - Ess_L;
	vec3 Favg = material.specularColorBlended + ( 1.0 - material.specularColorBlended ) * 0.047619;
	vec3 Fms = FssEss_V * FssEss_L * Favg / ( 1.0 - Ems_V * Ems_L * Favg + EPSILON );
	float compensationFactor = Ems_V * Ems_L;
	vec3 multiScatter = Fms * compensationFactor;
	return singleScatter + multiScatter;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnelDielectric, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceFresnelMetallic, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( material.iridescenceFresnelDielectric, material.iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},Z={common:{diffuse:{value:new K(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new At},alphaMap:{value:null},alphaMapTransform:{value:new At},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new At}},envmap:{envMap:{value:null},envMapRotation:{value:new At},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new At}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new At}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new At},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new At},normalScale:{value:new W(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new At},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new At}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new At}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new At}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new K(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new K(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new At},alphaTest:{value:0},uvTransform:{value:new At}},sprite:{diffuse:{value:new K(0xffffff)},opacity:{value:1},center:{value:new W(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new At},alphaMap:{value:null},alphaMapTransform:{value:new At},alphaTest:{value:0}}},us={basic:{uniforms:Ya([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.fog]),vertexShader:X.meshbasic_vert,fragmentShader:X.meshbasic_frag},lambert:{uniforms:Ya([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new K(0)},envMapIntensity:{value:1}}]),vertexShader:X.meshlambert_vert,fragmentShader:X.meshlambert_frag},phong:{uniforms:Ya([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new K(0)},specular:{value:new K(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:X.meshphong_vert,fragmentShader:X.meshphong_frag},standard:{uniforms:Ya([Z.common,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.roughnessmap,Z.metalnessmap,Z.fog,Z.lights,{emissive:{value:new K(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:X.meshphysical_vert,fragmentShader:X.meshphysical_frag},toon:{uniforms:Ya([Z.common,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.gradientmap,Z.fog,Z.lights,{emissive:{value:new K(0)}}]),vertexShader:X.meshtoon_vert,fragmentShader:X.meshtoon_frag},matcap:{uniforms:Ya([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,{matcap:{value:null}}]),vertexShader:X.meshmatcap_vert,fragmentShader:X.meshmatcap_frag},points:{uniforms:Ya([Z.points,Z.fog]),vertexShader:X.points_vert,fragmentShader:X.points_frag},dashed:{uniforms:Ya([Z.common,Z.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:X.linedashed_vert,fragmentShader:X.linedashed_frag},depth:{uniforms:Ya([Z.common,Z.displacementmap]),vertexShader:X.depth_vert,fragmentShader:X.depth_frag},normal:{uniforms:Ya([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,{opacity:{value:1}}]),vertexShader:X.meshnormal_vert,fragmentShader:X.meshnormal_frag},sprite:{uniforms:Ya([Z.sprite,Z.fog]),vertexShader:X.sprite_vert,fragmentShader:X.sprite_frag},background:{uniforms:{uvTransform:{value:new At},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:X.background_vert,fragmentShader:X.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new At}},vertexShader:X.backgroundCube_vert,fragmentShader:X.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:X.cube_vert,fragmentShader:X.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:X.equirect_vert,fragmentShader:X.equirect_frag},distance:{uniforms:Ya([Z.common,Z.displacementmap,{referencePosition:{value:new G},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:X.distance_vert,fragmentShader:X.distance_frag},shadow:{uniforms:Ya([Z.lights,Z.fog,{color:{value:new K(0)},opacity:{value:1}}]),vertexShader:X.shadow_vert,fragmentShader:X.shadow_frag}};us.physical={uniforms:Ya([us.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new At},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new At},clearcoatNormalScale:{value:new W(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new At},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new At},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new At},sheen:{value:0},sheenColor:{value:new K(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new At},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new At},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new At},transmissionSamplerSize:{value:new W},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new At},attenuationDistance:{value:0},attenuationColor:{value:new K(0)},specularColor:{value:new K(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new At},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new At},anisotropyVector:{value:new W},anisotropyMap:{value:null},anisotropyMapTransform:{value:new At}}]),vertexShader:X.meshphysical_vert,fragmentShader:X.meshphysical_frag};var ds={r:0,b:0,g:0},fs=new cn,ps=new Zt;function ms(e,t,n,r,i,a){let o=new K(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&(i.isCubeTexture||i.mapping===306)?(l===void 0&&(l=new q(new J(1,1,1),new to({name:`BackgroundCubeMaterial`,uniforms:Ja(us.backgroundCube.uniforms),vertexShader:us.backgroundCube.vertexShader,fragmentShader:us.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),fs.copy(n.backgroundRotation),fs.x*=-1,fs.y*=-1,fs.z*=-1,i.isCubeTexture&&i.isRenderTargetTexture===!1&&(fs.y*=-1,fs.z*=-1),l.material.uniforms.envMap.value=i,l.material.uniforms.flipEnvMap.value=i.isCubeTexture&&i.isRenderTargetTexture===!1?-1:1,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(ps.makeRotationFromEuler(fs)),l.material.toneMapped=Ft.getTransfer(i.colorSpace)!==Ve,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new q(new Ua(2,2),new to({name:`BackgroundMaterial`,uniforms:Ja(us.background.uniforms),vertexShader:us.background.vertexShader,fragmentShader:us.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Ft.getTransfer(i.colorSpace)!==Ve,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(ds,Za(e)),n.buffers.color.setClear(ds.r,ds.g,ds.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function hs(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.stride,p=s.offset;if(t.isInstancedInterleavedBuffer){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function gs(e,t,n){let r;function i(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=i,this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)},this.renderMultiDrawInstances=function(e,a,o,s){if(o===0)return;let c=t.get(`WEBGL_multi_draw`);if(c===null)for(let t=0;t<e.length;t++)i(e[t],a[t],s[t]);else{c.multiDrawArraysInstancedWEBGL(r,e,0,a,0,s,0,o);let t=0;for(let e=0;e<o;e++)t+=a[e]*s[e];n.update(t,r,1)}}}function _s(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE)&&n!==1015&&!i)}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(B(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.logarithmicDepthBuffer===!0,f=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:d,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function vs(e){let t=this,n=null,r=0,i=!1,a=!1,o=new ii,s=new At,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var ys=4,bs=[.125,.215,.35,.446,.526,.582],xs=20,Ss=256,Cs=new Fo,ws=new K,Ts=null,Es=0,Ds=0,Os=!1,ks=new G,As=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=ks}=i;Ts=this._renderer.getRenderTarget(),Es=this._renderer.getActiveCubeFace(),Ds=this._renderer.getActiveMipmapLevel(),Os=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,r,s,o),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ls(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Is(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(Ts,Es,Ds),this._renderer.xr.enabled=Os,e.scissorTest=!1,Ns(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Ts=this._renderer.getRenderTarget(),Es=this._renderer.getActiveCubeFace(),Ds=this._renderer.getActiveMipmapLevel(),Os=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:c,minFilter:c,generateMipmaps:!1,type:v,format:E,colorSpace:ze,depthBuffer:!1},r=Ms(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Ms(e,t,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=js(r)),this._blurMaterial=Fs(r,e,t),this._ggxMaterial=Ps(r,e,t)}return r}_compileMaterial(e){let t=new q(new kr,e);this._renderer.compile(t,Cs)}_sceneToCubeUV(e,t,n,r,i){let a=new Po(90,1,t,n),o=[1,-1,1,1,1,1],s=[1,1,1,-1,-1,-1],c=this._renderer,l=c.autoClear,u=c.toneMapping;c.getClearColor(ws),c.toneMapping=0,c.autoClear=!1,c.state.buffers.depth.getReversed()&&(c.setRenderTarget(r),c.clearDepth(),c.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new q(new J,new Br({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1})));let d=this._backgroundBox,f=d.material,p=!1,m=e.background;m?m.isColor&&(f.color.copy(m),e.background=null,p=!0):(f.color.copy(ws),p=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x+s[t],i.y,i.z)):n===1?(a.up.set(0,0,o[t]),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y+s[t],i.z)):(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y,i.z+s[t]));let l=this._cubeSize;Ns(r,n*l,t>2?l:0,l,l),c.setRenderTarget(r),p&&c.render(d,a),c.render(e,a)}c.toneMapping=u,c.autoClear=l,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ls()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Is());let i=r?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=i;let o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;Ns(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,Cs)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodMeshes.length;for(let t=1;t<r;t++)this._applyGGXFilter(e,t-1,t);t.autoClear=n}_applyGGXFilter(e,t,n){let r=this._renderer,i=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;let s=a.uniforms,c=n/(this._lodMeshes.length-1),l=t/(this._lodMeshes.length-1),u=Math.sqrt(c*c-l*l)*(0+c*1.25),{_lodMax:d}=this,f=this._sizeLods[n],p=3*f*(n>d-ys?n-d+ys:0),m=4*(this._cubeSize-f);s.envMap.value=e.texture,s.roughness.value=u,s.mipInt.value=d-t,Ns(i,p,m,3*f,2*f),r.setRenderTarget(i),r.render(o,Cs),s.envMap.value=i.texture,s.roughness.value=0,s.mipInt.value=d-n,Ns(e,p,m,3*f,2*f),r.setRenderTarget(e),r.render(o,Cs)}_blur(e,t,n,r,i){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,r,`latitudinal`,i),this._halfBlur(a,e,n,n,r,`longitudinal`,i)}_halfBlur(e,t,n,r,i,a,o){let s=this._renderer,c=this._blurMaterial;a!==`latitudinal`&&a!==`longitudinal`&&V(`blur direction must be either latitudinal or longitudinal!`);let l=this._lodMeshes[r];l.material=c;let u=c.uniforms,d=this._sizeLods[n]-1,f=isFinite(i)?Math.PI/(2*d):2*Math.PI/39,p=i/f,m=isFinite(i)?1+Math.floor(3*p):xs;m>xs&&B(`sigmaRadians, ${i}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${xs}`);let h=[],g=0;for(let e=0;e<xs;++e){let t=e/p,n=Math.exp(-t*t/2);h.push(n),e===0?g+=n:e<m&&(g+=2*n)}for(let e=0;e<h.length;e++)h[e]=h[e]/g;u.envMap.value=e.texture,u.samples.value=m,u.weights.value=h,u.latitudinal.value=a===`latitudinal`,o&&(u.poleAxis.value=o);let{_lodMax:_}=this;u.dTheta.value=f,u.mipInt.value=_-n;let v=this._sizeLods[r];Ns(t,3*v*(r>_-ys?r-_+ys:0),4*(this._cubeSize-v),3*v,2*v),s.setRenderTarget(t),s.render(l,Cs)}};function js(e){let t=[],n=[],r=[],i=e,a=e-ys+1+bs.length;for(let o=0;o<a;o++){let a=2**i;t.push(a);let s=1/a;o>e-ys?s=bs[o-e+ys-1]:o===0&&(s=0),n.push(s);let c=1/(a-2),l=-c,u=1+c,d=[l,l,u,l,u,u,l,l,u,u,l,u],f=new Float32Array(108),p=new Float32Array(72),m=new Float32Array(36);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];f.set(r,18*e),p.set(d,12*e);let i=[e,e,e,e,e,e];m.set(i,6*e)}let h=new kr;h.setAttribute(`position`,new mr(f,3)),h.setAttribute(`uv`,new mr(p,2)),h.setAttribute(`faceIndex`,new mr(m,1)),r.push(new q(h,null)),i>ys&&i--}return{lodMeshes:r,sizeLods:t,sigmas:n}}function Ms(e,t,n){let r=new Jt(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function Ns(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function Ps(e,t,n){return new to({name:`PMREMGGXConvolution`,defines:{GGX_SAMPLES:Ss,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Rs(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Fs(e,t,n){let r=new Float32Array(xs),i=new G(0,1,0);return new to({name:`SphericalGaussianBlur`,defines:{n:xs,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:r},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:Rs(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Is(){return new to({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:Rs(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Ls(){return new to({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Rs(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Rs(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}var zs=class extends Jt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new bi(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new J(5,5,5),i=new to({name:`CubemapFromEquirect`,uniforms:Ja(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new q(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=c),new Bo(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}};function Bs(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return s(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new zs(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new As(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new As(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function Vs(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&Qe(`WebGLRenderer: `+e+` extension not supported.`),t}}}function Hs(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function s(e,t){return i[t.id]===!0||(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++),t}function c(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function l(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(i===void 0)return;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else{let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}let s=new(i.count>=65535?gr:hr)(n,1);s.version=o;let c=a.get(e);c&&t.remove(c),a.set(e,s)}function u(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)}return{get:s,update:c,getWireframeAttribute:u}}function Us(e,t,n){let r,i,a;function o(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))}this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=o,this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)},this.renderMultiDrawInstances=function(e,s,c,l){if(c===0)return;let u=t.get(`WEBGL_multi_draw`);if(u===null)for(let t=0;t<e.length;t++)o(e[t]/a,s[t],l[t]);else{u.multiDrawElementsInstancedWEBGL(r,s,0,i,e,0,l,0,c);let t=0;for(let e=0;e<c;e++)t+=s[e]*l[e];n.update(t,r,1)}}}function Ws(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:V(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function Gs(e,t,n){let r=new WeakMap,i=new Kt;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new Yt(h,p,m,u);g.type=_,g.needsUpdate=!0;let v=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new W(p,m)},r.set(o,d);function y(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,y)}o.addEventListener(`dispose`,y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function Ks(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var qs={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function Js(e,t,n,r,i){let a=new Jt(t,n,{type:e,depthBuffer:r,stencilBuffer:i}),o=new Jt(t,n,{type:v,depthBuffer:!1,stencilBuffer:!1}),s=new kr;s.setAttribute(`position`,new _r([-1,3,0,-1,-1,0,3,-1,0],3)),s.setAttribute(`uv`,new _r([0,2,0,0,2,0],2));let c=new no({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),l=new q(s,c),u=new Fo(-1,1,1,-1,0,1),d=null,f=null,p=!1,m,h=null,g=[],_=!1;this.setSize=function(e,t){a.setSize(e,t),o.setSize(e,t);for(let n=0;n<g.length;n++){let r=g[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){g=e,_=g.length>0&&g[0].isRenderPass===!0;let t=a.width,n=a.height;for(let e=0;e<g.length;e++){let r=g[e];r.setSize&&r.setSize(t,n)}},this.begin=function(e,t){if(p||e.toneMapping===0&&g.length===0)return!1;if(h=t,t!==null){let e=t.width,n=t.height;(a.width!==e||a.height!==n)&&this.setSize(e,n)}return _===!1&&e.setRenderTarget(a),m=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return _},this.end=function(e,t){e.toneMapping=m,p=!0;let n=a,r=o;for(let i=0;i<g.length;i++){let a=g[i];if(a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1)){let e=n;n=r,r=e}}if(d!==e.outputColorSpace||f!==e.toneMapping){d=e.outputColorSpace,f=e.toneMapping,c.defines={},Ft.getTransfer(d)===`srgb`&&(c.defines.SRGB_TRANSFER=``);let t=qs[f];t&&(c.defines[t]=``),c.needsUpdate=!0}c.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(h),e.render(l,u),h=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){a.dispose(),o.dispose(),s.dispose(),c.dispose()}}var Ys=new Gt,Xs=new Si(1,1),Zs=new Yt,Qs=new Xt,$s=new bi,ec=[],tc=[],nc=new Float32Array(16),rc=new Float32Array(9),ic=new Float32Array(4);function ac(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=ec[i];if(a===void 0&&(a=new Float32Array(i),ec[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function oc(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function sc(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function cc(e,t){let n=tc[t];n===void 0&&(n=new Int32Array(t),tc[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function lc(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function uc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(oc(n,t))return;e.uniform2fv(this.addr,t),sc(n,t)}}function dc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(oc(n,t))return;e.uniform3fv(this.addr,t),sc(n,t)}}function fc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(oc(n,t))return;e.uniform4fv(this.addr,t),sc(n,t)}}function pc(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(oc(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),sc(n,t)}else{if(oc(n,r))return;ic.set(r),e.uniformMatrix2fv(this.addr,!1,ic),sc(n,r)}}function mc(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(oc(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),sc(n,t)}else{if(oc(n,r))return;rc.set(r),e.uniformMatrix3fv(this.addr,!1,rc),sc(n,r)}}function hc(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(oc(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),sc(n,t)}else{if(oc(n,r))return;nc.set(r),e.uniformMatrix4fv(this.addr,!1,nc),sc(n,r)}}function gc(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function _c(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(oc(n,t))return;e.uniform2iv(this.addr,t),sc(n,t)}}function vc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(oc(n,t))return;e.uniform3iv(this.addr,t),sc(n,t)}}function yc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(oc(n,t))return;e.uniform4iv(this.addr,t),sc(n,t)}}function bc(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function xc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(oc(n,t))return;e.uniform2uiv(this.addr,t),sc(n,t)}}function Sc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(oc(n,t))return;e.uniform3uiv(this.addr,t),sc(n,t)}}function Cc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(oc(n,t))return;e.uniform4uiv(this.addr,t),sc(n,t)}}function wc(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;this.type===e.SAMPLER_2D_SHADOW?(Xs.compareFunction=n.isReversedDepthBuffer()?518:515,a=Xs):a=Ys,n.setTexture2D(t||a,i)}function Tc(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||Qs,i)}function Ec(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||$s,i)}function Dc(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||Zs,i)}function Oc(e){switch(e){case 5126:return lc;case 35664:return uc;case 35665:return dc;case 35666:return fc;case 35674:return pc;case 35675:return mc;case 35676:return hc;case 5124:case 35670:return gc;case 35667:case 35671:return _c;case 35668:case 35672:return vc;case 35669:case 35673:return yc;case 5125:return bc;case 36294:return xc;case 36295:return Sc;case 36296:return Cc;case 35678:case 36198:case 36298:case 36306:case 35682:return wc;case 35679:case 36299:case 36307:return Tc;case 35680:case 36300:case 36308:case 36293:return Ec;case 36289:case 36303:case 36311:case 36292:return Dc}}function kc(e,t){e.uniform1fv(this.addr,t)}function Ac(e,t){let n=ac(t,this.size,2);e.uniform2fv(this.addr,n)}function jc(e,t){let n=ac(t,this.size,3);e.uniform3fv(this.addr,n)}function Mc(e,t){let n=ac(t,this.size,4);e.uniform4fv(this.addr,n)}function Nc(e,t){let n=ac(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Pc(e,t){let n=ac(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Fc(e,t){let n=ac(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function Ic(e,t){e.uniform1iv(this.addr,t)}function Lc(e,t){e.uniform2iv(this.addr,t)}function Rc(e,t){e.uniform3iv(this.addr,t)}function zc(e,t){e.uniform4iv(this.addr,t)}function Bc(e,t){e.uniform1uiv(this.addr,t)}function Vc(e,t){e.uniform2uiv(this.addr,t)}function Hc(e,t){e.uniform3uiv(this.addr,t)}function Uc(e,t){e.uniform4uiv(this.addr,t)}function Wc(e,t,n){let r=this.cache,i=t.length,a=cc(n,i);oc(r,a)||(e.uniform1iv(this.addr,a),sc(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?Xs:Ys;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function Gc(e,t,n){let r=this.cache,i=t.length,a=cc(n,i);oc(r,a)||(e.uniform1iv(this.addr,a),sc(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||Qs,a[e])}function Kc(e,t,n){let r=this.cache,i=t.length,a=cc(n,i);oc(r,a)||(e.uniform1iv(this.addr,a),sc(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||$s,a[e])}function qc(e,t,n){let r=this.cache,i=t.length,a=cc(n,i);oc(r,a)||(e.uniform1iv(this.addr,a),sc(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||Zs,a[e])}function Jc(e){switch(e){case 5126:return kc;case 35664:return Ac;case 35665:return jc;case 35666:return Mc;case 35674:return Nc;case 35675:return Pc;case 35676:return Fc;case 5124:case 35670:return Ic;case 35667:case 35671:return Lc;case 35668:case 35672:return Rc;case 35669:case 35673:return zc;case 5125:return Bc;case 36294:return Vc;case 36295:return Hc;case 36296:return Uc;case 35678:case 36198:case 36298:case 36306:case 35682:return Wc;case 35679:case 36299:case 36307:return Gc;case 35680:case 36300:case 36308:case 36293:return Kc;case 36289:case 36303:case 36311:case 36292:return qc}}var Yc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Oc(t.type)}},Xc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Jc(t.type)}},Zc=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},Qc=/(\w+)(\])?(\[|\.)?/g;function $c(e,t){e.seq.push(t),e.map[t.id]=t}function el(e,t,n){let r=e.name,i=r.length;for(Qc.lastIndex=0;;){let a=Qc.exec(r),o=Qc.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){$c(n,l===void 0?new Yc(s,e,t):new Xc(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new Zc(s),$c(n,e)),n=e}}}var tl=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);el(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function nl(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var rl=37297,il=0;function al(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var ol=new At;function sl(e){Ft._getMatrix(ol,Ft.workingColorSpace,e);let t=`mat3( ${ol.elements.map(e=>e.toFixed(4))} )`;switch(Ft.getTransfer(e)){case Be:return[t,`LinearTransferOETF`];case Ve:return[t,`sRGBTransferOETF`];default:return B(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function cl(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+al(e.getShaderSource(t),r)}return i}function ll(e,t){let n=sl(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,`}`].join(`
`)}var ul={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function dl(e,t){let n=ul[t];return n===void 0?(B(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var fl=new G;function pl(){return Ft.getLuminanceCoefficients(fl),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${fl.x.toFixed(4)}, ${fl.y.toFixed(4)}, ${fl.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function ml(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(_l).join(`
`)}function hl(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function gl(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function _l(e){return e!==``}function vl(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function yl(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var bl=/^[ \t]*#include +<([\w\d./]+)>/gm;function xl(e){return e.replace(bl,Cl)}var Sl=new Map;function Cl(e,t){let n=X[t];if(n===void 0){let e=Sl.get(t);if(e!==void 0)n=X[e],B(`WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`Can not resolve #include <`+t+`>`)}return xl(n)}var wl=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Tl(e){return e.replace(wl,El)}function El(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function Dl(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var Ol={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function kl(e){return Ol[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var Al={301:`ENVMAP_TYPE_CUBE`,302:`ENVMAP_TYPE_CUBE`,306:`ENVMAP_TYPE_CUBE_UV`};function jl(e){return e.envMap===!1?`ENVMAP_TYPE_CUBE`:Al[e.envMapMode]||`ENVMAP_TYPE_CUBE`}var Ml={302:`ENVMAP_MODE_REFRACTION`};function Nl(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:Ml[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var Pl={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function Fl(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:Pl[e.combine]||`ENVMAP_BLENDING_NONE`}function Il(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}function Ll(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=kl(n),l=jl(n),u=Nl(n),d=Fl(n),f=Il(n),p=ml(n),m=hl(a),h=i.createProgram(),g,_,v=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(_l).join(`
`),g.length>0&&(g+=`
`),_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(_l).join(`
`),_.length>0&&(_+=`
`)):(g=[Dl(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(_l).join(`
`),_=[Dl(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,f?`#define CUBEUV_TEXEL_WIDTH `+f.texelWidth:``,f?`#define CUBEUV_TEXEL_HEIGHT `+f.texelHeight:``,f?`#define CUBEUV_MAX_MIP `+f.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:X.tonemapping_pars_fragment,n.toneMapping===0?``:dl(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,X.colorspace_pars_fragment,ll(`linearToOutputTexel`,n.outputColorSpace),pl(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(_l).join(`
`)),o=xl(o),o=vl(o,n),o=yl(o,n),s=xl(s),s=vl(s,n),s=yl(s,n),o=Tl(o),s=Tl(s),n.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[p,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+g,_=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+_);let y=v+g+o,b=v+_+s,x=nl(i,i.VERTEX_SHADER,y),S=nl(i,i.FRAGMENT_SHADER,b);i.attachShader(h,x),i.attachShader(h,S),n.index0AttributeName===void 0?n.morphTargets===!0&&i.bindAttribLocation(h,0,`position`):i.bindAttribLocation(h,0,n.index0AttributeName),i.linkProgram(h);function C(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(h)||``,r=i.getShaderInfoLog(x)||``,a=i.getShaderInfoLog(S)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(h,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,h,x,S);else{let e=cl(i,x,`vertex`),n=cl(i,S,`fragment`);V(`THREE.WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(h,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):B(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:g},fragmentShader:{log:c,prefix:_}})}i.deleteShader(x),i.deleteShader(S),w=new tl(i,h),T=gl(i,h)}let w;this.getUniforms=function(){return w===void 0&&C(this),w};let T;this.getAttributes=function(){return T===void 0&&C(this),T};let E=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=i.getProgramParameter(h,rl)),E},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(h),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=il++,this.cacheKey=t,this.usedTimes=1,this.program=h,this.vertexShader=x,this.fragmentShader=S,this}var Rl=0,zl=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,r=this._getShaderStage(t),i=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(i)===!1&&(a.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Bl(e),t.set(e,n)),n}},Bl=class{constructor(e){this.id=Rl++,this.code=e,this.usedTimes=0}};function Vl(e,t,n,r,i,a){let o=new ln,s=new zl,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f=r.precision,p={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function m(e){return c.add(e),e===0?`uv`:`uv${e}`}function h(i,o,l,u,h){let g=u.fog,_=h.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=b&&b.mapping===306?b.image.height:null,S=p[i.type];i.precision!==null&&(f=r.getMaxPrecision(i.precision),f!==i.precision&&B(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,f,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(S){let e=us[S];E=e.vertexShader,D=e.fragmentShader}else E=i.vertexShader,D=i.fragmentShader,s.update(i),O=s.getVertexShaderID(i),k=s.getFragmentShaderID(i);let A=e.getRenderTarget(),j=e.state.buffers.depth.getReversed(),ee=h.isInstancedMesh===!0,M=h.isBatchedMesh===!0,te=!!i.map,N=!!i.matcap,P=!!b,ne=!!i.aoMap,re=!!i.lightMap,F=!!i.bumpMap,ie=!!i.normalMap,ae=!!i.displacementMap,oe=!!i.emissiveMap,I=!!i.metalnessMap,se=!!i.roughnessMap,ce=i.anisotropy>0,le=i.clearcoat>0,ue=i.dispersion>0,de=i.iridescence>0,fe=i.sheen>0,pe=i.transmission>0,me=ce&&!!i.anisotropyMap,he=le&&!!i.clearcoatMap,ge=le&&!!i.clearcoatNormalMap,_e=le&&!!i.clearcoatRoughnessMap,ve=de&&!!i.iridescenceMap,ye=de&&!!i.iridescenceThicknessMap,be=fe&&!!i.sheenColorMap,xe=fe&&!!i.sheenRoughnessMap,Se=!!i.specularMap,Ce=!!i.specularColorMap,we=!!i.specularIntensityMap,Te=pe&&!!i.transmissionMap,Ee=pe&&!!i.thicknessMap,L=!!i.gradientMap,De=!!i.alphaMap,Oe=i.alphaTest>0,ke=!!i.alphaHash,R=!!i.extensions,Ae=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Ae=e.toneMapping);let z={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:f,batching:M,batchingColor:M&&h._colorsTexture!==null,instancing:ee,instancingColor:ee&&h.instanceColor!==null,instancingMorph:ee&&h.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:ze,alphaToCoverage:!!i.alphaToCoverage,map:te,matcap:N,envMap:P,envMapMode:P&&b.mapping,envMapCubeUVHeight:x,aoMap:ne,lightMap:re,bumpMap:F,normalMap:ie,displacementMap:ae,emissiveMap:oe,normalMapObjectSpace:ie&&i.normalMapType===1,normalMapTangentSpace:ie&&i.normalMapType===0,metalnessMap:I,roughnessMap:se,anisotropy:ce,anisotropyMap:me,clearcoat:le,clearcoatMap:he,clearcoatNormalMap:ge,clearcoatRoughnessMap:_e,dispersion:ue,iridescence:de,iridescenceMap:ve,iridescenceThicknessMap:ye,sheen:fe,sheenColorMap:be,sheenRoughnessMap:xe,specularMap:Se,specularColorMap:Ce,specularIntensityMap:we,transmission:pe,transmissionMap:Te,thicknessMap:Ee,gradientMap:L,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:De,alphaTest:Oe,alphaHash:ke,combine:i.combine,mapUv:te&&m(i.map.channel),aoMapUv:ne&&m(i.aoMap.channel),lightMapUv:re&&m(i.lightMap.channel),bumpMapUv:F&&m(i.bumpMap.channel),normalMapUv:ie&&m(i.normalMap.channel),displacementMapUv:ae&&m(i.displacementMap.channel),emissiveMapUv:oe&&m(i.emissiveMap.channel),metalnessMapUv:I&&m(i.metalnessMap.channel),roughnessMapUv:se&&m(i.roughnessMap.channel),anisotropyMapUv:me&&m(i.anisotropyMap.channel),clearcoatMapUv:he&&m(i.clearcoatMap.channel),clearcoatNormalMapUv:ge&&m(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:_e&&m(i.clearcoatRoughnessMap.channel),iridescenceMapUv:ve&&m(i.iridescenceMap.channel),iridescenceThicknessMapUv:ye&&m(i.iridescenceThicknessMap.channel),sheenColorMapUv:be&&m(i.sheenColorMap.channel),sheenRoughnessMapUv:xe&&m(i.sheenRoughnessMap.channel),specularMapUv:Se&&m(i.specularMap.channel),specularColorMapUv:Ce&&m(i.specularColorMap.channel),specularIntensityMapUv:we&&m(i.specularIntensityMap.channel),transmissionMapUv:Te&&m(i.transmissionMap.channel),thicknessMapUv:Ee&&m(i.thicknessMap.channel),alphaMapUv:De&&m(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(ie||ce),vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:h.isPoints===!0&&!!_.attributes.uv&&(te||De),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&ie===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:j,skinning:h.isSkinnedMesh===!0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Ae,decodeVideoTexture:te&&i.map.isVideoTexture===!0&&Ft.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:oe&&i.emissiveMap.isVideoTexture===!0&&Ft.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:R&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(R&&i.extensions.multiDraw===!0||M)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return z.vertexUv1s=c.has(1),z.vertexUv2s=c.has(2),z.vertexUv3s=c.has(3),c.clear(),z}function g(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(_(n,t),v(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function _(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapCubeUVHeight),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.morphAttributeCount),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function v(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),e.push(o.mask)}function y(e){let t=p[e.type],n;if(t){let e=us[t];n=Qa.clone(e.uniforms)}else n=e.uniforms;return n}function b(t,n){let r=u.get(n);return r===void 0?(r=new Ll(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function x(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function S(e){s.remove(e)}function C(){s.dispose()}return{getParameters:h,getProgramCacheKey:g,getUniforms:y,acquireProgram:b,releaseProgram:x,releaseShaderCache:S,programs:l,dispose:C}}function Hl(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function Ul(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Wl(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Gl(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.push(u):a.transparent===!0?i.push(u):n.push(u)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||Ul),r.length>1&&r.sort(t||Wl),i.length>1&&i.sort(t||Wl)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function Kl(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new Gl,e.set(t,[i])):n>=r.length?(i=new Gl,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function ql(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:n={direction:new G,color:new K};break;case`SpotLight`:n={position:new G,direction:new G,color:new K,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new G,color:new K,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new G,skyColor:new K,groundColor:new K};break;case`RectAreaLight`:n={color:new K,position:new G,halfWidth:new G,halfHeight:new G}}return e[t.id]=n,n}}}function Jl(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new W};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new W,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var Yl=0;function Xl(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function Zl(e){let t=new ql,n=Jl(),r={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new G);let i=new G,a=new Zt,o=new Zt;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0;i.sort(Xl);for(let e=0,y=i.length;e<y;e++){let y=i[e],b=y.color,x=y.intensity,S=y.distance,C=null;if(y.shadow&&y.shadow.map&&(C=y.shadow.map.texture.format===1030?y.shadow.map.texture:y.shadow.map.depthTexture||y.shadow.map.texture),y.isAmbientLight)a+=b.r*x,o+=b.g*x,s+=b.b*x;else if(y.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(y.sh.coefficients[e],x);v++}else if(y.isDirectionalLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[c]=t,r.directionalShadowMap[c]=C,r.directionalShadowMatrix[c]=y.shadow.matrix,p++}r.directional[c]=e,c++}else if(y.isSpotLight){let e=t.get(y);e.position.setFromMatrixPosition(y.matrixWorld),e.color.copy(b).multiplyScalar(x),e.distance=S,e.coneCos=Math.cos(y.angle),e.penumbraCos=Math.cos(y.angle*(1-y.penumbra)),e.decay=y.decay,r.spot[u]=e;let i=y.shadow;if(y.map&&(r.spotLightMap[g]=y.map,g++,i.updateMatrices(y),y.castShadow&&_++),r.spotLightMatrix[u]=i.matrix,y.castShadow){let e=n.get(y);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[u]=e,r.spotShadowMap[u]=C,h++}u++}else if(y.isRectAreaLight){let e=t.get(y);e.color.copy(b).multiplyScalar(x),e.halfWidth.set(y.width*.5,0,0),e.halfHeight.set(0,y.height*.5,0),r.rectArea[d]=e,d++}else if(y.isPointLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),e.distance=y.distance,e.decay=y.decay,y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[l]=t,r.pointShadowMap[l]=C,r.pointShadowMatrix[l]=y.shadow.matrix,m++}r.point[l]=e,l++}else if(y.isHemisphereLight){let e=t.get(y);e.skyColor.copy(y.color).multiplyScalar(x),e.groundColor.copy(y.groundColor).multiplyScalar(x),r.hemi[f]=e,f++}}d>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Z.LTC_FLOAT_1,r.rectAreaLTC2=Z.LTC_FLOAT_2):(r.rectAreaLTC1=Z.LTC_HALF_1,r.rectAreaLTC2=Z.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let y=r.hash;(y.directionalLength!==c||y.pointLength!==l||y.spotLength!==u||y.rectAreaLength!==d||y.hemiLength!==f||y.numDirectionalShadows!==p||y.numPointShadows!==m||y.numSpotShadows!==h||y.numSpotMaps!==g||y.numLightProbes!==v)&&(r.directional.length=c,r.spot.length=u,r.rectArea.length=d,r.point.length=l,r.hemi.length=f,r.directionalShadow.length=p,r.directionalShadowMap.length=p,r.pointShadow.length=m,r.pointShadowMap.length=m,r.spotShadow.length=h,r.spotShadowMap.length=h,r.directionalShadowMatrix.length=p,r.pointShadowMatrix.length=m,r.spotLightMatrix.length=h+g-_,r.spotLightMap.length=g,r.numSpotLightShadowsWithMaps=_,r.numLightProbes=v,y.directionalLength=c,y.pointLength=l,y.spotLength=u,y.rectAreaLength=d,y.hemiLength=f,y.numDirectionalShadows=p,y.numPointShadows=m,y.numSpotShadows=h,y.numSpotMaps=g,y.numLightProbes=v,r.version=Yl++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=t.matrixWorldInverse;for(let t=0,f=e.length;t<f;t++){let f=e[t];if(f.isDirectionalLight){let e=r.directional[n];e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),n++}else if(f.isSpotLight){let e=r.spot[c];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),c++}else if(f.isRectAreaLight){let e=r.rectArea[l];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),o.identity(),a.copy(f.matrixWorld),a.premultiply(d),o.extractRotation(a),e.halfWidth.set(f.width*.5,0,0),e.halfHeight.set(0,f.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),l++}else if(f.isPointLight){let e=r.point[s];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),s++}else if(f.isHemisphereLight){let e=r.hemi[u];e.direction.setFromMatrixPosition(f.matrixWorld),e.direction.transformDirection(d),u++}}}return{setup:s,setupView:c,state:r}}function Ql(e){let t=new Zl(e),n=[],r=[];function i(e){l.camera=e,n.length=0,r.length=0}function a(e){n.push(e)}function o(e){r.push(e)}function s(){t.setup(n)}function c(e){t.setupView(n,e)}let l={lightsArray:n,shadowsArray:r,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:l,setupLights:s,setupLightsView:c,pushLight:a,pushShadow:o}}function $l(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Ql(e),t.set(n,[a])):r>=i.length?(a=new Ql(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var eu=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,tu=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,nu=[new G(1,0,0),new G(-1,0,0),new G(0,1,0),new G(0,-1,0),new G(0,0,1),new G(0,0,-1)],ru=[new G(0,-1,0),new G(0,-1,0),new G(0,0,1),new G(0,0,-1),new G(0,-1,0),new G(0,-1,0)],iu=new Zt,au=new G,ou=new G;function su(e,t,n){let r=new ci,i=new W,o=new W,s=new Kt,l=new io,u=new ao,d={},f=n.maxTextureSize,p={0:1,1:0,2:2},m=new to({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new W},radius:{value:4}},vertexShader:eu,fragmentShader:tu}),h=m.clone();h.defines.HORIZONTAL_PASS=1;let y=new kr;y.setAttribute(`position`,new mr(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let b=new q(y,m),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let S=this.type;this.render=function(t,n,l){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||t.length===0)return;this.type===2&&(B(`WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead.`),this.type=1);let u=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),m=e.state;m.setBlending(0),m.buffers.depth.getReversed()===!0?m.buffers.color.setClear(0,0,0,0):m.buffers.color.setClear(1,1,1,1),m.buffers.depth.setTest(!0),m.setScissorTest(!1);let h=S!==this.type;h&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let u=0,d=t.length;u<d;u++){let d=t[u],p=d.shadow;if(p===void 0){B(`WebGLShadowMap:`,d,`has no shadow.`);continue}if(p.autoUpdate===!1&&p.needsUpdate===!1)continue;i.copy(p.mapSize);let y=p.getFrameExtents();i.multiply(y),o.copy(p.mapSize),(i.x>f||i.y>f)&&(i.x>f&&(o.x=Math.floor(f/y.x),i.x=o.x*y.x,p.mapSize.x=o.x),i.y>f&&(o.y=Math.floor(f/y.y),i.y=o.y*y.y,p.mapSize.y=o.y));let b=e.state.buffers.depth.getReversed();if(p.camera._reversedDepth=b,p.map===null||h===!0){if(p.map!==null&&(p.map.depthTexture!==null&&(p.map.depthTexture.dispose(),p.map.depthTexture=null),p.map.dispose()),this.type===3){if(d.isPointLight){B(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}p.map=new Jt(i.x,i.y,{format:j,type:v,minFilter:c,magFilter:c,generateMipmaps:!1}),p.map.texture.name=d.name+`.shadowMap`,p.map.depthTexture=new Si(i.x,i.y,_),p.map.depthTexture.name=d.name+`.shadowMapDepth`,p.map.depthTexture.format=D,p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=a,p.map.depthTexture.magFilter=a}else d.isPointLight?(p.map=new zs(i.x),p.map.depthTexture=new Ci(i.x,g)):(p.map=new Jt(i.x,i.y),p.map.depthTexture=new Si(i.x,i.y,g)),p.map.depthTexture.name=d.name+`.shadowMap`,p.map.depthTexture.format=D,this.type===1?(p.map.depthTexture.compareFunction=b?518:515,p.map.depthTexture.minFilter=c,p.map.depthTexture.magFilter=c):(p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=a,p.map.depthTexture.magFilter=a);p.camera.updateProjectionMatrix()}let x=p.map.isWebGLCubeRenderTarget?6:1;for(let t=0;t<x;t++){if(p.map.isWebGLCubeRenderTarget)e.setRenderTarget(p.map,t),e.clear();else{t===0&&(e.setRenderTarget(p.map),e.clear());let n=p.getViewport(t);s.set(o.x*n.x,o.y*n.y,o.x*n.z,o.y*n.w),m.viewport(s)}if(d.isPointLight){let e=p.camera,n=p.matrix,r=d.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),au.setFromMatrixPosition(d.matrixWorld),e.position.copy(au),ou.copy(e.position),ou.add(nu[t]),e.up.copy(ru[t]),e.lookAt(ou),e.updateMatrixWorld(),n.makeTranslation(-au.x,-au.y,-au.z),iu.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),p._frustum.setFromProjectionMatrix(iu,e.coordinateSystem,e.reversedDepth)}else p.updateMatrices(d);r=p.getFrustum(),T(n,l,p.camera,d,this.type)}p.isPointLightShadow!==!0&&this.type===3&&C(p,l),p.needsUpdate=!1}S=this.type,x.needsUpdate=!1,e.setRenderTarget(u,d,p)};function C(n,r){let a=t.update(b);m.defines.VSM_SAMPLES!==n.blurSamples&&(m.defines.VSM_SAMPLES=n.blurSamples,h.defines.VSM_SAMPLES=n.blurSamples,m.needsUpdate=!0,h.needsUpdate=!0),n.mapPass===null&&(n.mapPass=new Jt(i.x,i.y,{format:j,type:v})),m.uniforms.shadow_pass.value=n.map.depthTexture,m.uniforms.resolution.value=n.mapSize,m.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,m,b,null),h.uniforms.shadow_pass.value=n.mapPass.texture,h.uniforms.resolution.value=n.mapSize,h.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,h,b,null)}function w(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?u:l,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=d[e];r===void 0&&(r={},d[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,E)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?p[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function T(n,i,a,o,s){if(n.visible===!1)return;if(n.layers.test(i.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||r.intersectsObject(n))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),c=n.material;if(Array.isArray(c)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=w(n,d,o,s);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(c.visible){let t=w(n,c,o,s);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)T(c[e],i,a,o,s)}function E(e){e.target.removeEventListener(`dispose`,E);for(let t in d){let n=d[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function cu(e,t){function n(){let t=!1,n=new Kt,r=null,i=new Kt(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?I(e.DEPTH_TEST):se(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=et[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?I(e.STENCIL_TEST):se(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c=new WeakMap,l=new WeakMap,u={},d={},f=new WeakMap,p=[],m=null,h=!1,g=null,_=null,v=null,y=null,b=null,x=null,S=null,C=new K(0,0,0),w=0,T=!1,E=null,D=null,O=null,k=null,A=null,j=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),ee=!1,M=0,te=e.getParameter(e.VERSION);te.indexOf(`WebGL`)===-1?te.indexOf(`OpenGL ES`)!==-1&&(M=parseFloat(/^OpenGL ES (\d)/.exec(te)[1]),ee=M>=2):(M=parseFloat(/^WebGL (\d)/.exec(te)[1]),ee=M>=1);let N=null,P={},ne=e.getParameter(e.SCISSOR_BOX),re=e.getParameter(e.VIEWPORT),F=new Kt().fromArray(ne),ie=new Kt().fromArray(re);function ae(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let oe={};oe[e.TEXTURE_2D]=ae(e.TEXTURE_2D,e.TEXTURE_2D,1),oe[e.TEXTURE_CUBE_MAP]=ae(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),oe[e.TEXTURE_2D_ARRAY]=ae(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),oe[e.TEXTURE_3D]=ae(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),I(e.DEPTH_TEST),o.setFunc(3),he(!1),ge(1),I(e.CULL_FACE),pe(0);function I(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function se(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function ce(t,n){return d[t]!==n&&(e.bindFramebuffer(t,n),d[t]=n,t===e.DRAW_FRAMEBUFFER&&(d[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(d[e.DRAW_FRAMEBUFFER]=n),!0)}function le(t,n){let r=p,i=!1;if(t){r=f.get(n),r===void 0&&(r=[],f.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function ue(t){return m!==t&&(e.useProgram(t),m=t,!0)}let de={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};de[103]=e.MIN,de[104]=e.MAX;let fe={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function pe(t,n,r,i,a,o,s,c,l,u){if(t===0)h===!0&&(se(e.BLEND),h=!1);else if(h===!1&&(I(e.BLEND),h=!0),t!==5){if(t!==g||u!==T){if((_!==100||b!==100)&&(e.blendEquation(e.FUNC_ADD),_=100,b=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:V(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:V(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:V(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:V(`WebGLState: Invalid blending: `,t)}v=null,y=null,x=null,S=null,C.set(0,0,0),w=0,g=t,T=u}}else a||=n,o||=r,s||=i,(n!==_||a!==b)&&(e.blendEquationSeparate(de[n],de[a]),_=n,b=a),(r!==v||i!==y||o!==x||s!==S)&&(e.blendFuncSeparate(fe[r],fe[i],fe[o],fe[s]),v=r,y=i,x=o,S=s),(c.equals(C)===!1||l!==w)&&(e.blendColor(c.r,c.g,c.b,l),C.copy(c),w=l),g=t,T=!1}function me(t,n){t.side===2?se(e.CULL_FACE):I(e.CULL_FACE);let r=t.side===1;n&&(r=!r),he(r),t.blending===1&&t.transparent===!1?pe(0):pe(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),ve(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?I(e.SAMPLE_ALPHA_TO_COVERAGE):se(e.SAMPLE_ALPHA_TO_COVERAGE)}function he(t){E!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),E=t)}function ge(t){t===0?se(e.CULL_FACE):(I(e.CULL_FACE),t!==D&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),D=t}function _e(t){t!==O&&(ee&&e.lineWidth(t),O=t)}function ve(t,n,r){t?(I(e.POLYGON_OFFSET_FILL),(k!==n||A!==r)&&(k=n,A=r,o.getReversed()&&(n=-n),e.polygonOffset(n,r))):se(e.POLYGON_OFFSET_FILL)}function ye(t){t?I(e.SCISSOR_TEST):se(e.SCISSOR_TEST)}function be(t){t===void 0&&(t=e.TEXTURE0+j-1),N!==t&&(e.activeTexture(t),N=t)}function xe(t,n,r){r===void 0&&(r=N===null?e.TEXTURE0+j-1:N);let i=P[r];i===void 0&&(i={type:void 0,texture:void 0},P[r]=i),(i.type!==t||i.texture!==n)&&(N!==r&&(e.activeTexture(r),N=r),e.bindTexture(t,n||oe[t]),i.type=t,i.texture=n)}function Se(){let t=P[N];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function Ce(){try{e.compressedTexImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function we(){try{e.compressedTexImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Te(){try{e.texSubImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Ee(){try{e.texSubImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function L(){try{e.compressedTexSubImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function De(){try{e.compressedTexSubImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Oe(){try{e.texStorage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function ke(){try{e.texStorage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function R(){try{e.texImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Ae(){try{e.texImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function z(t){F.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),F.copy(t))}function je(t){ie.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ie.copy(t))}function Me(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))}function Ne(t,n){let r=l.get(n).get(t);c.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),c.set(n,r))}function Pe(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),u={},N=null,P={},d={},f=new WeakMap,p=[],m=null,h=!1,g=null,_=null,v=null,y=null,b=null,x=null,S=null,C=new K(0,0,0),w=0,T=!1,E=null,D=null,O=null,k=null,A=null,F.set(0,0,e.canvas.width,e.canvas.height),ie.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:I,disable:se,bindFramebuffer:ce,drawBuffers:le,useProgram:ue,setBlending:pe,setMaterial:me,setFlipSided:he,setCullFace:ge,setLineWidth:_e,setPolygonOffset:ve,setScissorTest:ye,activeTexture:be,bindTexture:xe,unbindTexture:Se,compressedTexImage2D:Ce,compressedTexImage3D:we,texImage2D:R,texImage3D:Ae,updateUBOMapping:Me,uniformBlockBinding:Ne,texStorage2D:Oe,texStorage3D:ke,texSubImage2D:Te,texSubImage3D:Ee,compressedTexSubImage2D:L,compressedTexSubImage3D:De,scissor:z,viewport:je,reset:Pe}}function lu(e,t,d,f,p,m,h){let g=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,_=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),v=new W,y=new WeakMap,b,x=new WeakMap,S=!1;try{S=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function C(e,t){return S?new OffscreenCanvas(e,t):qe(`canvas`)}function w(e,t,n){let r=1,i=Se(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);b===void 0&&(b=C(n,a));let o=t?C(n,a):b;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),B(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&B(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function T(e){return e.generateMipmaps}function E(t){e.generateMipmap(t)}function D(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function k(n,r,i,a,o=!1){if(n!==null){if(e[n]!==void 0)return e[n];B(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let s=r;if(r===e.RED&&(i===e.FLOAT&&(s=e.R32F),i===e.HALF_FLOAT&&(s=e.R16F),i===e.UNSIGNED_BYTE&&(s=e.R8)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.R8UI),i===e.UNSIGNED_SHORT&&(s=e.R16UI),i===e.UNSIGNED_INT&&(s=e.R32UI),i===e.BYTE&&(s=e.R8I),i===e.SHORT&&(s=e.R16I),i===e.INT&&(s=e.R32I)),r===e.RG&&(i===e.FLOAT&&(s=e.RG32F),i===e.HALF_FLOAT&&(s=e.RG16F),i===e.UNSIGNED_BYTE&&(s=e.RG8)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RG8UI),i===e.UNSIGNED_SHORT&&(s=e.RG16UI),i===e.UNSIGNED_INT&&(s=e.RG32UI),i===e.BYTE&&(s=e.RG8I),i===e.SHORT&&(s=e.RG16I),i===e.INT&&(s=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RGB8UI),i===e.UNSIGNED_SHORT&&(s=e.RGB16UI),i===e.UNSIGNED_INT&&(s=e.RGB32UI),i===e.BYTE&&(s=e.RGB8I),i===e.SHORT&&(s=e.RGB16I),i===e.INT&&(s=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(s=e.RGBA16UI),i===e.UNSIGNED_INT&&(s=e.RGBA32UI),i===e.BYTE&&(s=e.RGBA8I),i===e.SHORT&&(s=e.RGBA16I),i===e.INT&&(s=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_INT_5_9_9_9_REV&&(s=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(s=e.R11F_G11F_B10F)),r===e.RGBA){let t=o?Be:Ft.getTransfer(a);i===e.FLOAT&&(s=e.RGBA32F),i===e.HALF_FLOAT&&(s=e.RGBA16F),i===e.UNSIGNED_BYTE&&(s=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT_4_4_4_4&&(s=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(s=e.RGB5_A1)}return(s===e.R16F||s===e.R32F||s===e.RG16F||s===e.RG32F||s===e.RGBA16F||s===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),s}function A(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,B(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function j(e,t){return T(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function ee(e){let t=e.target;t.removeEventListener(`dispose`,ee),te(t),t.isVideoTexture&&y.delete(t)}function M(e){let t=e.target;t.removeEventListener(`dispose`,M),P(t)}function te(e){let t=f.get(e);if(t.__webglInit===void 0)return;let n=e.source,r=x.get(n);if(r){let i=r[t.__cacheKey];i.usedTimes--,i.usedTimes===0&&N(e),Object.keys(r).length===0&&x.delete(n)}f.remove(e)}function N(t){let n=f.get(t);e.deleteTexture(n.__webglTexture);let r=t.source,i=x.get(r);delete i[n.__cacheKey],h.memory.textures--}function P(t){let n=f.get(t);if(t.depthTexture&&(t.depthTexture.dispose(),f.remove(t.depthTexture)),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let r=t.textures;for(let t=0,n=r.length;t<n;t++){let n=f.get(r[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),h.memory.textures--),f.remove(r[t])}f.remove(t)}let ne=0;function re(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function F(t,n){let r=f.get(t);if(t.isVideoTexture&&be(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&r.__version!==t.version){let e=t.image;if(e===null)B(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)B(`WebGLRenderer: Texture marked for update but image is incomplete`);else{ue(r,t,n);return}}else t.isExternalTexture&&(r.__webglTexture=t.sourceTexture?t.sourceTexture:null);d.bindTexture(e.TEXTURE_2D,r.__webglTexture,e.TEXTURE0+n)}let ie={[n]:e.REPEAT,[r]:e.CLAMP_TO_EDGE,[i]:e.MIRRORED_REPEAT},ae={[a]:e.NEAREST,[o]:e.NEAREST_MIPMAP_NEAREST,[s]:e.NEAREST_MIPMAP_LINEAR,[c]:e.LINEAR,[l]:e.LINEAR_MIPMAP_NEAREST,[u]:e.LINEAR_MIPMAP_LINEAR},oe={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function I(n,r){if(r.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(r.magFilter===1006||r.magFilter===1007||r.magFilter===1005||r.magFilter===1008||r.minFilter===1006||r.minFilter===1007||r.minFilter===1005||r.minFilter===1008)&&B(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,ie[r.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,ie[r.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,ie[r.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ae[r.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ae[r.minFilter]),r.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,oe[r.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(r.magFilter===1003||r.minFilter!==1005&&r.minFilter!==1008||r.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(r.anisotropy>1||f.get(r).__currentAnisotropy){let i=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,i.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(r.anisotropy,p.getMaxAnisotropy())),f.get(r).__currentAnisotropy=r.anisotropy}}}function se(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,ee));let i=n.source,a=x.get(i);a===void 0&&(a={},x.set(i,a));let o=re(n);if(o!==t.__cacheKey){a[o]===void 0&&(a[o]={texture:e.createTexture(),usedTimes:0},h.memory.textures++,r=!0),a[o].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&N(n)),t.__cacheKey=o,t.__webglTexture=a[o].texture}return r}function ce(e,t,n){return Math.floor(Math.floor(e/n)/t)}function le(t,n,r,i){let a=t.updateRanges;if(a.length===0)d.texSubImage2D(e.TEXTURE_2D,0,0,0,n.width,n.height,r,i,n.data);else{a.sort((e,t)=>e.start-t.start);let o=0;for(let e=1;e<a.length;e++){let t=a[o],r=a[e],i=t.start+t.count,s=ce(r.start,n.width,4),c=ce(t.start,n.width,4);r.start<=i+1&&s===c&&ce(r.start+r.count-1,n.width,4)===s?t.count=Math.max(t.count,r.start+r.count-t.start):(++o,a[o]=r)}a.length=o+1;let s=e.getParameter(e.UNPACK_ROW_LENGTH),c=e.getParameter(e.UNPACK_SKIP_PIXELS),l=e.getParameter(e.UNPACK_SKIP_ROWS);e.pixelStorei(e.UNPACK_ROW_LENGTH,n.width);for(let t=0,o=a.length;t<o;t++){let o=a[t],s=Math.floor(o.start/4),c=Math.ceil(o.count/4),l=s%n.width,u=Math.floor(s/n.width),f=c;e.pixelStorei(e.UNPACK_SKIP_PIXELS,l),e.pixelStorei(e.UNPACK_SKIP_ROWS,u),d.texSubImage2D(e.TEXTURE_2D,0,l,u,f,1,r,i,n.data)}t.clearUpdateRanges(),e.pixelStorei(e.UNPACK_ROW_LENGTH,s),e.pixelStorei(e.UNPACK_SKIP_PIXELS,c),e.pixelStorei(e.UNPACK_SKIP_ROWS,l)}}function ue(t,n,r){let i=e.TEXTURE_2D;(n.isDataArrayTexture||n.isCompressedArrayTexture)&&(i=e.TEXTURE_2D_ARRAY),n.isData3DTexture&&(i=e.TEXTURE_3D);let a=se(t,n),o=n.source;d.bindTexture(i,t.__webglTexture,e.TEXTURE0+r);let s=f.get(o);if(o.version!==s.__version||a===!0){d.activeTexture(e.TEXTURE0+r);let t=Ft.getPrimaries(Ft.workingColorSpace),c=n.colorSpace===``?null:Ft.getPrimaries(n.colorSpace),l=n.colorSpace===``||t===c?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,n.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,n.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,l);let u=w(n.image,!1,p.maxTextureSize);u=xe(n,u);let f=m.convert(n.format,n.colorSpace),h=m.convert(n.type),g=k(n.internalFormat,f,h,n.colorSpace,n.isVideoTexture);I(i,n);let _,v=n.mipmaps,y=n.isVideoTexture!==!0,b=s.__version===void 0||a===!0,x=o.dataReady,S=j(n,u);if(n.isDepthTexture)g=A(n.format===O,n.type),b&&(y?d.texStorage2D(e.TEXTURE_2D,1,g,u.width,u.height):d.texImage2D(e.TEXTURE_2D,0,g,u.width,u.height,0,f,h,null));else if(n.isDataTexture){if(v.length>0){y&&b&&d.texStorage2D(e.TEXTURE_2D,S,g,v[0].width,v[0].height);for(let t=0,n=v.length;t<n;t++)_=v[t],y?x&&d.texSubImage2D(e.TEXTURE_2D,t,0,0,_.width,_.height,f,h,_.data):d.texImage2D(e.TEXTURE_2D,t,g,_.width,_.height,0,f,h,_.data);n.generateMipmaps=!1}else y?(b&&d.texStorage2D(e.TEXTURE_2D,S,g,u.width,u.height),x&&le(n,u,f,h)):d.texImage2D(e.TEXTURE_2D,0,g,u.width,u.height,0,f,h,u.data)}else if(n.isCompressedTexture){if(n.isCompressedArrayTexture){y&&b&&d.texStorage3D(e.TEXTURE_2D_ARRAY,S,g,v[0].width,v[0].height,u.depth);for(let t=0,r=v.length;t<r;t++)if(_=v[t],n.format!==1023){if(f!==null){if(y){if(x){if(n.layerUpdates.size>0){let r=os(_.width,_.height,n.format,n.type);for(let i of n.layerUpdates){let n=_.data.subarray(i*r/_.data.BYTES_PER_ELEMENT,(i+1)*r/_.data.BYTES_PER_ELEMENT);d.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,_.width,_.height,1,f,n)}n.clearLayerUpdates()}else d.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,_.width,_.height,u.depth,f,_.data)}}else d.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,g,_.width,_.height,u.depth,0,_.data,0,0)}else B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else y?x&&d.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,_.width,_.height,u.depth,f,h,_.data):d.texImage3D(e.TEXTURE_2D_ARRAY,t,g,_.width,_.height,u.depth,0,f,h,_.data)}else{y&&b&&d.texStorage2D(e.TEXTURE_2D,S,g,v[0].width,v[0].height);for(let t=0,r=v.length;t<r;t++)_=v[t],n.format===1023?y?x&&d.texSubImage2D(e.TEXTURE_2D,t,0,0,_.width,_.height,f,h,_.data):d.texImage2D(e.TEXTURE_2D,t,g,_.width,_.height,0,f,h,_.data):f===null?B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):y?x&&d.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,_.width,_.height,f,_.data):d.compressedTexImage2D(e.TEXTURE_2D,t,g,_.width,_.height,0,_.data)}}else if(n.isDataArrayTexture){if(y){if(b&&d.texStorage3D(e.TEXTURE_2D_ARRAY,S,g,u.width,u.height,u.depth),x){if(n.layerUpdates.size>0){let t=os(u.width,u.height,n.format,n.type);for(let r of n.layerUpdates){let n=u.data.subarray(r*t/u.data.BYTES_PER_ELEMENT,(r+1)*t/u.data.BYTES_PER_ELEMENT);d.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,r,u.width,u.height,1,f,h,n)}n.clearLayerUpdates()}else d.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,u.width,u.height,u.depth,f,h,u.data)}}else d.texImage3D(e.TEXTURE_2D_ARRAY,0,g,u.width,u.height,u.depth,0,f,h,u.data)}else if(n.isData3DTexture)y?(b&&d.texStorage3D(e.TEXTURE_3D,S,g,u.width,u.height,u.depth),x&&d.texSubImage3D(e.TEXTURE_3D,0,0,0,0,u.width,u.height,u.depth,f,h,u.data)):d.texImage3D(e.TEXTURE_3D,0,g,u.width,u.height,u.depth,0,f,h,u.data);else if(n.isFramebufferTexture){if(b){if(y)d.texStorage2D(e.TEXTURE_2D,S,g,u.width,u.height);else{let t=u.width,n=u.height;for(let r=0;r<S;r++)d.texImage2D(e.TEXTURE_2D,r,g,t,n,0,f,h,null),t>>=1,n>>=1}}}else if(v.length>0){if(y&&b){let t=Se(v[0]);d.texStorage2D(e.TEXTURE_2D,S,g,t.width,t.height)}for(let t=0,n=v.length;t<n;t++)_=v[t],y?x&&d.texSubImage2D(e.TEXTURE_2D,t,0,0,f,h,_):d.texImage2D(e.TEXTURE_2D,t,g,f,h,_);n.generateMipmaps=!1}else if(y){if(b){let t=Se(u);d.texStorage2D(e.TEXTURE_2D,S,g,t.width,t.height)}x&&d.texSubImage2D(e.TEXTURE_2D,0,0,0,f,h,u)}else d.texImage2D(e.TEXTURE_2D,0,g,f,h,u);T(n)&&E(i),s.__version=o.version,n.onUpdate&&n.onUpdate(n)}t.__version=n.version}function de(t,n,r){if(n.image.length!==6)return;let i=se(t,n),a=n.source;d.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+r);let o=f.get(a);if(a.version!==o.__version||i===!0){d.activeTexture(e.TEXTURE0+r);let t=Ft.getPrimaries(Ft.workingColorSpace),s=n.colorSpace===``?null:Ft.getPrimaries(n.colorSpace),c=n.colorSpace===``||t===s?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,n.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,n.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,c);let l=n.isCompressedTexture||n.image[0].isCompressedTexture,u=n.image[0]&&n.image[0].isDataTexture,f=[];for(let e=0;e<6;e++)!l&&!u?f[e]=w(n.image[e],!0,p.maxCubemapSize):f[e]=u?n.image[e].image:n.image[e],f[e]=xe(n,f[e]);let h=f[0],g=m.convert(n.format,n.colorSpace),_=m.convert(n.type),v=k(n.internalFormat,g,_,n.colorSpace),y=n.isVideoTexture!==!0,b=o.__version===void 0||i===!0,x=a.dataReady,S=j(n,h);I(e.TEXTURE_CUBE_MAP,n);let C;if(l){y&&b&&d.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,h.width,h.height);for(let t=0;t<6;t++){C=f[t].mipmaps;for(let r=0;r<C.length;r++){let i=C[r];n.format===1023?y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,g,_,i.data):g===null?B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?x&&d.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):d.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,i.data)}}}else{if(C=n.mipmaps,y&&b){C.length>0&&S++;let t=Se(f[0]);d.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,t.width,t.height)}for(let t=0;t<6;t++)if(u){y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,f[t].width,f[t].height,g,_,f[t].data):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,f[t].width,f[t].height,0,g,_,f[t].data);for(let n=0;n<C.length;n++){let r=C[n].image[t].image;y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,0,0,r.width,r.height,g,_,r.data):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,v,r.width,r.height,0,g,_,r.data)}}else{y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,f[t]):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,g,_,f[t]);for(let n=0;n<C.length;n++){let r=C[n];y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,0,0,g,_,r.image[t]):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,v,g,_,r.image[t])}}}T(n)&&E(e.TEXTURE_CUBE_MAP),o.__version=a.version,n.onUpdate&&n.onUpdate(n)}t.__version=n.version}function fe(t,n,r,i,a,o){let s=m.convert(r.format,r.colorSpace),c=m.convert(r.type),l=k(r.internalFormat,s,c,r.colorSpace),u=f.get(n),p=f.get(r);if(p.__renderTarget=n,!u.__hasExternalTextures){let t=Math.max(1,n.width>>o),r=Math.max(1,n.height>>o);a===e.TEXTURE_3D||a===e.TEXTURE_2D_ARRAY?d.texImage3D(a,o,l,t,r,n.depth,0,s,c,null):d.texImage2D(a,o,l,t,r,0,s,c,null)}d.bindFramebuffer(e.FRAMEBUFFER,t),ye(n)?g.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,i,a,p.__webglTexture,0,ve(n)):(a===e.TEXTURE_2D||a>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&a<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,i,a,p.__webglTexture,o),d.bindFramebuffer(e.FRAMEBUFFER,null)}function pe(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=A(n.stencilBuffer,a),s=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;ye(n)?g.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,ve(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,ve(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,s,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let a=t[i],o=m.convert(a.format,a.colorSpace),s=m.convert(a.type),c=k(a.internalFormat,o,s,a.colorSpace);ye(n)?g.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,ve(n),c,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,ve(n),c,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,c,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function me(t,n,r){let i=n.isWebGLCubeRenderTarget===!0;if(d.bindFramebuffer(e.FRAMEBUFFER,t),!(n.depthTexture&&n.depthTexture.isDepthTexture))throw Error(`renderTarget.depthTexture must be an instance of THREE.DepthTexture`);let a=f.get(n.depthTexture);if(a.__renderTarget=n,a.__webglTexture&&n.depthTexture.image.width===n.width&&n.depthTexture.image.height===n.height||(n.depthTexture.image.width=n.width,n.depthTexture.image.height=n.height,n.depthTexture.needsUpdate=!0),i){if(a.__webglInit===void 0&&(a.__webglInit=!0,n.depthTexture.addEventListener(`dispose`,ee)),a.__webglTexture===void 0){a.__webglTexture=e.createTexture(),d.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture),I(e.TEXTURE_CUBE_MAP,n.depthTexture);let t=m.convert(n.depthTexture.format),r=m.convert(n.depthTexture.type),i;n.depthTexture.format===1026?i=e.DEPTH_COMPONENT24:n.depthTexture.format===1027&&(i=e.DEPTH24_STENCIL8);for(let a=0;a<6;a++)e.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+a,0,i,n.width,n.height,0,t,r,null)}}else F(n.depthTexture,0);let o=a.__webglTexture,s=ve(n),c=i?e.TEXTURE_CUBE_MAP_POSITIVE_X+r:e.TEXTURE_2D,l=n.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(n.depthTexture.format===1026)ye(n)?g.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,l,c,o,0,s):e.framebufferTexture2D(e.FRAMEBUFFER,l,c,o,0);else if(n.depthTexture.format===1027)ye(n)?g.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,l,c,o,0,s):e.framebufferTexture2D(e.FRAMEBUFFER,l,c,o,0);else throw Error(`Unknown depthTexture format`)}function he(t){let n=f.get(t),r=t.isWebGLCubeRenderTarget===!0;if(n.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(n.__depthDisposeCallback&&n.__depthDisposeCallback(),e){let t=()=>{delete n.__boundDepthTexture,delete n.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),n.__depthDisposeCallback=t}n.__boundDepthTexture=e}if(t.depthTexture&&!n.__autoAllocateDepthBuffer){if(r)for(let e=0;e<6;e++)me(n.__webglFramebuffer[e],t,e);else{let e=t.texture.mipmaps;e&&e.length>0?me(n.__webglFramebuffer[0],t,0):me(n.__webglFramebuffer,t,0)}}else if(r){n.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(d.bindFramebuffer(e.FRAMEBUFFER,n.__webglFramebuffer[r]),n.__webglDepthbuffer[r]===void 0)n.__webglDepthbuffer[r]=e.createRenderbuffer(),pe(n.__webglDepthbuffer[r],t,!1);else{let i=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=n.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,i,e.RENDERBUFFER,a)}}else{let r=t.texture.mipmaps;if(r&&r.length>0?d.bindFramebuffer(e.FRAMEBUFFER,n.__webglFramebuffer[0]):d.bindFramebuffer(e.FRAMEBUFFER,n.__webglFramebuffer),n.__webglDepthbuffer===void 0)n.__webglDepthbuffer=e.createRenderbuffer(),pe(n.__webglDepthbuffer,t,!1);else{let r=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,i=n.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,i),e.framebufferRenderbuffer(e.FRAMEBUFFER,r,e.RENDERBUFFER,i)}}d.bindFramebuffer(e.FRAMEBUFFER,null)}let ge=[],_e=[];function ve(e){return Math.min(p.maxSamples,e.samples)}function ye(e){let n=f.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function be(e){let t=h.render.frame;y.get(e)!==t&&(y.set(e,t),e.update())}function xe(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Ft.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&B(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):V(`WebGLTextures: Unsupported texture color space:`,n)),t}function Se(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(v.width=e.naturalWidth||e.width,v.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(v.width=e.displayWidth,v.height=e.displayHeight):(v.width=e.width,v.height=e.height),v}this.allocateTextureUnit=function(){let e=ne;return e>=p.maxTextures&&B(`WebGLTextures: Trying to use `+e+` texture units while this GPU supports only `+p.maxTextures),ne+=1,e},this.resetTextureUnits=function(){ne=0},this.setTexture2D=F,this.setTexture2DArray=function(t,n){let r=f.get(t);t.isRenderTargetTexture===!1&&t.version>0&&r.__version!==t.version?ue(r,t,n):(t.isExternalTexture&&(r.__webglTexture=t.sourceTexture?t.sourceTexture:null),d.bindTexture(e.TEXTURE_2D_ARRAY,r.__webglTexture,e.TEXTURE0+n))},this.setTexture3D=function(t,n){let r=f.get(t);t.isRenderTargetTexture===!1&&t.version>0&&r.__version!==t.version?ue(r,t,n):d.bindTexture(e.TEXTURE_3D,r.__webglTexture,e.TEXTURE0+n)},this.setTextureCube=function(t,n){let r=f.get(t);t.isCubeDepthTexture!==!0&&t.version>0&&r.__version!==t.version?de(r,t,n):d.bindTexture(e.TEXTURE_CUBE_MAP,r.__webglTexture,e.TEXTURE0+n)},this.rebindTextures=function(t,n,r){let i=f.get(t);n!==void 0&&fe(i.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),r!==void 0&&he(t)},this.setupRenderTarget=function(t){let n=t.texture,r=f.get(t),i=f.get(n);t.addEventListener(`dispose`,M);let a=t.textures,o=t.isWebGLCubeRenderTarget===!0,s=a.length>1;if(s||(i.__webglTexture===void 0&&(i.__webglTexture=e.createTexture()),i.__version=n.version,h.memory.textures++),o){r.__webglFramebuffer=[];for(let t=0;t<6;t++)if(n.mipmaps&&n.mipmaps.length>0){r.__webglFramebuffer[t]=[];for(let i=0;i<n.mipmaps.length;i++)r.__webglFramebuffer[t][i]=e.createFramebuffer()}else r.__webglFramebuffer[t]=e.createFramebuffer()}else{if(n.mipmaps&&n.mipmaps.length>0){r.__webglFramebuffer=[];for(let t=0;t<n.mipmaps.length;t++)r.__webglFramebuffer[t]=e.createFramebuffer()}else r.__webglFramebuffer=e.createFramebuffer();if(s)for(let t=0,n=a.length;t<n;t++){let n=f.get(a[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),h.memory.textures++)}if(t.samples>0&&ye(t)===!1){r.__webglMultisampledFramebuffer=e.createFramebuffer(),r.__webglColorRenderbuffer=[],d.bindFramebuffer(e.FRAMEBUFFER,r.__webglMultisampledFramebuffer);for(let n=0;n<a.length;n++){let i=a[n];r.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,r.__webglColorRenderbuffer[n]);let o=m.convert(i.format,i.colorSpace),s=m.convert(i.type),c=k(i.internalFormat,o,s,i.colorSpace,t.isXRRenderTarget===!0),l=ve(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,l,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,r.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(r.__webglDepthRenderbuffer=e.createRenderbuffer(),pe(r.__webglDepthRenderbuffer,t,!0)),d.bindFramebuffer(e.FRAMEBUFFER,null)}}if(o){d.bindTexture(e.TEXTURE_CUBE_MAP,i.__webglTexture),I(e.TEXTURE_CUBE_MAP,n);for(let i=0;i<6;i++)if(n.mipmaps&&n.mipmaps.length>0)for(let a=0;a<n.mipmaps.length;a++)fe(r.__webglFramebuffer[i][a],t,n,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+i,a);else fe(r.__webglFramebuffer[i],t,n,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+i,0);T(n)&&E(e.TEXTURE_CUBE_MAP),d.unbindTexture()}else if(s){for(let n=0,i=a.length;n<i;n++){let i=a[n],o=f.get(i),s=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(s=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),d.bindTexture(s,o.__webglTexture),I(s,i),fe(r.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0+n,s,0),T(i)&&E(s)}d.unbindTexture()}else{let a=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(a=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),d.bindTexture(a,i.__webglTexture),I(a,n),n.mipmaps&&n.mipmaps.length>0)for(let i=0;i<n.mipmaps.length;i++)fe(r.__webglFramebuffer[i],t,n,e.COLOR_ATTACHMENT0,a,i);else fe(r.__webglFramebuffer,t,n,e.COLOR_ATTACHMENT0,a,0);T(n)&&E(a),d.unbindTexture()}t.depthBuffer&&he(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let n=0,r=t.length;n<r;n++){let r=t[n];if(T(r)){let t=D(e),n=f.get(r).__webglTexture;d.bindTexture(t,n),E(t),d.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(ye(t)===!1){let n=t.textures,r=t.width,i=t.height,a=e.COLOR_BUFFER_BIT,o=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,s=f.get(t),c=n.length>1;if(c)for(let t=0;t<n.length;t++)d.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),d.bindFramebuffer(e.FRAMEBUFFER,s.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);d.bindFramebuffer(e.READ_FRAMEBUFFER,s.__webglMultisampledFramebuffer);let l=t.texture.mipmaps;l&&l.length>0?d.bindFramebuffer(e.DRAW_FRAMEBUFFER,s.__webglFramebuffer[0]):d.bindFramebuffer(e.DRAW_FRAMEBUFFER,s.__webglFramebuffer);for(let l=0;l<n.length;l++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(a|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(a|=e.STENCIL_BUFFER_BIT)),c){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,s.__webglColorRenderbuffer[l]);let t=f.get(n[l]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,r,i,0,0,r,i,a,e.NEAREST),_===!0&&(ge.length=0,_e.length=0,ge.push(e.COLOR_ATTACHMENT0+l),t.depthBuffer&&t.resolveDepthBuffer===!1&&(ge.push(o),_e.push(o),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,_e)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,ge))}if(d.bindFramebuffer(e.READ_FRAMEBUFFER,null),d.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),c)for(let t=0;t<n.length;t++){d.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,s.__webglColorRenderbuffer[t]);let r=f.get(n[t]).__webglTexture;d.bindFramebuffer(e.FRAMEBUFFER,s.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,r,0)}d.bindFramebuffer(e.DRAW_FRAMEBUFFER,s.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.resolveDepthBuffer===!1&&_){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=he,this.setupFrameBufferTexture=fe,this.useMultisampledRTT=ye,this.isReversedDepthBuffer=function(){return d.buffers.depth.getReversed()}}function uu(e,t){function n(n,r=``){let i,a=Ft.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var du=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,fu=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,pu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new wi(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new to({vertexShader:du,fragmentShader:fu,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new q(new Ua(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},mu=class extends tt{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,f=null,p=null,m=null,h=typeof XRWebGLBinding<`u`,_=new pu,v={},y=t.getContextAttributes(),b=null,S=null,C=[],w=[],T=new W,k=null,A=new Po;A.viewport=new Kt;let j=new Po;j.viewport=new Kt;let ee=[A,j],M=new Vo,te=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=C[e];return t===void 0&&(t=new On,C[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=C[e];return t===void 0&&(t=new On,C[e]=t),t.getGripSpace()},this.getHand=function(e){let t=C[e];return t===void 0&&(t=new On,C[e]=t),t.getHandSpace()};function P(e){let t=w.indexOf(e.inputSource);if(t===-1)return;let n=C[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ne(){r.removeEventListener(`select`,P),r.removeEventListener(`selectstart`,P),r.removeEventListener(`selectend`,P),r.removeEventListener(`squeeze`,P),r.removeEventListener(`squeezestart`,P),r.removeEventListener(`squeezeend`,P),r.removeEventListener(`end`,ne),r.removeEventListener(`inputsourceschange`,re);for(let e=0;e<C.length;e++){let t=w[e];t!==null&&(w[e]=null,C[e].disconnect(t))}te=null,N=null,_.reset();for(let e in v)delete v[e];e.setRenderTarget(b),p=null,f=null,u=null,r=null,S=null,le.stop(),n.isPresenting=!1,e.setPixelRatio(k),e.setSize(T.width,T.height,!1),n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&B(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&B(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return f===null?p:f},this.getBinding=function(){return u===null&&h&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return m},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(b=e.getRenderTarget(),r.addEventListener(`select`,P),r.addEventListener(`selectstart`,P),r.addEventListener(`selectend`,P),r.addEventListener(`squeeze`,P),r.addEventListener(`squeezestart`,P),r.addEventListener(`squeezeend`,P),r.addEventListener(`end`,ne),r.addEventListener(`inputsourceschange`,re),y.xrCompatible!==!0&&await t.makeXRCompatible(),k=e.getPixelRatio(),e.getSize(T),h&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;y.depth&&(o=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=y.stencil?O:D,a=y.stencil?x:g);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),f=u.createProjectionLayer(s),r.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),S=new Jt(f.textureWidth,f.textureHeight,{format:E,type:d,depthTexture:new Si(f.textureWidth,f.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let n={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:i};p=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),S=new Jt(p.framebufferWidth,p.framebufferHeight,{format:E,type:d,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),le.setContext(r),le.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function re(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=w.indexOf(n);r>=0&&(w[r]=null,C[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=w.indexOf(n);if(r===-1){for(let e=0;e<C.length;e++)if(e>=w.length){w.push(n),r=e;break}else if(w[e]===null){w[e]=n,r=e;break}if(r===-1)break}let i=C[r];i&&i.connect(n)}}let F=new G,ie=new G;function ae(e,t,n){F.setFromMatrixPosition(t.matrixWorld),ie.setFromMatrixPosition(n.matrixWorld);let r=F.distanceTo(ie),i=t.projectionMatrix.elements,a=n.projectionMatrix.elements,o=i[14]/(i[10]-1),s=i[14]/(i[10]+1),c=(i[9]+1)/i[5],l=(i[9]-1)/i[5],u=(i[8]-1)/i[0],d=(a[8]+1)/a[0],f=o*u,p=o*d,m=r/(-u+d),h=m*-u;if(t.matrixWorld.decompose(e.position,e.quaternion,e.scale),e.translateX(h),e.translateZ(m),e.matrixWorld.compose(e.position,e.quaternion,e.scale),e.matrixWorldInverse.copy(e.matrixWorld).invert(),i[10]===-1)e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse);else{let t=o+m,n=s+m,i=f-h,a=p+(r-h),u=c*s/n*t,d=l*s/n*t;e.projectionMatrix.makePerspective(i,a,u,d,t,n),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}}function oe(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;_.texture!==null&&(_.depthNear>0&&(t=_.depthNear),_.depthFar>0&&(n=_.depthFar)),M.near=j.near=A.near=t,M.far=j.far=A.far=n,(te!==M.near||N!==M.far)&&(r.updateRenderState({depthNear:M.near,depthFar:M.far}),te=M.near,N=M.far),M.layers.mask=e.layers.mask|6,A.layers.mask=M.layers.mask&-5,j.layers.mask=M.layers.mask&-3;let i=e.parent,a=M.cameras;oe(M,i);for(let e=0;e<a.length;e++)oe(a[e],i);a.length===2?ae(M,A,j):M.projectionMatrix.copy(A.projectionMatrix),I(e,M,i)};function I(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=at*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(f!==null||p!==null)return s},this.setFoveation=function(e){s=e,f!==null&&(f.fixedFoveation=e),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=e)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(M)},this.getCameraTexture=function(e){return v[e]};let se=null;function ce(t,i){if(l=i.getViewerPose(c||a),m=i,l!==null){let t=l.views;p!==null&&(e.setRenderTargetFramebuffer(S,p.framebuffer),e.setRenderTarget(S));let i=!1;t.length!==M.cameras.length&&(M.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(p!==null)a=p.getViewport(r);else{let t=u.getViewSubImage(f,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(S,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(S))}let o=ee[n];o===void 0&&(o=new Po,o.layers.enable(n),o.viewport=new Kt,ee[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(M.matrix.copy(o.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),i===!0&&M.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&h){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&_.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&h){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=v[n];e||(e=new wi,v[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<C.length;e++){let t=w[e],n=C[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}se&&se(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),m=null}let le=new cs;le.setAnimationLoop(ce),this.setAnimationLoop=function(e){se=e},this.dispose=function(){}}},hu=new cn,gu=new Zt;function _u(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,Za(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,hu.copy(o),hu.x*=-1,hu.y*=-1,hu.z*=-1,a.isCubeTexture&&a.isRenderTargetTexture===!1&&(hu.y*=-1,hu.z*=-1),e.envMapRotation.value.setFromMatrix4(gu.makeRotationFromEuler(hu)),e.flipEnvMap.value=a.isCubeTexture&&a.isRenderTargetTexture===!1?-1:1,e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function vu(e,t,n,r){let i={},a={},o=[],s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(e,t){let n=t.program;r.uniformBlockBinding(e,n)}function l(e,n){let o=i[e.id];o===void 0&&(m(e),o=u(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let c=t.render.frame;a[e.id]!==c&&(f(e),a[e.id]=c)}function u(t){let n=d();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}function d(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return V(`WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}function f(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let t=0,n=r.length;t<n;t++){let n=Array.isArray(r[t])?r[t]:[r[t]];for(let r=0,i=n.length;r<i;r++){let i=n[r];if(p(i,t,r,a)===!0){let t=i.__offset,n=Array.isArray(i.value)?i.value:[i.value],r=0;for(let a=0;a<n.length;a++){let o=n[a],s=h(o);typeof o==`number`||typeof o==`boolean`?(i.__data[0]=o,e.bufferSubData(e.UNIFORM_BUFFER,t+r,i.__data)):o.isMatrix3?(i.__data[0]=o.elements[0],i.__data[1]=o.elements[1],i.__data[2]=o.elements[2],i.__data[3]=0,i.__data[4]=o.elements[3],i.__data[5]=o.elements[4],i.__data[6]=o.elements[5],i.__data[7]=0,i.__data[8]=o.elements[6],i.__data[9]=o.elements[7],i.__data[10]=o.elements[8],i.__data[11]=0):(o.toArray(i.__data,r),r+=s.storage/Float32Array.BYTES_PER_ELEMENT)}e.bufferSubData(e.UNIFORM_BUFFER,t,i.__data)}}}e.bindBuffer(e.UNIFORM_BUFFER,null)}function p(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=h(i[e]),a=n%16,o=a%r.boundary,s=a+o;n+=o,s!==0&&16-s<r.storage&&(n+=16-s),t.__data=new Float32Array(r.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=r.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?B(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):B(`WebGLRenderer: Unsupported uniform value type.`,e),t}function g(t){let n=t.target;n.removeEventListener(`dispose`,g);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}return{bind:c,update:l,dispose:_}}var yu=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),bu=null;function xu(){return bu===null&&(bu=new ei(yu,16,16,j,v),bu.name=`DFG_LUT`,bu.minFilter=c,bu.magFilter=c,bu.wrapS=r,bu.wrapT=r,bu.generateMipmaps=!1,bu.needsUpdate=!0),bu}var Su=class{constructor(e={}){let{canvas:t=Je(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:p=!1,outputBufferType:h=d}=e;this.isWebGLRenderer=!0;let _;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);_=n.getContextAttributes().alpha}else _=a;let S=h,C=new Set([M,ee,A]),w=new Set([d,g,m,x,y,b]),T=new Uint32Array(4),E=new Int32Array(4),D=null,O=null,k=[],j=[],te=null;this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let N=this,P=!1;this._outputColorSpace=Re;let ne=0,re=0,F=null,ie=-1,ae=null,oe=new Kt,I=new Kt,se=null,ce=new K(0),le=0,ue=t.width,de=t.height,fe=1,pe=null,me=null,he=new Kt(0,0,ue,de),ge=new Kt(0,0,ue,de),_e=!1,ve=new ci,ye=!1,be=!1,xe=new Zt,Se=new G,Ce=new Kt,we={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Te=!1;function Ee(){return F===null?fe:1}let L=n;function De(e,n){return t.getContext(e,n)}try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:f};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r183`),t.addEventListener(`webglcontextlost`,it,!1),t.addEventListener(`webglcontextrestored`,at,!1),t.addEventListener(`webglcontextcreationerror`,ot,!1),L===null){let t=`webgl2`;if(L=De(t,e),L===null)throw De(t)?Error(`Error creating WebGL context with your selected attributes.`):Error(`Error creating WebGL context.`)}}catch(e){throw V(`WebGLRenderer: `+e.message),e}let Oe,ke,R,Ae,z,je,Me,Ne,Pe,Fe,Ie,Le,Be,Ve,He,Ue,Ge,Ke,qe,Ye,Ze,et,tt;function nt(){Oe=new Vs(L),Oe.init(),Ze=new uu(L,Oe),ke=new _s(L,Oe,e,Ze),R=new cu(L,Oe),ke.reversedDepthBuffer&&p&&R.buffers.depth.setReversed(!0),Ae=new Ws(L),z=new Hl,je=new lu(L,Oe,R,z,ke,Ze,Ae),Me=new Bs(N),Ne=new ls(L),et=new hs(L,Ne),Pe=new Hs(L,Ne,Ae,et),Fe=new Ks(L,Pe,Ne,et,Ae),Ke=new Gs(L,ke,je),He=new vs(z),Ie=new Vl(N,Me,Oe,ke,et,He),Le=new _u(N,z),Be=new Kl,Ve=new $l(Oe),Ge=new ms(N,Me,R,Fe,_,s),Ue=new su(N,Fe,ke),tt=new vu(L,Ae,ke,R),qe=new gs(L,Oe,Ae),Ye=new Us(L,Oe,Ae),Ae.programs=Ie.programs,N.capabilities=ke,N.extensions=Oe,N.properties=z,N.renderLists=Be,N.shadowMap=Ue,N.state=R,N.info=Ae}nt(),S!==1009&&(te=new Js(S,t.width,t.height,r,i));let rt=new mu(N,L);this.xr=rt,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){let e=Oe.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Oe.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return fe},this.setPixelRatio=function(e){e!==void 0&&(fe=e,this.setSize(ue,de,!1))},this.getSize=function(e){return e.set(ue,de)},this.setSize=function(e,n,r=!0){rt.isPresenting?B(`WebGLRenderer: Can't change size while VR device is presenting.`):(ue=e,de=n,t.width=Math.floor(e*fe),t.height=Math.floor(n*fe),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),te!==null&&te.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ue*fe,de*fe).floor()},this.setDrawingBufferSize=function(e,n,r){ue=e,de=n,fe=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(S===1009)console.error(`THREE.WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){console.warn(`THREE.WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}te.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(oe)},this.getViewport=function(e){return e.copy(he)},this.setViewport=function(e,t,n,r){e.isVector4?he.set(e.x,e.y,e.z,e.w):he.set(e,t,n,r),R.viewport(oe.copy(he).multiplyScalar(fe).round())},this.getScissor=function(e){return e.copy(ge)},this.setScissor=function(e,t,n,r){e.isVector4?ge.set(e.x,e.y,e.z,e.w):ge.set(e,t,n,r),R.scissor(I.copy(ge).multiplyScalar(fe).round())},this.getScissorTest=function(){return _e},this.setScissorTest=function(e){R.setScissorTest(_e=e)},this.setOpaqueSort=function(e){pe=e},this.setTransparentSort=function(e){me=e},this.getClearColor=function(e){return e.copy(Ge.getClearColor())},this.setClearColor=function(){Ge.setClearColor(...arguments)},this.getClearAlpha=function(){return Ge.getClearAlpha()},this.setClearAlpha=function(){Ge.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(F!==null){let t=F.texture.format;e=C.has(t)}if(e){let e=F.texture.type,t=w.has(e),n=Ge.getClearColor(),r=Ge.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(T[0]=i,T[1]=a,T[2]=o,T[3]=r,L.clearBufferuiv(L.COLOR,0,T)):(E[0]=i,E[1]=a,E[2]=o,E[3]=r,L.clearBufferiv(L.COLOR,0,E))}else r|=L.COLOR_BUFFER_BIT}t&&(r|=L.DEPTH_BUFFER_BIT),n&&(r|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&L.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener(`webglcontextlost`,it,!1),t.removeEventListener(`webglcontextrestored`,at,!1),t.removeEventListener(`webglcontextcreationerror`,ot,!1),Ge.dispose(),Be.dispose(),Ve.dispose(),z.dispose(),Me.dispose(),Fe.dispose(),et.dispose(),tt.dispose(),Ie.dispose(),rt.dispose(),rt.removeEventListener(`sessionstart`,ft),rt.removeEventListener(`sessionend`,pt),mt.stop()};function it(e){e.preventDefault(),Xe(`WebGLRenderer: Context Lost.`),P=!0}function at(){Xe(`WebGLRenderer: Context Restored.`),P=!1;let e=Ae.autoReset,t=Ue.enabled,n=Ue.autoUpdate,r=Ue.needsUpdate,i=Ue.type;nt(),Ae.autoReset=e,Ue.enabled=t,Ue.autoUpdate=n,Ue.needsUpdate=r,Ue.type=i}function ot(e){V(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function H(e){let t=e.target;t.removeEventListener(`dispose`,H),st(t)}function st(e){ct(e),z.remove(e)}function ct(e){let t=z.get(e).programs;t!==void 0&&(t.forEach(function(e){Ie.releaseProgram(e)}),e.isShaderMaterial&&Ie.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=we);let o=i.isMesh&&i.matrixWorld.determinant()<0,s=Ct(e,t,n,r,i);R.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Pe.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;et.setup(i,r,s,n,c);let h,g=qe;if(c!==null&&(h=Ne.get(c),g=Ye,g.setIndex(h)),i.isMesh)r.wireframe===!0?(R.setLineWidth(r.wireframeLinewidth*Ee()),g.setMode(L.LINES)):g.setMode(L.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),R.setLineWidth(e*Ee()),i.isLineSegments?g.setMode(L.LINES):i.isLineLoop?g.setMode(L.LINE_LOOP):g.setMode(L.LINE_STRIP)}else i.isPoints?g.setMode(L.POINTS):i.isSprite&&g.setMode(L.TRIANGLES);if(i.isBatchedMesh){if(i._multiDrawInstances!==null)Qe(`WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection.`),g.renderMultiDrawInstances(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount,i._multiDrawInstances);else if(Oe.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Ne.get(c).bytesPerElement:1,o=z.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(L,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function lt(e,t,n){e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,bt(e,t,n),e.side=0,e.needsUpdate=!0,bt(e,t,n),e.side=2):bt(e,t,n)}this.compile=function(e,t,n=null){n===null&&(n=e),O=Ve.get(n),O.init(t),j.push(O),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(O.pushLight(e),e.castShadow&&O.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(O.pushLight(e),e.castShadow&&O.pushShadow(e))}),O.setupLights();let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let t=e.material;if(t){if(Array.isArray(t))for(let i=0;i<t.length;i++){let a=t[i];lt(a,n,e),r.add(a)}else lt(t,n,e),r.add(t)}}),O=j.pop(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){z.get(e).currentProgram.isReady()&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Oe.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let ut=null;function dt(e){ut&&ut(e)}function ft(){mt.stop()}function pt(){mt.start()}let mt=new cs;mt.setAnimationLoop(dt),typeof self<`u`&&mt.setContext(self),this.setAnimationLoop=function(e){ut=e,rt.setAnimationLoop(e),e===null?mt.stop():mt.start()},rt.addEventListener(`sessionstart`,ft),rt.addEventListener(`sessionend`,pt),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){V(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(P===!0)return;let n=rt.enabled===!0&&rt.isPresenting===!0,r=te!==null&&(F===null||n)&&te.begin(N,F);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),rt.enabled===!0&&rt.isPresenting===!0&&(te===null||te.isCompositing()===!1)&&(rt.cameraAutoUpdate===!0&&rt.updateCamera(t),t=rt.getCamera()),e.isScene===!0&&e.onBeforeRender(N,e,t,F),O=Ve.get(e,j.length),O.init(t),j.push(O),xe.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),ve.setFromProjectionMatrix(xe,We,t.reversedDepth),be=this.localClippingEnabled,ye=He.init(this.clippingPlanes,be),D=Be.get(e,k.length),D.init(),k.push(D),rt.enabled===!0&&rt.isPresenting===!0){let e=N.xr.getDepthSensingMesh();e!==null&&ht(e,t,-1/0,N.sortObjects)}ht(e,t,0,N.sortObjects),D.finish(),N.sortObjects===!0&&D.sort(pe,me),Te=rt.enabled===!1||rt.isPresenting===!1||rt.hasDepthSensing()===!1,Te&&Ge.addToRenderList(D,e),this.info.render.frame++,ye===!0&&He.beginShadows();let i=O.state.shadowsArray;if(Ue.render(i,e,t),ye===!0&&He.endShadows(),this.info.autoReset===!0&&this.info.reset(),(r&&te.hasRenderPass())===!1){let n=D.opaque,r=D.transmissive;if(O.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)_t(n,r,e,i[t]);Te&&Ge.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];gt(D,e,n,n.viewport)}}else r.length>0&&_t(n,r,e,t),Te&&Ge.render(e),gt(D,e,t)}F!==null&&re===0&&(je.updateMultisampleRenderTarget(F),je.updateRenderTargetMipmap(F)),r&&te.end(N),e.isScene===!0&&e.onAfterRender(N,e,t),et.resetDefaultState(),ie=-1,ae=null,j.pop(),j.length>0?(O=j[j.length-1],ye===!0&&He.setGlobalState(N.clippingPlanes,O.state.camera)):O=null,k.pop(),D=k.length>0?k[k.length-1]:null};function ht(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)O.pushLight(e),e.castShadow&&O.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||ve.intersectsSprite(e)){r&&Ce.setFromMatrixPosition(e.matrixWorld).applyMatrix4(xe);let t=Fe.update(e),i=e.material;i.visible&&D.push(e,t,i,n,Ce.z,null)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||ve.intersectsObject(e))){let t=Fe.update(e),i=e.material;if(r&&(e.boundingSphere===void 0?(t.boundingSphere===null&&t.computeBoundingSphere(),Ce.copy(t.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),Ce.copy(e.boundingSphere.center)),Ce.applyMatrix4(e.matrixWorld).applyMatrix4(xe)),Array.isArray(i)){let r=t.groups;for(let a=0,o=r.length;a<o;a++){let o=r[a],s=i[o.materialIndex];s&&s.visible&&D.push(e,t,s,n,Ce.z,o)}}else i.visible&&D.push(e,t,i,n,Ce.z,null)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)ht(i[e],t,n,r)}function gt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;O.setupLightsView(n),ye===!0&&He.setGlobalState(N.clippingPlanes,n),r&&R.viewport(oe.copy(r)),i.length>0&&vt(i,t,n),a.length>0&&vt(a,t,n),o.length>0&&vt(o,t,n),R.buffers.depth.setTest(!0),R.buffers.depth.setMask(!0),R.buffers.color.setMask(!0),R.setPolygonOffset(!1)}function _t(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(O.state.transmissionRenderTarget[r.id]===void 0){let e=Oe.has(`EXT_color_buffer_half_float`)||Oe.has(`EXT_color_buffer_float`);O.state.transmissionRenderTarget[r.id]=new Jt(1,1,{generateMipmaps:!0,type:e?v:d,minFilter:u,samples:Math.max(4,ke.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Ft.workingColorSpace})}let a=O.state.transmissionRenderTarget[r.id],o=r.viewport||oe;a.setSize(o.z*N.transmissionResolutionScale,o.w*N.transmissionResolutionScale);let s=N.getRenderTarget(),c=N.getActiveCubeFace(),l=N.getActiveMipmapLevel();N.setRenderTarget(a),N.getClearColor(ce),le=N.getClearAlpha(),le<1&&N.setClearColor(0xffffff,.5),N.clear(),Te&&Ge.render(n);let f=N.toneMapping;N.toneMapping=0;let p=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),O.setupLightsView(r),ye===!0&&He.setGlobalState(N.clippingPlanes,r),vt(e,n,r),je.updateMultisampleRenderTarget(a),je.updateRenderTargetMipmap(a),Oe.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,yt(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(je.updateMultisampleRenderTarget(a),je.updateRenderTargetMipmap(a))}N.setRenderTarget(s,c,l),N.setClearColor(ce,le),p!==void 0&&(r.viewport=p),N.toneMapping=f}function vt(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&yt(o,t,n,s,l,c)}}function yt(e,t,n,r,i,a){e.onBeforeRender(N,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(N,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,N.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,N.renderBufferDirect(n,t,r,i,e,a),i.side=2):N.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(N,t,n,r,i,a)}function bt(e,t,n){t.isScene!==!0&&(t=we);let r=z.get(e),i=O.state.lights,a=O.state.shadowsArray,o=i.state.version,s=Ie.getParameters(e,i.state,a,t,n),c=Ie.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Me.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,H),l=new Map,r.programs=l);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return St(e,s),d}else s.uniforms=Ie.getUniforms(e),e.onBeforeCompile(s,N),d=Ie.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=He.uniform),St(e,s),r.needsLights=Tt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.currentProgram=d,r.uniformsList=null,d}function xt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=tl.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function St(e,t){let n=z.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function Ct(e,t,n,r,i){t.isScene!==!0&&(t=we),je.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=F===null?N.outputColorSpace:F.isXRRenderTarget===!0?F.texture.colorSpace:ze,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Me.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(F===null||F.isXRRenderTarget===!0)&&(h=N.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=z.get(r),y=O.state.lights;if(ye===!0&&(be===!0||e!==ae)){let t=e===ae&&r.id===ie;He.setState(r,e,t)}let b=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version?b=!0:v.outputColorSpace===s?i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i.colorTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i.colorTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==He.numPlanes||v.numIntersection!==He.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.toneMapping===h?v.morphTargetsCount!==_&&(b=!0):b=!0:b=!0:b=!0:(b=!0,v.__version=r.version);let x=v.currentProgram;b===!0&&(x=bt(r,t,i));let S=!1,C=!1,w=!1,T=x.getUniforms(),E=v.uniforms;if(R.useProgram(x.program)&&(S=!0,C=!0,w=!0),r.id!==ie&&(ie=r.id,C=!0),S||ae!==e){R.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),T.setValue(L,`projectionMatrix`,e.projectionMatrix),T.setValue(L,`viewMatrix`,e.matrixWorldInverse);let t=T.map.cameraPosition;t!==void 0&&t.setValue(L,Se.setFromMatrixPosition(e.matrixWorld)),ke.logarithmicDepthBuffer&&T.setValue(L,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&T.setValue(L,`isOrthographic`,e.isOrthographicCamera===!0),ae!==e&&(ae=e,C=!0,w=!0)}if(v.needsLights&&(y.state.directionalShadowMap.length>0&&T.setValue(L,`directionalShadowMap`,y.state.directionalShadowMap,je),y.state.spotShadowMap.length>0&&T.setValue(L,`spotShadowMap`,y.state.spotShadowMap,je),y.state.pointShadowMap.length>0&&T.setValue(L,`pointShadowMap`,y.state.pointShadowMap,je)),i.isSkinnedMesh){T.setOptional(L,i,`bindMatrix`),T.setOptional(L,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),T.setValue(L,`boneTexture`,e.boneTexture,je))}i.isBatchedMesh&&(T.setOptional(L,i,`batchingTexture`),T.setValue(L,`batchingTexture`,i._matricesTexture,je),T.setOptional(L,i,`batchingIdTexture`),T.setValue(L,`batchingIdTexture`,i._indirectTexture,je),T.setOptional(L,i,`batchingColorTexture`),i._colorsTexture!==null&&T.setValue(L,`batchingColorTexture`,i._colorsTexture,je));let D=n.morphAttributes;if((D.position!==void 0||D.normal!==void 0||D.color!==void 0)&&Ke.update(i,n,x),(C||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,T.setValue(L,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(E.envMapIntensity.value=t.environmentIntensity),E.dfgLUT!==void 0&&(E.dfgLUT.value=xu()),C&&(T.setValue(L,`toneMappingExposure`,N.toneMappingExposure),v.needsLights&&wt(E,w),a&&r.fog===!0&&Le.refreshFogUniforms(E,a),Le.refreshMaterialUniforms(E,r,fe,de,O.state.transmissionRenderTarget[e.id]),tl.upload(L,xt(v),E,je)),r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(tl.upload(L,xt(v),E,je),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&T.setValue(L,`center`,i.center),T.setValue(L,`modelViewMatrix`,i.modelViewMatrix),T.setValue(L,`normalMatrix`,i.normalMatrix),T.setValue(L,`modelMatrix`,i.matrixWorld),r.isShaderMaterial||r.isRawShaderMaterial){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];tt.update(n,x),tt.bind(n,x)}}return x}function wt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Tt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return ne},this.getActiveMipmapLevel=function(){return re},this.getRenderTarget=function(){return F},this.setRenderTargetTextures=function(e,t,n){let r=z.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),z.get(e.texture).__webglTexture=t,z.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=z.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0};let Et=L.createFramebuffer();this.setRenderTarget=function(e,t=0,n=0){F=e,ne=t,re=n;let r=null,i=!1,a=!1;if(e){let o=z.get(e);if(o.__useDefaultFramebuffer!==void 0){R.bindFramebuffer(L.FRAMEBUFFER,o.__webglFramebuffer),oe.copy(e.viewport),I.copy(e.scissor),se=e.scissorTest,R.viewport(oe),R.scissor(I),R.setScissorTest(se),ie=-1;return}if(o.__webglFramebuffer===void 0)je.setupRenderTarget(e);else if(o.__hasExternalTextures)je.rebindTextures(e,z.get(e.texture).__webglTexture,z.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&z.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.`);je.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=z.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&je.useMultisampledRTT(e)===!1?z.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,oe.copy(e.viewport),I.copy(e.scissor),se=e.scissorTest}else oe.copy(he).multiplyScalar(fe).floor(),I.copy(ge).multiplyScalar(fe).floor(),se=_e;if(n!==0&&(r=Et),R.bindFramebuffer(L.FRAMEBUFFER,r)&&R.drawBuffers(e,r),R.viewport(oe),R.scissor(I),R.setScissorTest(se),i){let r=z.get(e.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=z.get(e.textures[t]);L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=z.get(e.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,t.__webglTexture,n)}ie=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=z.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){R.bindFramebuffer(L.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;if(e.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+s),!ke.textureFormatReadable(c)){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(!ke.textureTypeReadable(l)){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&L.readPixels(t,n,r,i,Ze.convert(c),Ze.convert(l),a)}finally{let e=F===null?null:z.get(F).__webglFramebuffer;R.bindFramebuffer(L.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=z.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){R.bindFramebuffer(L.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;if(e.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+s),!ke.textureFormatReadable(l))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(!ke.textureTypeReadable(u))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let d=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,d),L.bufferData(L.PIXEL_PACK_BUFFER,a.byteLength,L.STREAM_READ),L.readPixels(t,n,r,i,Ze.convert(l),Ze.convert(u),0);let f=F===null?null:z.get(F).__webglFramebuffer;R.bindFramebuffer(L.FRAMEBUFFER,f);let p=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await $e(L,p,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,d),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,a),L.deleteBuffer(d),L.deleteSync(p),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;je.setTexture2D(e,0),L.copyTexSubImage2D(L.TEXTURE_2D,n,0,0,o,s,i,a),R.unbindTexture()};let U=L.createFramebuffer(),W=L.createFramebuffer();this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=Ze.convert(t.format),_=Ze.convert(t.type),v;t.isData3DTexture?(je.setTexture3D(t,0),v=L.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(je.setTexture2DArray(t,0),v=L.TEXTURE_2D_ARRAY):(je.setTexture2D(t,0),v=L.TEXTURE_2D),L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,t.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,t.unpackAlignment);let y=L.getParameter(L.UNPACK_ROW_LENGTH),b=L.getParameter(L.UNPACK_IMAGE_HEIGHT),x=L.getParameter(L.UNPACK_SKIP_PIXELS),S=L.getParameter(L.UNPACK_SKIP_ROWS),C=L.getParameter(L.UNPACK_SKIP_IMAGES);L.pixelStorei(L.UNPACK_ROW_LENGTH,h.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,h.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,l),L.pixelStorei(L.UNPACK_SKIP_ROWS,u),L.pixelStorei(L.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=z.get(e),r=z.get(t),h=z.get(n.__renderTarget),g=z.get(r.__renderTarget);R.bindFramebuffer(L.READ_FRAMEBUFFER,h.__webglFramebuffer),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,z.get(e).__webglTexture,i,d+n),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,z.get(t).__webglTexture,a,m+n)),L.blitFramebuffer(l,u,o,s,f,p,o,s,L.DEPTH_BUFFER_BIT,L.NEAREST);R.bindFramebuffer(L.READ_FRAMEBUFFER,null),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||z.has(e)){let n=z.get(e),r=z.get(t);R.bindFramebuffer(L.READ_FRAMEBUFFER,U),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,W);for(let e=0;e<c;e++)w?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,n.__webglTexture,i),T?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,r.__webglTexture,a),i===0?T?L.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):L.copyTexSubImage2D(v,a,f,p,l,u,o,s):L.blitFramebuffer(l,u,o,s,f,p,o,s,L.COLOR_BUFFER_BIT,L.NEAREST);R.bindFramebuffer(L.READ_FRAMEBUFFER,null),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?L.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?L.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):L.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):L.texSubImage2D(L.TEXTURE_2D,a,f,p,o,s,g,_,h);L.pixelStorei(L.UNPACK_ROW_LENGTH,y),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,b),L.pixelStorei(L.UNPACK_SKIP_PIXELS,x),L.pixelStorei(L.UNPACK_SKIP_ROWS,S),L.pixelStorei(L.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps&&L.generateMipmap(v),R.unbindTexture()},this.initRenderTarget=function(e){z.get(e).__webglFramebuffer===void 0&&je.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?je.setTextureCube(e,0):e.isData3DTexture?je.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?je.setTexture2DArray(e,0):je.setTexture2D(e,0),R.unbindTexture()},this.resetState=function(){ne=0,re=0,F=null,R.reset(),et.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return We}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Ft._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ft._getUnpackColorSpace()}},Cu={type:`change`},wu={type:`start`},Tu={type:`end`},Eu=new zr,Du=new ii,Ou=Math.cos(70*U.DEG2RAD),ku=new G,Au=2*Math.PI,ju={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Mu=1e-6,Nu=class extends as{constructor(n,r=null){super(n,r),this.state=ju.NONE,this.target=new G,this.cursor=new G,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:`ArrowLeft`,UP:`ArrowUp`,RIGHT:`ArrowRight`,BOTTOM:`ArrowDown`},this.mouseButtons={LEFT:e.ROTATE,MIDDLE:e.DOLLY,RIGHT:e.PAN},this.touches={ONE:t.ROTATE,TWO:t.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle=`auto`,this._domElementKeyEvents=null,this._lastPosition=new G,this._lastQuaternion=new Dt,this._lastTargetPosition=new G,this._quat=new Dt().setFromUnitVectors(n.up,new G(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new is,this._sphericalDelta=new is,this._scale=1,this._panOffset=new G,this._rotateStart=new W,this._rotateEnd=new W,this._rotateDelta=new W,this._panStart=new W,this._panEnd=new W,this._panDelta=new W,this._dollyStart=new W,this._dollyEnd=new W,this._dollyDelta=new W,this._dollyDirection=new G,this._mouse=new W,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=Fu.bind(this),this._onPointerDown=Pu.bind(this),this._onPointerUp=Iu.bind(this),this._onContextMenu=Uu.bind(this),this._onMouseWheel=zu.bind(this),this._onKeyDown=Bu.bind(this),this._onTouchStart=Vu.bind(this),this._onTouchMove=Hu.bind(this),this._onMouseDown=Lu.bind(this),this._onMouseMove=Ru.bind(this),this._interceptControlDown=Wu.bind(this),this._interceptControlUp=Gu.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e===`grab`?this.domElement.style.cursor=`grab`:this.domElement.style.cursor=`auto`}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener(`pointerdown`,this._onPointerDown),this.domElement.addEventListener(`pointercancel`,this._onPointerUp),this.domElement.addEventListener(`contextmenu`,this._onContextMenu),this.domElement.addEventListener(`wheel`,this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener(`keydown`,this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction=`none`}disconnect(){this.domElement.removeEventListener(`pointerdown`,this._onPointerDown),this.domElement.ownerDocument.removeEventListener(`pointermove`,this._onPointerMove),this.domElement.ownerDocument.removeEventListener(`pointerup`,this._onPointerUp),this.domElement.removeEventListener(`pointercancel`,this._onPointerUp),this.domElement.removeEventListener(`wheel`,this._onMouseWheel),this.domElement.removeEventListener(`contextmenu`,this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener(`keydown`,this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction=`auto`}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener(`keydown`,this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener(`keydown`,this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Cu),this.update(),this.state=ju.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let t=this.object.position;ku.copy(t).sub(this.target),ku.applyQuaternion(this._quat),this._spherical.setFromVector3(ku),this.autoRotate&&this.state===ju.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,r=this.maxAzimuthAngle;isFinite(n)&&isFinite(r)&&(n<-Math.PI?n+=Au:n>Math.PI&&(n-=Au),r<-Math.PI?r+=Au:r>Math.PI&&(r-=Au),n<=r?this._spherical.theta=Math.max(n,Math.min(r,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+r)/2?Math.max(n,this._spherical.theta):Math.min(r,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let i=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let e=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),i=e!=this._spherical.radius}if(ku.setFromSpherical(this._spherical),ku.applyQuaternion(this._quatInverse),t.copy(this.target).add(ku),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let e=null;if(this.object.isPerspectiveCamera){let t=ku.length();e=this._clampDistance(t*this._scale);let n=t-e;this.object.position.addScaledVector(this._dollyDirection,n),this.object.updateMatrixWorld(),i=!!n}else if(this.object.isOrthographicCamera){let t=new G(this._mouse.x,this._mouse.y,0);t.unproject(this.object);let n=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),i=n!==this.object.zoom;let r=new G(this._mouse.x,this._mouse.y,0);r.unproject(this.object),this.object.position.sub(r).add(t),this.object.updateMatrixWorld(),e=ku.length()}else console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled.`),this.zoomToCursor=!1;e!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(e).add(this.object.position):(Eu.origin.copy(this.object.position),Eu.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Eu.direction))<Ou?this.object.lookAt(this.target):(Du.setFromNormalAndCoplanarPoint(this.object.up,this.target),Eu.intersectPlane(Du,this.target))))}else if(this.object.isOrthographicCamera){let e=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),e!==this.object.zoom&&(this.object.updateProjectionMatrix(),i=!0)}return this._scale=1,this._performCursorZoom=!1,i||this._lastPosition.distanceToSquared(this.object.position)>Mu||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Mu||this._lastTargetPosition.distanceToSquared(this.target)>Mu?(this.dispatchEvent(Cu),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e===null?Au/60/60*this.autoRotateSpeed:Au/60*this.autoRotateSpeed*e}_getZoomScale(e){let t=Math.abs(e*.01);return .95**(this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){ku.setFromMatrixColumn(t,0),ku.multiplyScalar(-e),this._panOffset.add(ku)}_panUp(e,t){this.screenSpacePanning===!0?ku.setFromMatrixColumn(t,1):(ku.setFromMatrixColumn(t,0),ku.crossVectors(this.object.up,ku)),ku.multiplyScalar(e),this._panOffset.add(ku)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let r=this.object.position;ku.copy(r).sub(this.target);let i=ku.length();i*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*i/n.clientHeight,this.object.matrix),this._panUp(2*t*i/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - pan disabled.`),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.`),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.`),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),r=e-n.left,i=t-n.top,a=n.width,o=n.height;this._mouse.x=r/a*2-1,this._mouse.y=-(i/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientX),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Au*this._rotateDelta.x/t.clientHeight),this._rotateUp(Au*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(Au*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-Au*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(Au*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-Au*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._rotateStart.set(n,r)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._panStart.set(n,r)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,r=e.pageY-t.y,i=Math.sqrt(n*n+r*r);this._dollyStart.set(0,i)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._rotateEnd.set(n,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Au*this._rotateDelta.x/t.clientHeight),this._rotateUp(Au*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._panEnd.set(n,r)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,r=e.pageY-t.y,i=Math.sqrt(n*n+r*r);this._dollyEnd.set(0,i),this._dollyDelta.set(0,(this._dollyEnd.y/this._dollyStart.y)**+this.zoomSpeed),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(e.pageX+t.x)*.5,o=(e.pageY+t.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new W,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function Pu(e){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(e.pointerId),this.domElement.ownerDocument.addEventListener(`pointermove`,this._onPointerMove),this.domElement.ownerDocument.addEventListener(`pointerup`,this._onPointerUp)),this._isTrackingPointer(e)||(this._addPointer(e),e.pointerType===`touch`?this._onTouchStart(e):this._onMouseDown(e),this._cursorStyle===`grab`&&(this.domElement.style.cursor=`grabbing`)))}function Fu(e){this.enabled!==!1&&(e.pointerType===`touch`?this._onTouchMove(e):this._onMouseMove(e))}function Iu(e){switch(this._removePointer(e),this._pointers.length){case 0:this.domElement.releasePointerCapture(e.pointerId),this.domElement.ownerDocument.removeEventListener(`pointermove`,this._onPointerMove),this.domElement.ownerDocument.removeEventListener(`pointerup`,this._onPointerUp),this.dispatchEvent(Tu),this.state=ju.NONE,this._cursorStyle===`grab`&&(this.domElement.style.cursor=`grab`);break;case 1:let t=this._pointers[0],n=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:n.x,pageY:n.y})}}function Lu(t){let n;switch(t.button){case 0:n=this.mouseButtons.LEFT;break;case 1:n=this.mouseButtons.MIDDLE;break;case 2:n=this.mouseButtons.RIGHT;break;default:n=-1}switch(n){case e.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(t),this.state=ju.DOLLY;break;case e.ROTATE:if(t.ctrlKey||t.metaKey||t.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(t),this.state=ju.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(t),this.state=ju.ROTATE}break;case e.PAN:if(t.ctrlKey||t.metaKey||t.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(t),this.state=ju.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(t),this.state=ju.PAN}break;default:this.state=ju.NONE}this.state!==ju.NONE&&this.dispatchEvent(wu)}function Ru(e){switch(this.state){case ju.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(e);break;case ju.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(e);break;case ju.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(e)}}function zu(e){this.enabled!==!1&&this.enableZoom!==!1&&this.state===ju.NONE&&(e.preventDefault(),this.dispatchEvent(wu),this._handleMouseWheel(this._customWheelEvent(e)),this.dispatchEvent(Tu))}function Bu(e){this.enabled!==!1&&this._handleKeyDown(e)}function Vu(e){switch(this._trackPointer(e),this._pointers.length){case 1:switch(this.touches.ONE){case t.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(e),this.state=ju.TOUCH_ROTATE;break;case t.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(e),this.state=ju.TOUCH_PAN;break;default:this.state=ju.NONE}break;case 2:switch(this.touches.TWO){case t.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(e),this.state=ju.TOUCH_DOLLY_PAN;break;case t.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(e),this.state=ju.TOUCH_DOLLY_ROTATE;break;default:this.state=ju.NONE}break;default:this.state=ju.NONE}this.state!==ju.NONE&&this.dispatchEvent(wu)}function Hu(e){switch(this._trackPointer(e),this.state){case ju.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(e),this.update();break;case ju.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(e),this.update();break;case ju.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(e),this.update();break;case ju.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(e),this.update();break;default:this.state=ju.NONE}}function Uu(e){this.enabled!==!1&&e.preventDefault()}function Wu(e){e.key===`Control`&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener(`keyup`,this._interceptControlUp,{passive:!0,capture:!0}))}function Gu(e){e.key===`Control`&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener(`keyup`,this._interceptControlUp,{passive:!0,capture:!0}))}var Ku={simulation:{gravity:92,startDistanceMin:2200,startDistanceMax:2800,endModalDelaySec:4.5,maxShipsPerFleet:10,weaponRangeScale:1.55,aaRange:1250},ai:{minSafeDistance:420,maxCombatDistance:2850,arenaRadius:4600,preferredRangeMin:680,preferredRangeMax:2350,carrierStandoffRange:3750,closeInDurationSec:90},damageRules:{floodRatePerM2:44,fireHeatRateCPerSec:12.5,fireSpreadTempC:240,magazineDetonationTempC:310,magazineEmergencyFloodTempC:235,directMagazineDetonationChance:.14,autobounceAngleDeg:68,abandonShipCrewRatio:.24,crewCasualtyScale:1},airOps:{airfieldLoadout:[{modelId:`a6m5`,count:16},{modelId:`d4y`,count:16},{modelId:`b6n`,count:12}],airfieldBombers:28,airfieldFighters:16},amphibious:{landingWaveIntervalSec:14,captureSpeed:1,defenderReserveUnits:14},ships:{bismarck:{reserveBuoyancyM3:18500,capsizeAngleDeg:38,crewTotal:2065,dcTeamCapacity:5,pumpRateM3PerSec:62,maxSpeedKnots:30.1,maxSpeedUnits:37.5,acceleration:4.8,turnRateRad:.095,rudderShiftTime:9.5,armor:{beltMm:320,deckMm:120,citadelBeltMm:350,bowSternMm:60,superstructureMm:26,turretFaceMm:360},weapons:{main:{minRange:180,maxRange:2200,reloadTime:13.5,muzzleVelocity:465,dragCoeff:18e-5,damage:1,penetrationMm:520,fireChance:.18,floodChance:.42,dispersionRad:.0175,traverseSpeed:.36},secondary:{minRange:120,maxRange:1180,reloadTime:5.8,muzzleVelocity:395,dragCoeff:32e-5,damage:.32,penetrationMm:95,fireChance:.16,floodChance:.12,dispersionRad:.028,traverseSpeed:.65},light:{minRange:90,maxRange:780,reloadTime:3.3,muzzleVelocity:345,dragCoeff:48e-5,damage:.14,penetrationMm:45,fireChance:.09,floodChance:.03,dispersionRad:.036,traverseSpeed:1}}},hood:{reserveBuoyancyM3:16800,capsizeAngleDeg:36,crewTotal:1418,dcTeamCapacity:4,pumpRateM3PerSec:56,maxSpeedKnots:31.5,maxSpeedUnits:39.8,acceleration:5.4,turnRateRad:.105,rudderShiftTime:8.4,armor:{beltMm:305,deckMm:82,citadelBeltMm:315,bowSternMm:50,superstructureMm:22,turretFaceMm:381},weapons:{main:{minRange:180,maxRange:2250,reloadTime:14.4,muzzleVelocity:440,dragCoeff:19e-5,damage:1.08,penetrationMm:515,fireChance:.2,floodChance:.45,dispersionRad:.0162,traverseSpeed:.34},secondary:{minRange:100,maxRange:1020,reloadTime:3.9,muzzleVelocity:365,dragCoeff:42e-5,damage:.24,penetrationMm:52,fireChance:.14,floodChance:.08,dispersionRad:.031,traverseSpeed:.85},light:{minRange:70,maxRange:620,reloadTime:1.45,muzzleVelocity:310,dragCoeff:68e-5,damage:.07,penetrationMm:22,fireChance:.05,floodChance:0,dispersionRad:.044,traverseSpeed:1.4}}}}};function qu(e,t){if(!t||typeof t!=`object`||Array.isArray(t))return e;let n={...e},r=t;for(let e of Object.keys(n))if(e in r&&r[e]!==void 0){let t=n[e],i=r[e];t&&typeof t==`object`&&!Array.isArray(t)&&i&&typeof i==`object`&&!Array.isArray(i)?n[e]=qu(t,i):(Array.isArray(t)&&Array.isArray(i)||typeof i==typeof t)&&(n[e]=i)}return n}function Ju(e){let t=e.airOps.airfieldLoadout??[],n=Ku.airOps.airfieldLoadout;if(t.length!==n.length)return!0;for(let e=0;e<t.length;e++)if(t[e].modelId!==n[e].modelId||t[e].count!==n[e].count)return!0;return!1}async function Yu(){try{let e=await fetch(`./battle-config.json?t=${Date.now()}`,{cache:`no-store`});return e.ok?qu(Ku,await e.json()):Ku}catch(e){return console.warn(`未能读取 ./battle-config.json，已回退使用默认配置:`,e),Ku}}function Xu(e){return e===`teamA`?`#ff6b4a`:`#38bdf8`}var Zu=[{classId:`yorktown`,era:`WWII`,category:`CV`,categoryCn:`航空母舰`,name:`USS Yorktown`,nameCn:`约克城号航母`,shipClass:`约克城级航空母舰 (1937/1942)`,nation:`美国`,year:1942,summary:`中途岛TF-17旗舰 · F4F野猫+SBD-3无畏+TBD-1毁灭者(45+25架) · 32.5节`},{classId:`hornet`,era:`WWII`,category:`CV`,categoryCn:`航空母舰`,name:`USS Hornet`,nameCn:`大黄蜂号航母`,shipClass:`约克城级航空母舰 (1941/1942)`,nation:`美国`,year:1942,summary:`杜立特空袭与中途岛TF-16主力 · F4F野猫+SBD-3+TBD-1(45+25架) · 32.5节`},{classId:`essex`,era:`WWII`,category:`CV`,categoryCn:`大型航母`,name:`USS Essex`,nameCn:`埃塞克斯号航母`,shipClass:`埃塞克斯级舰队航母 (1942/1944)`,nation:`美国`,year:1944,summary:`二战后期王者 · F4U倒鸥翼海盗+SB2C地狱俯冲者+TBF(54+28架 · 9机大编队) · 超强VT防空`},{classId:`kaga`,era:`WWII`,category:`CV`,categoryCn:`重型航母`,name:`IJN Kaga`,nameCn:`加贺号航母`,shipClass:`加贺级重型航空母舰 (1928/1938)`,nation:`日本`,year:1938,summary:`中途岛一航战巨舰 · 零战+九九舰爆+九七舰攻(54+21架 · 9机中队) · 战列舰改装厚体量`},{classId:`hiryu`,era:`WWII`,category:`CV`,categoryCn:`高速航母`,name:`IJN Hiryu`,nameCn:`飞龙号航母`,shipClass:`飞龙级中型航空母舰 (1939)`,nation:`日本`,year:1939,summary:`中途岛二航战孤胆旗舰 · 左舷中置舰岛 · 34.3节高速 · 零战+九九+九七(42+21架)`},{classId:`soryu`,era:`WWII`,category:`CV`,categoryCn:`高速航母`,name:`IJN Soryu`,nameCn:`苍龙号航母`,shipClass:`苍龙级中型航空母舰 (1937)`,nation:`日本`,year:1937,summary:`中途岛二航战主力 · 34.5节极速航母 · 零战+九九舰爆+九七舰攻(42+21架)`},{classId:`shokaku`,era:`WWII`,category:`CV`,categoryCn:`大型航母`,name:`IJN Shokaku`,nameCn:`翔鹤号航母`,shipClass:`翔鹤级大型航空母舰 (1941)`,nation:`日本`,year:1941,summary:`五航战精锐 · 零战五二型+D4Y彗星高速舰爆+B6N天山舰攻(51+24架) · 34.2节`},{classId:`kgv`,era:`WWII`,category:`BB`,categoryCn:`战列舰`,name:`HMS King George V`,nameCn:`乔治五世号`,shipClass:`英王乔治五世级战列舰 (1940)`,nation:`英国`,year:1940,summary:`围歼俾斯麦旗舰 · 2×4+1×2 356mm主炮 · 381mm超厚带甲 + 133mm高平与砰砰防空`},{classId:`atlanta`,era:`WWII`,category:`CL`,categoryCn:`防空轻巡`,name:`USS Atlanta`,nameCn:`亚特兰大号`,shipClass:`亚特兰大级防空轻巡洋舰 (1941)`,nation:`美国`,year:1941,summary:`中途岛TF-16防空核心 · 7×2 14门127mm/38 VT高平速射炮 + 533mm鱼雷 · 32.5节`},{classId:`tone`,era:`WWII`,category:`CA`,categoryCn:`重巡洋舰`,name:`IJN Tone`,nameCn:`利根号`,shipClass:`利根级航空重巡洋舰 (1938)`,nation:`日本`,year:1938,summary:`中途岛南云舰队侦察尖兵 · 4×2 203mm全前置主炮 + 610mm氧气鱼雷 · 35节极速`},{classId:`mogami`,era:`WWII`,category:`CA`,categoryCn:`重巡洋舰`,name:`IJN Mogami`,nameCn:`最上号`,shipClass:`最上级重巡洋舰 (1935/1942)`,nation:`日本`,year:1942,summary:`中途岛支援编队主力 · 5×2 10门203mm重炮 + 610mm氧气鱼雷 · 35节高速`},{classId:`yukikaze`,era:`WWII`,category:`DD`,categoryCn:`驱逐舰`,name:`IJN Yukikaze`,nameCn:`雪风号`,shipClass:`阳炎级驱逐舰 (1940)`,nation:`日本`,year:1940,summary:`中途岛护航传奇祥瑞驱逐舰 · 3×2 127mm炮 + 2×4 610mm氧气鱼雷 · 35.5节高机动`}];function Qu(e,t,n,r,i,a,o){let s=[],c={category:`secondary`,caliberMm:127,barrels:1,shellType:`HE`,minRange:90,maxRange:980,reloadTime:3.8,muzzleVelocity:375,dragCoeff:38e-5,damage:.22,penetrationMm:52,fireChance:.11,floodChance:.03,dispersionRad:.03,traverseSpeed:1,elevationSpeed:.9,maxElevation:.85,barrelLength:5.8,turretScale:.36};[52,24,-22,-52].forEach((e,t)=>{s.push({...c,id:`${n}-s${t}`,label:`右127高平 #${t+1}`,position:[14.8,12.2,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.44},{...c,id:`${n}-p${t}`,label:`左127高平 #${t+1}`,position:[-14.8,12.2,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.44})});let l={category:`light`,caliberMm:28,barrels:4,shellType:`HE`,minRange:60,maxRange:610,reloadTime:1.5,muzzleVelocity:315,dragCoeff:66e-5,damage:.06,penetrationMm:20,fireChance:.04,floodChance:0,dispersionRad:.044,traverseSpeed:1.5,elevationSpeed:1.3,maxElevation:.92,barrelLength:2.8,turretScale:.26};return[68,-68].forEach((e,t)=>{s.push({...l,id:`${n}-aas${t}`,label:`右28四联芝加哥钢琴 #${t+1}`,position:[14.2,13,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.48},{...l,id:`${n}-aap${t}`,label:`左28四联芝加哥钢琴 #${t+1}`,position:[-14.2,13,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.48})}),{id:e,classId:n,era:`WWII`,category:`CV`,categoryCn:`航空母舰`,fleet:t,name:r,nameCn:i,shipClass:a,year:o,nation:`美国`,accentColor:Xu(t),length:251.4,beam:33.4,freeboard:14.2,draft:7.9,displacementTons:25500,reserveBuoyancyM3:13200,capsizeAngleDeg:34,crewTotal:2217,dcTeamCapacity:5,pumpRateM3PerSec:52,maxSpeedKnots:32.5,maxSpeedUnits:40.5,acceleration:5.8,turnRateRad:.102,rudderShiftTime:8.6,armor:{beltMm:102,deckMm:76,citadelBeltMm:110,bowSternMm:32,superstructureMm:22,turretFaceMm:30},turrets:s,airWing:{totalAircraft:45,diveBomberReserve:30,torpBomberReserve:15,fighterModelId:`f4f`,diveBomberModelId:`sbd`,torpBomberModelId:`tbd`,squadronSize:8,launchCooldownSec:23,strikeRange:3850,planeSpeed:182,bombDamage:.7,bombPenetrationMm:195,torpDamage:1.4,diveBomberName:`SBD-3无畏俯冲轰炸机`,torpBomberName:`TBD-1毁灭者鱼雷机`,fighterName:`F4F-4野猫战斗机`,fighterReserve:25,fighterSpeed:232,fighterFirepower:27,airframeStyle:`usn_midway`}}}function $u(e,t){let n=[],r={category:`secondary`,caliberMm:127,barrels:2,shellType:`HE`,minRange:90,maxRange:1060,reloadTime:3.4,muzzleVelocity:385,dragCoeff:36e-5,damage:.24,penetrationMm:56,fireChance:.12,floodChance:.04,dispersionRad:.028,traverseSpeed:1.1,elevationSpeed:1,maxElevation:.85,barrelLength:6,turretScale:.42};[48,30,-18,-36].forEach((e,t)=>{n.push({...r,id:`esx-s${t}`,label:`右127双联高平 #${t+1}`,position:[15.4,13.8,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.46})}),[36,-34].forEach((e,t)=>{n.push({...r,id:`esx-p${t}`,label:`左127双联高平 #${t+1}`,position:[-15.4,12.6,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.46})});let i={category:`light`,caliberMm:40,barrels:4,shellType:`HE`,minRange:60,maxRange:660,reloadTime:1.35,muzzleVelocity:330,dragCoeff:62e-5,damage:.07,penetrationMm:22,fireChance:.04,floodChance:0,dispersionRad:.04,traverseSpeed:1.55,elevationSpeed:1.35,maxElevation:.92,barrelLength:3.1,turretScale:.3};return[82,4,-80].forEach((e,t)=>{n.push({...i,id:`esx-bs${t}`,label:`右40四联博福斯 #${t+1}`,position:[15.2,13.4,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.48},{...i,id:`esx-bp${t}`,label:`左40四联博福斯 #${t+1}`,position:[-15.2,13.4,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.48})}),{id:e,classId:`essex`,era:`WWII`,category:`CV`,categoryCn:`大型航母`,fleet:t,name:`USS Essex`,nameCn:`埃塞克斯号航母`,shipClass:`埃塞克斯级舰队航母 (1942/1944)`,year:1944,nation:`美国`,accentColor:Xu(t),length:265.8,beam:35.2,freeboard:15,draft:8.7,displacementTons:34800,reserveBuoyancyM3:16400,capsizeAngleDeg:35,crewTotal:2600,dcTeamCapacity:6,pumpRateM3PerSec:60,maxSpeedKnots:33,maxSpeedUnits:41.2,acceleration:5.9,turnRateRad:.1,rudderShiftTime:8.6,armor:{beltMm:102,deckMm:89,citadelBeltMm:102,bowSternMm:38,superstructureMm:28,turretFaceMm:38},turrets:n,airWing:{totalAircraft:54,diveBomberReserve:36,torpBomberReserve:18,fighterModelId:`f4u`,diveBomberModelId:`sb2c`,torpBomberModelId:`tbf`,squadronSize:9,launchCooldownSec:21,strikeRange:4e3,planeSpeed:196,bombDamage:.74,bombPenetrationMm:205,torpDamage:1.5,diveBomberName:`SB2C地狱俯冲者`,torpBomberName:`TBF复仇者鱼雷机`,fighterName:`F4U海盗战斗机`,fighterReserve:28,fighterSpeed:264,fighterFirepower:32,airframeStyle:`usn_corsair`}}}function ed(e,t){let n=[],r={category:`secondary`,caliberMm:200,barrels:1,shellType:`HE`,minRange:110,maxRange:1240,reloadTime:8.5,muzzleVelocity:405,dragCoeff:28e-5,damage:.42,penetrationMm:112,fireChance:.15,floodChance:.09,dispersionRad:.027,traverseSpeed:.6,elevationSpeed:.5,maxElevation:.52,barrelLength:8.2,turretScale:.4};[-28,-52,-74].forEach((e,t)=>{n.push({...r,id:`kag-200s${t}`,label:`右廓200 #${t+1}`,position:[14.8,8.2,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.36},{...r,id:`kag-200p${t}`,label:`左廓200 #${t+1}`,position:[-14.8,8.2,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.36})});let i={category:`light`,caliberMm:127,barrels:2,shellType:`HE`,minRange:80,maxRange:860,reloadTime:3.8,muzzleVelocity:350,dragCoeff:45e-5,damage:.16,penetrationMm:48,fireChance:.09,floodChance:.02,dispersionRad:.036,traverseSpeed:1,elevationSpeed:.85,maxElevation:.85,barrelLength:5.5,turretScale:.36};return[54,20,-14,-46].forEach((e,t)=>{n.push({...i,id:`kag-aas${t}`,label:`右127高炮 #${t+1}`,position:[15,12.2,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.44},{...i,id:`kag-aap${t}`,label:`左127高炮 #${t+1}`,position:[-15,12.2,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.44})}),{id:e,classId:`kaga`,era:`WWII`,category:`CV`,categoryCn:`重型航母`,fleet:t,name:`IJN Kaga`,nameCn:`加贺号航母`,shipClass:`加贺级重型航空母舰 (1928/1938)`,year:1938,nation:`日本`,accentColor:Xu(t),length:247.6,beam:32.5,freeboard:14.8,draft:9.5,displacementTons:43650,reserveBuoyancyM3:17200,capsizeAngleDeg:35,crewTotal:1708,dcTeamCapacity:4,pumpRateM3PerSec:52,maxSpeedKnots:28.3,maxSpeedUnits:35.6,acceleration:4.7,turnRateRad:.092,rudderShiftTime:9.6,armor:{beltMm:152,deckMm:79,citadelBeltMm:152,bowSternMm:38,superstructureMm:20,turretFaceMm:35},turrets:n,airWing:{totalAircraft:54,diveBomberReserve:27,torpBomberReserve:27,fighterModelId:`a6m2`,diveBomberModelId:`d3a`,torpBomberModelId:`b5n`,squadronSize:9,launchCooldownSec:21.5,strikeRange:3900,planeSpeed:192,bombDamage:.66,bombPenetrationMm:185,torpDamage:1.58,diveBomberName:`D3A1九九式舰爆`,torpBomberName:`B5N2九七式舰攻`,fighterName:`A6M2零式战斗机`,fighterReserve:21,fighterSpeed:256,fighterFirepower:26,airframeStyle:`ijn_midway`}}}function td(e,t,n,r,i,a,o,s,c){let l=[],u={category:`light`,caliberMm:127,barrels:2,shellType:`HE`,minRange:80,maxRange:860,reloadTime:3.7,muzzleVelocity:355,dragCoeff:44e-5,damage:.16,penetrationMm:48,fireChance:.09,floodChance:.02,dispersionRad:.036,traverseSpeed:1,elevationSpeed:.85,maxElevation:.85,barrelLength:5.5,turretScale:.35};return[44,2,-40].forEach((e,t)=>{l.push({...u,id:`${n}-aas${t}`,label:`右127高炮 #${t+1}`,position:[12.4,11.4,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.45},{...u,id:`${n}-aap${t}`,label:`左127高炮 #${t+1}`,position:[-12.4,11.4,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.45})}),{id:e,classId:n,era:`WWII`,category:`CV`,categoryCn:`高速航母`,fleet:t,name:r,nameCn:i,shipClass:a,year:o,nation:`日本`,accentColor:Xu(t),length:227.4,beam:25,freeboard:13.4,draft:7.8,displacementTons:c,reserveBuoyancyM3:11200,capsizeAngleDeg:34,crewTotal:1103,dcTeamCapacity:4,pumpRateM3PerSec:44,maxSpeedKnots:s,maxSpeedUnits:s*1.255,acceleration:6,turnRateRad:.112,rudderShiftTime:7.8,armor:{beltMm:90,deckMm:55,citadelBeltMm:100,bowSternMm:25,superstructureMm:18,turretFaceMm:25},turrets:l,airWing:{totalAircraft:42,diveBomberReserve:21,torpBomberReserve:21,fighterModelId:`a6m2`,diveBomberModelId:`d3a`,torpBomberModelId:`b5n`,squadronSize:9,launchCooldownSec:21,strikeRange:3850,planeSpeed:195,bombDamage:.66,bombPenetrationMm:185,torpDamage:1.56,diveBomberName:`D3A1九九式舰爆`,torpBomberName:`B5N2九七式舰攻`,fighterName:`A6M2零式战斗机`,fighterReserve:21,fighterSpeed:258,fighterFirepower:26,airframeStyle:`ijn_midway`}}}function nd(e,t){let n=[],r={category:`light`,caliberMm:127,barrels:2,shellType:`HE`,minRange:80,maxRange:900,reloadTime:3.5,muzzleVelocity:365,dragCoeff:42e-5,damage:.17,penetrationMm:50,fireChance:.1,floodChance:.02,dispersionRad:.034,traverseSpeed:1.05,elevationSpeed:.9,maxElevation:.85,barrelLength:5.6,turretScale:.36};return[58,22,-16,-54].forEach((e,t)=>{n.push({...r,id:`shk-aas${t}`,label:`右127高炮 #${t+1}`,position:[14.2,12.2,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.45},{...r,id:`shk-aap${t}`,label:`左127高炮 #${t+1}`,position:[-14.2,12.2,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.45})}),{id:e,classId:`shokaku`,era:`WWII`,category:`CV`,categoryCn:`大型航母`,fleet:t,name:`IJN Shokaku`,nameCn:`翔鹤号航母`,shipClass:`翔鹤级大型航空母舰 (1941)`,year:1941,nation:`日本`,accentColor:Xu(t),length:257.5,beam:29,freeboard:14.2,draft:8.9,displacementTons:32105,reserveBuoyancyM3:15200,capsizeAngleDeg:35,crewTotal:1660,dcTeamCapacity:4,pumpRateM3PerSec:52,maxSpeedKnots:34.2,maxSpeedUnits:42.8,acceleration:6,turnRateRad:.104,rudderShiftTime:8.2,armor:{beltMm:165,deckMm:84,citadelBeltMm:170,bowSternMm:35,superstructureMm:22,turretFaceMm:30},turrets:n,airWing:{totalAircraft:51,diveBomberReserve:27,torpBomberReserve:24,fighterModelId:`a6m5`,diveBomberModelId:`d4y`,torpBomberModelId:`b6n`,squadronSize:9,launchCooldownSec:21,strikeRange:4e3,planeSpeed:206,bombDamage:.7,bombPenetrationMm:192,torpDamage:1.62,diveBomberName:`D4Y彗星高速舰爆`,torpBomberName:`B6N天山高速舰攻`,fighterName:`A6M5零战五二型`,fighterReserve:24,fighterSpeed:262,fighterFirepower:28,airframeStyle:`ijn_late`}}}function rd(e,t){let n=[],r={category:`main`,caliberMm:356,shellType:`AP`,minRange:175,maxRange:2220,reloadTime:14,muzzleVelocity:455,dragCoeff:18e-5,damage:.94,penetrationMm:495,fireChance:.18,floodChance:.4,dispersionRad:.0168,traverseSpeed:.34,elevationSpeed:.4,maxElevation:.58,barrelLength:16.2,turretScale:1};n.push({...r,barrels:4,id:`kgv-a`,label:`A炮塔(356四联)`,position:[0,10.6,62],restYaw:0,arcHalfWidth:Math.PI*.78},{...r,barrels:2,turretScale:.88,id:`kgv-b`,label:`B炮塔(356双联)`,position:[0,14.4,42],restYaw:0,arcHalfWidth:Math.PI*.81},{...r,barrels:4,id:`kgv-y`,label:`Y炮塔(356四联)`,position:[0,10.2,-62],restYaw:Math.PI,arcHalfWidth:Math.PI*.78});let i={category:`secondary`,caliberMm:133,barrels:2,shellType:`HE`,minRange:95,maxRange:1120,reloadTime:4.1,muzzleVelocity:390,dragCoeff:35e-5,damage:.25,penetrationMm:62,fireChance:.14,floodChance:.06,dispersionRad:.028,traverseSpeed:.95,elevationSpeed:.9,maxElevation:.8,barrelLength:6.4,turretScale:.46};[26,8,-10,-28].forEach((e,t)=>{n.push({...i,id:`kgv-s${t}`,label:`右133双联高平 #${t+1}`,position:[12,12.2,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.45},{...i,id:`kgv-p${t}`,label:`左133双联高平 #${t+1}`,position:[-12,12.2,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.45})});let a={category:`light`,caliberMm:40,barrels:4,shellType:`HE`,minRange:65,maxRange:620,reloadTime:1.4,muzzleVelocity:315,dragCoeff:65e-5,damage:.07,penetrationMm:22,fireChance:.04,floodChance:0,dispersionRad:.042,traverseSpeed:1.45,elevationSpeed:1.3,maxElevation:.9,barrelLength:3,turretScale:.3};return[18,-20].forEach((e,t)=>{n.push({...a,id:`kgv-ps${t}`,label:`右40八联砰砰 #${t+1}`,position:[9.2,16,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.48},{...a,id:`kgv-pp${t}`,label:`左40八联砰砰 #${t+1}`,position:[-9.2,16,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.48})}),{id:e,classId:`kgv`,era:`WWII`,category:`BB`,categoryCn:`战列舰`,fleet:t,name:`HMS King George V`,nameCn:`乔治五世号`,shipClass:`英王乔治五世级战列舰 (1940)`,year:1940,nation:`英国`,accentColor:Xu(t),length:227.1,beam:31.4,freeboard:9.2,draft:9.9,displacementTons:42200,reserveBuoyancyM3:18200,capsizeAngleDeg:38,crewTotal:1422,dcTeamCapacity:5,pumpRateM3PerSec:58,maxSpeedKnots:28.3,maxSpeedUnits:35.6,acceleration:4.7,turnRateRad:.102,rudderShiftTime:9,armor:{beltMm:381,deckMm:152,citadelBeltMm:381,bowSternMm:64,superstructureMm:28,turretFaceMm:324},turrets:n}}function id(e,t){let n=[],r={category:`main`,caliberMm:127,barrels:2,shellType:`HE`,minRange:75,maxRange:1360,reloadTime:3.1,muzzleVelocity:395,dragCoeff:35e-5,damage:.21,penetrationMm:56,fireChance:.13,floodChance:.04,dispersionRad:.022,traverseSpeed:1.25,elevationSpeed:1.15,maxElevation:.85,barrelLength:5.8,turretScale:.44};n.push({...r,id:`atl-1`,label:`1号127双联VT`,position:[0,6.8,54],restYaw:0,arcHalfWidth:Math.PI*.78},{...r,id:`atl-2`,label:`2号127双联VT`,position:[0,9.2,42],restYaw:0,arcHalfWidth:Math.PI*.8},{...r,id:`atl-3`,label:`3号127双联VT`,position:[0,11.4,30],restYaw:0,arcHalfWidth:Math.PI*.8},{...r,id:`atl-4`,label:`4号127双联VT`,position:[0,10.6,-28],restYaw:Math.PI,arcHalfWidth:Math.PI*.8},{...r,id:`atl-5`,label:`5号127双联VT`,position:[0,8.6,-40],restYaw:Math.PI,arcHalfWidth:Math.PI*.8},{...r,id:`atl-6`,label:`6号127双联VT`,position:[0,6.4,-52],restYaw:Math.PI,arcHalfWidth:Math.PI*.78},{...r,id:`atl-ws`,label:`右翼127双联VT`,position:[6.4,7.6,-18],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.48},{...r,id:`atl-wp`,label:`左翼127双联VT`,position:[-6.4,7.6,-18],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.48});let i={category:`torpedo`,caliberMm:533,barrels:4,shellType:`TORP`,minRange:150,maxRange:1020,reloadTime:28,muzzleVelocity:58,dragCoeff:0,damage:2.2,penetrationMm:999,fireChance:.04,floodChance:.94,dispersionRad:.05,traverseSpeed:.8,elevationSpeed:.4,maxElevation:.1,barrelLength:5.4,turretScale:.4};return n.push({...i,id:`atl-ts`,label:`右四联533鱼雷`,position:[6.6,5.4,-4],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.42},{...i,id:`atl-tp`,label:`左四联533鱼雷`,position:[-6.6,5.4,-4],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.42}),{id:e,classId:`atlanta`,era:`WWII`,category:`CL`,categoryCn:`防空轻巡`,fleet:t,name:`USS Atlanta`,nameCn:`亚特兰大号`,shipClass:`亚特兰大级防空轻巡洋舰 (1941)`,year:1941,nation:`美国`,accentColor:Xu(t),length:165.1,beam:16.2,freeboard:6.4,draft:6.2,displacementTons:8340,reserveBuoyancyM3:4800,capsizeAngleDeg:34,crewTotal:673,dcTeamCapacity:3,pumpRateM3PerSec:28,maxSpeedKnots:32.5,maxSpeedUnits:41.4,acceleration:7.4,turnRateRad:.165,rudderShiftTime:5.6,armor:{beltMm:95,deckMm:32,citadelBeltMm:95,bowSternMm:22,superstructureMm:14,turretFaceMm:32},turrets:n}}function ad(e,t){let n=[],r={category:`main`,caliberMm:203,barrels:2,shellType:`AP`,minRange:135,maxRange:1760,reloadTime:9.2,muzzleVelocity:455,dragCoeff:23e-5,damage:.56,penetrationMm:265,fireChance:.17,floodChance:.22,dispersionRad:.0165,traverseSpeed:.52,elevationSpeed:.5,maxElevation:.62,barrelLength:11.8,turretScale:.66};n.push({...r,id:`tn-1`,label:`1号203双联`,position:[0,7.6,68],restYaw:0,arcHalfWidth:Math.PI*.78},{...r,id:`tn-2`,label:`2号203背负`,position:[0,10.6,52],restYaw:0,arcHalfWidth:Math.PI*.8},{...r,id:`tn-3`,label:`3号203前中`,position:[0,7.8,34],restYaw:Math.PI,arcHalfWidth:Math.PI*.68},{...r,id:`tn-4`,label:`4号203前舯`,position:[0,7.8,18],restYaw:0,arcHalfWidth:Math.PI*.68});let i={category:`secondary`,caliberMm:127,barrels:2,shellType:`HE`,minRange:80,maxRange:900,reloadTime:3.6,muzzleVelocity:365,dragCoeff:42e-5,damage:.17,penetrationMm:50,fireChance:.1,floodChance:.03,dispersionRad:.034,traverseSpeed:1,elevationSpeed:.9,maxElevation:.85,barrelLength:5.5,turretScale:.36};[-8,-28].forEach((e,t)=>{n.push({...i,id:`tn-aas${t}`,label:`右127高炮 #${t+1}`,position:[8,9.6,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.45},{...i,id:`tn-aap${t}`,label:`左127高炮 #${t+1}`,position:[-8,9.6,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.45})});let a={category:`torpedo`,caliberMm:610,barrels:3,shellType:`TORP`,minRange:150,maxRange:1480,reloadTime:30,muzzleVelocity:62,dragCoeff:0,damage:2.75,penetrationMm:999,fireChance:.02,floodChance:.96,dispersionRad:.03,traverseSpeed:.75,elevationSpeed:.4,maxElevation:.1,barrelLength:6.8,turretScale:.44};return n.push({...a,id:`tn-ts`,label:`右610氧气鱼雷`,position:[8.2,6.2,-44],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.4},{...a,id:`tn-tp`,label:`左610氧气鱼雷`,position:[-8.2,6.2,-44],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.4}),{id:e,classId:`tone`,era:`WWII`,category:`CA`,categoryCn:`重巡洋舰`,fleet:t,name:`IJN Tone`,nameCn:`利根号`,shipClass:`利根级航空重巡洋舰 (1938)`,year:1938,nation:`日本`,accentColor:Xu(t),length:201.6,beam:19.4,freeboard:6.8,draft:6.2,displacementTons:15200,reserveBuoyancyM3:6400,capsizeAngleDeg:35,crewTotal:874,dcTeamCapacity:3,pumpRateM3PerSec:34,maxSpeedKnots:35,maxSpeedUnits:44.2,acceleration:7.4,turnRateRad:.155,rudderShiftTime:6,armor:{beltMm:145,deckMm:65,citadelBeltMm:145,bowSternMm:30,superstructureMm:16,turretFaceMm:32},turrets:n}}function od(e,t){let n=[],r={category:`main`,caliberMm:203,barrels:2,shellType:`AP`,minRange:135,maxRange:1750,reloadTime:9,muzzleVelocity:455,dragCoeff:23e-5,damage:.56,penetrationMm:262,fireChance:.17,floodChance:.22,dispersionRad:.0168,traverseSpeed:.52,elevationSpeed:.5,maxElevation:.62,barrelLength:11.6,turretScale:.64};n.push({...r,id:`mg-1`,label:`1号203双联`,position:[0,7.6,66],restYaw:0,arcHalfWidth:Math.PI*.78},{...r,id:`mg-2`,label:`2号203背负`,position:[0,10.6,50],restYaw:0,arcHalfWidth:Math.PI*.8},{...r,id:`mg-3`,label:`3号203前中`,position:[0,7.8,34],restYaw:0,arcHalfWidth:Math.PI*.66},{...r,id:`mg-4`,label:`4号203后背负`,position:[0,10,-44],restYaw:Math.PI,arcHalfWidth:Math.PI*.8},{...r,id:`mg-5`,label:`5号203艉主炮`,position:[0,7.4,-62],restYaw:Math.PI,arcHalfWidth:Math.PI*.78});let i={category:`secondary`,caliberMm:127,barrels:2,shellType:`HE`,minRange:80,maxRange:900,reloadTime:3.6,muzzleVelocity:365,dragCoeff:42e-5,damage:.17,penetrationMm:50,fireChance:.1,floodChance:.03,dispersionRad:.034,traverseSpeed:1,elevationSpeed:.9,maxElevation:.85,barrelLength:5.5,turretScale:.36};[0,-22].forEach((e,t)=>{n.push({...i,id:`mg-aas${t}`,label:`右127高炮 #${t+1}`,position:[8.2,9.4,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.45},{...i,id:`mg-aap${t}`,label:`左127高炮 #${t+1}`,position:[-8.2,9.4,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.45})});let a={category:`torpedo`,caliberMm:610,barrels:3,shellType:`TORP`,minRange:150,maxRange:1480,reloadTime:30,muzzleVelocity:62,dragCoeff:0,damage:2.75,penetrationMm:999,fireChance:.02,floodChance:.96,dispersionRad:.03,traverseSpeed:.75,elevationSpeed:.4,maxElevation:.1,barrelLength:6.8,turretScale:.44};return n.push({...a,id:`mg-ts`,label:`右610氧气鱼雷`,position:[8.4,6,-14],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.4},{...a,id:`mg-tp`,label:`左610氧气鱼雷`,position:[-8.4,6,-14],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.4}),{id:e,classId:`mogami`,era:`WWII`,category:`CA`,categoryCn:`重巡洋舰`,fleet:t,name:`IJN Mogami`,nameCn:`最上号`,shipClass:`最上级重巡洋舰 (1935/1942)`,year:1942,nation:`日本`,accentColor:Xu(t),length:200.6,beam:20.2,freeboard:6.8,draft:5.9,displacementTons:13670,reserveBuoyancyM3:6100,capsizeAngleDeg:34,crewTotal:850,dcTeamCapacity:3,pumpRateM3PerSec:33,maxSpeedKnots:35,maxSpeedUnits:44,acceleration:7.4,turnRateRad:.155,rudderShiftTime:6,armor:{beltMm:100,deckMm:60,citadelBeltMm:140,bowSternMm:28,superstructureMm:15,turretFaceMm:30},turrets:n}}function sd(e,t){let n=[...[{id:`1`,label:`1号127双联`,z:36,y:6.2,rest:0,arc:2.5},{id:`2`,label:`2号127背负`,z:-28,y:7.2,rest:Math.PI,arc:2.55},{id:`3`,label:`3号127艉炮`,z:-42,y:5.8,rest:Math.PI,arc:2.5}].map(e=>({id:`yk-main-${e.id}`,label:e.label,category:`main`,caliberMm:127,barrels:2,shellType:`HE`,position:[0,e.y,e.z],restYaw:e.rest,arcHalfWidth:e.arc,minRange:80,maxRange:1280,reloadTime:4.3,muzzleVelocity:400,dragCoeff:33e-5,damage:.21,penetrationMm:54,fireChance:.13,floodChance:.05,dispersionRad:.025,traverseSpeed:.98,elevationSpeed:.95,maxElevation:.75,barrelLength:5.4,turretScale:.44})),...[8,-12].map((e,t)=>({id:`yk-torp-${t+1}`,label:`${t+1}号 四联610氧气鱼雷`,category:`torpedo`,caliberMm:610,barrels:4,shellType:`TORP`,position:[0,5.4,e],restYaw:t%2==0?Math.PI*.5:-Math.PI*.5,arcHalfWidth:Math.PI*.9,minRange:140,maxRange:1580,reloadTime:28,muzzleVelocity:62,dragCoeff:0,damage:2.8,penetrationMm:999,fireChance:.02,floodChance:.97,dispersionRad:.024,traverseSpeed:.85,elevationSpeed:.5,maxElevation:.1,barrelLength:7,turretScale:.5}))];return{id:e,classId:`yukikaze`,era:`WWII`,category:`DD`,categoryCn:`驱逐舰`,fleet:t,name:`IJN Yukikaze`,nameCn:`雪风号`,shipClass:`阳炎级驱逐舰 (1940)`,year:1940,nation:`日本`,accentColor:Xu(t),length:118.5,beam:10.8,freeboard:4.6,draft:3.8,displacementTons:2490,reserveBuoyancyM3:1950,capsizeAngleDeg:33,crewTotal:239,dcTeamCapacity:3,pumpRateM3PerSec:18,maxSpeedKnots:35.5,maxSpeedUnits:45.2,acceleration:9.4,turnRateRad:.245,rudderShiftTime:3.8,armor:{beltMm:20,deckMm:14,citadelBeltMm:22,bowSternMm:12,superstructureMm:10,turretFaceMm:18},turrets:n}}function cd(e,t,n){switch(e){case`yorktown`:return Qu(t,n,`yorktown`,`USS Yorktown`,`约克城号航母`,`约克城级航空母舰 (1937/1942)`,1942);case`hornet`:return Qu(t,n,`hornet`,`USS Hornet`,`大黄蜂号航母`,`约克城级航空母舰 (1941/1942)`,1942);case`essex`:return $u(t,n);case`kaga`:return ed(t,n);case`hiryu`:return td(t,n,`hiryu`,`IJN Hiryu`,`飞龙号航母`,`飞龙级中型航空母舰 (1939)`,1939,34.3,20250);case`soryu`:return td(t,n,`soryu`,`IJN Soryu`,`苍龙号航母`,`苍龙级中型航空母舰 (1937)`,1937,34.5,19500);case`shokaku`:return nd(t,n);case`kgv`:return rd(t,n);case`atlanta`:return id(t,n);case`tone`:return ad(t,n);case`mogami`:return od(t,n);case`yukikaze`:return sd(t,n)}}var ld=[{id:`f4f`,nameCn:`F4F-4野猫战斗机`,nation:`美国`,role:`fighter`,speed:232,firepower:27,style:`usn_midway`,summary:`1942中途岛美军主力舰战 · 机身坚固火力稳健`},{id:`f6f`,nameCn:`F6F地狱猫战斗机`,nation:`美国`,role:`fighter`,speed:250,firepower:29,style:`usn_late`,summary:`1943+美军王牌舰战 · 全面压制零战`},{id:`f4u`,nameCn:`F4U海盗战斗机`,nation:`美国`,role:`fighter`,speed:266,firepower:32,style:`usn_corsair`,summary:`标志性倒鸥翼高速重火力舰战/岸基战机`},{id:`p51`,nameCn:`P-51D野马战斗机`,nation:`美国`,role:`fighter`,speed:274,firepower:31,style:`usn_late`,summary:`顶级高速陆基护航拦截战斗机`},{id:`a6m2`,nameCn:`A6M2零式战斗机`,nation:`日本`,role:`fighter`,speed:256,firepower:26,style:`ijn_midway`,summary:`1941-42南云机动部队轻巧高速舰战`},{id:`a6m5`,nameCn:`A6M5零战五二型`,nation:`日本`,role:`fighter`,speed:264,firepower:29,style:`ijn_late`,summary:`后期强化火力与高速俯冲的暗绿涂装零战`},{id:`seafire`,nameCn:`海火式战斗机`,nation:`英国`,role:`fighter`,speed:254,firepower:29,style:`rn`,summary:`喷火舰载改型 · 皇家海军高机动舰战`},{id:`sbd`,nameCn:`SBD-3无畏俯冲轰炸机`,nation:`美国`,role:`dive_bomber`,speed:186,bombDamage:.72,bombPenetrationMm:195,style:`usn_midway`,summary:`中途岛决胜功臣 · 极高俯冲投弹精度`},{id:`sb2c`,nameCn:`SB2C地狱俯冲者`,nation:`美国`,role:`dive_bomber`,speed:198,bombDamage:.78,bombPenetrationMm:210,style:`usn_corsair`,summary:`埃塞克斯级重型舰爆 · 大载弹强穿甲`},{id:`b25`,nameCn:`B-25米切尔岸基轰炸机`,nation:`美国`,role:`dive_bomber`,speed:204,bombDamage:.84,bombPenetrationMm:215,style:`usn_late`,summary:`陆基双发中型轰炸机 · 重磅高爆与穿甲弹`},{id:`d3a`,nameCn:`D3A1九九式舰爆`,nation:`日本`,role:`dive_bomber`,speed:192,bombDamage:.68,bombPenetrationMm:185,style:`ijn_midway`,summary:`一/二航战经典俯冲轰炸机`},{id:`d4y`,nameCn:`D4Y彗星高速舰爆`,nation:`日本`,role:`dive_bomber`,speed:210,bombDamage:.72,bombPenetrationMm:195,style:`ijn_late`,summary:`二战最快舰载俯冲轰炸机之一 · 高速突防`},{id:`barracuda`,nameCn:`梭鱼式舰攻`,nation:`英国`,role:`dive_bomber`,speed:180,bombDamage:.7,bombPenetrationMm:190,style:`rn`,summary:`皇家海军装甲航母舰载轰炸机`},{id:`tbd`,nameCn:`TBD-1毁灭者鱼雷机`,nation:`美国`,role:`torp_bomber`,speed:174,torpDamage:1.4,style:`usn_midway`,summary:`1942中途岛早期鱼雷机 · 航速较慢`},{id:`tbf`,nameCn:`TBF复仇者鱼雷机`,nation:`美国`,role:`torp_bomber`,speed:192,torpDamage:1.52,style:`usn_late`,summary:`美军主力重型鱼雷机 · 结实耐打`},{id:`b5n`,nameCn:`B5N2九七式舰攻`,nation:`日本`,role:`torp_bomber`,speed:192,torpDamage:1.6,style:`ijn_midway`,summary:`搭载九一式航空鱼雷 · 珍珠港与中途岛主力`},{id:`b6n`,nameCn:`B6N天山高速舰攻`,nation:`日本`,role:`torp_bomber`,speed:206,torpDamage:1.66,style:`ijn_late`,summary:`九七舰攻后继高速鱼雷机 · 鱼雷威力强劲`},{id:`swordfish`,nameCn:`剑鱼式双翼鱼雷机`,nation:`英国`,role:`torp_bomber`,speed:158,torpDamage:1.54,style:`rn`,summary:`重创俾斯麦舵机的传奇双翼鱼雷机`}],ud=new Map(ld.map(e=>[e.id,e]));function dd(e){return ud.get(e)??ld[0]}function fd(e){return ld.filter(t=>t.role===e)}var pd=[{classId:`dreadnought`,era:`WWI`,category:`BB`,categoryCn:`一战无畏舰`,name:`HMS Dreadnought`,nameCn:`无畏号`,shipClass:`无畏级战列舰 (1906)`,nation:`英国`,year:1906,summary:`5×2 305mm(含双翼炮塔) · 21节 · 全重炮时代开山鼻祖`},{classId:`derfflinger`,era:`WWI`,category:`BC`,categoryCn:`一战战巡`,name:`SMS Derfflinger`,nameCn:`德夫林格尔号`,shipClass:`德夫林格尔级战列巡洋舰 (1914)`,nation:`德国`,year:1914,summary:`4×2 305mm背负主炮 · 300mm厚带甲 · 日德兰海战“铁狗”`},{classId:`warspite`,era:`WWI`,category:`BB`,categoryCn:`一战超无畏`,name:`HMS Warspite`,nameCn:`厌战号`,shipClass:`伊丽莎白女王级战列舰 (1915)`,nation:`英国`,year:1915,summary:`4×2 381mm巨炮 · 330mm厚甲 · 24节高速超无畏舰`},{classId:`iron_duke`,era:`WWI`,category:`BB`,categoryCn:`一战超无畏`,name:`HMS Iron Duke`,nameCn:`铁公爵号`,shipClass:`铁公爵级战列舰 (1914)`,nation:`英国`,year:1914,summary:`5×2 343mm主炮 · 日德兰海战大舰队旗舰 · 152mm廓炮副炮群`},{classId:`emden`,era:`WWI`,category:`CL`,categoryCn:`一战轻巡`,name:`SMS Emden`,nameCn:`埃姆登号`,shipClass:`德累斯顿级防护轻巡洋舰 (1909)`,nation:`德国`,year:1909,summary:`三烟囱经典构型 · 10×105mm速射炮 + 450mm鱼雷 · 24节`},{classId:`v25`,era:`WWI`,category:`DD`,categoryCn:`一战驱逐舰`,name:`SMS V-25`,nameCn:`V-25 驱逐舰`,shipClass:`V-25级大型鱼雷艇/驱逐舰 (1914)`,nation:`德国`,year:1914,summary:`2×三联500mm鱼雷 · 3×88mm炮 · 33.5节公海舰队尖刀`},{classId:`bismarck`,era:`WWII`,category:`BB`,categoryCn:`战列舰`,name:`KMS Bismarck`,nameCn:`俾斯麦号`,shipClass:`俾斯麦级战列舰 (1940)`,nation:`德国`,year:1940,summary:`4×2 380mm主炮 · 穹甲强防护 · 强力150/105mm副炮`},{classId:`hood`,era:`WWII`,category:`BC`,categoryCn:`战列巡洋舰`,name:`HMS Hood`,nameCn:`胡德号`,shipClass:`海军上将级战列巡洋舰 (1920/1941)`,nation:`英国`,year:1920,summary:`4×2 381mm主炮 · 31.5节高速 · 水平甲板较薄`},{classId:`yamato`,era:`WWII`,category:`BB`,categoryCn:`战列舰`,name:`IJN Yamato`,nameCn:`大和号`,shipClass:`大和级超级战列舰 (1941)`,nation:`日本`,year:1941,summary:`3×3 460mm巨炮 · 410mm厚甲 · 72,800吨超级巨舰`},{classId:`iowa`,era:`WWII`,category:`BB`,categoryCn:`战列舰`,name:`USS Iowa`,nameCn:`衣阿华号`,shipClass:`衣阿华级高速战列舰 (1943)`,nation:`美国`,year:1943,summary:`3×3 406mm高精度主炮 · 33节高速 · 10×2 127mm副炮`},{classId:`scharnhorst`,era:`WWII`,category:`BC`,categoryCn:`战列巡洋舰`,name:`KMS Scharnhorst`,nameCn:`沙恩霍斯特号`,shipClass:`沙恩霍斯特级战列巡洋舰 (1939)`,nation:`德国`,year:1939,summary:`3×3 283mm速射主炮 · 350mm重甲 · 31.5节高速`},{classId:`prinz_eugen`,era:`WWII`,category:`CA`,categoryCn:`重巡洋舰`,name:`KMS Prinz Eugen`,nameCn:`欧根亲王号`,shipClass:`希佩尔海军上将级重巡洋舰 (1940)`,nation:`德国`,year:1940,summary:`4×2 203mm速射主炮 · 32节机动 · 6×2 105mm副炮`},{classId:`fletcher`,era:`WWII`,category:`DD`,categoryCn:`驱逐舰`,name:`USS Fletcher`,nameCn:`弗莱彻号`,shipClass:`弗莱彻级驱逐舰 (1942)`,nation:`美国`,year:1942,summary:`5×1 127mm速射炮 · 2×533mm鱼雷发射管 · 36.5节`},{classId:`s100`,era:`WWII`,category:`TB`,categoryCn:`鱼雷艇`,name:`KMS S-100`,nameCn:`S-100 鱼雷艇`,shipClass:`S-100级高速鱼雷艇 (1943)`,nation:`德国`,year:1943,summary:`2×533mm致命鱼雷 · 43节极速小目标 · 37mm近防炮`},{classId:`enterprise`,era:`WWII`,category:`CV`,categoryCn:`航空母舰`,name:`USS Enterprise`,nameCn:`企业号航母`,shipClass:`约克城级航空母舰 (1938/1942)`,nation:`美国`,year:1938,summary:`SBD俯冲轰炸机+复仇者鱼雷机(48+24架 · 8机大编队) · 32.5节 · VT防空网`},{classId:`akagi`,era:`WWII`,category:`CV`,categoryCn:`航空母舰`,name:`IJN Akagi`,nameCn:`赤城号航母`,shipClass:`赤城级航空母舰 (1927/1938)`,nation:`日本`,year:1927,summary:`九九舰爆+九七舰攻(48+21架 · 9机中队) · 左舷舰岛+下弯烟囱 · 200mm副炮廓`},{classId:`vittorio_veneto`,era:`WWII`,category:`BB`,categoryCn:`战列舰`,name:`RN Vittorio Veneto`,nameCn:`维内托号`,shipClass:`利托里奥级战列舰 (1940)`,nation:`意大利`,year:1940,summary:`3×3 381mm高初速重炮 · 350mm主装 · 30节高速地中海旗舰`},{classId:`richelieu`,era:`WWII`,category:`BB`,categoryCn:`战列舰`,name:`MN Richelieu`,nameCn:`黎塞留号`,shipClass:`黎塞留级战列舰 (1940)`,nation:`法国`,year:1940,summary:`2×4 380mm全前置四联装主炮 · 32节高速 · 330mm倾斜主甲`},{classId:`kongo`,era:`WWII`,category:`BC`,categoryCn:`高速战列舰`,name:`IJN Kongo`,nameCn:`金刚号`,shipClass:`金刚级高速战列巡洋舰 (1913/1941)`,nation:`日本`,year:1941,summary:`4×2 356mm主炮 · 经典违章塔桥 · 30.5节高速突击舰`},{classId:`helena`,era:`WWII`,category:`CL`,categoryCn:`轻巡洋舰`,name:`USS Helena`,nameCn:`海伦娜号`,shipClass:`圣路易斯级轻巡洋舰 (1939)`,nation:`美国`,year:1939,summary:`5×3 152mm 15门速射主炮 + VT防空副炮 · 护滩与对岸炮击杀手`},{classId:`shimakaze`,era:`WWII`,category:`DD`,categoryCn:`驱逐舰`,name:`IJN Shimakaze`,nameCn:`岛风号`,shipClass:`岛风级超高速驱逐舰 (1943)`,nation:`日本`,year:1943,summary:`40.9节极速 · 3×5 15管610mm氧气鱼雷齐射 · 3×2 127mm炮`},{classId:`illustrious`,era:`WWII`,category:`CV`,categoryCn:`装甲航母`,name:`HMS Illustrious`,nameCn:`光辉号航母`,shipClass:`光辉级装甲飞行甲板航母 (1940)`,nation:`英国`,year:1940,summary:`76mm装甲飞行甲板抗炸力极强 · 6机中队(30+18架) 海火/梭鱼/剑鱼`},...Zu];function md(e,t){let n=[],r={category:`main`,caliberMm:305,barrels:2,shellType:`AP`,minRange:160,maxRange:1750,reloadTime:15,muzzleVelocity:410,dragCoeff:22e-5,damage:.78,penetrationMm:380,fireChance:.16,floodChance:.34,dispersionRad:.0215,traverseSpeed:.28,elevationSpeed:.28,maxElevation:.45,barrelLength:13.8,turretScale:.84};n.push({...r,id:`dr-a`,label:`A炮塔(305)`,position:[0,9.6,48],restYaw:0,arcHalfWidth:Math.PI*.74},{...r,id:`dr-p`,label:`P左翼(305)`,position:[-9.2,8.6,12],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.44},{...r,id:`dr-q`,label:`Q右翼(305)`,position:[9.2,8.6,12],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.44},{...r,id:`dr-x`,label:`X舯后(305)`,position:[0,8.4,-26],restYaw:Math.PI,arcHalfWidth:Math.PI*.68},{...r,id:`dr-y`,label:`Y舰尾(305)`,position:[0,8.2,-52],restYaw:Math.PI,arcHalfWidth:Math.PI*.74});let i={category:`light`,caliberMm:76,barrels:1,shellType:`HE`,minRange:70,maxRange:660,reloadTime:2.6,muzzleVelocity:335,dragCoeff:55e-5,damage:.1,penetrationMm:30,fireChance:.06,floodChance:.01,dispersionRad:.036,traverseSpeed:1.3,elevationSpeed:1,maxElevation:.6,barrelLength:3.6,turretScale:.26};return[30,-6,-38].forEach((e,t)=>{n.push({...i,id:`dr-s${t}`,label:`右76mm #${t+1}`,position:[9.8,9.6,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.44},{...i,id:`dr-p${t}`,label:`左76mm #${t+1}`,position:[-9.8,9.6,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.44})}),{id:e,classId:`dreadnought`,era:`WWI`,category:`BB`,categoryCn:`一战无畏舰`,fleet:t,name:`HMS Dreadnought`,nameCn:`无畏号`,shipClass:`无畏级战列舰 (1906)`,year:1906,nation:`英国`,accentColor:t===`teamA`?`#ff6b4a`:`#38bdf8`,length:160.6,beam:25,freeboard:7.4,draft:8.1,displacementTons:18400,reserveBuoyancyM3:10200,capsizeAngleDeg:35,crewTotal:773,dcTeamCapacity:3,pumpRateM3PerSec:36,maxSpeedKnots:21,maxSpeedUnits:26.8,acceleration:3.8,turnRateRad:.105,rudderShiftTime:8.8,armor:{beltMm:279,deckMm:76,citadelBeltMm:279,bowSternMm:51,superstructureMm:20,turretFaceMm:279},turrets:n}}function hd(e,t){let n=[],r={category:`main`,caliberMm:305,barrels:2,shellType:`AP`,minRange:170,maxRange:1950,reloadTime:13.8,muzzleVelocity:435,dragCoeff:2e-4,damage:.84,penetrationMm:430,fireChance:.15,floodChance:.36,dispersionRad:.0188,traverseSpeed:.32,elevationSpeed:.3,maxElevation:.48,barrelLength:15.4,turretScale:.88};n.push({...r,id:`df-a`,label:`A炮塔(305)`,position:[0,9.2,62],restYaw:0,arcHalfWidth:Math.PI*.78},{...r,id:`df-b`,label:`B炮塔(305)`,position:[0,12.6,40],restYaw:0,arcHalfWidth:Math.PI*.8},{...r,id:`df-c`,label:`C炮塔(305)`,position:[0,11.4,-38],restYaw:Math.PI,arcHalfWidth:Math.PI*.78},{...r,id:`df-d`,label:`D炮塔(305)`,position:[0,8.2,-62],restYaw:Math.PI,arcHalfWidth:Math.PI*.78});let i={category:`secondary`,caliberMm:150,barrels:1,shellType:`HE`,minRange:100,maxRange:1050,reloadTime:5.5,muzzleVelocity:385,dragCoeff:34e-5,damage:.28,penetrationMm:88,fireChance:.12,floodChance:.05,dispersionRad:.03,traverseSpeed:.7,elevationSpeed:.5,maxElevation:.45,barrelLength:6.8,turretScale:.38};return[24,8,-8,-22].forEach((e,t)=>{n.push({...i,id:`df-s${t}`,label:`右廓150 #${t+1}`,position:[12.8,7.6,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.36},{...i,id:`df-p${t}`,label:`左廓150 #${t+1}`,position:[-12.8,7.6,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.36})}),{id:e,classId:`derfflinger`,era:`WWI`,category:`BC`,categoryCn:`一战战巡`,fleet:t,name:`SMS Derfflinger`,nameCn:`德夫林格尔号`,shipClass:`德夫林格尔级战列巡洋舰 (1914)`,year:1914,nation:`德国`,accentColor:t===`teamA`?`#ff6b4a`:`#38bdf8`,length:210.4,beam:29,freeboard:8.2,draft:9.2,displacementTons:26600,reserveBuoyancyM3:13800,capsizeAngleDeg:37,crewTotal:1112,dcTeamCapacity:4,pumpRateM3PerSec:46,maxSpeedKnots:26.5,maxSpeedUnits:33.4,acceleration:4.5,turnRateRad:.098,rudderShiftTime:9.2,armor:{beltMm:300,deckMm:80,citadelBeltMm:310,bowSternMm:50,superstructureMm:22,turretFaceMm:270},turrets:n}}function gd(e,t){let n=[],r={category:`main`,caliberMm:381,barrels:2,shellType:`AP`,minRange:170,maxRange:2050,reloadTime:15.2,muzzleVelocity:425,dragCoeff:2e-4,damage:1.02,penetrationMm:485,fireChance:.17,floodChance:.42,dispersionRad:.0178,traverseSpeed:.3,elevationSpeed:.3,maxElevation:.48,barrelLength:16.5,turretScale:.94};n.push({...r,id:`ws-a`,label:`A炮塔(381)`,position:[0,9.6,56],restYaw:0,arcHalfWidth:Math.PI*.78},{...r,id:`ws-b`,label:`B炮塔(381)`,position:[0,13.2,36],restYaw:0,arcHalfWidth:Math.PI*.8},{...r,id:`ws-x`,label:`X炮塔(381)`,position:[0,12.4,-38],restYaw:Math.PI,arcHalfWidth:Math.PI*.8},{...r,id:`ws-y`,label:`Y炮塔(381)`,position:[0,8.8,-58],restYaw:Math.PI,arcHalfWidth:Math.PI*.78});let i={category:`secondary`,caliberMm:152,barrels:1,shellType:`HE`,minRange:100,maxRange:1020,reloadTime:5.8,muzzleVelocity:380,dragCoeff:34e-5,damage:.28,penetrationMm:86,fireChance:.12,floodChance:.05,dispersionRad:.031,traverseSpeed:.65,elevationSpeed:.5,maxElevation:.45,barrelLength:6.6,turretScale:.38};return[22,6,-10,-24].forEach((e,t)=>{n.push({...i,id:`ws-s${t}`,label:`右廓152 #${t+1}`,position:[12.4,7.6,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.36},{...i,id:`ws-p${t}`,label:`左廓152 #${t+1}`,position:[-12.4,7.6,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.36})}),{id:e,classId:`warspite`,era:`WWI`,category:`BB`,categoryCn:`一战超无畏`,fleet:t,name:`HMS Warspite`,nameCn:`厌战号`,shipClass:`伊丽莎白女王级战列舰 (1915)`,year:1915,nation:`英国`,accentColor:t===`teamA`?`#ff6b4a`:`#38bdf8`,length:196.8,beam:27.6,freeboard:8.6,draft:9.4,displacementTons:33e3,reserveBuoyancyM3:15400,capsizeAngleDeg:37,crewTotal:1184,dcTeamCapacity:4,pumpRateM3PerSec:48,maxSpeedKnots:24,maxSpeedUnits:30.4,acceleration:4.3,turnRateRad:.112,rudderShiftTime:8.2,armor:{beltMm:330,deckMm:95,citadelBeltMm:330,bowSternMm:55,superstructureMm:22,turretFaceMm:330},turrets:n}}function _d(e,t){let n=[],r={category:`main`,caliberMm:105,barrels:1,shellType:`HE`,minRange:80,maxRange:1220,reloadTime:3.8,muzzleVelocity:380,dragCoeff:42e-5,damage:.18,penetrationMm:48,fireChance:.11,floodChance:.04,dispersionRad:.025,traverseSpeed:1,elevationSpeed:.85,maxElevation:.62,barrelLength:4.8,turretScale:.34};return n.push({...r,id:`em-f`,label:`舰首105`,position:[0,6.2,42],restYaw:0,arcHalfWidth:Math.PI*.78},{...r,id:`em-a`,label:`舰尾105`,position:[0,5.2,-44],restYaw:Math.PI,arcHalfWidth:Math.PI*.78}),[22,0,-22].forEach((e,t)=>{n.push({...r,id:`em-s${t}`,label:`右105 #${t+1}`,position:[5.8,5.4,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.44},{...r,id:`em-p${t}`,label:`左105 #${t+1}`,position:[-5.8,5.4,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.44})}),n.push({id:`em-ts`,label:`右450鱼雷`,category:`torpedo`,caliberMm:450,barrels:1,shellType:`TORP`,position:[5.5,4,-8],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.4,minRange:140,maxRange:780,reloadTime:28,muzzleVelocity:50,dragCoeff:0,damage:1.55,penetrationMm:999,fireChance:.04,floodChance:.9,dispersionRad:.05,traverseSpeed:.6,elevationSpeed:.4,maxElevation:.1,barrelLength:4,turretScale:.32},{id:`em-tp`,label:`左450鱼雷`,category:`torpedo`,caliberMm:450,barrels:1,shellType:`TORP`,position:[-5.5,4,-8],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.4,minRange:140,maxRange:780,reloadTime:28,muzzleVelocity:50,dragCoeff:0,damage:1.55,penetrationMm:999,fireChance:.04,floodChance:.9,dispersionRad:.05,traverseSpeed:.6,elevationSpeed:.4,maxElevation:.1,barrelLength:4,turretScale:.32}),{id:e,classId:`emden`,era:`WWI`,category:`CL`,categoryCn:`一战轻巡`,fleet:t,name:`SMS Emden`,nameCn:`埃姆登号`,shipClass:`德累斯顿级防护轻巡洋舰 (1909)`,year:1909,nation:`德国`,accentColor:t===`teamA`?`#ff6b4a`:`#38bdf8`,length:118.3,beam:13.5,freeboard:5,draft:5.3,displacementTons:3664,reserveBuoyancyM3:2400,capsizeAngleDeg:34,crewTotal:361,dcTeamCapacity:3,pumpRateM3PerSec:20,maxSpeedKnots:24,maxSpeedUnits:31,acceleration:7.2,turnRateRad:.185,rudderShiftTime:5,armor:{beltMm:35,deckMm:50,citadelBeltMm:45,bowSternMm:16,superstructureMm:12,turretFaceMm:30},turrets:n}}function vd(e,t){return{id:e,classId:`v25`,era:`WWI`,category:`DD`,categoryCn:`一战驱逐舰`,fleet:t,name:`SMS V-25`,nameCn:`V-25 驱逐舰`,shipClass:`V-25级驱逐舰 (1914)`,year:1914,nation:`德国`,accentColor:t===`teamA`?`#ff6b4a`:`#38bdf8`,length:84,beam:8.8,freeboard:3.3,draft:3.2,displacementTons:970,reserveBuoyancyM3:920,capsizeAngleDeg:33,crewTotal:87,dcTeamCapacity:2,pumpRateM3PerSec:12,maxSpeedKnots:33.5,maxSpeedUnits:43,acceleration:10.5,turnRateRad:.28,rudderShiftTime:2.9,armor:{beltMm:14,deckMm:10,citadelBeltMm:14,bowSternMm:10,superstructureMm:8,turretFaceMm:12},turrets:[{id:`v25-g1`,label:`舰首88炮`,category:`main`,caliberMm:88,barrels:1,shellType:`HE`,position:[0,4.2,26],restYaw:0,arcHalfWidth:Math.PI*.78,minRange:60,maxRange:960,reloadTime:3.1,muzzleVelocity:355,dragCoeff:48e-5,damage:.13,penetrationMm:36,fireChance:.08,floodChance:.02,dispersionRad:.028,traverseSpeed:1.3,elevationSpeed:1,maxElevation:.65,barrelLength:4.2,turretScale:.3},{id:`v25-g2`,label:`舯部88炮`,category:`main`,caliberMm:88,barrels:1,shellType:`HE`,position:[0,3.8,-6],restYaw:Math.PI,arcHalfWidth:Math.PI*.85,minRange:60,maxRange:960,reloadTime:3.1,muzzleVelocity:355,dragCoeff:48e-5,damage:.13,penetrationMm:36,fireChance:.08,floodChance:.02,dispersionRad:.028,traverseSpeed:1.3,elevationSpeed:1,maxElevation:.65,barrelLength:4.2,turretScale:.3},{id:`v25-g3`,label:`舰尾88炮`,category:`main`,caliberMm:88,barrels:1,shellType:`HE`,position:[0,3.6,-28],restYaw:Math.PI,arcHalfWidth:Math.PI*.78,minRange:60,maxRange:960,reloadTime:3.1,muzzleVelocity:355,dragCoeff:48e-5,damage:.13,penetrationMm:36,fireChance:.08,floodChance:.02,dispersionRad:.028,traverseSpeed:1.3,elevationSpeed:1,maxElevation:.65,barrelLength:4.2,turretScale:.3},{id:`v25-t1`,label:`前500鱼雷管`,category:`torpedo`,caliberMm:500,barrels:2,shellType:`TORP`,position:[0,3.6,8],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.85,minRange:140,maxRange:840,reloadTime:25,muzzleVelocity:52,dragCoeff:0,damage:1.85,penetrationMm:999,fireChance:.04,floodChance:.92,dispersionRad:.055,traverseSpeed:.9,elevationSpeed:.4,maxElevation:.1,barrelLength:4.5,turretScale:.34},{id:`v25-t2`,label:`后500鱼雷管`,category:`torpedo`,caliberMm:500,barrels:2,shellType:`TORP`,position:[0,3.6,-18],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.85,minRange:140,maxRange:840,reloadTime:25,muzzleVelocity:52,dragCoeff:0,damage:1.85,penetrationMm:999,fireChance:.04,floodChance:.92,dispersionRad:.055,traverseSpeed:.9,elevationSpeed:.4,maxElevation:.1,barrelLength:4.5,turretScale:.34}]}}function yd(e,t,n){let r=n.ships.bismarck,i=[],a={category:`main`,caliberMm:380,barrels:2,shellType:`AP`,...r.weapons.main,elevationSpeed:.35,maxElevation:.56,barrelLength:19.5,turretScale:1};i.push({...a,id:`a`,label:`A炮塔(380)`,position:[0,11.2,68],restYaw:0,arcHalfWidth:Math.PI*.8},{...a,id:`b`,label:`B炮塔(380)`,position:[0,15.2,46],restYaw:0,arcHalfWidth:Math.PI*.82},{...a,id:`c`,label:`C炮塔(380)`,position:[0,14.5,-52],restYaw:Math.PI,arcHalfWidth:Math.PI*.82},{...a,id:`d`,label:`D炮塔(380)`,position:[0,10.6,-74],restYaw:Math.PI,arcHalfWidth:Math.PI*.8});let o={category:`secondary`,caliberMm:150,barrels:2,shellType:`HE`,...r.weapons.secondary,elevationSpeed:.55,maxElevation:.65,barrelLength:8.2,turretScale:.55};[26,2,-24].forEach((e,t)=>{i.push({...o,id:`s${t+1}`,label:`右150 #${t+1}`,position:[13.2,11.5,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.42},{...o,id:`p${t+1}`,label:`左150 #${t+1}`,position:[-13.2,11.5,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.42})});let s={category:`light`,caliberMm:105,barrels:2,shellType:`HE`,...r.weapons.light,elevationSpeed:.85,maxElevation:.85,barrelLength:5.5,turretScale:.36};return[34,15,-10,-34].forEach((e,t)=>{i.push({...s,id:`ls${t+1}`,label:`右105 #${t+1}`,position:[10.4,15,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.46},{...s,id:`lp${t+1}`,label:`左105 #${t+1}`,position:[-10.4,15,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.46})}),{id:e,classId:`bismarck`,era:`WWII`,category:`BB`,categoryCn:`战列舰`,fleet:t,name:`KMS Bismarck`,nameCn:`俾斯麦号`,shipClass:`俾斯麦级战列舰 (1940)`,year:1940,nation:`德国`,accentColor:t===`teamA`?`#ff6b4a`:`#38bdf8`,length:251,beam:36,freeboard:9.8,draft:9.3,displacementTons:50300,reserveBuoyancyM3:r.reserveBuoyancyM3,capsizeAngleDeg:r.capsizeAngleDeg,crewTotal:r.crewTotal,dcTeamCapacity:r.dcTeamCapacity,pumpRateM3PerSec:r.pumpRateM3PerSec,maxSpeedKnots:r.maxSpeedKnots,maxSpeedUnits:r.maxSpeedUnits,acceleration:r.acceleration,turnRateRad:r.turnRateRad,rudderShiftTime:r.rudderShiftTime,armor:{...r.armor},turrets:i}}function bd(e,t,n){let r=n.ships.hood,i=[],a={category:`main`,caliberMm:381,barrels:2,shellType:`AP`,...r.weapons.main,elevationSpeed:.34,maxElevation:.54,barrelLength:18.8,turretScale:.98};i.push({...a,id:`a`,label:`A炮塔(381)`,position:[0,10.6,74],restYaw:0,arcHalfWidth:Math.PI*.79},{...a,id:`b`,label:`B炮塔(381)`,position:[0,14.6,51],restYaw:0,arcHalfWidth:Math.PI*.81},{...a,id:`x`,label:`X炮塔(381)`,position:[0,13,-56],restYaw:Math.PI,arcHalfWidth:Math.PI*.81},{...a,id:`y`,label:`Y炮塔(381)`,position:[0,9.2,-79],restYaw:Math.PI,arcHalfWidth:Math.PI*.79});let o={category:`secondary`,caliberMm:102,barrels:2,shellType:`HE`,...r.weapons.secondary,elevationSpeed:.75,maxElevation:.82,barrelLength:5.8,turretScale:.42};[24,0,-26].forEach((e,t)=>{i.push({...o,id:`s${t+1}`,label:`右102 #${t+1}`,position:[11.6,12.2,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.44},{...o,id:`p${t+1}`,label:`左102 #${t+1}`,position:[-11.6,12.2,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.44})}),i.push({...o,id:`saft`,label:`尾102`,position:[0,15.2,-39],restYaw:Math.PI,arcHalfWidth:Math.PI*.72});let s={category:`light`,caliberMm:40,barrels:4,shellType:`HE`,...r.weapons.light,elevationSpeed:1.2,maxElevation:.9,barrelLength:3.1,turretScale:.3};return i.push({...s,id:`ps`,label:`右40砰砰炮`,position:[9.5,16,12],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.48},{...s,id:`pp`,label:`左40砰砰炮`,position:[-9.5,16,12],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.48},{...s,id:`pa`,label:`中后40砰砰炮`,position:[0,16.8,-18],restYaw:Math.PI,arcHalfWidth:Math.PI*.75}),{id:e,classId:`hood`,era:`WWII`,category:`BC`,categoryCn:`战列巡洋舰`,fleet:t,name:`HMS Hood`,nameCn:`胡德号`,shipClass:`海军上将级战列巡洋舰 (1920/1941)`,year:1920,nation:`英国`,accentColor:t===`teamA`?`#ff6b4a`:`#38bdf8`,length:262.3,beam:31.8,freeboard:9,draft:8.8,displacementTons:47400,reserveBuoyancyM3:r.reserveBuoyancyM3,capsizeAngleDeg:r.capsizeAngleDeg,crewTotal:r.crewTotal,dcTeamCapacity:r.dcTeamCapacity,pumpRateM3PerSec:r.pumpRateM3PerSec,maxSpeedKnots:r.maxSpeedKnots,maxSpeedUnits:r.maxSpeedUnits,acceleration:r.acceleration,turnRateRad:r.turnRateRad,rudderShiftTime:r.rudderShiftTime,armor:{...r.armor},turrets:i}}function xd(e,t){let n=[],r={category:`main`,caliberMm:460,barrels:3,shellType:`AP`,minRange:200,maxRange:2450,reloadTime:16.8,muzzleVelocity:455,dragCoeff:16e-5,damage:1.38,penetrationMm:640,fireChance:.22,floodChance:.52,dispersionRad:.0168,traverseSpeed:.28,elevationSpeed:.3,maxElevation:.58,barrelLength:21.5,turretScale:1.15};n.push({...r,id:`y1`,label:`一号460三联`,position:[0,11.4,72],restYaw:0,arcHalfWidth:Math.PI*.78},{...r,id:`y2`,label:`二号460三联`,position:[0,15.8,46],restYaw:0,arcHalfWidth:Math.PI*.8},{...r,id:`y3`,label:`三号460三联`,position:[0,12.2,-64],restYaw:Math.PI,arcHalfWidth:Math.PI*.8});let i={category:`secondary`,caliberMm:155,barrels:3,shellType:`HE`,minRange:120,maxRange:1220,reloadTime:7.2,muzzleVelocity:405,dragCoeff:3e-4,damage:.35,penetrationMm:95,fireChance:.14,floodChance:.08,dispersionRad:.026,traverseSpeed:.55,elevationSpeed:.55,maxElevation:.65,barrelLength:8.8,turretScale:.62};n.push({...i,id:`ys1`,label:`前155三联`,position:[0,19.2,26],restYaw:0,arcHalfWidth:Math.PI*.78},{...i,id:`ys2`,label:`后155三联`,position:[0,16.5,-40],restYaw:Math.PI,arcHalfWidth:Math.PI*.78});let a={category:`light`,caliberMm:127,barrels:2,shellType:`HE`,minRange:90,maxRange:840,reloadTime:3.6,muzzleVelocity:350,dragCoeff:46e-5,damage:.17,penetrationMm:52,fireChance:.1,floodChance:.02,dispersionRad:.034,traverseSpeed:.95,elevationSpeed:.85,maxElevation:.85,barrelLength:6.2,turretScale:.38};return[18,-2,-22].forEach((e,t)=>{n.push({...a,id:`ydps${t}`,label:`右127 #${t+1}`,position:[14.5,14.5,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.45},{...a,id:`ydpp${t}`,label:`左127 #${t+1}`,position:[-14.5,14.5,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.45})}),{id:e,classId:`yamato`,era:`WWII`,category:`BB`,categoryCn:`战列舰`,fleet:t,name:`IJN Yamato`,nameCn:`大和号`,shipClass:`大和级超级战列舰 (1941)`,year:1941,nation:`日本`,accentColor:t===`teamA`?`#ff6b4a`:`#38bdf8`,length:263,beam:38.9,freeboard:10.2,draft:10.4,displacementTons:72800,reserveBuoyancyM3:23500,capsizeAngleDeg:40,crewTotal:2500,dcTeamCapacity:5,pumpRateM3PerSec:68,maxSpeedKnots:27,maxSpeedUnits:33.8,acceleration:4.1,turnRateRad:.082,rudderShiftTime:11,armor:{beltMm:410,deckMm:200,citadelBeltMm:420,bowSternMm:70,superstructureMm:30,turretFaceMm:650},turrets:n}}function Sd(e,t){let n=[],r={category:`main`,caliberMm:406,barrels:3,shellType:`AP`,minRange:190,maxRange:2350,reloadTime:14.8,muzzleVelocity:455,dragCoeff:17e-5,damage:1.15,penetrationMm:575,fireChance:.19,floodChance:.44,dispersionRad:.0152,traverseSpeed:.35,elevationSpeed:.36,maxElevation:.56,barrelLength:20.5,turretScale:1.02};n.push({...r,id:`i1`,label:`一号406三联`,position:[0,11,76],restYaw:0,arcHalfWidth:Math.PI*.79},{...r,id:`i2`,label:`二号406三联`,position:[0,15.2,50],restYaw:0,arcHalfWidth:Math.PI*.81},{...r,id:`i3`,label:`三号406三联`,position:[0,12,-68],restYaw:Math.PI,arcHalfWidth:Math.PI*.81});let i={category:`secondary`,caliberMm:127,barrels:2,shellType:`HE`,minRange:100,maxRange:1060,reloadTime:3.7,muzzleVelocity:375,dragCoeff:38e-5,damage:.25,penetrationMm:58,fireChance:.12,floodChance:.04,dispersionRad:.029,traverseSpeed:.9,elevationSpeed:.8,maxElevation:.85,barrelLength:6.4,turretScale:.44};return[28,10,-8,-26].forEach((e,t)=>{n.push({...i,id:`is${t}`,label:`右127 #${t+1}`,position:[12.4,13,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.45},{...i,id:`ip${t}`,label:`左127 #${t+1}`,position:[-12.4,13,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.45})}),{id:e,classId:`iowa`,era:`WWII`,category:`BB`,categoryCn:`战列舰`,fleet:t,name:`USS Iowa`,nameCn:`衣阿华号`,shipClass:`衣阿华级高速战列舰 (1943)`,year:1943,nation:`美国`,accentColor:t===`teamA`?`#ff6b4a`:`#38bdf8`,length:270.4,beam:33,freeboard:10,draft:9.6,displacementTons:57500,reserveBuoyancyM3:19200,capsizeAngleDeg:38,crewTotal:1921,dcTeamCapacity:5,pumpRateM3PerSec:66,maxSpeedKnots:33,maxSpeedUnits:41.2,acceleration:5.5,turnRateRad:.098,rudderShiftTime:8.8,armor:{beltMm:307,deckMm:152,citadelBeltMm:340,bowSternMm:55,superstructureMm:28,turretFaceMm:495},turrets:n}}function Cd(e,t){let n=[],r={category:`main`,caliberMm:283,barrels:3,shellType:`AP`,minRange:160,maxRange:2150,reloadTime:10.4,muzzleVelocity:480,dragCoeff:19e-5,damage:.78,penetrationMm:455,fireChance:.16,floodChance:.34,dispersionRad:.0165,traverseSpeed:.42,elevationSpeed:.42,maxElevation:.58,barrelLength:16.5,turretScale:.88};n.push({...r,id:`sh-a`,label:`A炮塔(283三联)`,position:[0,10.2,66],restYaw:0,arcHalfWidth:Math.PI*.8},{...r,id:`sh-b`,label:`B炮塔(283三联)`,position:[0,14,44],restYaw:0,arcHalfWidth:Math.PI*.82},{...r,id:`sh-c`,label:`C炮塔(283三联)`,position:[0,10.6,-62],restYaw:Math.PI,arcHalfWidth:Math.PI*.8});let i={category:`secondary`,caliberMm:150,barrels:2,shellType:`HE`,minRange:110,maxRange:1150,reloadTime:5.8,muzzleVelocity:395,dragCoeff:32e-5,damage:.3,penetrationMm:92,fireChance:.14,floodChance:.08,dispersionRad:.028,traverseSpeed:.65,elevationSpeed:.55,maxElevation:.65,barrelLength:7.8,turretScale:.5};[18,-8,-30].forEach((e,t)=>{n.push({...i,id:`sh-s${t}`,label:`右150 #${t+1}`,position:[11.2,11.2,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.42},{...i,id:`sh-p${t}`,label:`左150 #${t+1}`,position:[-11.2,11.2,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.42})});let a={category:`light`,caliberMm:105,barrels:2,shellType:`HE`,minRange:90,maxRange:780,reloadTime:3.4,muzzleVelocity:345,dragCoeff:48e-5,damage:.14,penetrationMm:45,fireChance:.09,floodChance:.02,dispersionRad:.036,traverseSpeed:1,elevationSpeed:.85,maxElevation:.85,barrelLength:5.2,turretScale:.34};return[26,2,-20].forEach((e,t)=>{n.push({...a,id:`sh-ls${t}`,label:`右105 #${t+1}`,position:[9,14.2,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.46},{...a,id:`sh-lp${t}`,label:`左105 #${t+1}`,position:[-9,14.2,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.46})}),{id:e,classId:`scharnhorst`,era:`WWII`,category:`BC`,categoryCn:`战列巡洋舰`,fleet:t,name:`KMS Scharnhorst`,nameCn:`沙恩霍斯特号`,shipClass:`沙恩霍斯特级战列巡洋舰 (1939)`,year:1939,nation:`德国`,accentColor:t===`teamA`?`#ff6b4a`:`#38bdf8`,length:234.9,beam:30,freeboard:9.1,draft:9,displacementTons:38100,reserveBuoyancyM3:16200,capsizeAngleDeg:38,crewTotal:1840,dcTeamCapacity:4,pumpRateM3PerSec:54,maxSpeedKnots:31.5,maxSpeedUnits:39.6,acceleration:5.3,turnRateRad:.102,rudderShiftTime:8.6,armor:{beltMm:350,deckMm:105,citadelBeltMm:360,bowSternMm:60,superstructureMm:24,turretFaceMm:360},turrets:n}}function wd(e,t){let n=[],r={category:`main`,caliberMm:203,barrels:2,shellType:`AP`,minRange:140,maxRange:1750,reloadTime:8.5,muzzleVelocity:450,dragCoeff:24e-5,damage:.56,penetrationMm:265,fireChance:.16,floodChance:.22,dispersionRad:.0155,traverseSpeed:.55,elevationSpeed:.5,maxElevation:.6,barrelLength:12.2,turretScale:.68};n.push({...r,id:`pe-a`,label:`A炮塔(203)`,position:[0,8.2,60],restYaw:0,arcHalfWidth:Math.PI*.8},{...r,id:`pe-b`,label:`B炮塔(203)`,position:[0,11.4,42],restYaw:0,arcHalfWidth:Math.PI*.82},{...r,id:`pe-c`,label:`C炮塔(203)`,position:[0,10.6,-44],restYaw:Math.PI,arcHalfWidth:Math.PI*.82},{...r,id:`pe-d`,label:`D炮塔(203)`,position:[0,7.6,-62],restYaw:Math.PI,arcHalfWidth:Math.PI*.8});let i={category:`secondary`,caliberMm:105,barrels:2,shellType:`HE`,minRange:90,maxRange:880,reloadTime:3.4,muzzleVelocity:355,dragCoeff:46e-5,damage:.16,penetrationMm:46,fireChance:.1,floodChance:.02,dispersionRad:.032,traverseSpeed:1,elevationSpeed:.85,maxElevation:.85,barrelLength:5.2,turretScale:.34};return[16,-4,-24].forEach((e,t)=>{n.push({...i,id:`pes${t}`,label:`右105 #${t+1}`,position:[8.4,9.5,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.45},{...i,id:`pep${t}`,label:`左105 #${t+1}`,position:[-8.4,9.5,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.45})}),{id:e,classId:`prinz_eugen`,era:`WWII`,category:`CA`,categoryCn:`重巡洋舰`,fleet:t,name:`KMS Prinz Eugen`,nameCn:`欧根亲王号`,shipClass:`希佩尔级重巡洋舰 (1940)`,year:1940,nation:`德国`,accentColor:t===`teamA`?`#ff6b4a`:`#38bdf8`,length:207.7,beam:21.7,freeboard:7.4,draft:6.4,displacementTons:18700,reserveBuoyancyM3:7200,capsizeAngleDeg:35,crewTotal:1382,dcTeamCapacity:4,pumpRateM3PerSec:38,maxSpeedKnots:32,maxSpeedUnits:41,acceleration:6.8,turnRateRad:.145,rudderShiftTime:6.5,armor:{beltMm:80,deckMm:50,citadelBeltMm:95,bowSternMm:30,superstructureMm:16,turretFaceMm:105},turrets:n}}function Td(e,t){let n=[],r={category:`main`,caliberMm:127,barrels:1,shellType:`HE`,minRange:80,maxRange:1260,reloadTime:3.4,muzzleVelocity:385,dragCoeff:38e-5,damage:.2,penetrationMm:55,fireChance:.12,floodChance:.04,dispersionRad:.024,traverseSpeed:1.15,elevationSpeed:.95,maxElevation:.78,barrelLength:6.2,turretScale:.4};n.push({...r,id:`f1`,label:`1号127炮`,position:[0,5.2,36],restYaw:0,arcHalfWidth:Math.PI*.78},{...r,id:`f2`,label:`2号127炮`,position:[0,7.6,24],restYaw:0,arcHalfWidth:Math.PI*.8},{...r,id:`f3`,label:`3号127炮`,position:[0,6.8,-18],restYaw:Math.PI,arcHalfWidth:Math.PI*.82},{...r,id:`f4`,label:`4号127炮`,position:[0,5.8,-30],restYaw:Math.PI,arcHalfWidth:Math.PI*.8},{...r,id:`f5`,label:`5号127炮`,position:[0,4.8,-42],restYaw:Math.PI,arcHalfWidth:Math.PI*.78});let i={category:`torpedo`,caliberMm:533,barrels:3,shellType:`TORP`,minRange:160,maxRange:980,reloadTime:26,muzzleVelocity:58,dragCoeff:0,damage:2.2,penetrationMm:999,fireChance:.05,floodChance:.95,dispersionRad:.055,traverseSpeed:.8,elevationSpeed:.5,maxElevation:.1,barrelLength:5.4,turretScale:.42};return n.push({...i,id:`ft1`,label:`前533鱼雷管`,position:[0,5.6,4],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.85},{...i,id:`ft2`,label:`后533鱼雷管`,position:[0,5.6,-10],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.85}),{id:e,classId:`fletcher`,era:`WWII`,category:`DD`,categoryCn:`驱逐舰`,fleet:t,name:`USS Fletcher`,nameCn:`弗莱彻号`,shipClass:`弗莱彻级驱逐舰 (1942)`,year:1942,nation:`美国`,accentColor:t===`teamA`?`#ff6b4a`:`#38bdf8`,length:114.7,beam:12.1,freeboard:4.5,draft:4.1,displacementTons:2500,reserveBuoyancyM3:1650,capsizeAngleDeg:34,crewTotal:329,dcTeamCapacity:3,pumpRateM3PerSec:18,maxSpeedKnots:36.5,maxSpeedUnits:47,acceleration:9.5,turnRateRad:.24,rudderShiftTime:3.4,armor:{beltMm:19,deckMm:14,citadelBeltMm:19,bowSternMm:12,superstructureMm:10,turretFaceMm:16},turrets:n}}function Ed(e,t){return{id:e,classId:`s100`,era:`WWII`,category:`TB`,categoryCn:`鱼雷艇`,fleet:t,name:`KMS S-100`,nameCn:`S-100 鱼雷艇`,shipClass:`S-100高速鱼雷艇 (1943)`,year:1943,nation:`德国`,accentColor:t===`teamA`?`#ff6b4a`:`#38bdf8`,length:42,beam:6.4,freeboard:2.1,draft:1.9,displacementTons:115,reserveBuoyancyM3:260,capsizeAngleDeg:32,crewTotal:30,dcTeamCapacity:2,pumpRateM3PerSec:8,maxSpeedKnots:43,maxSpeedUnits:56,acceleration:15,turnRateRad:.38,rudderShiftTime:1.8,armor:{beltMm:10,deckMm:8,citadelBeltMm:12,bowSternMm:8,superstructureMm:8,turretFaceMm:10},turrets:[{id:`s100-torp`,label:`533mm艇首鱼雷`,category:`torpedo`,caliberMm:533,barrels:2,shellType:`TORP`,position:[0,2.2,8],restYaw:0,arcHalfWidth:Math.PI*.55,minRange:130,maxRange:860,reloadTime:22,muzzleVelocity:62,dragCoeff:0,damage:2.1,penetrationMm:999,fireChance:.04,floodChance:.95,dispersionRad:.048,traverseSpeed:1.2,elevationSpeed:.5,maxElevation:.1,barrelLength:4.5,turretScale:.28},{id:`s100-gun`,label:`37mm速射炮`,category:`main`,caliberMm:37,barrels:1,shellType:`HE`,position:[0,2.8,-8],restYaw:Math.PI,arcHalfWidth:Math.PI*.92,minRange:50,maxRange:580,reloadTime:1.2,muzzleVelocity:330,dragCoeff:65e-5,damage:.06,penetrationMm:22,fireChance:.05,floodChance:0,dispersionRad:.038,traverseSpeed:1.8,elevationSpeed:1.5,maxElevation:.85,barrelLength:2.8,turretScale:.22}]}}function Dd(e,t){let n=[],r={category:`secondary`,caliberMm:127,barrels:1,shellType:`HE`,minRange:90,maxRange:980,reloadTime:3.8,muzzleVelocity:375,dragCoeff:38e-5,damage:.22,penetrationMm:52,fireChance:.11,floodChance:.03,dispersionRad:.03,traverseSpeed:1,elevationSpeed:.9,maxElevation:.85,barrelLength:5.8,turretScale:.36};[52,24,-22,-52].forEach((e,t)=>{n.push({...r,id:`ent-s${t}`,label:`右127高平 #${t+1}`,position:[14.8,12.2,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.44},{...r,id:`ent-p${t}`,label:`左127高平 #${t+1}`,position:[-14.8,12.2,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.44})});let i={category:`light`,caliberMm:40,barrels:4,shellType:`HE`,minRange:60,maxRange:640,reloadTime:1.4,muzzleVelocity:320,dragCoeff:65e-5,damage:.06,penetrationMm:22,fireChance:.04,floodChance:0,dispersionRad:.042,traverseSpeed:1.5,elevationSpeed:1.3,maxElevation:.92,barrelLength:3,turretScale:.28};return[70,-70].forEach((e,t)=>{n.push({...i,id:`ent-aas${t}`,label:`右40博福斯 #${t+1}`,position:[14.2,13,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.48},{...i,id:`ent-aap${t}`,label:`左40博福斯 #${t+1}`,position:[-14.2,13,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.48})}),{id:e,classId:`enterprise`,era:`WWII`,category:`CV`,categoryCn:`航空母舰`,fleet:t,name:`USS Enterprise`,nameCn:`企业号航母`,shipClass:`约克城级航空母舰 (1938)`,year:1938,nation:`美国`,accentColor:t===`teamA`?`#ff6b4a`:`#38bdf8`,length:251.4,beam:33.4,freeboard:14.2,draft:7.9,displacementTons:25500,reserveBuoyancyM3:13200,capsizeAngleDeg:34,crewTotal:2217,dcTeamCapacity:5,pumpRateM3PerSec:52,maxSpeedKnots:32.5,maxSpeedUnits:40.5,acceleration:5.8,turnRateRad:.102,rudderShiftTime:8.6,armor:{beltMm:102,deckMm:76,citadelBeltMm:110,bowSternMm:32,superstructureMm:22,turretFaceMm:30},turrets:n,airWing:{totalAircraft:48,diveBomberReserve:30,torpBomberReserve:18,fighterModelId:`f6f`,diveBomberModelId:`sbd`,torpBomberModelId:`tbf`,squadronSize:8,launchCooldownSec:23,strikeRange:3850,planeSpeed:188,bombDamage:.7,bombPenetrationMm:195,torpDamage:1.45,diveBomberName:`SBD-3无畏俯冲轰炸机`,torpBomberName:`TBF复仇者鱼雷机`,fighterName:`F6F地狱猫战斗机`,fighterReserve:24,fighterSpeed:248,fighterFirepower:28,airframeStyle:`usn_late`}}}function Od(e,t){let n=[],r={category:`secondary`,caliberMm:200,barrels:1,shellType:`HE`,minRange:110,maxRange:1250,reloadTime:8.5,muzzleVelocity:410,dragCoeff:28e-5,damage:.44,penetrationMm:115,fireChance:.15,floodChance:.1,dispersionRad:.026,traverseSpeed:.6,elevationSpeed:.5,maxElevation:.52,barrelLength:8.5,turretScale:.42};[-32,-56,-78].forEach((e,t)=>{n.push({...r,id:`aka-200s${t}`,label:`右廓200 #${t+1}`,position:[14.2,8.2,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.36},{...r,id:`aka-200p${t}`,label:`左廓200 #${t+1}`,position:[-14.2,8.2,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.36})});let i={category:`light`,caliberMm:127,barrels:2,shellType:`HE`,minRange:80,maxRange:860,reloadTime:3.8,muzzleVelocity:350,dragCoeff:45e-5,damage:.16,penetrationMm:48,fireChance:.09,floodChance:.02,dispersionRad:.036,traverseSpeed:1,elevationSpeed:.85,maxElevation:.85,barrelLength:5.6,turretScale:.36};return[44,14,-14].forEach((e,t)=>{n.push({...i,id:`aka-aas${t}`,label:`右127高炮 #${t+1}`,position:[14.6,12,e],restYaw:Math.PI/2,arcHalfWidth:Math.PI*.44},{...i,id:`aka-aap${t}`,label:`左127高炮 #${t+1}`,position:[-14.6,12,e],restYaw:-Math.PI/2,arcHalfWidth:Math.PI*.44})}),{id:e,classId:`akagi`,era:`WWII`,category:`CV`,categoryCn:`航空母舰`,fleet:t,name:`IJN Akagi`,nameCn:`赤城号航母`,shipClass:`赤城级航空母舰 (1927/1938)`,year:1927,nation:`日本`,accentColor:t===`teamA`?`#ff6b4a`:`#38bdf8`,length:260.7,beam:31.3,freeboard:14.5,draft:8.7,displacementTons:41300,reserveBuoyancyM3:15800,capsizeAngleDeg:35,crewTotal:1630,dcTeamCapacity:4,pumpRateM3PerSec:50,maxSpeedKnots:31.2,maxSpeedUnits:39.2,acceleration:5.2,turnRateRad:.095,rudderShiftTime:9.2,armor:{beltMm:152,deckMm:79,citadelBeltMm:152,bowSternMm:36,superstructureMm:20,turretFaceMm:35},turrets:n,airWing:{totalAircraft:48,diveBomberReserve:27,torpBomberReserve:21,fighterModelId:`a6m2`,diveBomberModelId:`d3a`,torpBomberModelId:`b5n`,squadronSize:9,launchCooldownSec:22,strikeRange:3900,planeSpeed:194,bombDamage:.66,bombPenetrationMm:185,torpDamage:1.58,diveBomberName:`D3A1九九式舰爆`,torpBomberName:`B5N2九七式舰攻`,fighterName:`A6M2零式战斗机`,fighterReserve:21,fighterSpeed:256,fighterFirepower:26,airframeStyle:`ijn_midway`}}}function kd(e){return e===`teamA`?`#ff6b4a`:`#38bdf8`}function Ad(e,t){let n=[...[{id:`A`,label:`A炮塔 343mm`,z:54,y:11.4,rest:0,arc:2.45},{id:`B`,label:`B炮塔 343mm`,z:34,y:14.8,rest:0,arc:2.55},{id:`Q`,label:`Q中炮塔 343mm`,z:-4,y:11.6,rest:Math.PI,arc:2.1},{id:`X`,label:`X炮塔 343mm`,z:-40,y:14.2,rest:Math.PI,arc:2.55},{id:`Y`,label:`Y炮塔 343mm`,z:-60,y:10.8,rest:Math.PI,arc:2.45}].map(e=>({id:`id-main-${e.id}`,label:e.label,category:`main`,caliberMm:343,barrels:2,shellType:`AP`,position:[0,e.y,e.z],restYaw:e.rest,arcHalfWidth:e.arc,minRange:170,maxRange:2050,reloadTime:14.2,muzzleVelocity:435,dragCoeff:2e-4,damage:.94,penetrationMm:455,fireChance:.16,floodChance:.36,dispersionRad:.0175,traverseSpeed:.31,elevationSpeed:.42,maxElevation:.5,barrelLength:15,turretScale:.92})),...[-1,1].flatMap(e=>[24,6,-12].map((t,n)=>({id:`id-sec-${e>0?`s`:`p`}-${n}`,label:`152mm 廓炮副炮`,category:`secondary`,caliberMm:152,barrels:1,shellType:`HE`,position:[e*12.2,8.2,t],restYaw:e>0?Math.PI*.5:-Math.PI*.5,arcHalfWidth:1.05,minRange:100,maxRange:1120,reloadTime:5.2,muzzleVelocity:390,dragCoeff:34e-5,damage:.25,penetrationMm:78,fireChance:.14,floodChance:.08,dispersionRad:.028,traverseSpeed:.72,elevationSpeed:.7,maxElevation:.52,barrelLength:7.2,turretScale:.56})))];return{id:e,classId:`iron_duke`,era:`WWI`,category:`BB`,categoryCn:`一战超无畏`,fleet:t,name:`HMS Iron Duke`,nameCn:`铁公爵号`,shipClass:`铁公爵级战列舰 (1914)`,year:1914,nation:`英国`,accentColor:kd(t),length:190,beam:27.4,freeboard:8.6,draft:9,displacementTons:29560,reserveBuoyancyM3:14600,capsizeAngleDeg:36,crewTotal:1022,dcTeamCapacity:4,pumpRateM3PerSec:46,maxSpeedKnots:21.2,maxSpeedUnits:28.5,acceleration:3.6,turnRateRad:.088,rudderShiftTime:10.5,armor:{beltMm:305,deckMm:76,citadelBeltMm:315,bowSternMm:64,superstructureMm:22,turretFaceMm:279},turrets:n}}function jd(e,t){let n=[...[{id:`1`,label:`1号 381mm三联主炮`,z:68,y:12.2,rest:0,arc:2.52},{id:`2`,label:`2号 381mm背负主炮`,z:44,y:16,rest:0,arc:2.58},{id:`3`,label:`3号 381mm艉主炮`,z:-64,y:12.4,rest:Math.PI,arc:2.52}].map(e=>({id:`vv-main-${e.id}`,label:e.label,category:`main`,caliberMm:381,barrels:3,shellType:`AP`,position:[0,e.y,e.z],restYaw:e.rest,arcHalfWidth:e.arc,minRange:180,maxRange:2320,reloadTime:14.5,muzzleVelocity:492,dragCoeff:17e-5,damage:1.06,penetrationMm:565,fireChance:.17,floodChance:.42,dispersionRad:.0185,traverseSpeed:.36,elevationSpeed:.45,maxElevation:.6,barrelLength:19,turretScale:1.02})),...[-1,1].flatMap(e=>[26,-34].map((t,n)=>({id:`vv-sec-${e>0?`s`:`p`}-${n}`,label:`152mm 三联副炮`,category:`secondary`,caliberMm:152,barrels:3,shellType:`HE`,position:[e*12.5,11.2,t],restYaw:e>0?Math.PI*.5:-Math.PI*.5,arcHalfWidth:1.4,minRange:120,maxRange:1240,reloadTime:5.8,muzzleVelocity:410,dragCoeff:3e-4,damage:.32,penetrationMm:98,fireChance:.16,floodChance:.1,dispersionRad:.027,traverseSpeed:.68,elevationSpeed:.7,maxElevation:.58,barrelLength:8.4,turretScale:.66}))),...[-1,1].flatMap(e=>[8,-10].map((t,n)=>({id:`vv-aa-${e>0?`s`:`p`}-${n}`,label:`90mm 高平两用副炮`,category:`light`,caliberMm:90,barrels:1,shellType:`HE`,position:[e*13.5,12.6,t],restYaw:e>0?Math.PI*.5:-Math.PI*.5,arcHalfWidth:1.45,minRange:80,maxRange:820,reloadTime:3.1,muzzleVelocity:365,dragCoeff:44e-5,damage:.14,penetrationMm:42,fireChance:.09,floodChance:.03,dispersionRad:.035,traverseSpeed:1.05,elevationSpeed:1,maxElevation:.72,barrelLength:4.8,turretScale:.45})))];return{id:e,classId:`vittorio_veneto`,era:`WWII`,category:`BB`,categoryCn:`战列舰`,fleet:t,name:`RN Vittorio Veneto`,nameCn:`维内托号`,shipClass:`利托里奥级战列舰 (1940)`,year:1940,nation:`意大利`,accentColor:kd(t),length:238,beam:32.8,freeboard:9.8,draft:9.6,displacementTons:45750,reserveBuoyancyM3:17800,capsizeAngleDeg:38,crewTotal:1920,dcTeamCapacity:5,pumpRateM3PerSec:58,maxSpeedKnots:30,maxSpeedUnits:37.8,acceleration:5,turnRateRad:.102,rudderShiftTime:8.8,armor:{beltMm:350,deckMm:140,citadelBeltMm:365,bowSternMm:60,superstructureMm:28,turretFaceMm:380},turrets:n}}function Md(e,t){let n=[...[{id:`1`,label:`1号 380mm四联前主炮`,z:72,y:12.2,rest:0,arc:2.55},{id:`2`,label:`2号 380mm四联背负主炮`,z:42,y:16.2,rest:0,arc:2.6}].map(e=>({id:`ri-main-${e.id}`,label:e.label,category:`main`,caliberMm:380,barrels:4,shellType:`AP`,position:[0,e.y,e.z],restYaw:e.rest,arcHalfWidth:e.arc,minRange:180,maxRange:2300,reloadTime:14.2,muzzleVelocity:482,dragCoeff:17e-5,damage:1.02,penetrationMm:545,fireChance:.18,floodChance:.42,dispersionRad:.0172,traverseSpeed:.36,elevationSpeed:.46,maxElevation:.6,barrelLength:18.2,turretScale:1.06})),...[{id:`s1`,x:-9.5,z:-56,y:12.6,rest:-Math.PI*.72},{id:`s2`,x:9.5,z:-56,y:12.6,rest:Math.PI*.72},{id:`s3`,x:0,z:-76,y:11.4,rest:Math.PI}].map(e=>({id:`ri-sec-${e.id}`,label:`152mm 三联艉副炮`,category:`secondary`,caliberMm:152,barrels:3,shellType:`HE`,position:[e.x,e.y,e.z],restYaw:e.rest,arcHalfWidth:1.75,minRange:120,maxRange:1260,reloadTime:5.5,muzzleVelocity:405,dragCoeff:3e-4,damage:.32,penetrationMm:95,fireChance:.16,floodChance:.1,dispersionRad:.026,traverseSpeed:.72,elevationSpeed:.72,maxElevation:.6,barrelLength:8.2,turretScale:.68})),...[-1,1].flatMap(e=>[-10,-28].map((t,n)=>({id:`ri-aa-${e>0?`s`:`p`}-${n}`,label:`100mm 双联高平副炮`,category:`light`,caliberMm:100,barrels:2,shellType:`HE`,position:[e*12.5,13,t],restYaw:e>0?Math.PI*.5:-Math.PI*.5,arcHalfWidth:1.45,minRange:80,maxRange:840,reloadTime:3,muzzleVelocity:365,dragCoeff:44e-5,damage:.15,penetrationMm:45,fireChance:.1,floodChance:.03,dispersionRad:.034,traverseSpeed:1.05,elevationSpeed:1,maxElevation:.74,barrelLength:5,turretScale:.48})))];return{id:e,classId:`richelieu`,era:`WWII`,category:`BB`,categoryCn:`战列舰`,fleet:t,name:`MN Richelieu`,nameCn:`黎塞留号`,shipClass:`黎塞留级战列舰 (1940)`,year:1940,nation:`法国`,accentColor:kd(t),length:248,beam:33.1,freeboard:10.2,draft:9.7,displacementTons:47550,reserveBuoyancyM3:18400,capsizeAngleDeg:38,crewTotal:1670,dcTeamCapacity:5,pumpRateM3PerSec:60,maxSpeedKnots:32,maxSpeedUnits:40,acceleration:5.3,turnRateRad:.098,rudderShiftTime:9,armor:{beltMm:330,deckMm:150,citadelBeltMm:345,bowSternMm:62,superstructureMm:28,turretFaceMm:430},turrets:n}}function Nd(e,t){let n=[...[{id:`1`,label:`1号 356mm主炮`,z:66,y:11.4,rest:0,arc:2.5},{id:`2`,label:`2号 356mm背负主炮`,z:46,y:14.8,rest:0,arc:2.55},{id:`3`,label:`3号 356mm后主炮`,z:-42,y:13.6,rest:Math.PI,arc:2.5},{id:`4`,label:`4号 356mm艉主炮`,z:-64,y:10.8,rest:Math.PI,arc:2.5}].map(e=>({id:`kg-main-${e.id}`,label:e.label,category:`main`,caliberMm:356,barrels:2,shellType:`AP`,position:[0,e.y,e.z],restYaw:e.rest,arcHalfWidth:e.arc,minRange:170,maxRange:2180,reloadTime:13,muzzleVelocity:460,dragCoeff:18e-5,damage:.96,penetrationMm:475,fireChance:.18,floodChance:.38,dispersionRad:.0178,traverseSpeed:.35,elevationSpeed:.44,maxElevation:.58,barrelLength:16.5,turretScale:.96})),...[-1,1].flatMap(e=>[18,0,-18].map((t,n)=>({id:`kg-sec-${e>0?`s`:`p`}-${n}`,label:`152mm 廓炮副炮`,category:`secondary`,caliberMm:152,barrels:1,shellType:`HE`,position:[e*12.6,8.6,t],restYaw:e>0?Math.PI*.5:-Math.PI*.5,arcHalfWidth:1.15,minRange:100,maxRange:1150,reloadTime:5,muzzleVelocity:392,dragCoeff:33e-5,damage:.27,penetrationMm:82,fireChance:.15,floodChance:.09,dispersionRad:.028,traverseSpeed:.72,elevationSpeed:.7,maxElevation:.55,barrelLength:7.4,turretScale:.56}))),...[-1,1].flatMap(e=>[10,-10].map((t,n)=>({id:`kg-aa-${e>0?`s`:`p`}-${n}`,label:`127mm 高平防空炮`,category:`light`,caliberMm:127,barrels:2,shellType:`HE`,position:[e*11.4,13.6,t],restYaw:e>0?Math.PI*.5:-Math.PI*.5,arcHalfWidth:1.45,minRange:80,maxRange:920,reloadTime:3.4,muzzleVelocity:375,dragCoeff:4e-4,damage:.18,penetrationMm:52,fireChance:.12,floodChance:.05,dispersionRad:.032,traverseSpeed:.98,elevationSpeed:.95,maxElevation:.74,barrelLength:5.6,turretScale:.52})))];return{id:e,classId:`kongo`,era:`WWII`,category:`BC`,categoryCn:`高速战列舰`,fleet:t,name:`IJN Kongo`,nameCn:`金刚号`,shipClass:`金刚级高速战列巡洋舰 (1913/1941)`,year:1941,nation:`日本`,accentColor:kd(t),length:222,beam:31,freeboard:9,draft:9.5,displacementTons:36600,reserveBuoyancyM3:15800,capsizeAngleDeg:36,crewTotal:1360,dcTeamCapacity:4,pumpRateM3PerSec:52,maxSpeedKnots:30.5,maxSpeedUnits:38.6,acceleration:5.2,turnRateRad:.104,rudderShiftTime:8.6,armor:{beltMm:203,deckMm:102,citadelBeltMm:229,bowSternMm:50,superstructureMm:22,turretFaceMm:254},turrets:n}}function Pd(e,t){let n=[...[{id:`1`,label:`1号 152mm三联主炮`,z:62,y:8.6,rest:0,arc:2.52},{id:`2`,label:`2号 152mm背负主炮`,z:46,y:11.4,rest:0,arc:2.55},{id:`3`,label:`3号 152mm前中主炮`,z:30,y:8.8,rest:0,arc:2.25},{id:`4`,label:`4号 152mm后背负主炮`,z:-42,y:11,rest:Math.PI,arc:2.55},{id:`5`,label:`5号 152mm艉主炮`,z:-58,y:8.4,rest:Math.PI,arc:2.52}].map(e=>({id:`he-main-${e.id}`,label:e.label,category:`main`,caliberMm:152,barrels:3,shellType:`HE`,position:[0,e.y,e.z],restYaw:e.rest,arcHalfWidth:e.arc,minRange:120,maxRange:1620,reloadTime:4.8,muzzleVelocity:435,dragCoeff:25e-5,damage:.34,penetrationMm:118,fireChance:.17,floodChance:.12,dispersionRad:.017,traverseSpeed:.72,elevationSpeed:.75,maxElevation:.6,barrelLength:8.2,turretScale:.68})),...[-1,1].flatMap(e=>[10,-14].map((t,n)=>({id:`he-sec-${e>0?`s`:`p`}-${n}`,label:`127mm/38 VT防空副炮`,category:`secondary`,caliberMm:127,barrels:2,shellType:`HE`,position:[e*7.8,10.6,t],restYaw:e>0?Math.PI*.5:-Math.PI*.5,arcHalfWidth:1.5,minRange:80,maxRange:1100,reloadTime:3.1,muzzleVelocity:390,dragCoeff:38e-5,damage:.19,penetrationMm:56,fireChance:.12,floodChance:.05,dispersionRad:.028,traverseSpeed:1.1,elevationSpeed:1.1,maxElevation:.78,barrelLength:5.4,turretScale:.52})))];return{id:e,classId:`helena`,era:`WWII`,category:`CL`,categoryCn:`轻巡洋舰`,fleet:t,name:`USS Helena`,nameCn:`海伦娜号`,shipClass:`圣路易斯级轻巡洋舰 (1939)`,year:1939,nation:`美国`,accentColor:kd(t),length:185,beam:18.8,freeboard:7.4,draft:7.3,displacementTons:12200,reserveBuoyancyM3:6800,capsizeAngleDeg:35,crewTotal:888,dcTeamCapacity:3,pumpRateM3PerSec:36,maxSpeedKnots:32.5,maxSpeedUnits:41.2,acceleration:6.4,turnRateRad:.135,rudderShiftTime:6.6,armor:{beltMm:127,deckMm:51,citadelBeltMm:130,bowSternMm:32,superstructureMm:18,turretFaceMm:165},turrets:n}}function Fd(e,t){let n=[...[{id:`1`,label:`1号 127mm双联主炮`,z:42,y:6.8,rest:0,arc:2.5},{id:`2`,label:`2号 127mm双联主炮`,z:-34,y:7.8,rest:Math.PI,arc:2.55},{id:`3`,label:`3号 127mm双联主炮`,z:-48,y:6.2,rest:Math.PI,arc:2.5}].map(e=>({id:`sh-main-${e.id}`,label:e.label,category:`main`,caliberMm:127,barrels:2,shellType:`HE`,position:[0,e.y,e.z],restYaw:e.rest,arcHalfWidth:e.arc,minRange:80,maxRange:1320,reloadTime:4.2,muzzleVelocity:405,dragCoeff:32e-5,damage:.21,penetrationMm:55,fireChance:.13,floodChance:.06,dispersionRad:.024,traverseSpeed:.95,elevationSpeed:.95,maxElevation:.72,barrelLength:5.5,turretScale:.46})),...[10,-4,-18].map((e,t)=>({id:`sh-torp-${t+1}`,label:`${t+1}号 五联装610mm氧气鱼雷`,category:`torpedo`,caliberMm:610,barrels:5,shellType:`TORP`,position:[0,5.8,e],restYaw:t%2==0?Math.PI*.5:-Math.PI*.5,arcHalfWidth:Math.PI*.92,minRange:140,maxRange:1650,reloadTime:30,muzzleVelocity:62,dragCoeff:0,damage:2.85,penetrationMm:999,fireChance:.02,floodChance:.98,dispersionRad:.022,traverseSpeed:.8,elevationSpeed:.5,maxElevation:.1,barrelLength:7.4,turretScale:.54}))];return{id:e,classId:`shimakaze`,era:`WWII`,category:`DD`,categoryCn:`驱逐舰`,fleet:t,name:`IJN Shimakaze`,nameCn:`岛风号`,shipClass:`岛风级超高速驱逐舰 (1943)`,year:1943,nation:`日本`,accentColor:kd(t),length:129.5,beam:11.2,freeboard:4.8,draft:4.1,displacementTons:3300,reserveBuoyancyM3:2450,capsizeAngleDeg:32,crewTotal:267,dcTeamCapacity:2,pumpRateM3PerSec:18,maxSpeedKnots:40.9,maxSpeedUnits:50.5,acceleration:9.2,turnRateRad:.21,rudderShiftTime:4.4,armor:{beltMm:22,deckMm:16,citadelBeltMm:25,bowSternMm:14,superstructureMm:10,turretFaceMm:20},turrets:n}}function Id(e,t){let n=[...[-1,1].flatMap(e=>[62,-62].map((t,n)=>({id:`il-sec-${e>0?`s`:`p`}-${n}`,label:`114mm 双联防空副炮`,category:`secondary`,caliberMm:114,barrels:2,shellType:`HE`,position:[e*14.5,11.4,t],restYaw:e>0?Math.PI*.5:-Math.PI*.5,arcHalfWidth:1.55,minRange:80,maxRange:1060,reloadTime:3.4,muzzleVelocity:385,dragCoeff:38e-5,damage:.18,penetrationMm:50,fireChance:.12,floodChance:.05,dispersionRad:.03,traverseSpeed:1.05,elevationSpeed:1,maxElevation:.78,barrelLength:5.2,turretScale:.5}))),...[-1,1].flatMap(e=>[20,-24].map((t,n)=>({id:`il-aa-${e>0?`s`:`p`}-${n}`,label:`40mm 八联砰砰防空炮`,category:`light`,caliberMm:40,barrels:4,shellType:`HE`,position:[e*15.2,13,t],restYaw:e>0?Math.PI*.5:-Math.PI*.5,arcHalfWidth:1.5,minRange:60,maxRange:620,reloadTime:1.5,muzzleVelocity:320,dragCoeff:62e-5,damage:.08,penetrationMm:22,fireChance:.05,floodChance:0,dispersionRad:.042,traverseSpeed:1.4,elevationSpeed:1.3,maxElevation:.8,barrelLength:3,turretScale:.38})))];return{id:e,classId:`illustrious`,era:`WWII`,category:`CV`,categoryCn:`装甲航母`,fleet:t,name:`HMS Illustrious`,nameCn:`光辉号航母`,shipClass:`光辉级装甲航母 (1940)`,year:1940,nation:`英国`,accentColor:kd(t),length:226,beam:29.2,freeboard:13.6,draft:8.8,displacementTons:28600,reserveBuoyancyM3:15400,capsizeAngleDeg:35,crewTotal:1229,dcTeamCapacity:5,pumpRateM3PerSec:54,maxSpeedKnots:30.5,maxSpeedUnits:38.5,acceleration:5,turnRateRad:.096,rudderShiftTime:9,armor:{beltMm:114,deckMm:95,citadelBeltMm:114,bowSternMm:38,superstructureMm:45,turretFaceMm:38},turrets:n,airWing:{totalAircraft:30,diveBomberReserve:15,torpBomberReserve:15,fighterModelId:`seafire`,diveBomberModelId:`barracuda`,torpBomberModelId:`swordfish`,squadronSize:6,launchCooldownSec:21,strikeRange:3650,planeSpeed:176,bombDamage:.68,bombPenetrationMm:190,torpDamage:1.5,diveBomberName:`梭鱼式舰攻`,torpBomberName:`剑鱼式双翼鱼雷机`,fighterName:`海火式战斗机`,fighterReserve:18,fighterSpeed:252,fighterFirepower:28,airframeStyle:`rn`}}}function Ld(e,t,n,r=Ku,i){let a=`${t}-${n}-${e}`,o;switch(e){case`dreadnought`:o=md(a,t);break;case`derfflinger`:o=hd(a,t);break;case`warspite`:o=gd(a,t);break;case`emden`:o=_d(a,t);break;case`v25`:o=vd(a,t);break;case`bismarck`:o=yd(a,t,r);break;case`hood`:o=bd(a,t,r);break;case`yamato`:o=xd(a,t);break;case`iowa`:o=Sd(a,t);break;case`scharnhorst`:o=Cd(a,t);break;case`prinz_eugen`:o=wd(a,t);break;case`fletcher`:o=Td(a,t);break;case`s100`:o=Ed(a,t);break;case`enterprise`:o=Dd(a,t);break;case`akagi`:o=Od(a,t);break;case`iron_duke`:o=Ad(a,t);break;case`vittorio_veneto`:o=jd(a,t);break;case`richelieu`:o=Md(a,t);break;case`kongo`:o=Nd(a,t);break;case`helena`:o=Pd(a,t);break;case`shimakaze`:o=Fd(a,t);break;case`illustrious`:o=Id(a,t);break;case`yorktown`:case`hornet`:case`essex`:case`kaga`:case`hiryu`:case`soryu`:case`shokaku`:case`kgv`:case`atlanta`:case`tone`:case`mogami`:case`yukikaze`:o=cd(e,a,t)}let s=o.nation===`美国`,c=r.simulation.aaRange??1250,l=0;for(let e of o.turrets)if(e.category!==`torpedo`){if(o.era===`WWI`){let t=o.classId===`dreadnought`?2:+(o.classId===`v25`);e.caliberMm<=90&&l<t&&(l++,e.aaFuze=`contact`,e.aaRange=Math.round(c*.42),e.aaCeiling=215,e.aaDispersionMult=2.8,e.aaMuzzleVelocity=400,e.aaReloadTime=3.8,e.aaBlastRadius=8,e.aaDamage=18)}else e.caliberMm<=45?(e.aaFuze=`contact`,e.aaRange=Math.round(c*.6),e.aaCeiling=300,e.aaDispersionMult=1.42,e.aaMuzzleVelocity=550,e.aaReloadTime=.52,e.aaBlastRadius=7,e.aaDamage=26):e.caliberMm>=90&&e.caliberMm<=135&&(s?(e.aaFuze=`vt_proximity`,e.aaRange=Math.round(c*1.22),e.aaCeiling=760,e.aaDispersionMult=.92,e.aaMuzzleVelocity=675,e.aaReloadTime=1.55,e.aaBlastRadius=32,e.aaDamage=48):(e.aaFuze=`timed`,e.aaRange=Math.round(c*1.04),e.aaCeiling=680,e.aaDispersionMult=1.22,e.aaMuzzleVelocity=620,e.aaReloadTime=1.98,e.aaBlastRadius=30,e.aaDamage=44))}let u=Math.max(.5,r.simulation.weaponRangeScale??1);if(Math.abs(u-1)>.001){let e=Math.sqrt(u);for(let t of o.turrets)t.maxRange=Math.round(t.maxRange*u),t.shellType===`TORP`?t.muzzleVelocity*=u**.35:(t.muzzleVelocity*=e,t.dragCoeff/=u);o.airWing&&(o.airWing={...o.airWing,strikeRange:Math.round(o.airWing.strikeRange*u),planeSpeed:Math.round(o.airWing.planeSpeed*u**.35),fighterSpeed:Math.round(o.airWing.fighterSpeed*u**.35)})}return i&&Rd(o,i),o}function Rd(e,t){if(typeof t.maxSpeedKnots==`number`&&Number.isFinite(t.maxSpeedKnots)&&t.maxSpeedKnots>0){let n=t.maxSpeedKnots/Math.max(1,e.maxSpeedKnots);e.maxSpeedKnots=t.maxSpeedKnots,e.maxSpeedUnits=Math.max(5,e.maxSpeedUnits*n)}if(typeof t.reserveBuoyancyM3==`number`&&Number.isFinite(t.reserveBuoyancyM3)&&(e.reserveBuoyancyM3=Math.max(150,Math.round(t.reserveBuoyancyM3))),typeof t.crewTotal==`number`&&Number.isFinite(t.crewTotal)&&(e.crewTotal=Math.max(10,Math.round(t.crewTotal))),typeof t.dcTeamCapacity==`number`&&Number.isFinite(t.dcTeamCapacity)&&(e.dcTeamCapacity=Math.max(1,Math.min(12,Math.round(t.dcTeamCapacity)))),typeof t.pumpRateM3PerSec==`number`&&Number.isFinite(t.pumpRateM3PerSec)&&(e.pumpRateM3PerSec=Math.max(2,t.pumpRateM3PerSec)),typeof t.beltMm==`number`&&Number.isFinite(t.beltMm)){let n=t.beltMm-e.armor.beltMm;e.armor.beltMm=Math.max(5,Math.round(t.beltMm)),e.armor.citadelBeltMm=Math.max(5,Math.round(e.armor.citadelBeltMm+n))}typeof t.deckMm==`number`&&Number.isFinite(t.deckMm)&&(e.armor.deckMm=Math.max(5,Math.round(t.deckMm))),typeof t.turretFaceMm==`number`&&Number.isFinite(t.turretFaceMm)&&(e.armor.turretFaceMm=Math.max(5,Math.round(t.turretFaceMm)));let n=typeof t.gunRangeMult==`number`&&Number.isFinite(t.gunRangeMult)?Math.max(.4,Math.min(3,t.gunRangeMult)):1,r=typeof t.mainDamageMult==`number`&&Number.isFinite(t.mainDamageMult)?Math.max(.2,Math.min(4,t.mainDamageMult)):1,i=typeof t.aaEffectivenessMult==`number`&&Number.isFinite(t.aaEffectivenessMult)?Math.max(.1,Math.min(4,t.aaEffectivenessMult)):1;for(let a of e.turrets)a.category===`main`&&(typeof t.mainReloadTime==`number`&&Number.isFinite(t.mainReloadTime)&&(a.reloadTime=Math.max(1,t.mainReloadTime)),typeof t.mainPenetrationMm==`number`&&Number.isFinite(t.mainPenetrationMm)&&(a.penetrationMm=Math.max(10,Math.round(t.mainPenetrationMm))),r!==1&&(a.damage*=r)),n!==1&&a.shellType!==`TORP`&&(a.maxRange=Math.round(a.maxRange*n),a.muzzleVelocity*=Math.sqrt(n),a.dragCoeff/=n),i!==1&&a.aaFuze&&(a.aaReloadTime&&=Math.max(.18,a.aaReloadTime/Math.sqrt(i)),a.aaDamage&&(a.aaDamage*=i**.45),a.aaDispersionMult&&=Math.max(.35,a.aaDispersionMult/i**.35));if(e.airWing){let n={...e.airWing};if(t.fighterModelId){let e=dd(t.fighterModelId);n.fighterModelId=e.id,n.fighterName=e.nameCn,n.fighterFirepower=e.firepower??n.fighterFirepower,n.airframeStyle=e.style,t.fighterSpeed===void 0&&(n.fighterSpeed=Math.round(e.speed*1.15))}if(t.diveBomberModelId){let e=dd(t.diveBomberModelId);n.diveBomberModelId=e.id,n.diveBomberName=e.nameCn,t.bombDamage===void 0&&e.bombDamage&&(n.bombDamage=e.bombDamage),e.bombPenetrationMm&&(n.bombPenetrationMm=e.bombPenetrationMm)}if(t.torpBomberModelId){let e=dd(t.torpBomberModelId);n.torpBomberModelId=e.id,n.torpBomberName=e.nameCn,t.torpDamage===void 0&&e.torpDamage&&(n.torpDamage=e.torpDamage)}let r=n.diveBomberReserve??Math.ceil(n.totalAircraft*.55),i=n.torpBomberReserve??Math.max(0,n.totalAircraft-r),a=r,o=i;if(typeof t.diveBomberReserve==`number`&&Number.isFinite(t.diveBomberReserve)&&(a=Math.max(0,Math.min(200,Math.round(t.diveBomberReserve)))),typeof t.torpBomberReserve==`number`&&Number.isFinite(t.torpBomberReserve)&&(o=Math.max(0,Math.min(200,Math.round(t.torpBomberReserve)))),t.diveBomberReserve===void 0&&t.torpBomberReserve===void 0&&typeof t.totalAircraft==`number`&&Number.isFinite(t.totalAircraft)){let e=Math.max(0,Math.min(250,Math.round(t.totalAircraft)));a=Math.ceil(e*.55),o=Math.max(0,e-a)}n.diveBomberReserve=a,n.torpBomberReserve=o,n.totalAircraft=a+o,typeof t.fighterReserve==`number`&&Number.isFinite(t.fighterReserve)&&(n.fighterReserve=Math.max(0,Math.min(180,Math.round(t.fighterReserve)))),typeof t.squadronSize==`number`&&Number.isFinite(t.squadronSize)&&(n.squadronSize=Math.max(1,Math.min(16,Math.round(t.squadronSize)))),typeof t.launchCooldownSec==`number`&&Number.isFinite(t.launchCooldownSec)&&(n.launchCooldownSec=Math.max(4,Math.min(90,t.launchCooldownSec))),typeof t.strikeRange==`number`&&Number.isFinite(t.strikeRange)&&(n.strikeRange=Math.max(1200,Math.min(1e4,Math.round(t.strikeRange)))),typeof t.planeSpeed==`number`&&Number.isFinite(t.planeSpeed)&&(n.planeSpeed=Math.max(80,Math.min(450,Math.round(t.planeSpeed)))),typeof t.fighterSpeed==`number`&&Number.isFinite(t.fighterSpeed)&&(n.fighterSpeed=Math.max(100,Math.min(520,Math.round(t.fighterSpeed)))),typeof t.bombDamage==`number`&&Number.isFinite(t.bombDamage)&&(n.bombDamage=Math.max(.1,Math.min(3.5,t.bombDamage))),typeof t.torpDamage==`number`&&Number.isFinite(t.torpDamage)&&(n.torpDamage=Math.max(.2,Math.min(5,t.torpDamage))),e.airWing=n}}var zd=[{id:`open_ocean`,name:`纯海大洋 (经典海战)`,subtitle:`无陆地障碍的广阔大洋，纯粹的战列线对轰、鱼雷突击与航母空战舞台`,isAmphibious:!1,islands:[]},{id:`midway`,name:`中途岛海战 (1942 航母大决战)`,subtitle:`太平洋转折点！美军三航母(企业/约克城/大黄蜂)+中途岛东岛机场 vs 日军南云四航母(赤城/加贺/飞龙/苍龙)，4600m超视距海空决战！`,isAmphibious:!1,recommendedStartDistance:4600,recommendedRoster:{teamA:[`enterprise`,`yorktown`,`hornet`,`atlanta`,`helena`,`fletcher`,`fletcher`],teamB:[`akagi`,`kaga`,`hiryu`,`soryu`,`kongo`,`tone`,`yukikaze`]},fleetSpawns:{teamA:{x:-2300,z:-280,heading:.1},teamB:{x:2300,z:-280,heading:Math.PI-.1}},islands:[{id:`midway-eastern`,name:`中途岛·东岛机场`,x:-1150,z:2050,avoidRadius:720,biome:`tropical`,owner:`teamA`,peaks:[{dx:0,dz:0,radiusX:460,radiusZ:340,height:22},{dx:120,dz:60,radiusX:280,radiusZ:240,height:18}],beaches:[],coastalBatteries:[{id:`mw-e-bat1`,label:`中途岛东岛 127mm 岸防炮`,x:-960,z:1920,caliberMm:150,range:2700,reloadTime:7.5,fleet:`teamA`}],airfield:{id:`mw-eastern-af`,label:`中途岛东岛机场 (亨德森跑道)`,x:-1150,z:2050,heading:.55,length:340,aircraftLoadout:[{modelId:`f4f`,count:16},{modelId:`sbd`,count:18},{modelId:`tbf`,count:12}],aircraftReserve:18,torpBomberReserve:12,fighterReserve:16,fleet:`teamA`},fortifications:[{id:`mw-aa-1`,label:`中途岛东岛高炮阵地 #1`,type:`aa_fort`,x:-1020,z:2e3,heading:0,fleet:`teamA`},{id:`mw-aa-2`,label:`中途岛东岛高炮阵地 #2`,type:`aa_fort`,x:-1260,z:2110,heading:0,fleet:`teamA`}],capturePoints:[],initialGarrison:[]},{id:`midway-sand`,name:`中途岛·沙岛要塞`,x:-2020,z:1980,avoidRadius:640,biome:`tropical`,owner:`teamA`,peaks:[{dx:0,dz:0,radiusX:390,radiusZ:310,height:20}],beaches:[],coastalBatteries:[{id:`mw-s-bat1`,label:`中途岛沙岛 150mm 海岸炮`,x:-1860,z:1860,caliberMm:150,range:2800,reloadTime:7.8,fleet:`teamA`}],fortifications:[{id:`mw-aa-3`,label:`中途岛沙岛防空高炮阵地`,type:`aa_fort`,x:-1980,z:1960,heading:0,fleet:`teamA`}],capturePoints:[],initialGarrison:[]}]},{id:`iwo_jima`,name:`硫磺岛战役 (1945 史实示例)`,subtitle:`超大型3D硫磺岛夺岛战！舰炮压制岸防、海军陆战队抢滩，逐点争夺 [A]黑沙滩 [B]折钵山 [C]千鸟机场 [D]元山要塞！`,isAmphibious:!0,amphibiousAttacker:`teamA`,recommendedRoster:{teamA:[`iowa`,`enterprise`,`fletcher`,`fletcher`],teamB:[]},islands:[{id:`iwo-main`,name:`硫磺岛 (折钵山 & 千鸟机场)`,x:1500,z:0,avoidRadius:1480,biome:`volcanic_black`,owner:`teamB`,peaks:[{dx:-420,dz:-960,radiusX:430,radiusZ:430,height:235},{dx:-140,dz:-320,radiusX:640,radiusZ:540,height:52},{dx:140,dz:240,radiusX:880,radiusZ:720,height:64},{dx:360,dz:840,radiusX:680,radiusZ:540,height:128}],beaches:[{x:830,z:-520,inwardX:1060,inwardZ:-440},{x:825,z:-220,inwardX:1120,inwardZ:-200},{x:835,z:90,inwardX:1160,inwardZ:120},{x:920,z:420,inwardX:1260,inwardZ:440}],coastalBatteries:[{id:`iwo-suribachi-1`,label:`折钵山 150mm 岸防炮`,x:1020,z:-900,caliberMm:150,range:3100,reloadTime:7.4},{id:`iwo-suribachi-2`,label:`折钵山 203mm 要塞重炮`,x:1150,z:-780,caliberMm:203,range:3400,reloadTime:9.8},{id:`iwo-beach-1`,label:`黑沙滩 150mm 海岸堡垒`,x:1120,z:-280,caliberMm:150,range:2950,reloadTime:7.6},{id:`iwo-mid-1`,label:`千鸟高地 150mm 岸炮`,x:1340,z:140,caliberMm:150,range:3050,reloadTime:7.8},{id:`iwo-north-1`,label:`元山高地 203mm 岸防重炮`,x:1760,z:740,caliberMm:203,range:3450,reloadTime:9.6}],airfield:{id:`iwo-motoyama-af`,label:`千鸟一号机场`,x:1640,z:220,heading:.22,length:340,aircraftLoadout:[{modelId:`a6m5`,count:14},{modelId:`d4y`,count:14},{modelId:`b6n`,count:8}],aircraftReserve:14,torpBomberReserve:8,fighterReserve:14},fortifications:[{id:`iwo-tr-1`,label:`黑沙滩前沿战壕线 #1`,type:`trench`,x:980,z:-260,heading:.08,length:78},{id:`iwo-tr-2`,label:`黑沙滩前沿战壕线 #2`,type:`trench`,x:1010,z:-100,heading:-.06,length:74},{id:`iwo-pb-1`,label:`黑沙滩机枪暗堡 #1`,type:`pillbox`,x:1030,z:-340,heading:-1.5},{id:`iwo-pb-2`,label:`黑沙滩机枪暗堡 #2`,type:`pillbox`,x:1070,z:-160,heading:-1.5},{id:`iwo-at-1`,label:`黑沙滩 75mm 反坦克碉堡`,type:`at_bunker`,x:1080,z:-220,heading:-1.57},{id:`iwo-aa-1`,label:`折钵山 88mm 高炮防空阵地`,type:`aa_fort`,x:1120,z:-820,heading:0},{id:`iwo-aa-2`,label:`千鸟机场防空高炮阵地`,type:`aa_fort`,x:1560,z:260,heading:0},{id:`iwo-tr-3`,label:`元山主防线战壕群`,type:`trench`,x:1740,z:720,heading:.2,length:82},{id:`iwo-at-2`,label:`千鸟机场反坦克堡垒`,type:`at_bunker`,x:1490,z:160,heading:-1.4}],capturePoints:[{id:`iwo-cp-a`,code:`A`,name:`黑沙滩滩头阵地`,x:1100,z:-220,radius:180},{id:`iwo-cp-b`,code:`B`,name:`折钵山高地要塞`,x:1100,z:-860,radius:190},{id:`iwo-cp-c`,code:`C`,name:`千鸟一号机场`,x:1620,z:220,radius:215},{id:`iwo-cp-d`,code:`D`,name:`元山主防线碉堡群`,x:1840,z:780,radius:200}],initialGarrison:[{type:`tank`,x:1160,z:-260,label:`九七式中战车 #1`},{type:`tank`,x:1440,z:160,label:`九七式中战车 #2`},{type:`tank`,x:1760,z:680,label:`九七式中战车 #3`},{type:`artillery`,x:1180,z:-680,label:`折钵山 120mm 榴弹炮`},{type:`artillery`,x:1740,z:420,label:`元山 150mm 野战重炮`},{type:`infantry`,weapon:`mg`,x:1020,z:-260,label:`黑沙滩九二式重机枪班`},{type:`infantry`,weapon:`grenade`,x:1050,z:-130,label:`黑沙滩手榴弹反击班`},{type:`infantry`,weapon:`mortar`,x:1140,z:-420,label:`滩头 81mm 迫击炮班`},{type:`infantry`,weapon:`mg`,x:1090,z:-830,label:`折钵山坑道机枪班`},{type:`infantry`,weapon:`flamethrower`,x:1150,z:-880,label:`折钵山喷火阻击班`},{type:`infantry`,weapon:`mg`,x:1560,z:190,label:`千鸟机场重机枪连`},{type:`infantry`,weapon:`mortar`,x:1670,z:280,label:`机场迫击炮支援班`},{type:`infantry`,weapon:`grenade`,x:1800,z:750,label:`元山要塞突击步兵班`},{type:`infantry`,weapon:`mg`,x:1870,z:820,label:`元山碉堡重机枪班`}]}]},{id:`archipelago`,name:`太平洋群岛 (海陆岛屿争夺)`,subtitle:`三座大型热带火山岛散布海域，中央航空岛设3处战略据点，兼顾绕岛海战与多点夺岛陆战`,isAmphibious:!0,amphibiousAttacker:`teamA`,recommendedRoster:{teamA:[`enterprise`,`bismarck`,`prinz_eugen`,`fletcher`],teamB:[`akagi`,`yamato`,`fletcher`]},islands:[{id:`arch-center`,name:`中央航空要塞岛`,x:920,z:-80,avoidRadius:1140,biome:`tropical`,owner:`teamB`,peaks:[{dx:0,dz:0,radiusX:740,radiusZ:640,height:86},{dx:290,dz:-280,radiusX:460,radiusZ:420,height:148},{dx:-180,dz:280,radiusX:440,radiusZ:380,height:74}],beaches:[{x:240,z:-120,inwardX:540,inwardZ:-100},{x:320,z:240,inwardX:640,inwardZ:190},{x:360,z:-420,inwardX:660,inwardZ:-320}],coastalBatteries:[{id:`arch-c1`,label:`中央岛 150mm 西岸炮`,x:540,z:-240,caliberMm:150,range:3e3,reloadTime:7.5},{id:`arch-c2`,label:`中央岛 203mm 火山重炮`,x:1180,z:-320,caliberMm:203,range:3350,reloadTime:9.8},{id:`arch-c3`,label:`中央岛 150mm 南岸炮`,x:760,z:260,caliberMm:150,range:2950,reloadTime:7.6}],airfield:{id:`arch-af`,label:`中央岛野战机场`,x:940,z:10,heading:.35,length:310,aircraftLoadout:[{modelId:`a6m2`,count:12},{modelId:`d3a`,count:12},{modelId:`b5n`,count:8}],aircraftReserve:12,torpBomberReserve:8,fighterReserve:12},fortifications:[{id:`arch-tr-1`,label:`西滩防御战壕`,type:`trench`,x:520,z:-80,heading:.1,length:72},{id:`arch-pb-1`,label:`西滩混凝土机枪碉堡`,type:`pillbox`,x:570,z:-150,heading:-1.5},{id:`arch-at-1`,label:`滩头反坦克暗堡`,type:`at_bunker`,x:610,z:20,heading:-1.5},{id:`arch-aa-1`,label:`机场高射炮防空阵地`,type:`aa_fort`,x:960,z:-90,heading:0}],capturePoints:[{id:`arch-cp-a`,code:`A`,name:`西海岸登陆滩头`,x:580,z:-80,radius:175},{id:`arch-cp-b`,code:`B`,name:`中央航空跑道`,x:940,z:10,radius:200},{id:`arch-cp-c`,code:`C`,name:`东火山雷达高地`,x:1180,z:-320,radius:185}],initialGarrison:[{type:`tank`,x:660,z:-90,label:`岛屿守备坦克 #1`},{type:`tank`,x:1020,z:110,label:`岛屿守备坦克 #2`},{type:`artillery`,x:960,z:-220,label:`岛屿野战榴弹炮`},{type:`infantry`,weapon:`mg`,x:550,z:-70,label:`西滩重机枪班`},{type:`infantry`,weapon:`grenade`,x:640,z:120,label:`丛林手榴弹伏击班`},{type:`infantry`,weapon:`mortar`,x:900,z:40,label:`机场迫击炮班`},{type:`infantry`,weapon:`flamethrower`,x:1140,z:-290,label:`火山高地喷火班`}]},{id:`arch-north`,name:`北礁哨所岛`,x:-950,z:2250,avoidRadius:680,biome:`tropical`,owner:`teamA`,peaks:[{dx:0,dz:0,radiusX:460,radiusZ:400,height:110}],beaches:[],coastalBatteries:[{id:`arch-n1`,label:`北礁红方 150mm 岸炮`,x:-860,z:2060,caliberMm:150,range:2950,reloadTime:7.8}],capturePoints:[],initialGarrison:[]},{id:`arch-south`,name:`南礁火山岛`,x:-620,z:-2300,avoidRadius:660,biome:`tropical`,owner:`teamB`,peaks:[{dx:0,dz:0,radiusX:440,radiusZ:390,height:118}],beaches:[],coastalBatteries:[{id:`arch-s1`,label:`南礁蓝方 150mm 岸炮`,x:-580,z:-2100,caliberMm:150,range:2950,reloadTime:7.8}],capturePoints:[],initialGarrison:[]}]},{id:`strait_fortress`,name:`海峡要塞 (岸炮海峡突围)`,subtitle:`双侧大型悬崖要塞扼守海峡，305mm巨型岸炮俯射航道，舰队需压制岸防并登陆占领两岸要塞`,isAmphibious:!0,amphibiousAttacker:`teamA`,recommendedRoster:{teamA:[`bismarck`,`scharnhorst`,`prinz_eugen`,`fletcher`],teamB:[`hood`,`warspite`,`fletcher`]},islands:[{id:`strait-east`,name:`东岸海峡要塞`,x:1180,z:1420,avoidRadius:960,biome:`rocky`,owner:`teamB`,peaks:[{dx:0,dz:0,radiusX:660,radiusZ:560,height:158},{dx:-240,dz:-180,radiusX:390,radiusZ:340,height:62}],beaches:[{x:640,z:1200,inwardX:920,inwardZ:1280},{x:740,z:1560,inwardX:1020,inwardZ:1500}],coastalBatteries:[{id:`st-e1`,label:`东要塞 305mm 巨型岸炮`,x:980,z:1280,caliberMm:305,range:3550,reloadTime:13.2},{id:`st-e2`,label:`东要塞 150mm 岸炮`,x:1240,z:1520,caliberMm:150,range:2950,reloadTime:7.5}],capturePoints:[{id:`st-cp-a`,code:`A`,name:`东岸巨炮要塞核心`,x:1120,z:1360,radius:195}],fortifications:[{id:`st-pb-1`,label:`东岸要塞机枪暗堡`,type:`pillbox`,x:860,z:1270,heading:-1.5},{id:`st-at-1`,label:`东岸反坦克碉堡`,type:`at_bunker`,x:920,z:1360,heading:-1.5},{id:`st-aa-1`,label:`东岸防空高炮阵地`,type:`aa_fort`,x:1180,z:1380,heading:0}],initialGarrison:[{type:`artillery`,x:1180,z:1440,label:`要塞重型榴弹炮`},{type:`tank`,x:960,z:1320,label:`要塞防御坦克`},{type:`infantry`,weapon:`mg`,x:900,z:1260,label:`东岸重机枪堡垒班`},{type:`infantry`,weapon:`mortar`,x:1120,z:1380,label:`东要塞迫击炮班`},{type:`infantry`,weapon:`grenade`,x:1020,z:1470,label:`东要塞手榴弹班`}]},{id:`strait-west`,name:`西岸炮台岛`,x:1080,z:-1460,avoidRadius:900,biome:`rocky`,owner:`teamB`,peaks:[{dx:0,dz:0,radiusX:620,radiusZ:520,height:142},{dx:-200,dz:140,radiusX:350,radiusZ:300,height:55}],beaches:[{x:590,z:-1320,inwardX:880,inwardZ:-1360}],coastalBatteries:[{id:`st-w1`,label:`西炮台 203mm 岸防炮`,x:920,z:-1340,caliberMm:203,range:3300,reloadTime:9.5},{id:`st-w2`,label:`西炮台 150mm 岸炮`,x:1140,z:-1520,caliberMm:150,range:2950,reloadTime:7.8}],capturePoints:[{id:`st-cp-b`,code:`B`,name:`西岸海峡炮台阵地`,x:1040,z:-1420,radius:190}],initialGarrison:[{type:`artillery`,x:1080,z:-1460,label:`西炮台野战炮`},{type:`tank`,x:940,z:-1380,label:`西岸防御坦克`},{type:`infantry`,weapon:`mg`,x:880,z:-1350,label:`西炮台重机枪班`},{type:`infantry`,weapon:`flamethrower`,x:1040,z:-1430,label:`西炮台喷火守军`}]}]},{id:`sandbox`,name:`自定义沙盒地图`,subtitle:`使用沙盒地图编辑器自由设计岛屿、岸防炮、机场机种、夺旗据点、堡垒战壕与舰队出生点！`,isAmphibious:!0,amphibiousAttacker:`teamA`,islands:[]}];function Bd(e){return zd.find(t=>t.id===e)??zd[0]}var Vd=class{oceanMesh;skyMesh;sunDirection=new G(.55,.28,-.78).normalize();oceanUniforms;constructor(e){let t=new K(0x9fb5c8);e.fog=new Pn(t.getHex(),52e-6);let n=new So(0xcbe2f5,1452861,.95);e.add(n);let r=new Lo(0xfff1dc,2.2);r.position.copy(this.sunDirection).multiplyScalar(2500),r.castShadow=!0,r.shadow.mapSize.width=2048,r.shadow.mapSize.height=2048,r.shadow.camera.near=200,r.shadow.camera.far=5500;let i=1600;r.shadow.camera.left=-1600,r.shadow.camera.right=i,r.shadow.camera.top=i,r.shadow.camera.bottom=-1600,r.shadow.bias=-5e-4,e.add(r);let a=new Lo(8038092,.55);a.position.set(-1200,600,1400),e.add(a);let o=new qa(34e3,32,20),s=new to({side:1,depthWrite:!1,uniforms:{uSunDir:{value:this.sunDirection.clone()},uTopColor:{value:new K(2970490)},uMidColor:{value:new K(7246512)},uHorizonColor:{value:t.clone()},uSunColor:{value:new K(0xffeed4)}},vertexShader:`
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,fragmentShader:`
        uniform vec3 uSunDir;
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunColor;
        varying vec3 vWorldPos;

        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 sky = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.22, h));
          sky = mix(sky, uTopColor, smoothstep(0.18, 0.75, h));

          float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
          sky += uSunColor * pow(sunAmt, 14.0) * 0.35;
          sky += uSunColor * smoothstep(0.997, 0.9994, sunAmt) * 1.4;

          // Subtle overcast cloud bands
          float cloud = sin(dir.x * 7.0 + dir.z * 5.0) * cos(dir.z * 9.0 - dir.x * 4.0);
          float cloudMask = smoothstep(0.04, 0.35, h) * (1.0 - smoothstep(0.45, 0.9, h));
          sky = mix(sky, vec3(0.78, 0.84, 0.90), clamp(cloud * 0.5 + 0.5, 0.0, 1.0) * cloudMask * 0.22);

          gl_FragColor = vec4(sky, 1.0);
        }
      `});this.skyMesh=new q(o,s),e.add(this.skyMesh);let c=new Ua(46e3,46e3,220,220);c.rotateX(-Math.PI/2),this.oceanUniforms={uTime:{value:0},uSunDir:{value:this.sunDirection.clone()},uSunColor:{value:new K(0xfff0d6)},uSkyColor:{value:new K(8168130)},uDeepColor:{value:new K(729656)},uShallowColor:{value:new K(1590113)},uFogColor:{value:t.clone()},uFogDensity:{value:52e-6}};let l=new to({uniforms:this.oceanUniforms,vertexShader:`
        uniform float uTime;
        varying vec3 vWorldPos;
        varying float vWaveHeight;

        float wave(vec2 p, float t) {
          float h = 0.0;
          h += sin(p.x * 0.017 + p.y * 0.011 + t * 1.15) * 1.15;
          h += sin(p.x * -0.024 + p.y * 0.019 + t * 1.45) * 0.72;
          h += sin(p.x * 0.009 - p.y * 0.031 + t * 0.92) * 0.55;
          h += cos(p.x * 0.048 + p.y * 0.041 - t * 2.05) * 0.24;
          return h;
        }

        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          float h = wave(wp.xz, uTime);
          wp.y += h;
          vWorldPos = wp.xyz;
          vWaveHeight = h;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform vec3 uSkyColor;
        uniform vec3 uDeepColor;
        uniform vec3 uShallowColor;
        uniform vec3 uFogColor;
        uniform float uFogDensity;

        varying vec3 vWorldPos;
        varying float vWaveHeight;

        vec3 getNormal(vec2 p, float t) {
          float eps = 1.6;
          float hL =
            sin((p.x - eps) * 0.017 + p.y * 0.011 + t * 1.15) * 1.15 +
            sin((p.x - eps) * -0.024 + p.y * 0.019 + t * 1.45) * 0.72 +
            sin((p.x - eps) * 0.009 - p.y * 0.031 + t * 0.92) * 0.55 +
            cos((p.x - eps) * 0.048 + p.y * 0.041 - t * 2.05) * 0.24 +
            sin((p.x - eps) * 0.14 + p.y * 0.11 + t * 2.8) * 0.12;
          float hR =
            sin((p.x + eps) * 0.017 + p.y * 0.011 + t * 1.15) * 1.15 +
            sin((p.x + eps) * -0.024 + p.y * 0.019 + t * 1.45) * 0.72 +
            sin((p.x + eps) * 0.009 - p.y * 0.031 + t * 0.92) * 0.55 +
            cos((p.x + eps) * 0.048 + p.y * 0.041 - t * 2.05) * 0.24 +
            sin((p.x + eps) * 0.14 + p.y * 0.11 + t * 2.8) * 0.12;
          float hD =
            sin(p.x * 0.017 + (p.y - eps) * 0.011 + t * 1.15) * 1.15 +
            sin(p.x * -0.024 + (p.y - eps) * 0.019 + t * 1.45) * 0.72 +
            sin(p.x * 0.009 - (p.y - eps) * 0.031 + t * 0.92) * 0.55 +
            cos(p.x * 0.048 + (p.y - eps) * 0.041 - t * 2.05) * 0.24 +
            sin(p.x * 0.14 + (p.y - eps) * 0.11 + t * 2.8) * 0.12;
          float hU =
            sin(p.x * 0.017 + (p.y + eps) * 0.011 + t * 1.15) * 1.15 +
            sin(p.x * -0.024 + (p.y + eps) * 0.019 + t * 1.45) * 0.72 +
            sin(p.x * 0.009 - (p.y + eps) * 0.031 + t * 0.92) * 0.55 +
            cos(p.x * 0.048 + (p.y + eps) * 0.041 - t * 2.05) * 0.24 +
            sin(p.x * 0.14 + (p.y + eps) * 0.11 + t * 2.8) * 0.12;
          return normalize(vec3(hL - hR, 2.0 * eps, hD - hU));
        }

        void main() {
          vec3 N = getNormal(vWorldPos.xz, uTime);
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 L = normalize(uSunDir);

          float fresnel = pow(1.0 - max(dot(N, V), 0.0), 4.0);
          fresnel = clamp(0.06 + fresnel * 0.85, 0.0, 1.0);

          float heightMix = smoothstep(-1.8, 2.1, vWaveHeight);
          vec3 waterColor = mix(uDeepColor, uShallowColor, heightMix * 0.65);

          float diff = max(dot(N, L), 0.0);
          waterColor *= (0.62 + diff * 0.55);

          vec3 color = mix(waterColor, uSkyColor, fresnel * 0.72);

          // Sun specular glitter
          vec3 H = normalize(L + V);
          float spec = pow(max(dot(N, H), 0.0), 160.0);
          float broadSpec = pow(max(dot(N, H), 0.0), 22.0);
          color += uSunColor * (spec * 1.5 + broadSpec * 0.14);

          // Subtle whitecaps on high crests
          float crest = smoothstep(1.65, 2.45, vWaveHeight + (1.0 - N.y) * 2.2);
          color = mix(color, vec3(0.84, 0.90, 0.95), crest * 0.35);

          // Exponential squared fog matching Three.js FogExp2
          float dist = length(cameraPosition - vWorldPos);
          float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
          color = mix(color, uFogColor, clamp(fogFactor, 0.0, 1.0));

          gl_FragColor = vec4(color, 1.0);
        }
      `});this.oceanMesh=new q(c,l),this.oceanMesh.receiveShadow=!0,e.add(this.oceanMesh)}update(e,t){this.oceanUniforms.uTime.value=e,t&&(this.oceanMesh.position.x=Math.round(t.x/120)*120,this.oceanMesh.position.z=Math.round(t.z/120)*120,this.skyMesh.position.set(t.x,0,t.z))}getWaveHeight(e,t,n){return Math.sin(e*.017+t*.011+n*1.15)*1.15+Math.sin(e*-.024+t*.019+n*1.45)*.72+Math.sin(e*.009-t*.031+n*.92)*.55+Math.cos(e*.048+t*.041-n*2.05)*.24}},Hd=class{scene;root=new En;islands=[];constructor(e){this.scene=e,this.scene.add(this.root)}loadMap(e){this.clear(),this.islands=e.islands;for(let e of this.islands)this.buildIslandMesh(e)}clear(){for(;this.root.children.length>0;){let e=this.root.children.pop();this.root.remove(e)}this.islands=[]}getIslandObstacles(){return this.islands.map(e=>({id:e.id,x:e.x,z:e.z,radius:e.avoidRadius}))}getTerrainHeight(e,t){let n=-22;for(let r of this.islands){let i=e-r.x,a=t-r.z,o=r.avoidRadius*1.45;if(i*i+a*a>o*o)continue;let s=-20;for(let n of r.peaks){let i=e-(r.x+n.dx),a=t-(r.z+n.dz),o=i*i/(n.radiusX*n.radiusX)+a*a/(n.radiusZ*n.radiusZ);if(o<2.6){let e=n.height*Math.exp(-o*1.45);s=Math.max(s,-18+e+(s>-16?Math.min(e,s+18)*.22:0))}}if(s>-8){let n=Math.sin(e*.025+t*.019)*2.2+Math.cos(e*.055-t*.048)*1.1;s+=n*U.clamp((s+8)/25,0,1)}let c=[...r.airfield?[r.airfield]:[],...r.airfields??[]];for(let n of c){let r=e-n.x,i=t-n.z,a=Math.cos(-n.heading),o=Math.sin(-n.heading),c=r*a-i*o,l=r*o+i*a,u=n.length*.62,d=Math.max(Math.abs(c)-62,Math.abs(l)-u);if(d<95){let e=1-U.clamp(d/95,0,1),t=e*e*(3-2*e);s=U.lerp(s,34,t)}}s>n&&(n=s)}return n}isLand(e,t){return this.getTerrainHeight(e,t)>=.2}buildIslandMesh(e){let t=e.avoidRadius*2.45,n=new Ua(t,t,120,120);n.rotateX(-Math.PI/2);let r=n.attributes.position,i=new Float32Array(r.count*3),a=new K;for(let t=0;t<r.count;t++){let n=r.getX(t),o=r.getZ(t),s=e.x+n,c=e.z+o,l=this.getTerrainHeight(s,c);r.setY(t,l),e.biome===`volcanic_black`?l<.8?a.setHex(2040872):l<7.5?a.setHex(3815219):l<32?a.setHex(5393474):l<85?a.setHex(5001787):a.setHex(3947065):e.biome===`tropical`?l<.8?a.setHex(4029306):l<6.5?a.setHex(0xd6c398):l<45?a.setHex(4090677):a.setHex(5529162):l<1.2?a.setHex(5001815):l<10?a.setHex(8156777):l<50?a.setHex(5463623):a.setHex(6185574);let u=Math.sin(s*.13)*Math.cos(c*.11)*.04;i[t*3]=U.clamp(a.r+u,0,1),i[t*3+1]=U.clamp(a.g+u,0,1),i[t*3+2]=U.clamp(a.b+u,0,1)}n.setAttribute(`color`,new mr(i,3)),n.computeVertexNormals();let o=new q(n,new ro({vertexColors:!0,roughness:.92,metalness:.04}));o.position.set(e.x,0,e.z),o.receiveShadow=!0,o.castShadow=!0,this.root.add(o);let s=[...e.airfield?[e.airfield]:[],...e.airfields??[]];for(let e of s)this.buildAirfieldVisual(e)}buildAirfieldVisual(e){let t=new En,n=this.getTerrainHeight(e.x,e.z);t.position.set(e.x,n+.6,e.z),t.rotation.y=e.heading;let r=new q(new J(36,1.2,e.length),new ro({color:4145992,roughness:.9}));r.receiveShadow=!0,t.add(r);let i=new Br({color:0xe2e8f0});for(let n=-e.length*.44;n<=e.length*.44;n+=24){let e=new q(new J(1.8,.2,12),i);e.position.set(0,.68,n),t.add(e)}let a=new ro({color:6054744,roughness:.8}),o=new ro({color:2895926,roughness:.7});for(let e of[-45,35]){let n=new q(new J(24,10,32),a);n.position.set(34,5,e),n.castShadow=!0,t.add(n)}let s=new q(new J(9,18,9),a);s.position.set(32,9,-5),s.castShadow=!0,t.add(s);let c=new q(new J(11,4,11),o);c.position.set(32,18.5,-5),t.add(c),this.root.add(t)}},Ud=null;function Wd(e,t){let n=document.createElement(`canvas`);return n.width=e,n.height=t,[n,n.getContext(`2d`)]}function Gd(e,t,r){let i=new xi(e);return i.wrapS=n,i.wrapT=n,i.repeat.set(t,r),i.colorSpace=Re,i.needsUpdate=!0,i}function Kd(){if(Ud)return Ud;let[e,t]=Wd(512,512);t.fillStyle=`#a8906e`,t.fillRect(0,0,512,512);for(let e=0;e<512;e+=16){let n=148+Math.floor((Math.sin(e*.7)*.5+.5)*26);t.fillStyle=`rgb(${n+12}, ${n-4}, ${n-28})`,t.fillRect(e,0,15,512),t.fillStyle=`rgba(42, 32, 22, 0.55)`,t.fillRect(e+16-1,0,1.5,512);for(let n=e*7%96;n<512;n+=96)t.fillStyle=`rgba(35, 25, 16, 0.45)`,t.fillRect(e,n,16,1.5)}for(let e=0;e<600;e++)t.fillStyle=e%2==0?`rgba(255,255,255,0.03)`:`rgba(30,22,14,0.04)`,t.fillRect(Math.random()*512,Math.random()*512,3,28);let n=Gd(e,5,14),[r,i]=Wd(256,256);i.fillStyle=`#9aa5b0`,i.fillRect(0,0,256,256),i.strokeStyle=`rgba(35, 42, 50, 0.35)`,i.lineWidth=1.5;for(let e=0;e<256;e+=32)i.beginPath(),i.moveTo(e,0),i.lineTo(e,256),i.stroke();for(let e=0;e<256;e+=32)i.beginPath(),i.moveTo(0,e),i.lineTo(256,e),i.stroke();let a=Gd(r,4,12),[o,s]=Wd(512,256);s.fillStyle=`#c8d0d8`,s.fillRect(0,0,512,256);for(let e=0;e<256;e+=32){let t=e%64==0?6:-6;s.fillStyle=`rgb(${198+t}, ${205+t}, ${212+t})`,s.fillRect(0,e,512,31),s.fillStyle=`rgba(40, 48, 58, 0.32)`,s.fillRect(0,e+31,512,1.5)}for(let e=0;e<512;e+=64)s.fillStyle=`rgba(45, 52, 62, 0.24)`,s.fillRect(e,0,1.5,256);for(let e=18;e<512;e+=34)for(let t of[58,108])s.fillStyle=`rgba(18, 24, 30, 0.85)`,s.beginPath(),s.arc(e,t,3.6,0,Math.PI*2),s.fill(),s.strokeStyle=`rgba(235, 242, 248, 0.35)`,s.lineWidth=1,s.stroke();let c=s.createLinearGradient(0,180,0,256);c.addColorStop(0,`rgba(92, 68, 52, 0)`),c.addColorStop(1,`rgba(72, 54, 42, 0.38)`),s.fillStyle=c,s.fillRect(0,180,512,76);let l=Gd(o,4,1),[u,d]=Wd(256,256);d.fillStyle=`#cdd5dd`,d.fillRect(0,0,256,256);for(let e=0;e<256;e+=42){d.fillStyle=`rgba(30, 38, 46, 0.22)`,d.fillRect(0,e,256,2);for(let t=14;t<248;t+=28)d.fillStyle=`rgba(16, 24, 32, 0.78)`,d.fillRect(t,e+12,14,7)}let f=Gd(u,2,2),[p,m]=Wd(256,256);m.fillStyle=`#c4ccd4`,m.fillRect(0,0,256,256),m.strokeStyle=`rgba(32, 38, 45, 0.35)`,m.lineWidth=2,m.strokeRect(8,8,240,240);for(let e=20;e<240;e+=24)m.fillStyle=`rgba(40, 48, 55, 0.45)`,m.fillRect(e,16,4,4),m.fillRect(e,236,4,4);let h=Gd(p,1,1),[g,_]=Wd(256,1024);_.fillStyle=`#4e5d6c`,_.fillRect(0,0,256,1024);for(let e=0;e<256;e+=8)_.fillStyle=e%16==0?`rgba(255,255,255,0.03)`:`rgba(0,0,0,0.05)`,_.fillRect(e,0,7,1024);_.fillStyle=`rgba(240, 245, 250, 0.85)`;for(let e=70;e<960;e+=36)_.fillRect(125,e,6,22);_.fillStyle=`rgba(235, 240, 245, 0.45)`,_.fillRect(12,20,4,984),_.fillRect(240,20,4,984),_.strokeStyle=`rgba(20, 28, 36, 0.75)`,_.lineWidth=4;for(let e of[220,490,750])_.strokeRect(86,e,84,72);_.fillStyle=`rgba(245, 248, 252, 0.9)`,_.font=`bold 58px sans-serif`,_.textAlign=`center`,_.fillText(`6`,128,125);let v=Gd(g,1,1),[y,b]=Wd(256,1024);b.fillStyle=`#b99f77`,b.fillRect(0,0,256,1024);for(let e=0;e<256;e+=8)b.fillStyle=e%16==0?`rgba(255,255,255,0.05)`:`rgba(55,38,18,0.08)`,b.fillRect(e,0,7,1024);b.fillStyle=`rgba(250, 250, 250, 0.85)`;for(let e=190;e<910;e+=38)b.fillRect(125,e,6,24);b.fillStyle=`#c42b2b`,b.beginPath(),b.arc(128,128,44,0,Math.PI*2),b.fill(),b.strokeStyle=`rgba(55, 42, 24, 0.7)`,b.lineWidth=4;for(let e of[250,500,740])b.strokeRect(88,e,80,68);return b.fillStyle=`#c42b2b`,b.fillRect(28,935,200,14),b.fillStyle=`#f8fafc`,b.fillRect(28,955,200,14),Ud={woodDeck:n,steelDeck:a,hullSteel:l,superStructure:f,turretArmor:h,usnFlightDeck:v,ijnFlightDeck:Gd(y,1,1)}}function qd(e,t,n,r,i,a,o=9.5){let s=e/2,c=t/2,l=[[-1,.03,0],[-.95,.28,0],[-.86,.58,0],[-.72,.84,0],[-.52,.97,0],[-.25,1,0],[.05,1,0],[.32,.97,0],[.54,.85,.08],[.72,.62,.24],[.86,.34,.48],[.95,.14,.75],[1,.015,1]],u=[],d=[],f=[];for(let t=0;t<l.length;t++){let[f,p,m]=l[t],h=f*s,g=m*(e>140?2.5:1.3),_=(f+1)*.5;for(let e=0;e<=4;e++){let t=e/4,s=U.lerp(n,r+g,t),l=1+m*i*t,v=U.lerp(a,1,t**.65),y=c*p*v*l,b=h+(f>.7?(f-.7)*o*t:0);u.push(y,s,b),d.push(_,1-t)}for(let e=4;e>=0;e--){let t=e/4,s=U.lerp(n,r+g,t),l=1+m*i*t,v=U.lerp(a,1,t**.65),y=-c*p*v*l,b=h+(f>.7?(f-.7)*o*t:0);u.push(y,s,b),d.push(_,1-t)}}for(let e=0;e<l.length-1;e++){let t=e*10,n=(e+1)*10;for(let e=0;e<10;e++){let r=(e+1)%10,i=t+e,a=n+e,o=n+r,s=t+r;f.push(i,o,a),f.push(i,s,o)}}for(let e=0;e<l.length-1;e++){let t=e*10,n=(e+1)*10,r=t+4,i=t+4+1,a=n+4,o=n+4+1;f.push(r,a,o),f.push(r,o,i)}let p=new kr;return p.setAttribute(`position`,new _r(u,3)),p.setAttribute(`uv`,new _r(d,2)),p.setIndex(f),p.computeVertexNormals(),p}function Jd(e,t,n,r){let i=new na,a=e*.488,o=t*.478;i.moveTo(0,a),i.bezierCurveTo(o*.48,a*.72,o,a*.35,o,0),i.bezierCurveTo(o,-a*.55,o*.72,-a*.88,0,-a),i.bezierCurveTo(-o*.72,-a*.88,-o,-a*.55,-o,0),i.bezierCurveTo(-o,a*.35,-o*.48,a*.72,0,a);let s=new Ga(i,22),c=s.attributes.position,l=new Float32Array(c.count*2);for(let e=0;e<c.count;e++)l[e*2]=c.getX(e)/(o*2)+.5,l[e*2+1]=c.getY(e)/(a*2)+.5;s.setAttribute(`uv`,new mr(l,2)),s.rotateX(-Math.PI/2);let u=new q(s,r);return u.position.y=n,u.receiveShadow=!0,u}function Yd(e,t,n,r){let i=-t.length*.44,a=-t.draft*.78,o=U.clamp(t.length/220,.25,1.15),s=t.category===`BB`||t.category===`BC`?2:1;for(let t=0;t<s;t++){let r=s===2?t===0?-3.4*o:3.4*o:0,c=new q(new J(.65*o,4.4*o,5.2*o),n);c.position.set(r,a+1.2*o,i-3*o),e.add(c)}let c=t.category===`BB`||t.category===`BC`?[-7.2*o,-2.5*o,2.5*o,7.2*o]:[-3.2*o,3.2*o];for(let t of c){let s=new q(new Y(.32*o,.32*o,14*o,6),n);s.rotation.x=Math.PI/2,s.position.set(t,a+.5*o,i+6*o),e.add(s);let c=new En;c.position.set(t,a+.5*o,i-.5*o);let l=new q(new qa(.75*o,8,6),r);c.add(l);for(let e=0;e<3;e++){let t=new q(new J(.2*o,2.6*o,.9*o),r),n=e/3*Math.PI*2;t.position.set(Math.cos(n)*1.3*o,Math.sin(n)*1.3*o,0),t.rotation.z=n+Math.PI/2,t.rotation.y=.45,c.add(t)}e.add(c)}}function Xd(e,t,n){if(t.length<70)return;let r=U.clamp(t.length/220,.4,1.15),i=t.freeboard+.7,a=t.length*.41;for(let o of[-1,1]){let s=new q(new J(.55*r,.25*r,16*r),n);s.position.set(o*2.2*r,i+.35*r,a-5*r),s.rotation.y=o*-.11,e.add(s);let c=new q(new Y(1.1*r,1.3*r,1.4*r,10),n);c.position.set(o*3.1*r,i+.7*r,a-12.5*r),e.add(c);let l=new q(new J(.8*r,3.2*r,2.1*r),n);l.position.set(o*(t.beam*.22),t.freeboard-2.2*r,a+2*r),l.rotation.y=o*.35,e.add(l)}let o=new q(new Y(.12*r,.16*r,6.5*r,6),n);o.position.set(0,i+3.5*r,t.length*.475),e.add(o)}function Q(e,t,n,r,i,a,o,s,c,l,u,d){let f=new En;f.position.set(n,r,i),f.rotation.x=-c;let p=new q(new Y(a*.88,a,o,16),l);if(p.scale.set(.82,1,s),p.position.y=o*.5,p.castShadow=!0,p.receiveShadow=!0,f.add(p),d){let e=new q(new Y(a*.91,a*.93,o*.14,16),d);e.scale.set(.83,1,s*1.01),e.position.y=o*.72,f.add(e)}let m=new q(new Y(a*.9,a*.88,o*.15,16),u);m.scale.set(.83,1,s*1.02),m.position.y=o+o*.06,f.add(m);for(let e of[a*s*.92,-a*s*.92]){let t=new q(new Y(a*.09,a*.09,o*.92,6),u);t.position.set(0,o*.48,e),f.add(t)}e.add(f),t.push(new G(n,r+o*1.15,i-Math.sin(c)*o))}function Zd(e,t,n,r,i,a,o,s){let c=new q(new Y(r*.022,r*.036,r,8),a);c.position.set(0,t+r*.5,n),c.castShadow=!0,e.add(c);for(let o of[-1,1]){let s=new q(new Y(r*.015,r*.022,r*.78,6),a);s.position.set(o*i,t+r*.36,n-i*.85),s.rotation.z=o*.19,s.rotation.x=.17,e.add(s)}let l=new q(new Y(i*.92,i*.72,r*.09,10),a);l.position.set(0,t+r*.68,n),e.add(l);let u=new q(new J(i*2.1,r*.032,r*.032),o);u.position.set(0,t+r*.75,n),e.add(u);let d=new q(new J(i*3.8,.34,.34),o);d.position.set(0,t+r*.84,n),e.add(d);let f=new q(new J(i*2.3,.25,.25),o);if(f.position.set(0,t+r*.93,n),e.add(f),s){let a=new q(new J(i*1.45,r*.08,.45),o);a.position.set(0,t+r*.98,n+.5),e.add(a)}}function Qd(e,t,n,r,i,a,o){for(let s of t)for(let t of[-1,1]){let c=new q(new Ti(.95*i,4.6*i,4,8),a);c.rotation.x=Math.PI/2,c.scale.set(1,1,.72),c.position.set(t*n,r+.9*i,s),e.add(c);let l=new q(new J(1.2*i,.7*i,2.2*i),o);l.position.set(t*n,r+1.45*i,s),e.add(l)}}function $d(e,t,n,r,i,a,o){let s=new En;s.position.set(t,n,r),s.rotation.y=i;let c=new q(new J(1.4,.9,15),a);c.position.y=.45,s.add(c);let l=new q(new Y(.35,.55,7.2,7),o);l.rotation.x=Math.PI/2,l.position.set(0,2.1,0),s.add(l);let u=new q(new J(9.6,.22,1.8),o);u.position.set(0,2.25,.6),s.add(u);let d=new q(new J(3,.18,.9),o);d.position.set(0,2.3,-3.2),s.add(d);let f=new q(new J(.18,1.4,1.1),o);f.position.set(0,2.9,-3.2),s.add(f);for(let e of[-1.2,1.2]){let t=new q(new Y(.24,.24,4.4,6),a);t.rotation.x=Math.PI/2,t.position.set(e,1.25,.4),s.add(t)}e.add(s)}function ef(e,t,n,r){for(let[i,a,o]of t){let t=new q(new Y(.55,.65,3.2,8),n);t.position.set(i,a+1.6,o),e.add(t);let s=new q(new qa(.95,8,6),n);s.position.set(i,a+3.2,o+.3),e.add(s);let c=new q(new Y(.75,.75,.3,8),r);c.rotation.x=Math.PI/2,c.position.set(i,a+3.2,o+.9),e.add(c)}}function tf(e,t,n){let r=e*.5,i=n*.5,a=new na;a.moveTo(-r*.72,i),a.lineTo(r*.72,i),a.lineTo(r,i*.55),a.lineTo(r,-i*.68),a.lineTo(r*.72,-i),a.lineTo(-r*.72,-i),a.lineTo(-r,-i*.68),a.lineTo(-r,i*.55),a.closePath();let o=new Ba(a,{depth:t,bevelEnabled:!0,bevelThickness:t*.14,bevelSize:e*.05,bevelSegments:2});return o.rotateX(-Math.PI/2),o}function nf(e,t,n,r,i,a){let o=new En;o.position.set(e.position[0],e.position[1],e.position[2]),o.rotation.y=e.restYaw;let s=e.turretScale;if(e.category!==`light`&&e.category!==`torpedo`){let e=new q(new Y(5.5*s,5.9*s,3.2*s,16),n);e.position.y=-1.6*s,e.castShadow=!0,e.receiveShadow=!0,o.add(e)}if(e.category===`torpedo`){let e=new q(new Y(3*s,3.5*s,1.3*s,10),n);e.position.y=.65*s,o.add(e);let t=new q(new J(5.5*s,2.2*s,2.4*s),n);t.position.set(0,1.6*s,-.8*s),o.add(t)}else if(e.category===`main`){let i=(e.barrels>=3?12.8:t===`bismarck`?10.8:10)*s,a=4*s,c=(t===`bismarck`||t===`yamato`?13:12)*s,l=new q(tf(i,a,c),n);l.position.set(0,.2*s,-.7*s),l.castShadow=!0,l.receiveShadow=!0,o.add(l);let u=new q(new J(i*.78,.38*s,c*.78),r);u.position.set(0,a+.55*s,-.7*s),o.add(u);for(let e of[-i*.26,i*.26]){let t=new q(new J(1.1*s,.85*s,1.5*s),n);t.position.set(e,a+.7*s,c*.15),o.add(t)}if(e.caliberMm>=280){let e=new q(new J(i+2.8*s,+s,1.2*s),n);e.position.set(0,a*.72,-3.4*s),o.add(e)}}else if(e.category===`secondary`){let e=new q(tf(6.8*s,3.4*s,7.8*s),n);e.position.set(0,.1*s,-.4*s),e.castShadow=!0,o.add(e)}else{let e=new q(new Y(3.6*s,4.1*s,2.4*s,10),n);e.position.y=1.2*s,e.castShadow=!0,o.add(e)}let c=new En,l=e.category===`main`?2.4*s:e.category===`torpedo`?1.5*s:2*s,u=e.category===`main`?4.4*s:e.category===`torpedo`?0:2.2*s;c.position.set(0,l,u),o.add(c);let d=[],f=[],p=e.category===`torpedo`?.34:e.category===`main`?Math.max(.18,.52*s):e.category===`secondary`?.24:.13,m=e.category===`torpedo`?.92:e.category===`main`?2.75*s:e.category===`secondary`?1.3:.48;for(let t=0;t<e.barrels;t++){let n=(t-(e.barrels-1)/2)*m,r=new En;if(r.position.set(n,0,0),e.category===`torpedo`){let t=new Y(p,p,e.barrelLength,8);t.rotateX(Math.PI/2);let n=new q(t,i);n.position.z=e.barrelLength*.4,r.add(n)}else{if(e.category===`main`||e.category===`secondary`){let e=new q(new qa(p*2,8,6),a);e.scale.set(1,1,1.55),e.position.z=.5*s,r.add(e)}let t=e.barrelLength*.42,n=e.barrelLength*.58,o=new Y(p*1.05,p*1.32,t,10);o.rotateX(Math.PI/2);let c=new q(o,i);c.position.z=t*.5,c.castShadow=!0,r.add(c);let l=new Y(p*.7,p*.98,n,10);l.rotateX(Math.PI/2);let u=new q(l,i);u.position.z=t+n*.5,u.castShadow=!0,r.add(u);let d=new Y(p*.85,p*.85,p*1.4,8);d.rotateX(Math.PI/2);let f=new q(d,i);f.position.z=e.barrelLength-p*.7,r.add(f)}let o=new Tn;o.position.set(0,0,e.barrelLength+.4),r.add(o),c.add(r),d.push(r),f.push(o)}return{spec:e,yawGroup:o,pitchGroup:c,barrelMeshes:d,barrelTips:f,currentYaw:e.restYaw,currentPitch:.06,reloadTimer:Math.random()*2,recoilOffset:0,integrity:1,jammedTimer:0,destroyed:!1,ammoLost:!1,inRange:!1,inArc:!1,aimed:!1}}function rf(e,t,n){let r=[];for(let t=0;t<96;t++){let n=t/96*Math.PI*2;r.push(new G(Math.cos(n)*e,1.5,Math.sin(n)*e))}return new yi(new kr().setFromPoints(r),new li({color:t,transparent:!0,opacity:n}))}function af(e){let t=new En,n=new En;t.add(n);let r=Kd(),i=e.classId,a=e.fleet===`teamA`,o=e.era===`WWI`,s=i===`emden`?0xd6d1c2:i===`dreadnought`||i===`warspite`||i===`hood`||i===`kgv`||i===`illustrious`?5530224:i===`derfflinger`||i===`v25`?8095118:i===`yamato`||i===`kaga`||i===`hiryu`||i===`soryu`||i===`shokaku`||i===`tone`||i===`mogami`||i===`yukikaze`?6055536:i===`iowa`||i===`yorktown`||i===`hornet`||i===`essex`||i===`atlanta`||i===`enterprise`?5335168:i===`s100`?0x9aa4ac:6845310,c=i===`emden`?0xe8d7a8:o?8818841:i===`yamato`?7306118:i===`iowa`?7308700:8556185,l=new ro({color:s,map:r.hullSteel,roughness:.72,metalness:.28}),u=new ro({color:c,map:r.superStructure,roughness:.74,metalness:.22}),d=new ro({color:c,map:r.turretArmor,roughness:.65,metalness:.34}),f=new ro({color:2501683,roughness:.62,metalness:.48}),p=new ro({color:7480096,roughness:.8,metalness:.16}),m=new ro({color:0xc89643,roughness:.35,metalness:.82}),h=new ro({color:a?9714732:2843284,roughness:.68,metalness:.24}),g=new ro({color:3028285,roughness:.42,metalness:.72}),_=new ro({color:0xc2bcb0,roughness:.92,metalness:.02}),v=new ro({color:0xd8d3c8,roughness:.78,metalness:.08}),y=new ro({color:0x9fb2c2,roughness:.55,metalness:.35}),b=e.category!==`DD`&&e.category!==`TB`,x=new ro({color:b?0xd2be9e:6845310,map:b?r.woodDeck:r.steelDeck,roughness:b?.86:.72,metalness:b?.06:.25}),S=o?.06:i===`bismarck`||i===`scharnhorst`?.18:.24,C=o?i===`emden`?-4:2.5:10.5,w=new q(qd(e.length,e.beam,-.8,e.freeboard,S,.92,C),l);w.castShadow=!0,w.receiveShadow=!0,n.add(w);let T=new q(qd(e.length*.97,e.beam*.95,-e.draft,-.5,.04,.58,C*.3),p);n.add(T);let E=new q(qd(e.length*.99,e.beam*.992,-1,1.25,.06,.96,C*.45),f);n.add(E);let D=Jd(e.length,e.beam,e.freeboard+.16,x);n.add(D),Yd(n,e,f,m),Xd(n,e,f);let O=[l,u,d,f,p,h,x,v,y],k=[],A=e.freeboard;if(i===`dreadnought`){let e=new q(new J(11.2,3.6,54),u);e.position.set(0,A+1.8,0),e.castShadow=!0,n.add(e);let t=new q(new J(9.6,8.2,11),u);t.position.set(0,A+6.4,29),t.castShadow=!0,n.add(t);let r=new q(new J(16,1.6,4.2),u);r.position.set(0,A+9.4,30),n.add(r),Q(n,k,0,A+3.4,19,3.1,15.5,1.35,.04,u,f),Zd(n,A+3.6,11,29,3.3,u,f,!1),Q(n,k,0,A+3.4,-4,3.1,15.2,1.35,.04,u,f);let i=new q(new Y(.32,.62,23,8),f);i.position.set(0,A+15,-15),n.add(i),ef(n,[[-5.2,A+3.5,14],[5.2,A+3.5,14],[-5.2,A+3.5,-10],[5.2,A+3.5,-10]],u,f),Qd(n,[4,-14],7.4,A+3.5,.9,v,f)}else if(i===`derfflinger`){let e=new q(new J(24.5,4.2,70),l);e.position.set(0,A+1.2,-2),e.castShadow=!0,n.add(e);let t=new q(new J(14.5,4,62),u);t.position.set(0,A+5,-2),n.add(t);let r=new q(new Y(3.8,4.2,8.8,12),u);r.position.set(0,A+10.2,21),r.castShadow=!0,n.add(r);let i=new q(new J(18.5,1.8,5.4),u);i.position.set(0,A+12.2,23),n.add(i),Zd(n,A+6.5,14,32,3.6,u,f,!1),Q(n,k,0,A+6.5,2,3.9,15.8,1.4,.05,u,f),Q(n,k,0,A+6.5,-19,3.9,15.2,1.4,.05,u,f);let a=new q(new J(9.5,6.2,11),u);a.position.set(0,A+9.2,-26),n.add(a);let o=new q(new Y(.35,.65,26,8),f);o.position.set(0,A+21,-28),n.add(o),ef(n,[[-6.5,A+6.5,-8],[6.5,A+6.5,-8]],u,f),Qd(n,[-7,-14],9.2,A+6.5,1,v,f)}else if(i===`warspite`){let e=new q(new J(23.6,4.2,64),l);e.position.set(0,A+1.2,0),n.add(e);let t=new q(new J(14,4.2,56),u);t.position.set(0,A+5.2,-2),t.castShadow=!0,n.add(t);let r=new q(new J(12.2,9.8,15),u);r.position.set(0,A+10.6,18),r.castShadow=!0,n.add(r);let i=new q(new J(19,1.9,5.2),u);i.position.set(0,A+13.6,20),n.add(i),Zd(n,A+7,12,33,3.8,u,f,!1),Q(n,k,0,A+6.8,-1,3.7,15.8,1.35,.05,u,f),Q(n,k,0,A+6.8,-17,3.6,15.2,1.35,.05,u,f);let a=new q(new Y(.36,.65,25,8),f);a.position.set(0,A+19,-27),n.add(a),ef(n,[[-6,A+6.8,-9],[6,A+6.8,-9]],u,f),Qd(n,[3,-10],8.6,A+6.8,1,v,f)}else if(i===`emden`){let e=new q(new J(7.2,5.2,10),u);e.position.set(0,A+2.6,24),e.castShadow=!0,n.add(e);let t=new q(new J(11.2,1.2,3.2),u);t.position.set(0,A+4.8,25),n.add(t);for(let e of[29,-29]){let t=new q(new Y(.22,.42,24,6),u);t.position.set(0,A+12,e),n.add(t);let r=new q(new Y(1.1,.85,1.2,8),u);r.position.set(0,A+16,e),n.add(r);let i=new q(new J(9.5,.22,.22),f);i.position.set(0,A+18.5,e),n.add(i)}for(let e of[11,-2,-15])Q(n,k,0,A+1.2,e,1.9,13.5,1.15,.04,u,f);ef(n,[[-3.4,A+1.2,4],[3.4,A+1.2,4],[-3.4,A+1.2,-9],[3.4,A+1.2,-9]],u,f),Qd(n,[4,-10],4.8,A+1.4,.65,v,f)}else if(i===`v25`){let e=new q(new J(7,1.4,24),l);e.position.set(0,A+.6,26),n.add(e);let t=new q(new J(5.2,3.8,7.5),u);t.position.set(0,A+2.8,15),n.add(t);let r=new q(new Y(.16,.3,13,6),f);r.position.set(0,A+9.5,13),n.add(r),Q(n,k,0,A+1,2,1.35,7.8,1.15,.06,u,f),Q(n,k,0,A+1,-10,1.35,7.5,1.15,.06,u,f)}else if(i===`bismarck`){let t=new ro({color:3357250,roughness:.78,metalness:.22});O.push(t);for(let r of[-38,12,54]){let i=new q(new J(e.beam*.945,6.4,13),t);i.position.set(0,5,r),n.add(i)}let r=new q(new J(20.5,5.2,74),u);r.position.set(0,A+2.6,-2),r.castShadow=!0,r.receiveShadow=!0,n.add(r);let i=new q(new J(15.5,8.8,24),u);i.position.set(0,A+9.2,22),i.castShadow=!0,n.add(i);let a=new q(new J(22.6,2.2,7.5),u);a.position.set(0,A+11.8,25),n.add(a);let o=new q(new Y(3.6,5.2,13.5,10),u);o.position.set(0,A+19.5,21),o.castShadow=!0,n.add(o);let s=new q(new Y(3.2,3.2,3,12),f);s.position.set(0,A+27.2,21),n.add(s);let c=new q(new J(10.8,1.1,1.1),f);c.position.set(0,A+27.6,21),n.add(c);let l=new q(new J(4.8,2.2,.45),f);l.position.set(0,A+29.5,22.4),n.add(l);let d=new q(new Y(.45,.85,17,8),f);d.position.set(0,A+34.5,19),n.add(d);let p=new q(new J(15,.35,.35),f);p.position.set(0,A+37,19),n.add(p),Q(n,k,0,A+5,-3,5.2,16.5,1.45,.09,u,f);let m=new q(new J(12.5,9,18),u);m.position.set(0,A+9.2,-26),m.castShadow=!0,n.add(m);let h=new q(new Y(.4,.75,22,8),f);h.position.set(0,A+23,-28),h.rotation.x=-.08,n.add(h),$d(n,0,A+5.2,-14,Math.PI/2,f,y);for(let e of[-1,1]){let t=new q(new J(.95,12.2,.95),f);t.position.set(e*12.2,A+9.8,-14),t.rotation.z=e*-.25,n.add(t)}Qd(n,[7,-4],11.4,A+5.2,1.15,v,f)}else if(i===`hood`){let e=new q(new J(18,4.4,82),u);e.position.set(0,A+2.2,-3),e.castShadow=!0,n.add(e);let t=new q(new J(13.8,10.5,20),u);t.position.set(0,A+9.4,28),t.castShadow=!0,n.add(t);let r=new q(new J(21,2,6.2),u);r.position.set(0,A+13,31),n.add(r),Zd(n,A+11,25,34,4.2,u,f,!0),Q(n,k,0,A+4.4,7,4.3,15.8,1.28,.05,u,f),Q(n,k,0,A+4.4,-14,4.3,15.8,1.28,.05,u,f);let i=new q(new J(11,7.2,14),u);i.position.set(0,A+7.8,-32),i.castShadow=!0,n.add(i);let a=new q(new Y(.4,.75,25,8),f);a.position.set(0,A+23,-35),a.rotation.x=-.06,n.add(a),Qd(n,[15,-3,-24],10.4,A+4.5,1.1,v,f)}else if(i===`yamato`){let e=new q(new J(22,5.4,72),u);e.position.set(0,A+2.7,-4),e.castShadow=!0,n.add(e);let t=new q(new J(15.5,9,18),u);t.position.set(0,A+9.5,11),t.castShadow=!0,n.add(t);let r=new q(new J(12,11,13.5),u);r.position.set(0,A+19.5,11),r.castShadow=!0,n.add(r);let i=new q(new Y(3.6,4.8,9.5,10),u);i.position.set(0,A+29.2,11),n.add(i);let a=new q(new J(16.5,1.5,1.5),f);a.position.set(0,A+34.4,11),n.add(a);let o=new q(new J(5.5,2.4,.5),f);o.position.set(0,A+37,11),n.add(o),Q(n,k,0,A+5.2,-10,5.8,17.5,1.5,.22,u,f);let s=new q(new Y(.45,.85,26,8),f);s.position.set(0,A+22,-26),s.rotation.x=-.16,n.add(s),$d(n,8.5,A+.5,-102,.35,f,y),$d(n,-8.5,A+.5,-102,-.35,f,y);let c=new q(new J(1.1,14,1.1),f);c.position.set(0,A+7,-112),c.rotation.x=-.35,n.add(c)}else if(i===`iowa`){let e=new q(new J(19.2,5,86),u);e.position.set(0,A+2.5,-2),e.castShadow=!0,n.add(e);let t=new q(new J(13.8,16,18),u);t.position.set(0,A+12.5,24),t.castShadow=!0,n.add(t);let r=new q(new J(20,2,5.8),u);r.position.set(0,A+16.5,26),n.add(r);let i=new q(new Y(3.2,4.2,11,10),f);i.position.set(0,A+25.5,24),n.add(i);let a=new q(new Y(.4,.75,19,8),f);a.position.set(0,A+36.5,22),n.add(a);let o=new q(new J(5.2,3.2,.45),f);o.position.set(0,A+42.5,22),n.add(o),Q(n,k,0,A+5,6,4.4,16.5,1.35,.14,u,f),Q(n,k,0,A+5,-22,4.4,16.5,1.35,.14,u,f),$d(n,7.5,A+.5,-108,.4,f,y),$d(n,-7.5,A+.5,-108,-.4,f,y),Qd(n,[-6],10.6,A+5,1.05,v,f)}else if(i===`scharnhorst`){let e=new q(new J(17.5,4.8,72),u);e.position.set(0,A+2.4,-2),e.castShadow=!0,n.add(e);let t=new q(new J(13.2,9.2,20),u);t.position.set(0,A+9.2,22),t.castShadow=!0,n.add(t);let r=new q(new Y(3.2,4.5,12.5,10),u);r.position.set(0,A+19.2,21),n.add(r);let i=new q(new J(9.8,1,1),f);i.position.set(0,A+26.2,21),n.add(i);let a=new q(new J(4.4,2,.45),f);a.position.set(0,A+28,22),n.add(a),Q(n,k,0,A+4.8,-3,4.5,16,1.45,.12,u,f);let o=new q(new J(10.5,8.2,16),u);o.position.set(0,A+8.6,-26),n.add(o);let s=new q(new Y(.38,.72,22,8),f);s.position.set(0,A+21.5,-28),s.rotation.x=-.1,n.add(s),$d(n,0,A+4.8,-14,Math.PI/2,f,y),Qd(n,[7,-4],10,A+4.8,1.05,v,f)}else if(i===`prinz_eugen`){let e=new q(new J(12.8,4,62),u);e.position.set(0,A+2,-2),e.castShadow=!0,n.add(e);let t=new q(new J(10.5,11,16),u);t.position.set(0,A+9.2,20),t.castShadow=!0,n.add(t);let r=new q(new J(7.8,.85,.85),f);r.position.set(0,A+15.6,20),n.add(r);let i=new q(new Y(.35,.65,22,8),f);i.position.set(0,A+22,18),n.add(i),Q(n,k,0,A+4,-3,3.6,13.5,1.4,.1,u,f),$d(n,0,A+4,-15,Math.PI/2,f,y),Qd(n,[6,-6],7.4,A+4,.85,v,f)}else if(i===`fletcher`){let e=new q(new J(7.2,6.2,12),u);e.position.set(0,A+3.1,14),e.castShadow=!0,n.add(e);let t=new q(new J(3.2,2.2,3.5),f);t.position.set(0,A+7.2,15),n.add(t);let r=new q(new Y(.22,.4,15,6),f);r.position.set(0,A+13,12),n.add(r);let i=new q(new J(2.6,1.6,.3),f);i.position.set(0,A+19.5,12),n.add(i),Q(n,k,0,A+1,2,1.9,8.6,1.15,.06,u,f),Q(n,k,0,A+1,-13,1.9,8.2,1.15,.06,u,f)}else if(i===`shimakaze`){let e=new q(new J(6.4,6.4,11.5),u);e.position.set(0,A+3.2,24),e.castShadow=!0,n.add(e);let t=new q(new Y(.22,.42,14,6),f);t.position.set(0,A+13,22),n.add(t),Q(n,k,0,A+1.2,16,1.8,8.8,1.35,.16,u,f),Q(n,k,0,A+1.2,-10,1.7,8.2,1.25,.16,u,f)}else if(i===`helena`){let e=new q(new J(11.6,3.8,56),u);e.position.set(0,A+1.9,-4),n.add(e);let t=new q(new J(9.6,10.5,14),u);t.position.set(0,A+8.8,14),t.castShadow=!0,n.add(t);let r=new q(new Y(.32,.58,20,8),f);r.position.set(0,A+21,12),n.add(r),Q(n,k,0,A+3.8,1,3,12.5,1.25,.12,u,f),Q(n,k,0,A+3.8,-18,2.9,12,1.25,.12,u,f)}else if(i===`richelieu`){let e=new q(new J(18.5,5.2,68),u);e.position.set(0,A+2.6,-12),n.add(e);let t=new q(new J(13,22,16),u);t.position.set(0,A+15.5,6),t.castShadow=!0,n.add(t);let r=new q(new J(11.5,1.1,1.1),f);r.position.set(0,A+27.5,6),n.add(r),Q(n,k,0,A+5.2,-18,4.6,17.5,1.45,.22,u,f)}else if(i===`vittorio_veneto`){let e=new q(new J(18,4.8,76),u);e.position.set(0,A+2.4,-4),n.add(e);let t=new q(new Y(5.2,6.8,20,12),u);t.position.set(0,A+14.2,18),t.castShadow=!0,n.add(t);let r=new q(new J(10.8,1,1),f);r.position.set(0,A+25,18),n.add(r),Q(n,k,0,A+4.8,-2,4.2,15.5,1.35,.14,u,f),Q(n,k,0,A+4.8,-24,4,14.5,1.3,.14,u,f)}else if(i===`kongo`){let e=new q(new J(16.8,4.6,74),u);e.position.set(0,A+2.3,-2),n.add(e);for(let e=0;e<5;e++){let t=new q(new J(13.5-e*1.6,4.2,14-e*1.4),u);t.position.set(0,A+6.5+e*4.4,22-e*.4),t.castShadow=!0,n.add(t)}let t=new q(new J(10.5,1,1),f);t.position.set(0,A+29,20),n.add(t),Q(n,k,0,A+4.6,2,4.1,16.5,1.35,.12,u,f),Q(n,k,0,A+4.6,-18,4,15.5,1.3,.12,u,f)}else if(i===`iron_duke`){let e=new q(new J(15.2,4,62),u);e.position.set(0,A+2,2),n.add(e);let t=new q(new J(10.8,9.2,13),u);t.position.set(0,A+8.4,22),n.add(t);let r=new q(new Y(.45,.85,22,8),f);r.position.set(0,A+21.5,19),n.add(r);let i=new q(new J(4.8,2.2,3.8),u);i.position.set(0,A+26.5,19),n.add(i),Q(n,k,0,A+4,10,3.8,15,1.3,.04,u,f),Q(n,k,0,A+4,-18,3.8,14.5,1.3,.04,u,f)}else if(i===`s100`){let e=new q(new J(3.8,2.2,9.5),u);e.position.set(0,A+1.1,1.5),e.castShadow=!0,n.add(e);let t=new q(new qa(1.8,10,8),u);t.scale.set(1,.65,1.4),t.position.set(0,A+2.2,4.2),n.add(t);let r=new q(new Y(.12,.18,6.5,6),f);r.position.set(0,A+4.8,.5),n.add(r),k.push(new G(0,A+1.5,-14))}else if(i===`kgv`){let e=new q(new J(17.8,5,66),u);e.position.set(0,A+2.5,-2),e.castShadow=!0,n.add(e);let t=new q(new J(14,15.5,16),u);t.position.set(0,A+12.2,22),t.castShadow=!0,n.add(t);let r=new q(new J(8.5,4.2,8.5),f);r.position.set(0,A+22,22),n.add(r);let i=new q(new Y(.42,.72,18,8),f);i.position.set(0,A+32,20),n.add(i);let a=new q(new J(4.5,2.2,.45),f);a.position.set(0,A+37.5,20),n.add(a),Q(n,k,0,A+5,4,4.2,15.5,1.3,.03,u,f),Q(n,k,0,A+5,-24,4,15,1.25,.03,u,f),$d(n,0,A+5,-10,Math.PI/2,f,y)}else if(i===`atlanta`){let e=new q(new J(9.6,3.6,48),u);e.position.set(0,A+1.8,0),n.add(e);let t=new q(new J(8.4,9.6,12),u);t.position.set(0,A+8,16),t.castShadow=!0,n.add(t);let r=new q(new J(3.8,2.6,4),f);r.position.set(0,A+14,17),n.add(r);let i=new q(new J(3.6,2.4,3.8),f);i.position.set(0,A+9.2,-16),n.add(i);let a=new q(new Y(.26,.48,18,8),f);a.position.set(0,A+20,13),n.add(a),Q(n,k,0,A+3.6,4,2.5,11.2,1.15,.05,u,f),Q(n,k,0,A+3.6,-12,2.4,10.6,1.15,.05,u,f)}else if(i===`tone`){let e=new q(new J(11.8,3.8,44),u);e.position.set(0,A+1.9,-12),n.add(e);let t=new q(new J(9.4,12.8,12),u);t.position.set(0,A+10,2),t.castShadow=!0,n.add(t);let r=new q(new Y(.32,.56,20,8),f);r.position.set(0,A+22,-2),n.add(r),Q(n,k,0,A+3.8,-14,3.9,14.5,1.45,.22,u,f),$d(n,5.2,A+.6,-58,.28,f,y),$d(n,-5.2,A+.6,-58,-.28,f,y)}else if(i===`mogami`){let e=new q(new J(12.2,3.8,52),u);e.position.set(0,A+1.9,-4),n.add(e);let t=new q(new J(9.6,12.2,13),u);t.position.set(0,A+9.6,16),t.castShadow=!0,n.add(t);let r=new q(new Y(.32,.56,20,8),f);r.position.set(0,A+21.5,12),n.add(r),Q(n,k,0,A+3.8,-2,3.8,14.2,1.45,.22,u,f),$d(n,6.2,A+3.8,-24,.35,f,y),$d(n,-6.2,A+3.8,-24,-.35,f,y)}else if(i===`yukikaze`){let e=new q(new J(6,5.8,10.5),u);e.position.set(0,A+2.9,20),e.castShadow=!0,n.add(e);let t=new q(new Y(.2,.38,13,6),f);t.position.set(0,A+12.2,18),n.add(t),Q(n,k,0,A+1,10,1.7,8.2,1.3,.16,u,f),Q(n,k,0,A+1,-10,1.6,7.8,1.2,.16,u,f)}else if(e.category===`CV`){let t=e.nation===`美国`||e.nation===`英国`,a=i===`akagi`||i===`hiryu`,o=i===`essex`?33.4:i===`hiryu`||i===`soryu`?26.8:i===`shokaku`?29.6:i===`illustrious`?29:t?31:31.2,s=e.length*.96,c=A+1.6,d=new q(new J(e.beam*.8,6.4,e.length*.78),l);d.position.set(0,A-1.6,-2),d.castShadow=!0,n.add(d);let p=new ro({color:0xffffff,map:t?r.usnFlightDeck:r.ijnFlightDeck,roughness:.82,metalness:.1});O.push(p);let m=new q(new J(o,1.1,s),f);m.position.set(0,c-.55,0),m.castShadow=!0,m.receiveShadow=!0,n.add(m);let h=new Ua(o*.98,s*.99);h.rotateX(-Math.PI/2);let g=new q(h,p);g.position.set(0,c+.05,0),g.receiveShadow=!0,n.add(g);for(let e of[s*.41,-s*.42])for(let t of[-o*.34,o*.34]){let r=new q(new Y(.65,.85,6.5,6),f);r.position.set(t,c-3.6,e),n.add(r)}if(t){let e=o*.43,t=new q(new J(5.6,12,i===`essex`?38:34),u);t.position.set(e,c+6,12),t.castShadow=!0,n.add(t);let r=new q(new J(6.4,5.2,13),u);r.position.set(e,c+14.5,22),n.add(r),Q(n,k,e,c+11.5,4,3,11.5,1.8,.05,u,f);let a=new q(new Y(.32,.65,22,8),f);a.position.set(e,c+25,21),n.add(a);let s=new q(new J(5.2,3,.45),f);s.position.set(e,c+32.5,21.5),n.add(s)}else{let e=(a?-1:1)*o*.43,t=i===`hiryu`?4:i===`kaga`?28:22,r=new q(new J(4.6,10.8,22),u);r.position.set(e,c+5.4,t),r.castShadow=!0,n.add(r);let s=new q(new J(5.2,4.2,9.5),u);s.position.set(e,c+12.8,t+4),n.add(s);let l=new q(new Y(.28,.55,17,6),f);l.position.set(e,c+20.5,t-4),n.add(l);let d=new q(new Y(2.6,3.4,17,12),f);d.rotation.z=Math.PI/2+.32,d.position.set(o*.55,c-3.6,i===`kaga`?-8:2),n.add(d),k.push(new G(o*.84,c-5.2,i===`kaga`?-8:2))}let _=new ro({color:t?4943505:5665621,roughness:.5,metalness:.35});O.push(_);for(let e=0;e<4;e++){let t=e%2==0?-6.5:6.5,r=-s*.24-Math.floor(e/2)*16,i=new En;i.position.set(t,c+1.1,r);let a=new q(new Y(.35,.55,7.6,6),_);a.rotation.x=Math.PI/2,i.add(a);let o=new q(new J(10.2,.24,2),_);o.position.set(0,.1,.8),i.add(o);let l=new q(new J(3.4,.2,.9),_);l.position.set(0,.15,-3.4),i.add(l),n.add(i)}}let j=U.clamp(e.length/220,.4,1),ee=new q(new Y(.16*j,.16*j,9.5*j,6),f);ee.position.set(0,A+4.5*j,-e.length*.47),n.add(ee);let M=new q(new Ua(5.5*j,3.2*j),new Br({color:a?0xff6b4a:3718648,side:2}));M.position.set(0,A+8*j,-e.length*.47-2.8*j),M.rotation.y=Math.PI/2,n.add(M);let te=e.turrets.map(t=>{let r=nf(t,e.classId,d,h,g,_);return n.add(r.yawGroup),r}),N=[new G(0,A+2.5,e.length*.28),new G(0,A+8,6),new G(0,A+12.5,-18),new G(0,A+2.5,-e.length*.3)],P=new En,ne=[],re=(e,t,n,r,i)=>{if(e<=0)return;let a=rf(e,t,n);P.add(a),ne.push({line:a,radius:e,weaponLabel:r,detail:i,baseOpacity:n,baseColor:t})},F=e.turrets.find(e=>e.category===`main`),ie=e.turrets.find(e=>e.category===`secondary`),ae=e.turrets.find(e=>e.category===`light`),oe=e.turrets.find(e=>e.category===`torpedo`),I=null;for(let t of e.turrets)t.aaRange&&(!I||t.aaRange>(I.aaRange??0))&&(I=t);let se=e=>e===`vt_proximity`?`VT无线电近炸引信`:e===`timed`?`火控定时引信`:`碰炸曳光引信`,ce=new K(e.accentColor).getHex();if(F&&re(F.maxRange,ce,.24,`主炮 ${F.caliberMm}mm`,`${F.shellType} 弹 · 对海射程 ${F.maxRange} m`),e.airWing&&re(e.airWing.strikeRange,ce,.22,`舰载航空联队`,`${e.airWing.diveBomberName} / ${e.airWing.torpBomberName} · 打击半径 ${e.airWing.strikeRange} m`),ie){let e=ie.aaFuze?` · 兼防空(${se(ie.aaFuze)})`:``;re(ie.maxRange,0xfbbf24,.34,`副炮 ${ie.caliberMm}mm`,`对海射程 ${ie.maxRange} m${e}`)}if(ae){let e=ae.aaFuze?` · 防空(${se(ae.aaFuze)})`:``;re(ae.maxRange,4906624,.36,`近防炮 ${ae.caliberMm}mm`,`对海射程 ${ae.maxRange} m${e}`)}if(oe&&re(oe.maxRange,2282478,.44,`${oe.caliberMm}mm 鱼雷发射管`,`水下直航射程 ${oe.maxRange} m`),I&&I.aaRange){let e=I.aaCeiling?` · 射高 ${I.aaCeiling} m`:``;re(I.aaRange,0xc084fc,.34,`对空防空圈 (${I.caliberMm}mm)`,`${se(I.aaFuze)} · 防空半径 ${I.aaRange} m${e}`)}P.visible=!1,t.add(P);let le=new En;return le.visible=!1,n.add(le),{root:t,hullGroup:n,turrets:te,funnelTips:k,fireAnchorPositions:N,rangeRingsGroup:P,rangeRings:ne,exteriorMaterials:O,xrayGroup:le}}var of=92;function sf(e){of=Math.max(10,e)}function cf(e,t,n,r){let i=Math.cos(t)*e,a=Math.sin(t)*e,o=0,s=0,c=0,l=.08;for(;c<18;){let e=Math.hypot(i,a),t=-n*e*i,u=-of-n*e*a,d=o+i*l+.5*t*l*l,f=s+a*l+.5*u*l*l;if(i+=t*l,a+=u*l,c+=l,a<0&&f<=r){let e=s===f?0:(s-r)/(s-f);return{range:o+(d-o)*e,time:c-l+l*e}}o=d,s=f}return{range:o,time:c}}function lf(e,t,n,r){if(r.shellType===`TORP`){let i=t.clone(),a=e.distanceTo(t)/Math.max(r.muzzleVelocity,10);for(let o=0;o<4;o++)i.copy(t).addScaledVector(n,a),a=Math.hypot(i.x-e.x,i.z-e.z)/Math.max(r.muzzleVelocity,10);let o=i.x-e.x,s=i.z-e.z,c=Math.hypot(o,s);return c<1||c>r.maxRange*1.05?{valid:!1,worldYaw:Math.atan2(o,s),pitch:0,flightTime:a,leadPoint:i}:{valid:!0,worldYaw:Math.atan2(o,s),pitch:0,flightTime:a,leadPoint:i}}let i=t.clone(),a=e.distanceTo(t)/Math.max(r.muzzleVelocity*.85,1);for(let o=0;o<4;o++){i.copy(t).addScaledVector(n,a);let o=i.x-e.x,s=i.z-e.z,c=Math.hypot(o,s),l=r.muzzleVelocity*Math.exp(-r.dragCoeff*c*.45);a=c/Math.max(l,40)}let o=i.x-e.x,s=i.y-e.y,c=i.z-e.z,l=Math.hypot(o,c);if(l<1)return{valid:!1,worldYaw:0,pitch:0,flightTime:0,leadPoint:i};let u=Math.atan2(o,c),d=.005,f=Math.min(r.maxElevation,.74),p=cf(r.muzzleVelocity,f,r.dragCoeff,s);if(p.range<l*.96)return{valid:!1,worldYaw:u,pitch:f,flightTime:p.time,leadPoint:i};let m=d,h=a;for(let e=0;e<10;e++){let e=(d+f)*.5,t=cf(r.muzzleVelocity,e,r.dragCoeff,s);m=e,h=t.time,t.range<l?d=e:f=e}return{valid:!0,worldYaw:u,pitch:m,flightTime:h,leadPoint:i}}function uf(e,t){if(e.prevPosition.copy(e.position),e.isTorpedo){let n=e.velocity.x*t,r=e.velocity.z*t;e.position.x+=n,e.position.y=-.6,e.position.z+=r,e.distanceTraveled+=Math.hypot(n,r),e.age+=t,(e.distanceTraveled>e.spec.maxRange*1.12||e.age>e.maxAge)&&(e.alive=!1),e.mesh.position.copy(e.position),e.mesh.lookAt(e.position.clone().add(e.velocity));return}let n=e.velocity.length(),r=e.spec.dragCoeff*n,i=-r*e.velocity.x,a=-of-r*e.velocity.y,o=-r*e.velocity.z,s=e.velocity.x*t+.5*i*t*t,c=e.velocity.y*t+.5*a*t*t,l=e.velocity.z*t+.5*o*t*t;e.position.x+=s,e.position.y+=c,e.position.z+=l,e.distanceTraveled+=Math.hypot(s,c,l),e.velocity.x+=i*t,e.velocity.y+=a*t,e.velocity.z+=o*t,e.age+=t,e.age>e.maxAge&&(e.alive=!1),e.mesh.position.copy(e.position);let u=e.position.clone().add(e.velocity);e.mesh.lookAt(u)}function $(e){for(;e>Math.PI;)e-=Math.PI*2;for(;e<-Math.PI;)e+=Math.PI*2;return e}var df=class{aiConfig;category;preferredSide;preferredRange;basePreferredRange;phaseTimer=0;weavePhase;constructor(e=Ku.ai,t=`BB`){if(this.aiConfig=e,this.category=t,this.preferredSide=Math.random()<.5?1:-1,this.weavePhase=Math.random()*Math.PI*2,t===`TB`)this.basePreferredRange=300+Math.random()*240,this.preferredRange=500;else if(t===`DD`)this.basePreferredRange=420+Math.random()*320,this.preferredRange=740;else if(t===`CA`||t===`CL`)this.basePreferredRange=520+Math.random()*380,this.preferredRange=940;else{let t=e.preferredRangeMin,n=Math.max(t+200,e.preferredRangeMax);this.basePreferredRange=t+140+Math.random()*Math.min(480,n-t-140),this.preferredRange=Math.min(n,1250+Math.random()*200)}}update(e,t,n,r,i,a,o,s,c,l,u,d,f=[],p){this.phaseTimer+=e,this.weavePhase+=e*(this.category===`DD`||this.category===`TB`?.25:.14);let m=new G().subVectors(s,i);m.y=0;let h=m.length(),g=Math.atan2(m.x,m.z),_,v=`舷侧齐射机动`,y=.88,b=this.category===`TB`?210:this.category===`DD`?260:this.aiConfig.minSafeDistance,x=this.aiConfig.maxCombatDistance,S=this.aiConfig.arenaRadius;if(p&&p.coastalThreat.hasEnemyIsland&&p.coastalThreat.islandCenter){let e=p.coastalThreat,t=Math.max(600,p.mainGunMaxRange),n=p.mainGunCaliberMm,r=this.category===`CV`,i=n>=150||this.category===`BB`||this.category===`BC`||this.category===`CA`||this.category===`CL`,a=this.category===`TB`||t<1100,o,s=.12;r?(o=e.activeBatteries>0?Math.max(e.maxCoastalRange+420,3100):Math.min(t*.72,2650),v=e.activeBatteries>0?`航母远距起降·航空掩护`:`航母近海航空支援`):e.activeBatteries>0?i?(o=Math.min(t*(l<.55?.8:.68),2150),v=l<.55?`受损外围压制岸防`:`舰炮压制岸防·掩护登陆`):a?(o=Math.max(e.maxCoastalRange+350,2900),v=`确认岸炮火力·外围警戒`):l<.72?(o=Math.max(e.maxCoastalRange+260,2750),v=`受损规避岸炮·外围损管`):(o=Math.min(t*.76,1650),s=.24,v=`高速机动·护滩压制岸防`):(o=i?Math.min(t*.56,1650):Math.min(t*.64,1300),v=i?`岸炮肃清·近岸炮火支援`:`岸炮肃清·抵近掩护登陆`);let c=U.clamp((h-o)/480,-.72,.76);_=$(g-this.preferredSide*(Math.PI*.5-c*.8)+Math.sin(this.weavePhase*1.7)*s),y=Math.abs(h-o)>380||s>.2?.94:.72}else if(d){_=d.desiredHeading,y=d.recommendedThrottle,v=d.tacticLabel;let e=d.role===`carrier_standoff`||this.category===`CV`;if(!e&&h>x){let e=s.clone().addScaledVector(c,6);_=Math.atan2(e.x-i.x,e.z-i.z),y=1,v=`全速追击接敌`}else h<b&&(_=$(g+this.preferredSide*(Math.PI*.72)),y=.96,v=e?`航母近距紧急脱离`:`近距防碰撞转向`)}else{let e=Math.min(1,t/Math.max(10,this.aiConfig.closeInDurationSec)),n=U.lerp(1280,this.basePreferredRange,e)+Math.sin(this.weavePhase)*120;this.preferredRange=U.clamp(n,this.aiConfig.preferredRangeMin,this.aiConfig.preferredRangeMax);let r=$(g-o);if(Math.abs(r)>.35&&this.phaseTimer>16&&(this.preferredSide=r>=0?1:-1,this.phaseTimer=0),h<b)_=$(g+this.preferredSide*(Math.PI*.72)),v=`防碰撞脱离转向`,y=.95;else if(h>x){let e=s.clone().addScaledVector(c,6);_=Math.atan2(e.x-i.x,e.z-i.z),v=`全速追击接敌`,y=1}else{let e=U.clamp((h-this.preferredRange)/420,-.58,.65);_=$(g-this.preferredSide*(Math.PI*.5-e*.72)+Math.sin(this.weavePhase*1.7)*.14),v=l<.4?`背水舷侧对轰`:`标准舷侧对轰`}}let C=Math.hypot(i.x,i.z),w=this.category===`CV`?S*1.15:S;if(C>w){let e=Math.atan2(-i.x,-i.z);if(this.category===`CV`){let t=$(e+Math.PI*.42),n=$(e-Math.PI*.42),r=$(g+Math.PI),i=Math.abs($(t-r))<=Math.abs($(n-r))?t:n,a=U.clamp((C-w)/600,0,.88),o=$(i-_);_=$(_+o*a)}else{let t=U.clamp((C-w)/550,0,.82),n=$(e-_);_=$(_+n*t)}}for(let e of f){let t=i.x-e.x,n=i.z-e.z,a=Math.hypot(t,n),s=e.radius+r*.52+85;if(a<s){let e=Math.atan2(t,n),r=$(e+Math.PI*.48),i=$(e-Math.PI*.48),c=Math.abs($(r-o)),l=Math.abs($(i-o));_=a<s*.82?e:c<=l?r:i,v=`沿岸巡航/规避浅滩`}}let T=null;for(let e of u){if(e.id===n)continue;let t=e.position.x-i.x,s=e.position.z-i.z,c=Math.hypot(t,s),l=(r+e.length)*.62+(e.isDisabled?130:105),u=e.velocity.x-a.x,d=e.velocity.z-a.z,f=u*u+d*d,p=0;f>1&&(p=U.clamp(-(t*u+s*d)/f,0,9));let m=t+u*p,h=s+d*p,g=Math.min(c,Math.hypot(m,h));if(g<l){let n=$(Math.atan2(t,s)-o);if(Math.abs(n)<Math.PI*.68||c<l*.85){let t=(l-g)/l+(c<l*.75?.5:0);(!T||t>T.urgency)&&(T={other:e,urgency:t,relBearing:n,currentDist:c,safeSep:l})}}}if(T){let{other:e,urgency:t,relBearing:n,currentDist:r,safeSep:a}=T,s=n>=0?-1:1,c=Math.atan2(i.x-e.position.x,i.z-e.position.z);_=r<a*.78?c:$(o+s*Math.min(1.45,.65+t*.8)),Math.abs(n)<.45&&r<a*.9&&(y=Math.min(y,.55)),v=e.isDisabled?`规避失能残骸`:`紧急防撞规避`}let E=$(_-o);return{targetRudder:U.clamp(E*2.1,-1,1),targetThrottle:y,tacticalState:v}}},ff=[{name:`舰首尖舱`,zone:`bow`,widthScale:.34},{name:`前非装甲舱`,zone:`bow`,widthScale:.68},{name:`前弹药库段`,zone:`citadel`,widthScale:.92},{name:`前锅炉舱段`,zone:`citadel`,widthScale:1},{name:`后锅炉/中控段`,zone:`citadel`,widthScale:1},{name:`轮机/发电舱段`,zone:`citadel`,widthScale:.96},{name:`后弹药库段`,zone:`citadel`,widthScale:.88},{name:`后非装甲舱`,zone:`stern`,widthScale:.64},{name:`舰尾舵机段`,zone:`stern`,widthScale:.36}],pf=class{shipConfig;battleConfig;compartments=[];compartmentMap=new Map;subsystems=[];subsystemMap=new Map;crewAlive;crewTotal;activeDCTeams=0;effectiveReserveBuoyancyM3;metrics={steamOutput:1,propulsionOutput:1,electricalPower:1,pumpPower:1,turretPowerFactor:1,fcsMode:`central_radar`,fcsDispersionMult:1,steeringMode:`normal`,steeringFactor:1};stability={totalWaterM3:0,reserveBuoyancyRatio:1,extraDraftM:0,listAngleDeg:0,trimAngleDeg:0,freeSurfacePenalty:1,activeFireCount:0,floodedCompartmentCount:0};counterFloodCooldown=0;loggedFcsDegrade=!1;loggedSteeringDegrade=!1;loggedBlackout=!1;constructor(e,t,n){this.shipConfig=e,this.battleConfig=t,this.crewTotal=e.crewTotal,this.crewAlive=e.crewTotal,this.effectiveReserveBuoyancyM3=e.reserveBuoyancyM3,this.buildCompartments(),this.buildSubsystems(n),this.recomputeDependencies()}buildCompartments(){let e=this.shipConfig.length,t=e*.5,n=e/ff.length,r=this.shipConfig.beam*.5,i=-this.shipConfig.draft,a=this.shipConfig.freeboard,o=[{side:`port`,label:`左舷`,xFracMin:-1,xFracMax:-.36},{side:`center`,label:`中舱`,xFracMin:-.36,xFracMax:.36},{side:`starboard`,label:`右舷`,xFracMin:.36,xFracMax:1}];for(let e=0;e<ff.length;e++){let s=ff[e],c=t-e*n,l=c-n,u=r*s.widthScale;for(let t of o){let r=u*t.xFracMin,o=u*t.xFracMax,d=`c_${e}_${t.side}`,f=o-r,p=a-i,m=Math.max(18,this.shipConfig.reserveBuoyancyM3/36),h=Math.max(m,f*p*n*.52),g={id:d,label:`${s.name}(${t.label})`,sectionIdx:e,side:t.side,zone:s.zone,localBox:{minX:r,maxX:o,minY:i,maxY:a,minZ:l,maxZ:c},center:new G((r+o)*.5,(i+a)*.5,(l+c)*.5),volumeM3:h,waterM3:0,breachAreaM2:0,armorIntegrity:1,fireIntensity:0,temperatureC:20,counterFlooded:!1,doors:{},subsystemIds:[],dcTask:`idle`};this.compartments.push(g),this.compartmentMap.set(d,g)}}for(let e=0;e<ff.length;e++){let t=this.compartmentMap.get(`c_${e}_port`),n=this.compartmentMap.get(`c_${e}_center`),r=this.compartmentMap.get(`c_${e}_starboard`);if(t.doors[n.id]=`intact`,n.doors[t.id]=`intact`,n.doors[r.id]=`intact`,r.doors[n.id]=`intact`,e<ff.length-1)for(let t of[`port`,`center`,`starboard`]){let n=this.compartmentMap.get(`c_${e}_${t}`),r=this.compartmentMap.get(`c_${e+1}_${t}`);n.doors[r.id]=`intact`,r.doors[n.id]=`intact`}}let s={id:`super_fwd`,label:`前舰桥/主火控室`,sectionIdx:-1,side:`super`,zone:`superstructure`,localBox:{minX:-r*.52,maxX:r*.52,minY:a,maxY:a+26,minZ:2,maxZ:t*.34},center:new G(0,a+11,t*.18),volumeM3:900,waterM3:0,breachAreaM2:0,armorIntegrity:1,fireIntensity:0,temperatureC:20,counterFlooded:!1,doors:{super_aft:`intact`},subsystemIds:[],dcTask:`idle`},c={id:`super_aft`,label:`后上层/测距仪`,sectionIdx:-1,side:`super`,zone:`superstructure`,localBox:{minX:-r*.48,maxX:r*.48,minY:a,maxY:a+22,minZ:-t*.34,maxZ:2},center:new G(0,a+9,-t*.16),volumeM3:850,waterM3:0,breachAreaM2:0,armorIntegrity:1,fireIntensity:0,temperatureC:20,counterFlooded:!1,doors:{super_fwd:`intact`},subsystemIds:[],dcTask:`idle`};this.compartments.push(s,c),this.compartmentMap.set(s.id,s),this.compartmentMap.set(c.id,c);let l=0;for(let e of this.compartments)e.side!==`super`&&(l+=e.volumeM3);this.effectiveReserveBuoyancyM3=Math.min(this.shipConfig.reserveBuoyancyM3,l*.56)}addSubsystem(e,t,n,r,i,a){let o=this.compartmentMap.get(r);if(!o)return;let s=o.center.clone();i&&s.add(i);let c={id:e,label:t,type:n,compartmentId:r,integrity:1,destroyed:!1,floodedOut:!1,linkedTurretId:a,localPos:s};this.subsystems.push(c),this.subsystemMap.set(e,c),o.subsystemIds.push(e)}buildSubsystems(e){let t=e.filter(e=>e.spec.category===`main`);this.addSubsystem(`boiler_fwd`,`前锅炉舱`,`boiler`,`c_3_center`),this.addSubsystem(`boiler_aft`,`后锅炉舱`,`boiler`,`c_4_center`),this.addSubsystem(`turbine_port`,`左舷轮机`,`turbine`,`c_5_port`),this.addSubsystem(`turbine_stbd`,`右舷轮机`,`turbine`,`c_5_starboard`),this.addSubsystem(`gen_fwd`,`主汽轮发电机`,`generator`,`c_3_starboard`),this.addSubsystem(`gen_aft`,`后备用发电机`,`generator`,`c_5_center`),this.addSubsystem(`pump_main`,`主电动排水泵`,`pump`,`c_4_port`),this.addSubsystem(`steering`,`舵机舱`,`steering`,`c_8_center`),this.addSubsystem(`bridge_fcs`,`舰桥/主火控`,`bridge_fcs`,`super_fwd`,new G(0,2,4)),this.addSubsystem(`radar_director`,this.shipConfig.era===`WWI`?`主光学测距仪`:`主测距仪/雷达`,`radar_director`,`super_aft`,new G(0,4,-4));let n=[{id:`mag_0`,comp:`c_2_center`,off:new G(0,-1,7)},{id:`mag_1`,comp:`c_2_center`,off:new G(0,-1,-7)},{id:`mag_2`,comp:`c_6_center`,off:new G(0,-1,7)},{id:`mag_3`,comp:`c_6_center`,off:new G(0,-1,-7)}];t.forEach((e,t)=>{let r=n[t];r&&(e.magazineId=r.id,this.addSubsystem(r.id,`${e.spec.label} 弹药库`,`magazine`,r.comp,r.off,e.spec.id))})}findCompartmentAt(e,t){if(t)return e.z>=2?this.compartmentMap.get(`super_fwd`):this.compartmentMap.get(`super_aft`);for(let t of this.compartments){if(t.side===`super`)continue;let n=t.localBox;if(e.x>=n.minX&&e.x<=n.maxX&&e.z>=n.minZ&&e.z<=n.maxZ)return t}let n=this.compartments[0],r=1/0;for(let t of this.compartments){if(t.side===`super`)continue;let i=(t.center.x-e.x)**2+(t.center.z-e.z)**2;i<r&&(r=i,n=t)}return n}getSubsystem(e){return this.subsystemMap.get(e)}getCrewRatio(){return Math.max(0,this.crewAlive/Math.max(1,this.crewTotal))}inflictCrewCasualties(e,t){if(this.crewAlive<=0||t<=0)return;let n=this.battleConfig.damageRules.crewCasualtyScale??1,r=1;if(e){let t=e.side===`super`?0:e.waterM3/e.volumeM3;t>.55||e.armorIntegrity<.35?r=.25:(t>.25||e.armorIntegrity<.65)&&(r=.58),e.side===`super`&&e.fireIntensity>.3&&(r*=.65)}let i=.35+.65*this.getCrewRatio(),a=this.crewTotal*t*r*i*n;this.crewAlive=Math.max(0,this.crewAlive-a)}recomputeDependencies(){let e=this.subsystemMap.get(`boiler_fwd`),t=this.subsystemMap.get(`boiler_aft`),n=this.subsystemMap.get(`turbine_port`),r=this.subsystemMap.get(`turbine_stbd`),i=this.subsystemMap.get(`gen_fwd`),a=this.subsystemMap.get(`gen_aft`),o=this.subsystemMap.get(`pump_main`),s=this.subsystemMap.get(`steering`),c=this.subsystemMap.get(`bridge_fcs`),l=this.subsystemMap.get(`radar_director`),u=e=>{let t=this.compartmentMap.get(e);if(!t)return 1;let n=t.waterM3/t.volumeM3;return n>.65?.15:n>.35?.6:1},d=e=>e.destroyed?0:e.integrity*u(e.compartmentId),f=Math.min(1,(d(e)+d(t))*.58),p=(d(n)+d(r))*.5,m=Math.min(1,p*(.2+.8*f)),h=d(i)*(.35+.65*f),g=d(a)*.65,_=Math.min(1,h+g),v=_*(.35+.65*d(o)),y=.22+.78*_,b=`local_optical`,x=1.95;!c.destroyed&&_>=.35&&(this.shipConfig.era===`WWII`&&!l.destroyed&&_>=.55?(b=`central_radar`,x=1):(b=`central_optical`,x=this.shipConfig.era===`WWI`?1.18:1.32));let S=`normal`,C=d(s);(s.destroyed||C<.15)&&(m>.18&&(d(n)>.1||d(r)>.1)?(S=`differential_prop`,C=.28):(S=`locked`,C=.04)),this.metrics={steamOutput:f,propulsionOutput:m,electricalPower:_,pumpPower:v,turretPowerFactor:y,fcsMode:b,fcsDispersionMult:x,steeringMode:S,steeringFactor:C}}step(e,t,n,r,i=0){let a=this.battleConfig.damageRules,o={};this.counterFloodCooldown>0&&(this.counterFloodCooldown=Math.max(0,this.counterFloodCooldown-e));for(let n of this.compartments){if(n.side===`super`)continue;if(n.breachAreaM2>0&&n.waterM3<n.volumeM3){let t=1+Math.min(.6,this.stability.extraDraftM*.08),r=n.breachAreaM2*a.floodRatePerM2*t*e;n.waterM3=Math.min(n.volumeM3,n.waterM3+r)}let i=n.waterM3/n.volumeM3;if(i>.35&&n.fireIntensity>0&&(n.fireIntensity=Math.max(0,n.fireIntensity-e*.35)),i>=.58)for(let e of n.subsystemIds){let i=this.subsystemMap.get(e);if(i&&i.type===`boiler`&&!i.destroyed&&!i.boilerExploded&&i.integrity>.15){i.destroyed=!0,i.boilerExploded=!0,i.integrity=0,n.breachAreaM2+=2.2,n.armorIntegrity=Math.max(.1,n.armorIntegrity-.35),this.inflictCrewCasualties(n,.038);for(let e of Object.keys(n.doors)){n.doors[e]=`damaged`;let t=this.compartmentMap.get(e);t&&t.doors[n.id]&&(t.doors[n.id]=`damaged`)}o.boilerExplosionAt=i.localPos.clone(),r({time:t,fleet:this.shipConfig.fleet,severity:`citadel`,text:`💥 ${this.shipConfig.nameCn} ${i.label} 进水严重遇高温炉管发生剧烈蒸汽爆炸！破口扩大、水密门震毁！`})}}}for(let t of this.compartments){if(t.side===`super`||t.waterM3<=20)continue;let n=t.waterM3/t.volumeM3;for(let[r,i]of Object.entries(t.doors)){let a=this.compartmentMap.get(r);if(!a||a.side===`super`)continue;let o=a.waterM3/a.volumeM3;if(i!==`damaged`&&n>.88&&o<.25&&this.stability.reserveBuoyancyRatio<.25&&Math.random()<.09*e&&(t.doors[r]=`damaged`,a.doors[t.id]&&(a.doors[t.id]=`damaged`)),t.doors[r]===`damaged`&&n>o+.05){let r=Math.max(12,Math.min(t.waterM3*.12,(n-o)*55))*e;a.waterM3=Math.min(a.volumeM3,a.waterM3+r)}}}let s=this.stability.reserveBuoyancyRatio,c=Math.abs(this.stability.listAngleDeg)>this.shipConfig.capsizeAngleDeg*.72;if(s<.2||c){let t=s<.2?((.2-s)/.2)**1.35:0,n=this.stability.listAngleDeg>=0?`starboard`:`port`;for(let r of this.compartments){if(r.side===`super`||r.waterM3>=r.volumeM3)continue;let i=0;t>0&&(i+=this.effectiveReserveBuoyancyM3*.0085*(.25+t*2.4)/27),c&&r.side===n&&(i+=this.effectiveReserveBuoyancyM3*.006/9),i>0&&(r.waterM3=Math.min(r.volumeM3,r.waterM3+i*e))}}for(let n of this.compartments){if(n.fireIntensity>.01){n.temperatureC=Math.min(820,n.temperatureC+n.fireIntensity*a.fireHeatRateCPerSec*e),n.dcTask!==`firefighting`&&(n.fireIntensity=Math.min(1,n.fireIntensity+e*.008));let i=a.crewCasualtyScale??1,o=this.crewTotal*32e-5*n.fireIntensity*i;if(this.crewAlive=Math.max(0,this.crewAlive-o*e),n.temperatureC>180)for(let i of n.subsystemIds){let a=this.subsystemMap.get(i);a&&!a.destroyed&&a.type!==`magazine`&&(a.integrity=Math.max(0,a.integrity-n.fireIntensity*.012*e),a.integrity<=.02&&(a.integrity=0,a.destroyed=!0,r({time:t,fleet:this.shipConfig.fleet,severity:`hit`,text:`🔥 ${this.shipConfig.nameCn} ${a.label} 被大火彻底烧毁！`})))}if(n.temperatureC>a.fireSpreadTempC)for(let[i,o]of Object.entries(n.doors)){let s=this.compartmentMap.get(i);if(!s)continue;let c=o===`sealed`?.35:1;s.temperatureC=Math.min(500,s.temperatureC+(n.temperatureC-s.temperatureC)*.018*c*e),s.fireIntensity<=0&&s.temperatureC>a.fireSpreadTempC&&s.waterM3/s.volumeM3<.25&&Math.random()<.08*e&&(s.fireIntensity=.35,r({time:t,fleet:this.shipConfig.fleet,severity:`fire`,text:`🔥 ${this.shipConfig.nameCn} 火势蔓延至 ${s.label}！`}))}}else n.temperatureC=Math.max(20,n.temperatureC-6*e);for(let i of n.subsystemIds){let s=this.subsystemMap.get(i);if(s&&s.type===`magazine`&&!s.destroyed&&!s.floodedOut&&n.temperatureC>=a.magazineDetonationTempC&&Math.random()<.22*e)return s.destroyed=!0,s.integrity=0,o.sunkReason=`${s.label} 高温闪燃引发弹药库殉爆，舰体断裂沉没`,o.sinkMode=`detonation`,o.detonatedAt=s.localPos.clone(),r({time:t,fleet:this.shipConfig.fleet,severity:`citadel`,text:`💥 ${this.shipConfig.nameCn} ${s.label} 发生高温殉爆！舰体剧烈断裂！`}),o}}if(this.recomputeDependencies(),!this.loggedFcsDegrade&&this.metrics.fcsMode===`local_optical`&&(this.loggedFcsDegrade=!0,r({time:t,fleet:this.shipConfig.fleet,severity:`hit`,text:`📡 ${this.shipConfig.nameCn} 主火控失效，已切换为各炮塔本地光学测距（散布扩大）`})),!this.loggedSteeringDegrade&&this.metrics.steeringMode!==`normal`&&(this.loggedSteeringDegrade=!0,r({time:t,fleet:this.shipConfig.fleet,severity:`hit`,text:`⚙ ${this.shipConfig.nameCn} 舵机损毁，已切换为螺旋桨差速微调转向`})),!this.loggedBlackout&&this.metrics.electricalPower<.15&&(this.loggedBlackout=!0,r({time:t,fleet:this.shipConfig.fleet,severity:`hit`,text:`⚡ ${this.shipConfig.nameCn} 全舰失电！电动排水泵停机、炮塔降级为人力旋回`})),this.runDamageControl(e,t,n,r),this.recomputeStability(),this.stability.reserveBuoyancyRatio<=0)return o.sunkReason=`进水总量超过储备浮力，干舷淹没沉没`,o.sinkMode=`founder`,o;if(Math.abs(this.stability.listAngleDeg)>=this.shipConfig.capsizeAngleDeg)return o.sunkReason=`${this.stability.listAngleDeg>0?`右舷`:`左舷`}横倾角达 ${Math.abs(this.stability.listAngleDeg).toFixed(1)}° 超过临界稳性角，侧翻倾覆沉没`,o.sinkMode=`capsize`,o;let l=n.filter(e=>e.spec.category===`main`||e.spec.category===`torpedo`).filter(e=>!e.destroyed&&!e.ammoLost).length,u=n.filter(e=>e.spec.category===`secondary`).filter(e=>!e.destroyed).length;if(this.getCrewRatio()<a.abandonShipCrewRatio)return o.missionKillReason=`舰员伤亡惨重（存活不足 ${Math.round(a.abandonShipCrewRatio*100)}%），下令弃舰（丧失战斗力）`,o;if(this.shipConfig.category===`CV`){if(i<=0&&(u<=2||this.metrics.propulsionOutput<.15))return o.missionKillReason=`舰载机联队消耗殆尽且舰体受创，丧失作战能力 (Mission Kill)`,o}else if(l===0&&(u<=2||this.metrics.propulsionOutput<.15||this.metrics.electricalPower<.15))return o.missionKillReason=`全部主武器永久瘫痪/弹药库注水报废，丧失战斗力 (Mission Kill)`,o;return this.metrics.electricalPower<.08&&this.metrics.propulsionOutput<.08&&this.stability.activeFireCount>=4&&(o.missionKillReason=`全舰失电失速且烈火失控，丧失战斗力 (Mission Kill)`),o}runDamageControl(e,t,n,r){let i=this.battleConfig.damageRules;for(let e of this.compartments)e.dcTask=`idle`;let a=this.getCrewRatio();if(this.crewAlive<2||a<.05){this.activeDCTeams=0;return}let o=Math.max(+(a>=.08),Math.round(this.shipConfig.dcTeamCapacity*a));if(o<=0){this.activeDCTeams=0;return}let s=o;for(let e of this.compartments)if(!(e.temperatureC<i.magazineEmergencyFloodTempC))for(let i of e.subsystemIds){let a=this.subsystemMap.get(i);if(a&&a.type===`magazine`&&!a.destroyed&&!a.floodedOut){a.floodedOut=!0,a.integrity=0,e.fireIntensity=0,e.temperatureC=45,e.waterM3=Math.min(e.volumeM3,e.waterM3+e.volumeM3*.55),e.dcTask=`flood_magazine`;let i=n.find(e=>e.spec.id===a.linkedTurretId);i&&(i.ammoLost=!0),r({time:t,fleet:this.shipConfig.fleet,severity:`dcp`,text:`🛠 ${this.shipConfig.nameCn} 损管紧急对 ${a.label} 注水防爆（该炮塔弹药永久报废）`})}}if(s>0&&this.counterFloodCooldown<=0&&Math.abs(this.stability.listAngleDeg)>11.5&&this.stability.reserveBuoyancyRatio>.28){let e=this.stability.listAngleDeg>0?`port`:`starboard`,n=this.compartments.find(t=>t.side===e&&!t.counterFlooded&&t.waterM3<t.volumeM3*.25&&t.sectionIdx>=2&&t.sectionIdx<=6);n&&(n.counterFlooded=!0,n.waterM3=Math.min(n.volumeM3,n.waterM3+n.volumeM3*.62),n.dcTask=`counterflood`,this.counterFloodCooldown=14,s--,r({time:t,fleet:this.shipConfig.fleet,severity:`dcp`,text:`⚖ ${this.shipConfig.nameCn} 损管对 ${n.label} 注水配平，抑制横倾防倾覆`}))}let c=[];for(let e of this.compartments)if(e.dcTask===`idle`){if(Object.values(e.doors).some(e=>e===`damaged`)&&e.waterM3>50)c.push({comp:e,priority:95,task:`sealing`});else if(e.fireIntensity>.02){let t=(e.subsystemIds.some(e=>this.subsystemMap.get(e)?.type===`magazine`)?110:80)+e.temperatureC*.1;c.push({comp:e,priority:t,task:`firefighting`})}else e.breachAreaM2>.08&&e.side!==`super`?c.push({comp:e,priority:85+e.breachAreaM2*10,task:`patching`}):e.side!==`super`&&!e.counterFlooded&&e.waterM3>40&&e.breachAreaM2<=.25&&this.metrics.pumpPower>.12&&c.push({comp:e,priority:55+e.waterM3/e.volumeM3*20,task:`pumping`})}c.sort((e,t)=>t.priority-e.priority);let l=c.slice(0,s);this.activeDCTeams=l.length+ +(this.counterFloodCooldown>13);for(let t of l){let n=t.comp;if(n.dcTask=t.task,t.task===`sealing`){for(let e of Object.keys(n.doors))if(n.doors[e]===`damaged`){n.doors[e]=`sealed`;let t=this.compartmentMap.get(e);t&&t.doors[n.id]===`damaged`&&(t.doors[n.id]=`sealed`)}}else if(t.task===`firefighting`){let t=.55+.45*this.metrics.pumpPower;n.fireIntensity=Math.max(0,n.fireIntensity-.12*t*e),n.temperatureC=Math.max(25,n.temperatureC-26*t*e)}else if(t.task===`patching`){let t=n.armorIntegrity<.4?.15:0;n.breachAreaM2=Math.max(t,n.breachAreaM2-.16*e)}else if(t.task===`pumping`){let t=this.shipConfig.pumpRateM3PerSec/Math.max(1,l.length)*this.metrics.pumpPower*e;n.waterM3=Math.max(0,n.waterM3-t)}}}recomputeStability(){let e=0,t=0,n=0,r=0,i=0,a=0;for(let o of this.compartments){if(o.fireIntensity>.05&&i++,o.side===`super`)continue;o.waterM3>25&&a++,e+=o.waterM3,t+=o.waterM3*o.center.x,n+=o.waterM3*o.center.z;let s=o.waterM3/o.volumeM3;s>.12&&s<.88&&r++}let o=U.clamp(1-e/this.effectiveReserveBuoyancyM3,0,1),s=(1-o)*(this.shipConfig.freeboard*.92),c=1+r*.065,l=this.shipConfig.beam*165,u=t/l*c,d=U.clamp(u,-55,55),f=this.shipConfig.length*420,p=U.clamp(n/f,-16,16);this.stability={totalWaterM3:e,reserveBuoyancyRatio:o,extraDraftM:s,listAngleDeg:d,trimAngleDeg:p,freeSurfacePenalty:c,activeFireCount:i,floodedCompartmentCount:a}}},mf=class{config;battleConfig;model;ai;damage;position=new G;velocity=new G;heading=0;speed=0;rudder=0;targetRudder=0;targetThrottle=.85;tacticalState=`接敌机动`;statusState=`combat`;sinkMode=`founder`;endReason=``;sinkProgress=0;sinkRollDir=1;sinkPitchDir=1;sinkFxAccum=0;aircraftReserve=0;diveBomberReserve=0;torpBomberReserve=0;fighterReserve=0;launchTimer=0;fighterLaunchTimer=0;nextWaveRole=`dive_bomber`;flightDeckBlocked=!1;rangingBonus=0;stats;xrayVisuals;xrayEnabled=!1;wakeEmitAccum=0;smokeEmitAccum=0;constructor(e,t=Ku){this.config=e,this.battleConfig=t,this.model=af(e),this.ai=new df(t.ai,e.category),this.damage=new pf(e,t,this.model.turrets),this.sinkRollDir=Math.random()<.5?1:-1,this.sinkPitchDir=Math.random()<.5?1:-1,e.airWing&&(this.diveBomberReserve=e.airWing.diveBomberReserve??Math.ceil(e.airWing.totalAircraft*.55),this.torpBomberReserve=e.airWing.torpBomberReserve??Math.max(0,e.airWing.totalAircraft-this.diveBomberReserve),this.aircraftReserve=this.diveBomberReserve+this.torpBomberReserve,this.fighterReserve=e.airWing.fighterReserve,this.launchTimer=2.5+Math.random()*2.5,this.fighterLaunchTimer=1+Math.random()*1.5,this.nextWaveRole=Math.random()<.5?`dive_bomber`:`torp_bomber`),this.stats={shotsFired:0,mainShots:0,secondaryShots:0,lightShots:0,torpedoesFired:0,hits:0,citadels:0,penetrations:0,overpens:0,ricochets:0,torpedoHits:0,firesStarted:0,breachesCaused:0,turretsDestroyed:0,subsystemsDestroyed:0,magazinesFloodedByDC:0,counterFloodActions:0,boilerExplosions:0,planesLaunched:0,planesShotDown:0,airToAirKills:0},this.xrayVisuals=this.buildXRayMeshes()}buildXRayMeshes(){let e=new Map,t=new Map,n=new Map;for(let t of this.damage.compartments){let n=t.localBox,r=new q(new J(Math.max(1,(n.maxX-n.minX)*.92),Math.max(1,(n.maxY-n.minY)*.86),Math.max(1,(n.maxZ-n.minZ)*.92)),new Br({color:t.zone===`citadel`?3900150:6583435,transparent:!0,opacity:.16,depthWrite:!1}));r.position.copy(t.center),this.model.xrayGroup.add(r),e.set(t.id,r)}for(let e of this.damage.subsystems){let n=U.clamp(this.config.beam/34,.28,1.15),r;r=e.type===`boiler`||e.type===`turbine`?new J(8.5*n,6.2*n,13*n):e.type===`magazine`?new J(9*n,5.5*n,9.5*n):e.type===`generator`||e.type===`pump`?new J(6*n,4.8*n,7.5*n):e.type===`steering`?new J(7.2*n,5*n,9*n):new J(8.2*n,7.5*n,9.5*n);let i=new Br({color:2278750,transparent:!0,opacity:.9}),a=new q(r,i);a.position.copy(e.localPos),this.model.xrayGroup.add(a),t.set(e.id,a)}for(let e of this.model.turrets){let t=e.spec.turretScale,r=e.spec.category===`main`?6.2*t:e.spec.category===`secondary`?4*t:2.6*t,i=e.spec.category===`main`?5.2*t:3.2*t,a=new q(new Y(r,r*1.05,i,10),new Br({color:2278750,transparent:!0,opacity:.85}));a.position.set(e.spec.position[0],e.spec.position[1]+i*.4,e.spec.position[2]),this.model.xrayGroup.add(a),n.set(e.spec.id,a)}return{compartmentMeshes:e,subsystemMeshes:t,turretMeshes:n}}setXRayMode(e){this.xrayEnabled=e,this.model.xrayGroup.visible=e;for(let t of this.model.exteriorMaterials)t.transparent=e,t.opacity=e?.22:1,t.depthWrite=!e,t.needsUpdate=!0;e&&this.updateXRayVisuals()}updateXRayVisuals(){for(let e of this.damage.compartments){let t=this.xrayVisuals.compartmentMeshes.get(e.id);if(!t)continue;let n=t.material,r=e.side===`super`?0:e.waterM3/e.volumeM3;e.fireIntensity>.05?(n.color.setHex(e.temperatureC>220?0xff2200:0xff7b00),n.opacity=.36+e.fireIntensity*.44):r>.05?(n.color.setHex(e.counterFlooded?440020:959977),n.opacity=.28+r*.52):e.armorIntegrity<.4?(n.color.setHex(0xef4444),n.opacity=.4):e.armorIntegrity<.78?(n.color.setHex(0xfacc15),n.opacity=.3):(n.color.setHex(e.zone===`citadel`?4674921:3359061),n.opacity=.11)}for(let e of this.damage.subsystems){let t=this.xrayVisuals.subsystemMeshes.get(e.id);if(!t)continue;let n=t.material;e.boilerExploded?(n.color.setHex(0xff4500),n.opacity=.95):e.floodedOut?(n.color.setHex(440020),n.opacity=.88):e.destroyed||e.integrity<=.05?(n.color.setHex(1579039),n.opacity=.94):e.integrity<.45?(n.color.setHex(0xef4444),n.opacity=.92):e.integrity<.85?(n.color.setHex(0xfacc15),n.opacity=.88):(n.color.setHex(2278750),n.opacity=.78)}for(let e of this.model.turrets){let t=this.xrayVisuals.turretMeshes.get(e.spec.id);if(!t)continue;let n=t.material;e.destroyed?(n.color.setHex(1579039),n.opacity=.94):e.ammoLost?(n.color.setHex(440020),n.opacity=.88):e.jammedTimer>0?(n.color.setHex(0xf97316),n.opacity=.9):e.integrity<.5?(n.color.setHex(0xef4444),n.opacity=.9):e.integrity<.85?(n.color.setHex(0xfacc15),n.opacity=.85):(n.color.setHex(2278750),n.opacity=.68)}}isOutOfAction(){return this.statusState!==`combat`}isSinking(){return this.statusState===`sinking`||this.statusState===`sunk`}setInitialTransform(e,t,n,r=.78){this.position.set(e,0,t),this.heading=n,this.speed=this.config.maxSpeedUnits*r,this.velocity.set(Math.sin(n)*this.speed,0,Math.cos(n)*this.speed),this.model.root.position.copy(this.position),this.model.root.rotation.y=this.heading}setRangeRingsVisible(e){this.model.rangeRingsGroup.visible=e}getSpeedKnots(){return this.speed/this.config.maxSpeedUnits*this.config.maxSpeedKnots}getWeaponCategorySummary(e){let t=0,n=0,r=0,i=0,a=0,o=0;for(let s of this.model.turrets)s.spec.category===e&&(t++,a=Math.max(a,s.spec.maxRange),s.ammoLost&&o++,!s.destroyed&&!s.ammoLost&&s.jammedTimer<=0&&(n++,s.inRange&&(r++,s.inArc&&s.aimed&&i++)));return{total:t,operational:n,inRange:r,firingReady:i,maxRange:a,ammoLostCount:o}}getMainGunCapability(){let e=0,t=0;for(let n of this.model.turrets)n.destroyed||n.ammoLost||n.spec.shellType===`TORP`||(n.spec.maxRange>e&&(e=n.spec.maxRange),n.spec.caliberMm>t&&(t=n.spec.caliberMm));return e===0&&this.config.airWing&&(e=this.config.airWing.strikeRange),{maxRange:e,maxCaliberMm:t}}recoverAircraft(e=`dive_bomber`){let t=this.config.airWing;if(t&&!this.isSinking()){if(e===`fighter`)this.fighterReserve<t.fighterReserve&&this.fighterReserve++;else if(e===`dive_bomber`){let e=t.diveBomberReserve??Math.ceil(t.totalAircraft*.55);this.diveBomberReserve<e&&this.diveBomberReserve++,this.aircraftReserve=this.diveBomberReserve+this.torpBomberReserve}else{let e=t.diveBomberReserve??Math.ceil(t.totalAircraft*.55),n=t.torpBomberReserve??Math.max(0,t.totalAircraft-e);this.torpBomberReserve<n&&this.torpBomberReserve++,this.aircraftReserve=this.diveBomberReserve+this.torpBomberReserve}}}tryLaunchFighterCAP(e,t){if(!this.config.airWing||this.statusState!==`combat`||this.flightDeckBlocked||this.fighterReserve<=0||t>=6||(this.fighterLaunchTimer-=e,this.fighterLaunchTimer>0))return 0;let n=Math.min(4,this.fighterReserve,6-t);return n<=0?0:(this.fighterReserve-=n,this.stats.planesLaunched+=n,this.fighterLaunchTimer=24,n)}tryLaunchAirWave(e,t,n){let r=this.config.airWing;if(!r||this.statusState!==`combat`)return null;let i=this.damage.compartmentMap.get(`super_fwd`),a=this.damage.compartmentMap.get(`super_aft`),o=Math.max(i?.fireIntensity??0,a?.fireIntensity??0);if(this.flightDeckBlocked=o>.35||Math.abs(this.damage.stability.listAngleDeg)>16,this.flightDeckBlocked||this.aircraftReserve<=0||!t||t.isSinking()||this.position.distanceTo(t.position)>r.strikeRange||n>=r.squadronSize*2||(this.launchTimer-=e,this.launchTimer>0))return null;let s=this.nextWaveRole;s===`dive_bomber`&&this.diveBomberReserve<=0&&(s=`torp_bomber`),s===`torp_bomber`&&this.torpBomberReserve<=0&&(s=`dive_bomber`);let c=s===`dive_bomber`?this.diveBomberReserve:this.torpBomberReserve,l=Math.min(r.squadronSize,c);return l<=0?null:(s===`dive_bomber`?this.diveBomberReserve-=l:this.torpBomberReserve-=l,this.aircraftReserve=this.diveBomberReserve+this.torpBomberReserve,this.stats.planesLaunched+=l,this.launchTimer=r.launchCooldownSec*(.92+Math.random()*.16),this.nextWaveRole=s===`dive_bomber`?`torp_bomber`:`dive_bomber`,{role:s,count:l})}update(e,t,n,r,i,a,o,s=0,c=[],l=null,u){let d={firedShells:[],emitSinkingFx:!1};if(this.isSinking())return this.updateSinking(e,t,a),this.sinkFxAccum+=e,this.sinkProgress<.92&&this.sinkFxAccum>=.28&&(this.sinkFxAccum=0,d.emitSinkingFx=!0),this.xrayEnabled&&this.updateXRayVisuals(),d;let f=this.damage.subsystems.filter(e=>e.floodedOut).length,p=this.damage.compartments.filter(e=>e.counterFlooded).length,m=this.damage.step(e,t,this.model.turrets,o,this.aircraftReserve+this.fighterReserve+s);m.boilerExplosionAt&&(this.stats.boilerExplosions++,d.boilerExplosionPos=m.boilerExplosionAt.clone().applyMatrix4(this.model.hullGroup.matrixWorld)),m.detonatedAt&&(d.detonationPos=m.detonatedAt.clone().applyMatrix4(this.model.hullGroup.matrixWorld));let h=this.damage.subsystems.filter(e=>e.floodedOut).length;h>f&&(this.stats.magazinesFloodedByDC+=h-f);let g=this.damage.compartments.filter(e=>e.counterFlooded).length;if(g>p&&(this.stats.counterFloodActions+=g-p),m.sunkReason)return this.triggerSinking(m.sunkReason,m.sinkMode??`founder`,t,o),d;m.missionKillReason&&this.statusState===`combat`&&(this.statusState=`mission_kill`,this.endReason=m.missionKillReason,o({time:t,fleet:this.config.fleet,severity:`sink`,text:`🏳 ${this.config.nameCn} ${m.missionKillReason}！`}));let _=this.damage.stability.reserveBuoyancyRatio,v=n?n.position:l?l.position:u?.islandCenter??null,y=n?n.velocity:new G;if(this.statusState===`combat`&&v){let a=this.getMainGunCapability(),o=!n&&u?.hasEnemyIsland?{coastalThreat:u,mainGunMaxRange:a.maxRange||1800,mainGunCaliberMm:a.maxCaliberMm}:void 0,s=this.ai.update(e,t,this.config.id,this.config.length,this.position,this.velocity,this.heading,v,y,_,r,o?void 0:i,c,o);this.targetRudder=s.targetRudder,this.targetThrottle=s.targetThrottle,this.tacticalState=s.tacticalState}else this.targetRudder=0,this.targetThrottle=0,this.tacticalState=this.statusState===`mission_kill`?`丧失战斗力(失控漂航)`:`待命`;let b=this.damage.metrics.steeringFactor,x=2/this.config.rudderShiftTime*Math.max(.15,b),S=this.targetRudder-this.rudder;this.rudder+=U.clamp(S,-x*e,x*e);let C=1-(1-_)*.45,w=1-Math.abs(this.rudder)*.14,T=this.config.maxSpeedUnits*this.targetThrottle*this.damage.metrics.propulsionOutput*C*w,E=this.config.acceleration,D=this.statusState===`mission_kill`?this.config.acceleration*.35:this.config.acceleration*1.15;this.speed=this.speed<T?Math.min(T,this.speed+E*e):Math.max(T,this.speed-D*e);let O=U.clamp(this.speed/(this.config.maxSpeedUnits*.55),.2,1);this.heading=$(this.heading+this.rudder*this.config.turnRateRad*O*b*e),this.velocity.set(Math.sin(this.heading)*this.speed,0,Math.cos(this.heading)*this.speed),this.position.addScaledVector(this.velocity,e);let k=a(this.position.x,this.position.z,t),A=this.position.x+Math.sin(this.heading)*(this.config.length*.35),j=this.position.z+Math.cos(this.heading)*(this.config.length*.35),ee=this.position.x-Math.sin(this.heading)*(this.config.length*.35),M=this.position.z-Math.cos(this.heading)*(this.config.length*.35),te=Math.atan2(a(ee,M,t)-a(A,j,t),this.config.length*.7),N=U.degToRad(this.damage.stability.listAngleDeg),P=U.degToRad(this.damage.stability.trimAngleDeg),ne=-this.rudder*.05*O,re=Math.sin(t*1.1+this.position.x*.01)*.018;this.model.root.position.set(this.position.x,k*.52-this.damage.stability.extraDraftM,this.position.z),this.model.root.rotation.y=this.heading,this.model.hullGroup.rotation.x=te*.6+P,this.model.hullGroup.rotation.z=ne+N+re,this.model.root.updateMatrixWorld(!0),this.xrayEnabled&&this.updateXRayVisuals();let F=n!==null&&!n.isSinking();if(this.statusState===`combat`&&F){this.rangingBonus=Math.min(.3,this.rangingBonus+e*.0042);let t=n.position.clone().add(new G(0,n.config.freeboard*.55,0));this.updateTurretsAndFire(e,t,n.velocity,!1,d.firedShells)}else this.statusState===`combat`&&l&&(this.rangingBonus=Math.min(.3,this.rangingBonus+e*.0042),this.updateTurretsAndFire(e,l.position,new G,!0,d.firedShells));return d}updateTurretsAndFire(e,t,n,r,i){let a=Math.hypot(t.x-this.position.x,t.z-this.position.z),o=this.damage.metrics.turretPowerFactor,s=this.damage.metrics.fcsDispersionMult,c=1+Math.abs(this.damage.stability.listAngleDeg)*.025;for(let l of this.model.turrets){if(l.recoilOffset>0){l.recoilOffset=Math.max(0,l.recoilOffset-e*5.2);for(let e of l.barrelMeshes)e.position.z=-l.recoilOffset}if(l.destroyed||l.ammoLost){l.inRange=!1,l.inArc=!1,l.aimed=!1;continue}if(l.jammedTimer>0){l.jammedTimer=Math.max(0,l.jammedTimer-e),l.inRange=!1,l.aimed=!1;continue}if(l.reloadTimer>0){let t=.55+.45*this.damage.metrics.electricalPower;l.reloadTimer=Math.max(0,l.reloadTimer-e*t)}if(r&&l.spec.shellType===`TORP`){l.inRange=!1,l.aimed=!1;continue}let u=a>=l.spec.minRange&&a<=l.spec.maxRange;if(l.inRange=u,!u){l.inArc=!1,l.aimed=!1;let t=$(l.spec.restYaw-l.currentYaw),n=l.spec.traverseSpeed*.45*o*e;l.currentYaw=$(l.currentYaw+U.clamp(t,-n,n)),l.currentPitch=U.lerp(l.currentPitch,.05,e*.6),l.yawGroup.rotation.y=l.currentYaw,l.pitchGroup.rotation.x=-l.currentPitch;continue}let d=new G;l.yawGroup.getWorldPosition(d),d.y+=2.2*l.spec.turretScale;let f=lf(d,t,n,l.spec);if(!f.valid){l.inRange=!1,l.aimed=!1;continue}let p=$(f.worldYaw-this.heading),m=$(p-l.spec.restYaw),h=Math.abs(m)<=l.spec.arcHalfWidth;if(l.inArc=h,!h){l.aimed=!1;let t=$($(l.spec.restYaw+Math.sign(m)*l.spec.arcHalfWidth)-l.currentYaw),n=l.spec.traverseSpeed*o*e;l.currentYaw=$(l.currentYaw+U.clamp(t,-n,n)),l.yawGroup.rotation.y=l.currentYaw;continue}let g=$(p-l.currentYaw),_=l.spec.traverseSpeed*o*e;l.currentYaw=$(l.currentYaw+U.clamp(g,-_,_)),l.yawGroup.rotation.y=l.currentYaw;let v=U.clamp(f.pitch,.005,l.spec.maxElevation),y=v-l.currentPitch,b=l.spec.elevationSpeed*o*e;l.currentPitch+=U.clamp(y,-b,b),l.pitchGroup.rotation.x=-l.currentPitch;let x=Math.abs(g)<.045&&Math.abs(y)<.04;if(l.aimed=x,x&&l.reloadTimer<=0){l.reloadTimer=l.spec.reloadTime*(.94+Math.random()*.12),l.recoilOffset=l.spec.category===`main`?2.1:l.spec.category===`secondary`?.9:.4;let e=l.spec.dispersionRad*(1-this.rangingBonus)*s*c;for(let t of l.barrelTips){let n=new G;t.getWorldPosition(n);let r=(Math.random()+Math.random()-1)*e,a=(Math.random()+Math.random()-1)*e*.65,o=f.worldYaw+r,s=Math.max(.004,v+a),c=l.spec.muzzleVelocity*(.985+Math.random()*.03),u=Math.cos(s)*c;i.push({muzzlePos:n,velocity:new G(Math.sin(o)*u,Math.sin(s)*c,Math.cos(o)*u),turret:l}),this.stats.shotsFired++,l.spec.category===`main`?this.stats.mainShots++:l.spec.category===`secondary`?this.stats.secondaryShots++:l.spec.category===`torpedo`?this.stats.torpedoesFired++:this.stats.lightShots++}}}}checkProjectileHit(e,t,n,r){if(this.isSinking())return null;let i=e.position.x-this.position.x,a=e.position.z-this.position.z,o=this.config.length*.58;if(i*i+a*a>o*o)return null;let s=this.model.root.quaternion.clone().invert(),c=e.prevPosition.clone().sub(this.model.root.position).applyQuaternion(s),l=e.position.clone().sub(this.model.root.position).applyQuaternion(s),u=this.config.length*.5,d=this.config.beam*.5,f=this.config.freeboard,p=null,m=null,h=null;for(let t=1;t<=4;t++){let n=t/4,r=new G().lerpVectors(c,l,n);for(let e of this.model.turrets){if(e.destroyed||e.spec.category===`light`)continue;let t=e.spec.category===`main`?7.2:3.6;if(Math.abs(r.x-e.spec.position[0])<=t&&Math.abs(r.y-(e.spec.position[1]+2))<=t*.65&&Math.abs(r.z-e.spec.position[2])<=t){p=r,m=`turret`,h=e;break}}if(p)break;if(r.y>f&&r.y<=f+22&&Math.abs(r.x)<=d*.58&&Math.abs(r.z)<=u*.34){p=r,m=`superstructure`;break}if(r.y>=-this.config.draft*.7&&r.y<=f+1&&Math.abs(r.z)<=u){let t=Math.abs(r.z)/u,n=d*(t>.55?Math.max(.12,1-(t-.55)*1.9):1);if(Math.abs(r.x)<=n){if(p=r,r.z>u*.46)m=`bow`;else if(r.z<-u*.46)m=`stern`;else{let t=e.velocity.clone().applyQuaternion(s).normalize();m=r.y>f-2.2&&Math.abs(t.y)>.33?`deck`:`belt`}break}}}if(!p||!m)return null;let g=p.clone().applyQuaternion(this.model.root.quaternion).add(this.model.root.position),_=e.velocity.clone().applyQuaternion(s).normalize(),v=e.velocity.length()/Math.max(e.initialSpeed,1),y=e.spec.penetrationMm*(.45+.55*v),b=e.spec.damage,x=this.battleConfig.damageRules,S=this.damage.findCompartmentAt(p,m===`superstructure`),C=.55+.45*S.armorIntegrity,w=`penetration`,T=!1,E=!1,D;if(e.isTorpedo){w=`torpedo`,E=!0,S.armorIntegrity=Math.max(.05,S.armorIntegrity-.45),S.breachAreaM2+=2.65*b,S.waterM3=Math.min(S.volumeM3,S.waterM3+S.volumeM3*.42),this.damage.inflictCrewCasualties(S,.042*Math.min(1.6,b));for(let e of Object.keys(S.doors)){S.doors[e]=`damaged`;let t=this.damage.compartmentMap.get(e);t&&t.doors[S.id]&&(t.doors[S.id]=`damaged`)}for(let e of S.subsystemIds){let t=this.damage.getSubsystem(e);t&&!t.destroyed&&(t.integrity=Math.max(0,t.integrity-.65),t.integrity<=.05&&(t.integrity=0,t.destroyed=!0,this.stats.subsystemsDestroyed++,D=`${t.label} 被鱼雷炸毁`))}let e=this.damage.compartmentMap.get(`c_${S.sectionIdx}_center`);if(e)for(let i of e.subsystemIds){let e=this.damage.getSubsystem(i);if(e&&e.type===`magazine`&&!e.destroyed&&!e.floodedOut&&Math.random()<.22)return w=`detonation`,e.destroyed=!0,e.integrity=0,this.triggerSinking(`水下鱼雷在 ${e.label} 正下方引爆引发殉爆，舰体断裂沉没`,`detonation`,t,r),n.stats.hits++,n.stats.torpedoHits++,r({time:t,fleet:n.config.fleet,severity:`citadel`,text:`💥 ${n.config.nameCn} 533mm 鱼雷直击 ${this.config.nameCn} ${e.label} 下方水线，引发灾难性弹药库殉爆！`}),{hit:!0,worldPoint:g,zone:m,outcome:`detonation`,compartmentLabel:S.label,startedFire:!0,causedBreach:!0,moduleDamaged:`${e.label} 殉爆`}}return n.stats.hits++,n.stats.torpedoHits++,n.stats.breachesCaused++,r({time:t,fleet:n.config.fleet,severity:`citadel`,text:`💥 ${n.config.nameCn} 533mm 鱼雷命中 ${this.config.nameCn} ${S.label}，水线以下撕开巨大破口！`}),this.damage.recomputeDependencies(),this.damage.recomputeStability(),{hit:!0,worldPoint:g,zone:m,outcome:w,compartmentLabel:S.label,startedFire:!1,causedBreach:!0,moduleDamaged:D}}let O=e.spec.caliberMm,k=this.config.displacementTons;if(this.config.category===`TB`&&O>=203)return this.damage.crewAlive=0,S.breachAreaM2+=8,S.waterM3=S.volumeM3,this.triggerSinking(`遭 ${O}mm 大口径重炮直接命中，轻型艇体瞬间碎裂沉没`,`detonation`,t,r),n.stats.hits++,n.stats.citadels++,r({time:t,fleet:n.config.fleet,severity:`citadel`,text:`💥 ${n.config.nameCn} ${O}mm 重炮直接命中 ${this.config.nameCn}，艇体被彻底轰碎！`}),{hit:!0,worldPoint:g,zone:m,outcome:`citadel`,compartmentLabel:S.label,startedFire:!0,causedBreach:!0,moduleDamaged:`艇体结构彻底碎裂`};let A=1;this.config.category===`TB`?A=O>=100?3.2:1.6:this.config.category===`DD`?A=O>=305?3.4:O>=150?2.1:1.35:this.config.category===`CA`?A=O>=380?1.55:O>=203?1.2:1:this.config.category===`CL`?A=O>=305?2.4:O>=203?1.65:1.2:k<52e3&&O>=406&&(A=1.2);let j=S.armorIntegrity<.55?1.35:1,ee=b*A*j;if(e.spec.shellType===`AP`){if(m===`superstructure`){if(w=`overpen`,this.damage.inflictCrewCasualties(S,.0035*Math.min(1.5,b)),S.armorIntegrity=Math.max(.1,S.armorIntegrity-.06*ee),this.config.category===`DD`||this.config.category===`TB`){S.fireIntensity=Math.min(1,S.fireIntensity+.35*b),S.temperatureC+=55*b,T=!0;for(let e of S.subsystemIds){let t=this.damage.getSubsystem(e);t&&!t.destroyed&&(t.integrity=Math.max(0,t.integrity-.45*b),t.integrity<=.05&&(t.integrity=0,t.destroyed=!0))}}}else if(m===`bow`||m===`stern`)Math.abs(_.z)>.46||(this.config.category===`DD`||this.config.category===`TB`)&&O>=203?w=`penetration`:(w=`overpen`,p.y<=3&&(S.breachAreaM2+=.32*ee,E=!0),this.damage.inflictCrewCasualties(S,.004*Math.min(1.5,b)));else if(m===`turret`&&h){if(y>(h.spec.category===`main`?this.config.armor.turretFaceMm:80)*(.6+.4*h.integrity)*.9){if(w=`penetration`,h.integrity=Math.max(0,h.integrity-.42*b),this.damage.inflictCrewCasualties(S,.016*Math.min(1.5,b)),h.integrity<=.05?(h.destroyed=!0,this.stats.turretsDestroyed++,D=`${h.spec.label} 炮塔/炮管永久损毁`):(h.jammedTimer=Math.max(h.jammedTimer,12),D=`${h.spec.label} 遭击穿卡死`),h.magazineId&&b>=.8&&Math.random()<.25){let e=this.damage.getSubsystem(h.magazineId),n=e?this.damage.compartmentMap.get(e.compartmentId):void 0;n&&e&&!e.floodedOut&&!e.destroyed&&(n.fireIntensity=Math.min(1,n.fireIntensity+.55),n.temperatureC+=130,T=!0,r({time:t,fleet:this.config.fleet,severity:`fire`,text:`🔥 ${this.config.nameCn} ${h.spec.label} 提弹井闪燃，火焰窜入弹药库！`}))}}else w=`ricochet`,b>=.8&&Math.random()<.14&&(h.jammedTimer=6,D=`${h.spec.label} 震荡暂时卡滞`)}else if(m===`deck`){if(Math.acos(U.clamp(Math.abs(_.y),.05,1))>1.24)w=`ricochet`;else{let e=this.config.armor.deckMm*C/Math.max(.28,Math.abs(_.y));w=y>e*1.12?`citadel`:y>e*.72?`penetration`:`ricochet`}}else{let e=Math.abs(_.x);if(Math.acos(U.clamp(e,0,1))>U.degToRad(x.autobounceAngleDeg))w=`ricochet`;else{let t=this.config.armor.beltMm*C/Math.max(.32,e);w=y>this.config.armor.citadelBeltMm*C/Math.max(.32,e)*1.02?`citadel`:y>t*.72?`penetration`:`ricochet`}}if(w===`penetration`||w===`citadel`){let n=w===`citadel`?1.55:1;S.armorIntegrity=Math.max(.08,S.armorIntegrity-.18*ee*n);let i=w===`citadel`?.028:.011,a=this.config.category===`DD`||this.config.category===`TB`?1.8:1;if(this.damage.inflictCrewCasualties(S,i*Math.min(1.5,b)*a),S.side!==`super`&&(p.y<=4||w===`citadel`||A>=2)){let e=(w===`citadel`?1.25:.85)*ee*(.75+Math.random()*.55);S.breachAreaM2+=e,A>=2&&(S.waterM3=Math.min(S.volumeM3,S.waterM3+S.volumeM3*.34)),E=!0}if((this.config.category===`DD`||this.config.category===`TB`)&&O>=203)for(let e of Object.keys(S.doors)){let t=this.damage.compartmentMap.get(e);t&&t.side!==`super`&&(t.breachAreaM2+=.9*b,t.waterM3=Math.min(t.volumeM3,t.waterM3+t.volumeM3*.22),S.doors[e]=`damaged`,t.doors[S.id]&&(t.doors[S.id]=`damaged`))}else for(let e of Object.keys(S.doors))if(Math.random()<.4*n){S.doors[e]=`damaged`;let t=this.damage.compartmentMap.get(e);t&&t.doors[S.id]&&(t.doors[S.id]=`damaged`)}Math.random()<e.spec.fireChance*n&&(S.fireIntensity=Math.min(1,S.fireIntensity+.48*b),S.temperatureC+=80*b,T=!0);let o=[...S.subsystemIds];if(w===`citadel`&&S.side!==`center`){let e=this.damage.compartmentMap.get(`c_${S.sectionIdx}_center`);e&&o.push(...e.subsystemIds)}for(let i of o){let a=this.damage.getSubsystem(i);if(!(!a||a.destroyed||a.floodedOut)){if(a.type===`magazine`&&w===`citadel`&&b>=.75){let n=m===`deck`?1.55:1,i=S.armorIntegrity<.65?1.4:1,o=Math.min(.45,x.directMagazineDetonationChance*n*i);if(Math.random()<o){w=`detonation`,a.destroyed=!0,a.integrity=0,this.triggerSinking(`${a.label} 遭 ${e.spec.caliberMm}mm 穿甲弹击穿引爆，发生剧烈弹药库殉爆沉没`,`detonation`,t,r);break}S.fireIntensity=Math.min(1,S.fireIntensity+.68),S.temperatureC+=135,T=!0}else a.integrity=Math.max(0,a.integrity-(.38+Math.random()*.35)*ee*n),a.integrity<=.05?(a.integrity=0,a.destroyed=!0,this.stats.subsystemsDestroyed++,D=`${a.label} 永久损毁`):D=`${a.label} 受损 (${Math.round(a.integrity*100)}%)`}}}}else{if(y>=(m===`superstructure`?this.config.armor.superstructureMm:m===`bow`||m===`stern`?this.config.armor.bowSternMm:this.config.armor.beltMm)*.85){w=`penetration`,S.armorIntegrity=Math.max(.1,S.armorIntegrity-.14*ee);let t=this.config.category===`DD`||this.config.category===`TB`?1.7:1;if(this.damage.inflictCrewCasualties(S,.0085*Math.min(1.4,Math.max(.25,b))*t),S.side!==`super`&&(p.y<=3.2||A>=1.6)&&Math.random()<Math.min(.95,e.spec.floodChance*A)&&(S.breachAreaM2+=.52*ee,A>=2&&(S.waterM3=Math.min(S.volumeM3,S.waterM3+S.volumeM3*.25)),E=!0),this.config.category===`DD`||this.config.category===`TB`)for(let e of S.subsystemIds){let t=this.damage.getSubsystem(e);t&&!t.destroyed&&t.type!==`magazine`&&(t.integrity=Math.max(0,t.integrity-.35*ee),t.integrity<=.05&&(t.integrity=0,t.destroyed=!0,this.stats.subsystemsDestroyed++,D=`${t.label} 被高爆弹炸毁`))}}else w=`shatter`,this.damage.inflictCrewCasualties(S,8e-4*Math.min(1.2,Math.max(.2,b)));let t=m===`superstructure`?1.55:1;if(Math.random()<e.spec.fireChance*t&&(S.fireIntensity=Math.min(1,S.fireIntensity+.55*Math.max(.35,b)),S.temperatureC+=65*Math.max(.4,b),T=!0),Math.random()<.25*Math.max(.4,b))for(let e of Object.keys(S.doors))S.doors[e]===`intact`&&Math.random()<.4&&(S.doors[e]=`damaged`);if(m===`superstructure`)for(let e of S.subsystemIds){let t=this.damage.getSubsystem(e);t&&!t.destroyed&&(t.integrity=Math.max(0,t.integrity-.32*Math.max(.35,b)),t.integrity<=.05&&(t.integrity=0,t.destroyed=!0,this.stats.subsystemsDestroyed++,D=`${t.label} 被高爆弹摧毁`))}}return n.stats.hits++,w===`citadel`||w===`detonation`?n.stats.citadels++:w===`penetration`?n.stats.penetrations++:w===`overpen`?n.stats.overpens++:w===`ricochet`&&n.stats.ricochets++,T&&n.stats.firesStarted++,E&&n.stats.breachesCaused++,w===`detonation`?r({time:t,fleet:this.config.fleet,severity:`citadel`,text:`💥 ${n.config.nameCn} ${e.spec.caliberMm}mm 穿甲弹直接引爆 ${this.config.nameCn} 弹药库！`}):w===`citadel`?r({time:t,fleet:n.config.fleet,severity:`citadel`,text:`🎯 ${n.config.nameCn} ${e.spec.caliberMm}mm 击穿 ${this.config.nameCn} ${S.label}${D?`（${D}）`:``}！`}):D&&r({time:t,fleet:this.config.fleet,severity:`hit`,text:`⚠ ${this.config.nameCn} ${D}`}),E&&w!==`detonation`&&r({time:t,fleet:this.config.fleet,severity:`flood`,text:`🌊 ${this.config.nameCn} ${S.label} 产生破口进水！`}),T&&w!==`detonation`&&r({time:t,fleet:this.config.fleet,severity:`fire`,text:`🔥 ${this.config.nameCn} ${S.label} 中弹起火！`}),this.damage.recomputeDependencies(),this.damage.recomputeStability(),{hit:!0,worldPoint:g,zone:m,outcome:w,compartmentLabel:S.label,startedFire:T,causedBreach:E,moduleDamaged:D}}applyCollisionImpact(e,t,n,r,i){if(this.isSinking())return;let a=this.config.displacementTons,o=e.config.displacementTons,s=o/(a+o),c=U.clamp(e.config.armor.beltMm/Math.max(8,this.config.armor.beltMm),.12,6),l=this.model.root.quaternion.clone().invert(),u=t.clone().sub(this.model.root.position).applyQuaternion(l),d=this.damage.findCompartmentAt(u,!1);if(o>=a*5&&n>=6.5){for(let e of this.damage.compartments)e.side!==`super`&&Math.abs(e.sectionIdx-d.sectionIdx)<=2&&(e.breachAreaM2+=5.5,e.waterM3=e.volumeM3);this.damage.crewAlive=Math.max(0,this.damage.crewAlive*.25),this.triggerSinking(`遭大吨位主力舰 ${e.config.nameCn}(${o.toLocaleString()}t) 撞击碾压，龙骨断裂迅速倾覆沉没`,`capsize`,r,i),i({time:r,fleet:this.config.fleet,severity:`citadel`,text:`💥 撞击碾压！${e.config.nameCn}(${o.toLocaleString()}t) 将 ${this.config.nameCn}(${a.toLocaleString()}t) 拦腰撞断！`});return}let f=n/18*s*Math.sqrt(c);if(f<.04){o>=2e3&&i({time:r,fleet:this.config.fleet,severity:`info`,text:`⚓ ${this.config.nameCn} 与 ${e.config.nameCn} 发生轻微刮擦，厚重装甲未受实质损伤`});return}let p=U.clamp(f*2.8,.15,4.5);d.breachAreaM2+=p,d.armorIntegrity=Math.max(.1,d.armorIntegrity-f*.4),d.waterM3=Math.min(d.volumeM3,d.waterM3+d.volumeM3*Math.min(.45,f*.35)),this.damage.inflictCrewCasualties(d,Math.min(.08,f*.025));for(let e of Object.keys(d.doors))if(Math.random()<Math.min(.85,f)){d.doors[e]=`damaged`;let t=this.damage.compartmentMap.get(e);t&&t.doors[d.id]&&(t.doors[d.id]=`damaged`)}this.speed*=Math.max(.35,1-s*.6),this.damage.recomputeDependencies(),this.damage.recomputeStability(),i({time:r,fleet:this.config.fleet,severity:`flood`,text:`💥 舰船相撞！${this.config.nameCn} ${d.label} 与 ${e.config.nameCn} 猛烈碰撞，撕开 ${p.toFixed(1)}m² 破口进水！`})}triggerSinking(e,t,n,r){this.isSinking()||(this.statusState=`sinking`,this.sinkMode=t,this.endReason=e,this.sinkProgress=0,Math.abs(this.damage.stability.listAngleDeg)>3&&(this.sinkRollDir=Math.sign(this.damage.stability.listAngleDeg)),Math.abs(this.damage.stability.trimAngleDeg)>1.5&&(this.sinkPitchDir=Math.sign(this.damage.stability.trimAngleDeg)),r({time:n,fleet:this.config.fleet,severity:`sink`,text:`⚓ ${this.config.nameCn} 沉没：${e}`}))}updateSinking(e,t,n){let r=this.sinkMode===`detonation`?.13:this.sinkMode===`capsize`?.08:.075;this.sinkProgress=Math.min(1,this.sinkProgress+e*r),this.sinkProgress>=1&&(this.statusState=`sunk`),this.speed=Math.max(0,this.speed-e*5),this.velocity.set(Math.sin(this.heading)*this.speed,0,Math.cos(this.heading)*this.speed),this.position.addScaledVector(this.velocity,e);let i=n(this.position.x,this.position.z,t),a=this.damage.stability.extraDraftM,o=U.degToRad(this.damage.stability.listAngleDeg),s=U.degToRad(this.damage.stability.trimAngleDeg),c=a+this.sinkProgress**1.5*48,l=o,u=s;if(this.sinkMode===`capsize`){let e=1-(1-this.sinkProgress)**2.2;l=o+this.sinkRollDir*e*2.45,u=s+this.sinkPitchDir*this.sinkProgress*.22,c=a+(Math.max(0,this.sinkProgress-.18)/.82)**1.6*44}else this.sinkMode===`detonation`?(l=o+this.sinkRollDir*this.sinkProgress*1.65,u=s+this.sinkPitchDir*this.sinkProgress*.58,c=a+this.sinkProgress**1.25*52):(l=o+this.sinkRollDir*this.sinkProgress*.55,u=s+this.sinkPitchDir*this.sinkProgress**1.2*.68);this.model.root.position.set(this.position.x,i*.35-c,this.position.z),this.model.hullGroup.rotation.z=l,this.model.hullGroup.rotation.x=u,this.model.root.updateMatrixWorld(!0)}consumeWakeInterval(e){return this.speed<4?!1:(this.wakeEmitAccum+=e,this.wakeEmitAccum>=.14&&(this.wakeEmitAccum=0,!0))}consumeSmokeInterval(e){return this.smokeEmitAccum+=e,this.smokeEmitAccum>=.16&&(this.smokeEmitAccum=0,!0)}},hf=class{fleet;aiConfig;crossSide;tCrossAnnouncedCooldown=0;constructor(e,t=Ku.ai){this.fleet=e,this.aiConfig=t,this.crossSide=e===`teamA`?1:-1}computeOrders(e,t,n,r,i){this.tCrossAnnouncedCooldown>0&&(this.tCrossAnnouncedCooldown=Math.max(0,this.tCrossAnnouncedCooldown-e));let a=new Map,o=n.filter(e=>e.statusState===`combat`),s=o.filter(e=>e.config.category===`CV`),c=o.filter(e=>e.config.category===`BB`||e.config.category===`BC`||e.config.category===`CA`||e.config.category===`CL`),l=o.filter(e=>e.config.category===`DD`||e.config.category===`TB`),u=c.length>0?c:l.length>0?l:s,d=u[0]??null,f=r.filter(e=>!e.isSinking()),p=f.filter(e=>e.statusState===`combat`),m=p.length>0?p:f;if(!d||m.length===0)return{fleet:this.fleet,flagshipId:d?.config.id??null,tacticSummary:`待命`,isCrossingT:!1,orders:a};let h=new G,g=0,_=0,v=0;for(let e of m)h.add(e.position),g+=Math.sin(e.heading),_+=Math.cos(e.heading),v+=e.speed;h.divideScalar(m.length),v/=m.length;let y=Math.atan2(g,_),b=new G(Math.sin(y),0,Math.cos(y)),x=new G(b.z,0,-b.x),S=m[0],C=-1/0;for(let e of m){let t=e.position.clone().sub(h).dot(b);t>C&&(C=t,S=e)}let w=new G().subVectors(h,d.position),T=w.length(),E=new G(Math.sin(d.heading),0,Math.cos(d.heading)),D=w.clone().normalize().dot(E),O=this.aiConfig.maxCombatDistance,k=D>.72&&T<O*.85,A=new G().subVectors(d.position,S.position).clone().normalize().dot(b),j=Math.abs(Math.sin(d.heading-y)),ee=A>.58&&j>.65&&T<O*.92;ee&&this.tCrossAnnouncedCooldown<=0&&i&&(this.tCrossAnnouncedCooldown=35,i(this.fleet===`teamA`?`红方舰队`:`蓝方舰队`));let M=Math.max(580,Math.min(1150,v*22+480)),te=Math.max(550,this.aiConfig.preferredRangeMin*.85)+Math.sin(t*.08)*140,N=S.position.clone().addScaledVector(b,M).addScaledVector(x,this.crossSide*te),P,ne,re;if(T>O*.95)ne=N,P=Math.atan2(N.x-d.position.x,N.z-d.position.z),re=`战列线接敌逼近`;else if(k){let e=y,t=$(y+Math.PI);P=Math.abs($(e-d.heading))<=Math.abs($(t-d.heading))?e:t,ne=d.position.clone().add(new G(Math.sin(P)*600,0,Math.cos(P)*600)),re=`战列线防被抢T转向`}else if(ee){let e=$(y+Math.PI/2),t=$(y-Math.PI/2);P=Math.abs($(e-d.heading))<=Math.abs($(t-d.heading))?e:t,ne=d.position.clone().add(new G(Math.sin(P)*550,0,Math.cos(P)*550)),re=`战列线 T 字有利齐射!`}else d.position.distanceTo(N)<260&&(this.crossSide*=-1),ne=N,P=Math.atan2(N.x-d.position.x,N.z-d.position.z),re=`战列线抢 T 头机动`;let F=d.config.maxSpeedUnits;for(let e of u){let t=e.config.maxSpeedUnits*Math.max(.45,e.damage.metrics.propulsionOutput);t<F&&(F=t)}let ie=U.clamp(F/Math.max(1,d.config.maxSpeedUnits)*.9,.55,.94);a.set(d.config.id,{role:`flagship`,waypoint:ne,desiredHeading:P,recommendedThrottle:ie,tacticLabel:re});for(let e=1;e<u.length;e++){let t=u[e],n=u[e-1],r=(n.config.length+t.config.length)*.5+150,i=new G(Math.sin(n.heading),0,Math.cos(n.heading)),o=n.position.clone().addScaledVector(i,-r),s=new G().subVectors(o,t.position),c=s.length(),l=Math.atan2(s.x,s.z),d=c>90?l:n.heading,f=t.position.distanceTo(n.position),p=ie;f<r*.82?p=.42:f<r*.96?p=ie*.78:f>r*1.25&&(p=1),a.set(t.config.id,{role:`line_follower`,waypoint:o,desiredHeading:d,recommendedThrottle:p,tacticLabel:ee?`战列线 T 字齐射`:`战列线跟航齐射`})}l.forEach((e,t)=>{let n=t%2==0?1:-1,r=h.clone().addScaledVector(b,220).addScaledVector(x,n*(420+t*90)),i=Math.atan2(r.x-e.position.x,r.z-e.position.z);a.set(e.config.id,{role:`escort_screen`,waypoint:r,desiredHeading:i,recommendedThrottle:.98,tacticLabel:`侧翼高速雷击突击`})});let ae=this.aiConfig.carrierStandoffRange??3750,oe=this.aiConfig.arenaRadius??4600,I=new G;if(c.length>0){for(let e of c)I.add(e.position);I.divideScalar(c.length)}return s.forEach((e,n)=>{let r=e.config.airWing?.strikeRange??3800,i=e.aircraftReserve>0,o=null,s=1/0,l=0,u=m[0],d=1/0;for(let t of m){let n=e.position.distanceTo(t.position);n<d&&(d=n,u=t);let r=t.config.category===`BB`||t.config.category===`BC`||t.config.category===`CA`||t.config.category===`CL`,i=t.config.category===`DD`||t.config.category===`TB`;if(!r&&!i)continue;let a=t.getMainGunCapability().maxRange,c=Math.max(r?2200:1550,a),f=n-c;f<s&&(s=f,o=t,l=c)}let f=new G().subVectors(h,e.position),p=f.length(),g=Math.atan2(f.x,f.z),_=o??u,v=e.position.distanceTo(_.position),y=new G().subVectors(_.position,e.position).setY(0).normalize(),b=new G().subVectors(e.velocity,_.velocity).dot(y),x=Math.max(0,b)*14,S=e.flightDeckBlocked||!i?900:520,C=o?l+S:ae,w=i&&!e.flightDeckBlocked?Math.max(C,r*.92):Math.max(C,ae+700),T=Math.min(w,Math.max(ae,C)+n*240),E,D=.86,O=e.flightDeckBlocked?`甲板起火·全速规避抢修`:`航母防区外放飞作业`;if(o!==null&&v<l+360+x||u.config.category!==`CV`&&d<2200){let r=e.position.x-_.position.x,i=e.position.z-_.position.z,a=Math.atan2(r,i),s=Math.hypot(e.position.x,e.position.z);if(s>oe*.9){let t=Math.atan2(-e.position.x,-e.position.z),n=U.clamp((s-oe*.9)/(oe*.25),0,1),r=U.lerp(.22*Math.PI,.36*Math.PI,n),i=$(a+r),o=$(a-r),l=n=>{let r=-Math.abs($(n-t));if(c.length>0){let t=Math.atan2(I.x-e.position.x,I.z-e.position.z);r-=Math.abs($(n-t))*.35}return r};E=l(i)>=l(o)?i:o,O=`航母高速绕航·规避主炮射程`}else{let r=a;if(c.length>0){let t=new G().subVectors(I,_.position).setY(0);if(t.lengthSq()>1){t.normalize();let n=I.clone().addScaledVector(t,1400),i=$(Math.atan2(n.x-e.position.x,n.z-e.position.z)-a);Math.abs(i)<Math.PI*.42&&(r=$(a+i*.32))}}E=$(r+Math.sin(t*.16+n)*.08),O=o&&v<l?`紧急脱离敌舰主炮火力!`:`航母全速拉距·规避炮战`}D=1}else if(i&&!e.flightDeckBlocked&&d>r*.93)E=$(g-this.crossSide*.42),D=.88,O=`航母机动至放飞射程`;else{let t=o?v:p,n=o?Math.atan2(_.position.x-e.position.x,_.position.z-e.position.z):g,r=U.clamp((t-T)/520,-.85,.48);E=$(n-this.crossSide*(Math.PI*.5-r*.78)),D=r<-.15?.96:.8,O=e.flightDeckBlocked?`甲板起火·防区外抢修`:i?`航母防区外放飞作业`:`机库耗尽·远距机动避战`}a.set(e.config.id,{role:`carrier_standoff`,waypoint:e.position.clone().add(new G(Math.sin(E)*450,0,Math.cos(E)*450)),desiredHeading:E,recommendedThrottle:D,tacticLabel:O})}),{fleet:this.fleet,flagshipId:d.config.id,tacticSummary:c.length===0&&s.length>0?`航母航空打击阵位`:re,isCrossingT:ee,orders:a}}};function gf(){return{engine:1,leftWing:1,rightWing:1,tail:1,fuelTank:1,fuelFire:!1,pilotAlive:!0,armament:1,snappedWing:`none`,fatalReason:null}}function _f(e,t,n){let r=U.clamp(t/84,.08,1.35),i=Math.random(),a=`机身蒙皮`,o=!1,s=`none`,c=n&&r>=.3?2:1;for(let t=0;t<c;t++){let n=t===0?i:Math.random(),c=t===0?1:.45;n<.24?(e.engine=Math.max(0,e.engine-r*.68*c),a=e.engine<=.05?`发动机报废停转`:`发动机受损`,e.engine<.45&&Math.random()<.3&&(e.fuelFire=!0,o=!0)):n<.44?(e.leftWing=Math.max(0,e.leftWing-r*.72*c),a=e.leftWing<=.05?`左翼折断`:`左翼翼梁受损`,e.leftWing<=.05&&e.snappedWing===`none`&&(e.snappedWing=`left`,s=`left`)):n<.64?(e.rightWing=Math.max(0,e.rightWing-r*.72*c),a=e.rightWing<=.05?`右翼折断`:`右翼翼梁受损`,e.rightWing<=.05&&e.snappedWing===`none`&&(e.snappedWing=`right`,s=`right`)):n<.79?(e.fuelTank=Math.max(0,e.fuelTank-r*.72*c),a=`机翼/机身油箱击穿`,e.fuelTank<.62&&Math.random()<.46&&(e.fuelFire=!0,o=!0,a=`油箱起火燃烧`)):n<.91?(e.tail=Math.max(0,e.tail-r*.76*c),a=e.tail<=.05?`尾翼舵面炸毁`:`尾翼受损`):n<.965?(e.armament=Math.max(0,e.armament-r*.8*c),a=`航炮/挂架受损`):r>.46?(e.pilotAlive=!1,a=`飞行员中弹阵亡`):(e.engine=Math.max(0,e.engine-r*.35),a=`座舱防弹风挡受创`)}return e.fatalReason||(e.pilotAlive?e.snappedWing===`none`?e.tail<=.05?e.fatalReason=`尾翼炸毁俯仰失控`:e.engine<=.04?e.fatalReason=`发动机报废失速坠海`:e.leftWing+e.rightWing<.55&&(e.fatalReason=`双翼严重破损失去升力`):e.fatalReason=e.snappedWing===`left`?`左翼折断螺旋坠毁`:`右翼折断螺旋坠毁`:e.fatalReason=`飞行员阵亡失控`),{hitPartCn:a,fatalReason:e.fatalReason,wingSnapped:s,ignited:o}}function vf(e,t){return e.fatalReason||e.fuelFire&&(e.fuelTank=Math.max(0,e.fuelTank-t*.14),e.engine=Math.max(0,e.engine-t*.075),e.leftWing=Math.max(0,e.leftWing-t*.055),e.rightWing=Math.max(0,e.rightWing-t*.055),e.fuelTank<=.02?e.fatalReason=`油箱殉爆空中解体`:e.engine<=.04?e.fatalReason=`机火烧毁发动机坠海`:(e.leftWing<=.05||e.rightWing<=.05)&&(e.snappedWing=e.leftWing<=.05?`left`:`right`,e.fatalReason=`机翼被大火烧断坠毁`)),e.fatalReason}function yf(e){let t=[];return e.fuelFire&&t.push(`油箱🔥`),e.engine<.85&&t.push(`发${Math.round(e.engine*100)}%`),(e.leftWing<.85||e.rightWing<.85)&&t.push(`翼${Math.round(Math.min(e.leftWing,e.rightWing)*100)}%`),e.tail<.85&&t.push(`尾${Math.round(e.tail*100)}%`),e.pilotAlive||t.push(`飞行员阵亡`),t.length>0?t.join(` · `):`机体完好`}function bf(e){return[{name:`发动机`,integrity:e.engine,destroyed:e.engine<=.05},{name:`左翼`,integrity:e.leftWing,destroyed:e.leftWing<=.05},{name:`右翼`,integrity:e.rightWing,destroyed:e.rightWing<=.05},{name:`尾翼`,integrity:e.tail,destroyed:e.tail<=.05},{name:`油箱`,integrity:e.fuelTank,onFire:e.fuelFire,destroyed:e.fuelTank<=.02},{name:`飞行员`,integrity:+!!e.pilotAlive,destroyed:!e.pilotAlive}]}function xf(e){return{frontArmorMm:e?76:36,sideArmorMm:e?38:25,rearArmorMm:e?28:20,leftTrack:1,rightTrack:1,engine:1,fuelTank:1,onFire:!1,turretRing:1,gunBreech:1,ammoRack:1,crewAlive:e?5:4,crewTotal:e?5:4,trackRepairTimer:0,destroyed:!1,ammoDetonated:!1,killReason:null}}function Sf(e,t,n,r,i){if(e.destroyed)return{outcome:`penetration`,hitDesc:`残骸命中`,destroyed:!0};let a=Math.abs(i),o=a<Math.PI*.28?e.frontArmorMm:a>Math.PI*.72?e.rearArmorMm:e.sideArmorMm;if(r){let r=U.clamp(n,.15,2.2),i=Math.random();return r>=.95&&t>=o*.6?(e.engine=Math.max(0,e.engine-r*.65),e.ammoRack=Math.max(0,e.ammoRack-r*.55),e.crewAlive=Math.max(0,e.crewAlive-(r>1.2?3:2)),Math.random()<.45&&(e.onFire=!0)):i<.45?Math.random()<.5?e.leftTrack=Math.max(0,e.leftTrack-r*.75):e.rightTrack=Math.max(0,e.rightTrack-r*.75):i<.72?(e.gunBreech=Math.max(0,e.gunBreech-r*.55),e.turretRing=Math.max(0,e.turretRing-r*.5)):(e.engine=Math.max(0,e.engine-r*.55),Math.random()<.4&&(e.onFire=!0)),Cf(e,`破片/冲击波命中`)}let s=o*(.92+Math.random()*.24);if(t<s*.72)return Math.random()<.22?(e.leftTrack=Math.max(0,e.leftTrack-.35),{outcome:`ricochet`,hitDesc:`正面装甲跳弹(震伤履带)`,destroyed:!1}):{outcome:`ricochet`,hitDesc:`装甲跳弹未击穿`,destroyed:!1};if(t<s)return{outcome:`nonpen`,hitDesc:`装甲阻挡未击穿`,destroyed:!1};let c=U.clamp(n,.35,1.8),l=Math.random(),u=`装甲击穿`;if(a>Math.PI*.65||l<.24)e.engine=Math.max(0,e.engine-.75*c),e.fuelTank=Math.max(0,e.fuelTank-.65*c),Math.random()<.52&&(e.onFire=!0),u=e.onFire?`发动机击穿起火`:`动力舱受损`;else if(l<.44)Math.random()<.5?e.leftTrack=Math.max(0,e.leftTrack-.95*c):e.rightTrack=Math.max(0,e.rightTrack-.95*c),u=`履带遭击断`;else if(l<.64)e.turretRing=Math.max(0,e.turretRing-.65*c),e.gunBreech=Math.max(0,e.gunBreech-.7*c),Math.random()<.65&&(e.crewAlive=Math.max(0,e.crewAlive-1)),u=e.gunBreech<=.05?`主炮炮闩炸毁`:`炮塔座圈受损`;else if(l<.84){let t=c>.9?2:1;e.crewAlive=Math.max(0,e.crewAlive-t),u=`战斗室破片致 ${t} 名车组成员阵亡`}else{if(e.ammoRack=Math.max(0,e.ammoRack-.95*c),e.ammoRack<=.08||Math.random()<.38*c)return e.ammoRack=0,e.ammoDetonated=!0,e.destroyed=!0,e.crewAlive=0,e.killReason=`弹药架殉爆飞炮塔`,{outcome:`ammo_detonation`,hitDesc:`弹药架殉爆飞炮塔！`,destroyed:!0};e.onFire=!0,u=`弹药架受损起火`}return Cf(e,u)}function Cf(e,t){return e.ammoRack<=.05?(e.ammoDetonated=!0,e.destroyed=!0,e.crewAlive=0,e.killReason=`弹药架殉爆`,{outcome:`ammo_detonation`,hitDesc:`弹药架殉爆！`,destroyed:!0}):e.crewAlive<2?(e.destroyed=!0,e.killReason=`车组成员失能(弃车)`,{outcome:`penetration`,hitDesc:`${t} · 车组成员阵亡瘫痪`,destroyed:!0}):{outcome:`penetration`,hitDesc:t,destroyed:!1}}function wf(e,t){if(e.destroyed)return{justBurnedOut:!1,ammoCookoff:!1};if(!e.onFire&&(e.leftTrack<=.05||e.rightTrack<=.05)&&e.crewAlive>=2&&(e.trackRepairTimer+=t,e.trackRepairTimer>=12&&(e.trackRepairTimer=0,e.leftTrack<=.05&&(e.leftTrack=.52),e.rightTrack<=.05&&(e.rightTrack=.52))),e.onFire){if(e.engine=Math.max(0,e.engine-t*.09),e.ammoRack=Math.max(0,e.ammoRack-t*.11),e.ammoRack<=.05)return e.ammoDetonated=!0,e.destroyed=!0,e.crewAlive=0,e.killReason=`车体大火引燃弹药架殉爆`,{justBurnedOut:!0,ammoCookoff:!0};if(e.engine<=.02&&e.fuelTank<=.15)return e.destroyed=!0,e.killReason=`车体焚毁弃车`,{justBurnedOut:!0,ammoCookoff:!1}}return{justBurnedOut:!1,ammoCookoff:!1}}function Tf(e){return e.destroyed||e.leftTrack<=.05||e.rightTrack<=.05||e.engine<=.05?0:U.clamp(e.engine*Math.min(e.leftTrack,e.rightTrack),.25,1)}function Ef(e){let t=[`乘员${e.crewAlive}/${e.crewTotal}`];return e.onFire&&t.push(`起火🔥`),(e.leftTrack<=.05||e.rightTrack<=.05)&&t.push(`断履带`),e.engine<.7&&t.push(`发${Math.round(e.engine*100)}%`),e.gunBreech<=.05?t.push(`炮闩毁`):e.turretRing<=.05&&t.push(`座圈卡死`),e.ammoRack<.75&&t.push(`弹药架${Math.round(e.ammoRack*100)}%`),t.join(` · `)}function Df(e){return[{name:`左履带`,integrity:e.leftTrack,destroyed:e.leftTrack<=.05},{name:`右履带`,integrity:e.rightTrack,destroyed:e.rightTrack<=.05},{name:`发动机`,integrity:e.engine,onFire:e.onFire,destroyed:e.engine<=.05},{name:`炮塔座圈`,integrity:e.turretRing,destroyed:e.turretRing<=.05},{name:`主炮炮闩`,integrity:e.gunBreech,destroyed:e.gunBreech<=.05},{name:`弹药架`,integrity:e.ammoRack,onFire:e.onFire&&e.ammoRack<.6,destroyed:e.ammoRack<=.05},{name:`乘员 ${e.crewAlive}/${e.crewTotal}`,integrity:e.crewAlive/e.crewTotal,destroyed:e.crewAlive<2}]}function Of(){return{gunBarrel:1,carriage:1,ammoPile:1,crewAlive:5,crewTotal:5,destroyed:!1,ammoCookoff:!1}}function kf(e,t){let n=U.clamp(t,.2,1.8),r=Math.random(),i=`火炮阵地受创`;if(r<.3)e.gunBarrel=Math.max(0,e.gunBarrel-.75*n),i=e.gunBarrel<=.05?`炮管/炮闩炸毁`:`炮身受损`;else if(r<.55)e.carriage=Math.max(0,e.carriage-.7*n),i=`炮架/瞄准具受损`;else if(r<.82){let t=n>.85?2:1;e.crewAlive=Math.max(0,e.crewAlive-t),i=`炮班阵亡 ${t} 人`}else{if(e.ammoPile=Math.max(0,e.ammoPile-.9*n),e.ammoPile<=.1)return e.ammoCookoff=!0,e.destroyed=!0,e.crewAlive=0,{hitDesc:`阵地弹药堆殉爆！`,destroyed:!0,ammoCookoff:!0};i=`弹药堆引燃`}return(e.gunBarrel<=.05||e.carriage<=.05||e.crewAlive<=1)&&(e.destroyed=!0),{hitDesc:i,destroyed:e.destroyed,ammoCookoff:!1}}function Af(e){return`炮管${Math.round(e.gunBarrel*100)}% · 炮架${Math.round(e.carriage*100)}% · 炮班${e.crewAlive}/${e.crewTotal}`}function jf(){return{buoyancy:1,breachRate:0,engine:1,bowRamp:1,onFire:!1,sunk:!1}}function Mf(e,t){let n=U.clamp(t,.2,2),r=Math.random(),i=`艇体受损`;return r<.48?(e.buoyancy=Math.max(0,e.buoyancy-.42*n),e.breachRate+=.06*n,i=`艇体破口进水`):r<.78?(e.engine=Math.max(0,e.engine-.65*n),Math.random()<.35&&(e.onFire=!0),i=e.engine<=.05?`推进主机损毁`:`主机受损减速`):(e.bowRamp=Math.max(0,e.bowRamp-.6*n),e.buoyancy=Math.max(0,e.buoyancy-.25*n),i=`跳板与前舱受损`),e.buoyancy<=.02&&(e.sunk=!0),{hitDesc:i,sunk:e.sunk}}function Nf(e,t){return e.sunk?!0:(e.breachRate>0&&(e.buoyancy=Math.max(0,e.buoyancy-e.breachRate*t)),e.onFire&&(e.engine=Math.max(0,e.engine-t*.08),e.buoyancy=Math.max(0,e.buoyancy-t*.05)),e.buoyancy<=.02&&(e.sunk=!0),e.sunk)}function Pf(e){let t=[`浮力${Math.round(e.buoyancy*100)}%`,`主机${Math.round(e.engine*100)}%`];return e.onFire&&t.push(`起火🔥`),t.join(` · `)}function Ff(){return{casemate:1,gunMount:1,rangefinder:1,magazine:1,onFire:!1,destroyed:!1,magazineDetonated:!1}}function If(e,t,n=!1){let r=U.clamp(t,.12,1.8),i=n?1:.45+(1-e.casemate)*.55,a=Math.random(),o=`混凝土掩体受创`;if(n)e.onFire=!0,e.gunMount=Math.max(0,e.gunMount-.34*r),e.magazine=Math.max(0,e.magazine-.28*r),o=`火焰喷入射击孔焚毁炮位`;else if(a<.3)e.casemate=Math.max(0,e.casemate-.55*r),o=`混凝土炮廓剥落受损`;else if(a<.62)e.gunMount=Math.max(0,e.gunMount-.58*r*i),o=e.gunMount<=.05?`海岸炮管/炮架炸毁`:`火炮机构受损`;else if(a<.84)e.rangefinder=Math.max(0,e.rangefinder-.85*r),o=e.rangefinder<=.1?`要塞测距仪被毁(精度大幅下降)`:`测距观瞄受损`;else{if(e.magazine=Math.max(0,e.magazine-.68*r*i),e.magazine<=.08)return e.magazineDetonated=!0,e.destroyed=!0,{hitDesc:`要塞地下弹药库殉爆！`,destroyed:!0,detonated:!0};Math.random()<.45&&(e.onFire=!0),o=`弹药廊道受损`}return(e.gunMount<=.05||e.casemate<=.05&&e.gunMount<.35)&&(e.destroyed=!0),{hitDesc:o,destroyed:e.destroyed,detonated:!1}}function Lf(e){let t=[`炮架${Math.round(e.gunMount*100)}%`,`炮廓${Math.round(e.casemate*100)}%`,e.rangefinder<=.1?`测距毁`:`测距${Math.round(e.rangefinder*100)}%`];return e.onFire&&t.push(`火🔥`),t.join(` · `)}function Rf(){return{runway:1,hangar:1,controlTower:1,fuelDepot:1,onFire:!1,destroyed:!1}}function zf(e,t){let n=U.clamp(t,.15,1.6),r=Math.random(),i=`机场受创`,a=0;return r<.38?(e.runway=Math.max(0,e.runway-.42*n),i=e.runway<.25?`跑道炸出巨坑无法起降`:`跑道破损`):r<.68?(e.hangar=Math.max(0,e.hangar-.45*n),a=Math.max(1,Math.round(2*n)),i=`机库遇袭(地面损毁 ${a} 架)`):r<.85?(e.controlTower=Math.max(0,e.controlTower-.65*n),i=`指挥塔台受损`):(e.fuelDepot=Math.max(0,e.fuelDepot-.62*n),e.onFire=!0,i=`航空油库起火爆炸`),(e.runway<.22||e.hangar<=.05&&e.fuelDepot<=.1)&&(e.destroyed=!0),{hitDesc:i,planesDestroyedOnGround:a,destroyed:e.destroyed}}function Bf(e){let t=[`跑道${Math.round(e.runway*100)}%`,`机库${Math.round(e.hangar*100)}%`];return e.controlTower<.8&&t.push(`塔台${Math.round(e.controlTower*100)}%`),e.onFire&&t.push(`油库🔥`),t.join(` · `)}function Vf(e){return{structure:1,weaponMount:1,ammoStorage:1,garrisonAlive:e?6:4,garrisonTotal:e?6:4,onFire:!1,destroyed:!1}}function Hf(e,t,n=!1){let r=U.clamp(t,.12,1.8),i=`工事受创`;if(n)e.onFire=!0,e.garrisonAlive=Math.max(0,e.garrisonAlive-2),e.weaponMount=Math.max(0,e.weaponMount-.35),i=`喷火器烧毁射口并歼灭守军`;else{let t=Math.random();if(t<.35)e.structure=Math.max(0,e.structure-.45*r),i=`工事掩体崩塌受损`;else if(t<.65)e.weaponMount=Math.max(0,e.weaponMount-.58*r),i=e.weaponMount<=.05?`工事武器架摧毁`:`火炮/机枪架受损`;else if(t<.88){let t=r>.75?2:1;e.garrisonAlive=Math.max(0,e.garrisonAlive-t),i=`工事守军阵亡 ${t} 人`}else{if(e.ammoStorage=Math.max(0,e.ammoStorage-.82*r),e.ammoStorage<=.08)return e.destroyed=!0,e.garrisonAlive=0,{hitDesc:`工事弹药殉爆！`,destroyed:!0,cookoff:!0};e.onFire=!0,i=`工事弹药起火`}}return(e.structure<=.05||e.garrisonAlive<=0||e.weaponMount<=.05)&&(e.destroyed=!0),{hitDesc:i,destroyed:e.destroyed,cookoff:!1}}function Uf(e){let t=[`掩体${Math.round(e.structure*100)}%`,`武器${Math.round(e.weaponMount*100)}%`,`守军${e.garrisonAlive}/${e.garrisonTotal}`];return e.onFire&&t.push(`火🔥`),t.join(` · `)}function Wf(e,t=!1,n=!1){return n||e<=.05?1579039:t?0xff4500:e<.45?0xef4444:e<.85?0xfacc15:2278750}var Gf=class{scene;effects;units=[];aaProjectiles=[];turretAAReload=new Map;nextId=1;nextSquadronId=1;nextAAId=1;xrayMode=!1;constructor(e,t){this.scene=e,this.effects=t}setXRayMode(e){this.xrayMode=e;for(let e of this.units)this.syncAircraftVisualDamage(e)}getActiveCountForCarrier(e){let t=0;for(let n of this.units)n.carrier?.config.id===e&&n.state!==`crashing`&&t++;return t}getActiveStrikeCountForCarrier(e){let t=0;for(let n of this.units)n.carrier?.config.id===e&&n.role!==`fighter`&&n.state!==`crashing`&&t++;return t}getActiveFightersForCarrier(e){let t=0;for(let n of this.units)n.carrier?.config.id===e&&n.role===`fighter`&&n.state!==`crashing`&&t++;return t}buildAircraftMesh(e,t,n){let r=new En,i=t===`fighter`,a=n===`ijn_midway`||n===`ijn_late`,o=n===`usn_corsair`&&i,s=i?.78:t===`torp_bomber`?1.06:.98,c=5207451;n===`usn_corsair`?c=i?1914199:2837618:n===`usn_late`?c=i?3101818:4483727:n===`usn_midway`?c=i?5404313:6325156:n===`ijn_midway`?c=i?0xcfd4be:5205324:n===`ijn_late`?c=i?3888955:3559225:n===`rn`&&(c=i?6255485:5597293);let l=e===`teamA`?0xff6b4a:3718648,u=new ro({color:c,roughness:.45,metalness:.38}),d=new ro({color:c,roughness:.45,metalness:.38}),f=new ro({color:c,roughness:.45,metalness:.38}),p=new ro({color:c,roughness:.45,metalness:.38}),m=new Br({color:l}),h=new Br({color:a?0xdc2626:0xf1f5f9}),g=new Br({color:1975340}),_=new Y(.45*s,.72*s,10.5*s,7);_.rotateX(Math.PI/2),r.add(new q(_,u));let v=new En,y=new En;if(o){let e=new q(new J(2.8*s,.3*s,2.5*s),d);e.position.set(-1.3*s,-.35*s,+s),e.rotation.z=.28,v.add(e);let t=new q(new J(5*s,.28*s,2.2*s),d);t.position.set(-4.8*s,.1*s,+s),t.rotation.z=-.16,v.add(t);let n=new q(new J(2.8*s,.3*s,2.5*s),f);n.position.set(1.3*s,-.35*s,+s),n.rotation.z=-.28,y.add(n);let r=new q(new J(5*s,.28*s,2.2*s),f);r.position.set(4.8*s,.1*s,+s),r.rotation.z=.16,y.add(r)}else{let e=new q(new J(7.25*s,.3*s,2.5*s),d);e.position.set(-3.62*s,.1,+s),v.add(e);let t=new q(new J(7.25*s,.3*s,2.5*s),f);t.position.set(3.62*s,.1,+s),y.add(t)}let b=new Y(.85*s,.85*s,.36*s,10),x=new q(b,h);x.position.set(-4.1*s,.14,+s),v.add(x);let S=new q(b,h);S.position.set(4.1*s,.14,+s),y.add(S);let C=new q(new J(1.4*s,.35*s,2.1*s),m);C.position.set(-6.5*s,.12,+s),v.add(C);let w=new q(new J(1.4*s,.35*s,2.1*s),m);w.position.set(6.5*s,.12,+s),y.add(w),r.add(v),r.add(y);let T=new q(new J(4.8*s,.24*s,1.2*s),p);T.position.set(0,.25,-4.5*s),r.add(T);let E=new q(new J(.24*s,2*s,1.5*s),m);E.position.set(0,1.1*s,-4.5*s),r.add(E);let D=new q(new Y(1.45*s,1.45*s,.12,10),new Br({color:0xe2e8f0,transparent:!0,opacity:.45}));D.rotation.x=Math.PI/2,D.position.set(0,0,5.4*s),r.add(D);let O=null;if(!i){let e=t===`torp_bomber`?new Y(.32,.32,5.2,6):new qa(.65,6,6);t===`torp_bomber`&&e.rotateX(Math.PI/2),O=new q(e,g),O.position.set(0,-1,.8),r.add(O)}return r.visible=!1,this.scene.add(r),{mesh:r,ordnanceMesh:O,partVisuals:{baseColorHex:c,fuselageMat:u,leftWingGroup:v,leftWingMat:d,rightWingGroup:y,rightWingMat:f,tailMat:p}}}syncAircraftVisualDamage(e){let t=e.partVisuals,n=e.damage;if(t.leftWingGroup.visible=n.snappedWing!==`left`,t.rightWingGroup.visible=n.snappedWing!==`right`,this.xrayMode){let e=Math.min(n.engine,n.fuelTank);t.fuselageMat.color.setHex(Wf(e,n.fuelFire,n.engine<=.05||!n.pilotAlive)),t.leftWingMat.color.setHex(Wf(n.leftWing,!1,n.leftWing<=.05)),t.rightWingMat.color.setHex(Wf(n.rightWing,!1,n.rightWing<=.05)),t.tailMat.color.setHex(Wf(n.tail,!1,n.tail<=.05))}else t.fuselageMat.color.setHex(n.fuelFire?7023642:t.baseColorHex),t.leftWingMat.color.setHex(t.baseColorHex),t.rightWingMat.color.setHex(t.baseColorHex),t.tailMat.color.setHex(t.baseColorHex)}buildFormationOffsets(e,t){let n=[];if(e===4||e===8){let t=[[0,0,0],[34,-2,-26],[-38,-4,-34],[-72,-6,-60]];for(let r=0;r<e;r++){let e=Math.floor(r/4),[i,a,o]=t[r%4],s=e%2==0?1:-1;n.push(new G(i+e*52*s,a-e*16,o-e*95))}return n}let r=[[0,0,0],[-34,-2,-28],[34,-2,-28]],i=t===`fighter`?80:92;for(let t=0;t<e;t++){let e=Math.floor(t/3),[a,o,s]=r[t%3],c=e===0?0:e%2==1?-58:58;n.push(new G(a+c,o-e*14,s-e*i))}return n}launchSquadron(e,t,n,r,i,a,o=null){let s=e.config.airWing;if(!s)return;let c=this.nextSquadronId++,l=new G(Math.sin(e.heading),0,Math.cos(e.heading)),u=e.config.freeboard+2.6,d=this.buildFormationOffsets(r,n),f=n===`fighter`?s.fighterModelId:n===`dive_bomber`?s.diveBomberModelId:s.torpBomberModelId,p=f?dd(f):void 0,m=n===`fighter`?s.fighterName:n===`dive_bomber`?s.diveBomberName:s.torpBomberName;for(let i=0;i<r;i++){let r=e.position.clone().addScaledVector(l,-60);r.y=u;let a=p?.style??s.airframeStyle??(e.config.nation===`美国`?`usn_late`:e.config.nation===`英国`?`rn`:`ijn_midway`),{mesh:f,ordnanceMesh:h,partVisuals:g}=this.buildAircraftMesh(e.config.fleet,n,a);f.position.copy(r);let _=i%2==0?1:-1,v=Math.floor(i/2),y=n===`torp_bomber`?_*(.28+Math.min(3,v)*.14):_*(.08+Math.min(3,v)*.06),b={id:this.nextId++,squadronId:c,slotIndex:i,carrier:e,homePos:e.position.clone(),fleet:e.config.fleet,role:n,modelName:m,modelSpec:p,targetShip:t,targetGroundPos:o?o.clone():null,targetPlaneId:null,state:i===0?`takeoff`:`queued`,launchDelay:i*.55,position:r,velocity:l.clone().multiplyScalar(e.speed+52),speed:n===`fighter`?s.fighterSpeed:s.planeSpeed,damage:gf(),age:0,stateTimer:0,gunCooldown:0,droppedOrdnance:!1,vOffset:d[i].clone(),attackAngleOffset:y,smokeAccum:0,mesh:f,ordnanceMesh:h,partVisuals:g};this.syncAircraftVisualDamage(b),this.units.push(b),i===0&&(f.visible=!0)}let h=n===`fighter`?`执行舰队防空巡逻与拦截 (CAP)`:t?`空中编队集结后奔袭 ${t.config.nameCn}`:`空中编队集结后对岛屿目标实施轰炸支援`;a({time:i,fleet:e.config.fleet,severity:`info`,text:`✈ ${e.config.nameCn} 依次放飞 ${r} 架 ${m}，${h}！`})}launchFromAirfield(e,t,n,r,i,a,o,s,c,l){let u=this.nextSquadronId++,d=new G(Math.sin(r),0,Math.cos(r)),f=this.buildFormationOffsets(a,i),p=dd(l??(e===`teamA`?i===`fighter`?`f4f`:i===`torp_bomber`?`tbf`:`sbd`:i===`fighter`?`a6m5`:i===`torp_bomber`?`b6n`:`d4y`)),m=p.role,h=Math.round(p.speed*1.15);for(let t=0;t<a;t++){let r=n.clone().addScaledVector(d,-45);r.y=n.y+3;let{mesh:i,ordnanceMesh:a,partVisuals:s}=this.buildAircraftMesh(e,m,p.style);i.position.copy(r);let c=t%2==0?1:-1,l=Math.floor(t/2),g=m===`torp_bomber`?c*(.28+Math.min(3,l)*.14):c*(.08+Math.min(3,l)*.06),_={id:this.nextId++,squadronId:u,slotIndex:t,carrier:null,homePos:n.clone(),fleet:e,role:m,modelName:p.nameCn,modelSpec:p,targetShip:o,targetGroundPos:null,targetPlaneId:null,state:t===0?`takeoff`:`queued`,launchDelay:t*.6,position:r,velocity:d.clone().multiplyScalar(68),speed:h,damage:gf(),age:0,stateTimer:0,gunCooldown:0,droppedOrdnance:!1,vOffset:f[t].clone(),attackAngleOffset:g,smokeAccum:0,mesh:i,ordnanceMesh:a,partVisuals:s};this.syncAircraftVisualDamage(_),this.units.push(_),t===0&&(i.visible=!0)}c({time:s,fleet:e,severity:`info`,text:`🛫 ${t} 跑道起飞 ${a} 架 ${p.nameCn}！`})}fireLandAAShell(e,t,n,r,i){let a=n.distanceTo(r)/515,o=r.clone();for(let e=0;e<2;e++)o.copy(r).addScaledVector(i,a),a=n.distanceTo(o)/515;let s=o.x-n.x,c=o.z-n.z,l=Math.hypot(s,c),u=o.y-n.y+.5*of*a*a,d=Math.atan2(s,c)+(Math.random()+Math.random()-1)*.088,f=Math.max(.08,Math.atan2(u,Math.max(1,l))+(Math.random()+Math.random()-1)*.072),p=Math.cos(f)*515,m=new G(Math.sin(d)*p,Math.sin(f)*515,Math.cos(d)*p),h=this.effects.createAAShellMesh(`timed`);h.position.copy(n),h.lookAt(n.clone().add(m)),this.effects.spawnMuzzleFlash(n,m.clone().normalize(),88),this.aaProjectiles.push({id:this.nextAAId++,ownerShip:null,ownerLabel:t,fleet:e,fuze:`timed`,position:n.clone(),prevPosition:n.clone(),velocity:m,age:0,fuzeTime:Math.max(.25,a+(Math.random()+Math.random()-1)*.42),maxAge:6.5,blastRadius:26,damage:32,mesh:h})}getNearestEnemyAircraft(e,t,n){let r=null,i=n;for(let n of this.units){if(n.fleet===e||n.state===`queued`||n.state===`crashing`)continue;let a=t.distanceTo(n.position);a<i&&(i=a,r={position:n.position.clone(),velocity:n.velocity.clone()})}return r}getSelectableUnits(){let e=[];for(let t of this.units){if(t.state===`queued`||t.state===`crashing`)continue;let n=t.modelName,r=t.state===`dogfight`?`空战缠斗`:t.state===`attack`?`俯冲/投雷攻击`:t.state===`rtb`?`返航`:t.state===`cap`?`防空巡逻`:`编队突击`,i=Math.atan2(t.velocity.x,t.velocity.z);e.push({id:`air-${t.id}`,kind:`aircraft`,label:`${n} #${t.id}`,sublabel:`${r} · ${yf(t.damage)}`,fleet:t.fleet,position:t.position.clone(),heading:i,followDist:42,followHeight:16,modulePills:bf(t.damage)})}return e}update(e,t,n,r,i,a=1250){let o=[];return this.updateShipAAGuns(e,n),this.stepAAProjectiles(e,t,r,i),this.updateAircraft(e,t,n,r,i,o),o}updateShipAAGuns(e,t){for(let[t,n]of this.turretAAReload.entries())n-e<=0?this.turretAAReload.delete(t):this.turretAAReload.set(t,n-e);let n=this.units.filter(e=>e.state!==`queued`&&e.state!==`takeoff`&&e.state!==`crashing`);if(n.length!==0)for(let e of t){if(e.statusState!==`combat`)continue;let t=e.config.era===`WWI`,r=!t&&e.config.nation===`美国`,i=e.damage.metrics.fcsMode,a=e.damage.metrics.electricalPower,o=r&&i===`central_radar`&&a>=.55?`radar_aa`:!t&&i!==`local_optical`&&a>=.3?`optical_aa`:`local_aa`,s=o===`radar_aa`?.18:o===`optical_aa`?.25:.62,c=t?.115:o===`radar_aa`?.023:o===`optical_aa`?.032:.072;for(let r of e.model.turrets){let i=r.spec;if(!i.aaFuze||!i.aaRange||!i.aaMuzzleVelocity||r.destroyed||r.jammedTimer>0)continue;let l=`${e.config.id}|${i.id}`;if(this.turretAAReload.has(l))continue;let u=new G;r.yawGroup.getWorldPosition(u),u.y+=2*i.turretScale;let d=i.aaCeiling??680,f=t?Math.min(1.02,i.maxElevation+.16):1.38,p=[];for(let t of n){if(t.fleet===e.config.fleet||t.position.y>d+18)continue;let n=u.distanceTo(t.position);if(n>=i.aaRange)continue;let r=Math.hypot(t.position.x-u.x,t.position.z-u.z);if(Math.atan2(Math.max(0,t.position.y-u.y),Math.max(1,r))>f)continue;let a=$(Math.atan2(t.position.x-u.x,t.position.z-u.z)-e.heading);Math.abs($(a-i.restYaw))<=i.arcHalfWidth+.22&&p.push({plane:t,dist:n})}if(p.length===0)continue;p.sort((e,t)=>e.dist-t.dist);let m=Math.min(Math.random()<.7?3:6,p.length),h=p[Math.floor(Math.random()*m)],g=h.plane,_=h.dist,v=i.aaMuzzleVelocity,y=_/v,b=t?.5+Math.random()*.72:o===`local_aa`?.75+Math.random()*.46:o===`optical_aa`?.89+Math.random()*.22:.94+Math.random()*.12,x=g.position.clone();for(let e=0;e<3;e++){x.copy(g.position).addScaledVector(g.velocity,y*b);let e=x.y+.5*of*y*y;y=Math.hypot(x.x-u.x,e-u.y,x.z-u.z)/v}let S=x.x-u.x,C=x.z-u.z,w=x.y+.5*of*y*y-u.y,T=Math.hypot(S,C),E=Math.atan2(S,C),D=U.clamp(Math.atan2(w,Math.max(1,T)),.08,f);if(!r.inRange){let t=$(E-e.heading);r.currentYaw=t,r.currentPitch=D,r.yawGroup.rotation.y=t,r.pitchGroup.rotation.x=-D}let O=(i.aaReloadTime??2.5)/(1+Math.max(0,i.barrels-1)*.38),k=.65+.35*a;this.turretAAReload.set(l,O/k*(.85+Math.random()*.3));let A=r.barrelTips[Math.floor(Math.random()*r.barrelTips.length)],j=new G;A.getWorldPosition(j);let ee=g.velocity.length(),M=1+Math.max(0,ee-150)/360,te=c*(i.aaDispersionMult??1)*M,N=E+(Math.random()+Math.random()-1)*te,P=Math.max(.05,D+(Math.random()+Math.random()-1)*te),ne=Math.cos(P)*v,re=new G(Math.sin(N)*ne,Math.sin(P)*v,Math.cos(N)*ne),F=y+1.4;if(i.aaFuze===`timed`){let e=(Math.random()+Math.random()-1)*s*M;F=Math.max(.25,y+e)}let ie=this.effects.createAAShellMesh(i.aaFuze);ie.position.copy(j),ie.lookAt(j.clone().add(re)),Math.random()<.45&&this.effects.spawnMuzzleFlash(j,re.clone().normalize(),i.caliberMm),this.aaProjectiles.push({id:this.nextAAId++,ownerShip:e,fleet:e.config.fleet,fuze:i.aaFuze,position:j,prevPosition:j.clone(),velocity:re,age:0,fuzeTime:F,maxAge:Math.min(7.5,i.aaRange/v*1.45),blastRadius:i.aaBlastRadius??28,damage:i.aaDamage??35,mesh:ie})}}}stepAAProjectiles(e,t,n,r){for(let i=this.aaProjectiles.length-1;i>=0;i--){let a=this.aaProjectiles[i];a.prevPosition.copy(a.position),a.velocity.y-=of*e,a.position.addScaledVector(a.velocity,e),a.age+=e,a.mesh.position.copy(a.position),a.mesh.lookAt(a.position.clone().add(a.velocity));let o=!1,s=!1,c=null,l=1/0,u=a.position.clone(),d=new G().subVectors(a.position,a.prevPosition),f=d.lengthSq(),p=new G;for(let e of this.units){if(e.fleet===a.fleet||e.state===`queued`||e.state===`crashing`)continue;let t=1;f>1e-6&&(t=U.clamp(p.subVectors(e.position,a.prevPosition).dot(d)/f,0,1)),p.copy(a.prevPosition).addScaledVector(d,t);let n=p.distanceTo(e.position);n<l&&(l=n,c=e,u.copy(p))}if(a.fuze===`contact`){let e=a.ownerShip?.config.era===`WWI`?3.8:5.6;c&&l<=e&&(o=!0,this.damageAircraft(c,a.damage,a.ownerShip,`防空速射炮(碰炸)`,t,r),this.effects.spawnHitExplosion(u,`penetration`,40))}else a.fuze===`vt_proximity`?c&&l<=22?(o=!0,s=!0,a.position.copy(u)):a.age>=a.fuzeTime&&(o=!0,s=!0):a.fuze===`timed`&&(c&&l<=5?(o=!0,s=!0,a.position.copy(u)):a.age>=a.fuzeTime&&(o=!0,s=!0));if(o&&s){this.effects.spawnFlakBurst(a.position,a.fuze===`vt_proximity`);let e=a.ownerLabel?`${a.ownerLabel}(高炮)`:a.fuze===`vt_proximity`?`VT近炸防空炮`:`定时引信高炮`;for(let n of this.units){if(n.fleet===a.fleet||n.state===`queued`||n.state===`crashing`)continue;let i=a.position.distanceTo(n.position);if(i<=a.blastRadius){let o=Math.max(0,1-i/a.blastRadius)**1.32;o>.08&&this.damageAircraft(n,a.damage*o,a.ownerShip,e,t,r,!1,a.fleet)}}}let m=n(a.position.x,a.position.z,t);(o||a.age>=a.maxAge||a.position.y<=m)&&(this.scene.remove(a.mesh),this.aaProjectiles.splice(i,1))}}damageAircraft(e,t,n,r,i,a,o=!1,s){if(e.state===`crashing`)return;let c=!o&&r.includes(`炮`)&&!r.includes(`碰炸`),l=_f(e.damage,t,c);if(this.syncAircraftVisualDamage(e),l.fatalReason){e.state=`crashing`,e.velocity.y=-28,this.effects.spawnHitExplosion(e.position,`penetration`,127);let t=e.modelName;n?(n.stats.planesShotDown++,o&&n.stats.airToAirKills++,a({time:i,fleet:n.config.fleet,severity:`hit`,text:o?`⚔ ${r} 击落 1 架 ${t}（${l.fatalReason}）！`:`💥 ${n.config.nameCn} ${r} 击落 1 架 ${t}（${l.fatalReason}）！`})):r&&a({time:i,fleet:s,severity:`hit`,text:`💥 ${r} 击落 1 架 ${t}（${l.fatalReason}）！`})}}updateAircraft(e,t,n,r,i,a){let o=new Map,s=new Set;for(let e of this.units)if((e.state===`queued`||e.state===`takeoff`)&&s.add(e.squadronId),e.state!==`crashing`&&e.state!==`queued`){let t=o.get(e.squadronId);(!t||e.slotIndex<t.slotIndex)&&o.set(e.squadronId,e)}for(let c=this.units.length-1;c>=0;c--){let l=this.units[c];if(l.age+=e,l.stateTimer+=e,l.gunCooldown>0&&(l.gunCooldown=Math.max(0,l.gunCooldown-e)),l.state===`queued`){if(l.launchDelay-=e,l.carrier&&l.carrier.isSinking()){this.removeUnit(c);continue}if(l.carrier){let e=new G(Math.sin(l.carrier.heading),0,Math.cos(l.carrier.heading));l.position.copy(l.carrier.position).addScaledVector(e,-55),l.position.y=l.carrier.config.freeboard+2.6,l.launchDelay<=0&&(l.state=`takeoff`,l.stateTimer=0,l.velocity.copy(e).multiplyScalar(l.carrier.speed+42),l.mesh.visible=!0)}else l.launchDelay<=0&&(l.state=`takeoff`,l.stateTimer=0,l.mesh.visible=!0);continue}if(l.state===`crashing`){l.velocity.y-=42*e,l.position.addScaledVector(l.velocity,e),l.mesh.position.copy(l.position),l.mesh.lookAt(l.position.clone().add(l.velocity)),l.mesh.rotation.z+=e*4.5,l.smokeAccum+=e,l.smokeAccum>=.08&&(l.smokeAccum=0,this.effects.spawnFirePlume(l.position));let n=r(l.position.x,l.position.z,t);l.position.y<=n&&(this.effects.spawnWaterSplash(new G(l.position.x,n,l.position.z),150),this.removeUnit(c));continue}if(vf(l.damage,e)){l.state=`crashing`,l.velocity.y=-24,this.syncAircraftVisualDamage(l),this.effects.spawnHitExplosion(l.position,`penetration`,127);continue}(l.damage.fuelFire||l.damage.engine<.72)&&(l.smokeAccum+=e,l.smokeAccum>=.14&&(l.smokeAccum=0,l.damage.fuelFire?this.effects.spawnFirePlume(l.position):this.effects.spawnFunnelSmoke(l.position,l.velocity)));let u=l.role===`fighter`?440:l.role===`dive_bomber`?395:215,d=o.get(l.squadronId);if(l.state===`takeoff`){let t=l.velocity.clone().setY(0).normalize().multiplyScalar(l.speed);t.y=l.stateTimer>.55?82:12,l.velocity.lerp(t,Math.min(1,e*3.4)),(l.stateTimer>=3.2||l.position.y>=u*.72)&&(l.state=l.role===`fighter`?`cap`:`form_up`,l.stateTimer=0)}else if(l.state===`form_up`){let n=l.carrier?l.carrier.position.clone():l.homePos.clone(),r=t*.72+l.slotIndex*.28,i=new G(n.x+Math.cos(r)*250,u+l.vOffset.y,n.z+Math.sin(r)*250).sub(l.position).normalize().multiplyScalar(l.speed);l.velocity.lerp(i,Math.min(1,e*3)),!s.has(l.squadronId)&&l.stateTimer>=2.6&&(l.state=`approach`,l.stateTimer=0)}else if(l.state===`rtb`){if(l.carrier&&!l.carrier.isSinking()){let t=l.carrier.position.clone();t.y=l.stateTimer<3.2?Math.max(250,u*.65):l.carrier.config.freeboard+8;let n=t.sub(l.position),r=n.length(),i=l.stateTimer<3.2?l.speed*1.12:l.speed;if(l.velocity.lerp(n.normalize().multiplyScalar(i),Math.min(1,e*3)),r<95&&l.stateTimer>3.8){l.carrier.recoverAircraft(l.role),this.removeUnit(c);continue}}else if(!l.carrier){let t=l.homePos.clone();t.y=l.stateTimer<3.2?Math.max(250,u*.65):t.y+8;let n=t.sub(l.position),r=n.length(),i=l.stateTimer<3.2?l.speed*1.12:l.speed;if(l.velocity.lerp(n.normalize().multiplyScalar(i),Math.min(1,e*3)),r<105&&l.stateTimer>3.8){this.removeUnit(c);continue}}else if(l.velocity.y=22,l.stateTimer>12){this.removeUnit(c);continue}}else if(l.role===`fighter`){let r=null,a=2800;for(let e of this.units){if(e.fleet===l.fleet||e.state===`queued`||e.state===`crashing`)continue;let t=l.position.distanceTo(e.position),n=e.role===`fighter`?0:-420;t+n<a&&(a=t+n,r=e)}if(r){l.state=`dogfight`,l.targetPlaneId=r.id;let n=l.position.distanceTo(r.position),a=r.position.clone().addScaledVector(r.velocity,Math.min(1.1,n/320)).sub(l.position).clone().normalize().multiplyScalar(l.speed*1.12);l.velocity.lerp(a,Math.min(1,e*4));let o=l.velocity.clone().normalize(),s=r.position.clone().sub(l.position).normalize(),c=o.dot(s);if(n<=300&&c>.87&&l.gunCooldown<=0){l.gunCooldown=.25,this.effects.spawnAirTracer(l.position,s,l.fleet);let e=l.carrier?.config.airWing?.fighterFirepower??l.modelSpec?.firepower??27,n=l.modelName;this.damageAircraft(r,e*(.65+Math.random()*.55),l.carrier,n,t,i,!0)}}else{l.state=`cap`;let r=l.carrier&&!l.carrier.isSinking()?l.carrier.position:l.carrier?n.find(e=>e.config.fleet===l.fleet&&!e.isSinking())?.position??new G:l.homePos,i=t*.52+l.slotIndex*1.55,a=new G(r.x+Math.cos(i)*440,u+l.slotIndex%2*24,r.z+Math.sin(i)*440).sub(l.position).normalize().multiplyScalar(l.speed*.86);l.velocity.lerp(a,Math.min(1,e*2.4))}l.age>80&&(l.state=`rtb`,l.stateTimer=0)}else if(l.state===`approach`){if((!l.targetShip||l.targetShip.isSinking())&&!l.targetGroundPos){let e=n.filter(e=>e.config.fleet!==l.fleet&&!e.isSinking());if(l.targetShip=e.length>0?e[0]:null,!l.targetShip){l.state=`rtb`;continue}}let r=l.targetShip&&!l.targetShip.isSinking()?l.targetShip.position:l.targetGroundPos,i=Math.hypot(r.x-l.position.x,r.z-l.position.z),a;if(d&&d.id!==l.id&&d.state===`approach`){let e=d.velocity.clone().setY(0).normalize(),t=new G(e.z,0,-e.x);a=d.position.clone().addScaledVector(t,l.vOffset.x).addScaledVector(e,l.vOffset.z),a.y=u+l.vOffset.y}else a=r.clone(),a.y=u;if(i<1500&&i>520){let e=r.clone().sub(l.position).setY(0).normalize(),n=new G(e.z,0,-e.x),i=t*1.25+l.squadronId*1.7+Math.floor(l.slotIndex/3)*.9;a.addScaledVector(n,Math.sin(i)*18),a.y+=Math.cos(i*.85)*10}let o=a.sub(l.position).normalize().multiplyScalar(l.speed);l.velocity.lerp(o,Math.min(1,e*3)),i<=(l.role===`dive_bomber`?580-l.slotIndex%3*28:940)&&(l.state=`attack`,l.stateTimer=0)}else if(l.state===`attack`&&(l.targetShip||l.targetGroundPos)){let t=l.targetShip&&!l.targetShip.isSinking()?l.targetShip:null;if(!t&&!l.targetGroundPos){l.state=`rtb`,l.stateTimer=0;continue}let n=t?t.position:l.targetGroundPos,r=t?t.velocity:new G,i=Math.hypot(n.x-l.position.x,n.z-l.position.z);if(l.role===`dive_bomber`||!t){let o=n.clone().addScaledVector(r,1.15);o.y=(t?t.config.freeboard:n.y)+6;let s=o.sub(l.position).normalize().multiplyScalar(l.speed*1.38);if(l.velocity.lerp(s,Math.min(1,e*4.8)),!l.droppedOrdnance&&(l.position.y<=o.y+108||i<=185)){l.droppedOrdnance=!0,l.ordnanceMesh&&(l.ordnanceMesh.visible=!1);let e=l.carrier?.config.airWing,t={id:`bomb-${l.id}`,label:`500kg穿甲航弹`,category:`main`,caliberMm:380,barrels:1,shellType:`AP`,position:[0,0,0],restYaw:0,arcHalfWidth:Math.PI,minRange:0,maxRange:4e3,reloadTime:10,muzzleVelocity:235,dragCoeff:14e-5,damage:e?.bombDamage??l.modelSpec?.bombDamage??.72,penetrationMm:e?.bombPenetrationMm??l.modelSpec?.bombPenetrationMm??195,fireChance:.3,floodChance:.14,dispersionRad:.042,traverseSpeed:1,elevationSpeed:1,maxElevation:1,barrelLength:1,turretScale:1},i=n.clone().addScaledVector(r,.78);i.x+=(Math.random()-.5)*44,i.z+=(Math.random()-.5)*44;let o=i.sub(l.position).normalize().multiplyScalar(235);a.push({carrier:l.carrier,fleet:l.fleet,position:l.position.clone(),velocity:o,spec:t}),l.state=`rtb`,l.stateTimer=0}}else{let n=i/64,r=t.position.clone().addScaledVector(t.velocity,n*.82);if(i>560){let t=l.position.clone().sub(r).setY(0).normalize(),n=l.attackAngleOffset,i=Math.cos(n),a=Math.sin(n),o=new G(t.x*i-t.z*a,0,t.x*a+t.z*i),s=r.clone().addScaledVector(o,520);s.y=24;let c=s.sub(l.position).normalize().multiplyScalar(l.speed*1.08);l.velocity.lerp(c,Math.min(1,e*3.4))}else{r.y=20;let t=r.sub(l.position).normalize().multiplyScalar(l.speed*.94);l.velocity.lerp(t,Math.min(1,e*3.8))}if(!l.droppedOrdnance&&i<=510&&l.position.y<=34){l.droppedOrdnance=!0,l.ordnanceMesh&&(l.ordnanceMesh.visible=!1);let e=l.carrier?.config.airWing,t={id:`airtorp-${l.id}`,label:`450mm航空鱼雷`,category:`torpedo`,caliberMm:450,barrels:1,shellType:`TORP`,position:[0,0,0],restYaw:0,arcHalfWidth:Math.PI,minRange:0,maxRange:1150,reloadTime:10,muzzleVelocity:64,dragCoeff:0,damage:e?.torpDamage??l.modelSpec?.torpDamage??1.52,penetrationMm:999,fireChance:.03,floodChance:.92,dispersionRad:.05,traverseSpeed:1,elevationSpeed:.1,maxElevation:.1,barrelLength:4,turretScale:1},n=new G(l.velocity.x,0,l.velocity.z).normalize(),r=(Math.random()-.5)*.08,i=Math.cos(r),o=Math.sin(r),s=new G((n.x*i-n.z*o)*64,0,(n.x*o+n.z*i)*64),c=new G(l.position.x,-.6,l.position.z);this.effects.spawnWaterSplash(new G(c.x,.5,c.z),105),a.push({carrier:l.carrier,fleet:l.fleet,position:c,velocity:s,spec:t}),l.state=`rtb`,l.stateTimer=0}}}if(l.age>180){this.removeUnit(c);continue}let f=.48+.52*l.damage.engine;l.position.addScaledVector(l.velocity,e*f),l.position.y=Math.max(10,l.position.y),l.mesh.position.copy(l.position),l.mesh.lookAt(l.position.clone().add(l.velocity));let p=(l.damage.rightWing-l.damage.leftWing)*.55,m=(1-l.damage.tail)*Math.sin(t*9+l.id)*.25;l.mesh.rotation.z+=p+m}}removeUnit(e){let t=this.units[e];this.scene.remove(t.mesh),this.units.splice(e,1)}clear(){for(let e of this.units)this.scene.remove(e.mesh);this.units.length=0;for(let e of this.aaProjectiles)this.scene.remove(e.mesh);this.aaProjectiles.length=0,this.turretAAReload.clear()}},Kf=[`mg`,`flamethrower`,`mortar`,`grenade`],qf=class{scene;terrain;effects;root=new En;mapConfig=null;battleConfig=Ku;batteries=[];airfields=[];fortifications=[];capturePoints=[];landingCraft=[];groundUnits=[];nextId=1;waveTimer=4.5;wavesDispatched=0;defenderReinforceTimer=16;defenderReservesLeft=14;defenderReinforceCount=0;groundSmokeAccum=0;xrayMode=!1;constructor(e,t,n){this.scene=e,this.terrain=t,this.effects=n,this.scene.add(this.root)}setXRayMode(e){this.xrayMode=e,this.syncAllXRayVisuals()}syncAllXRayVisuals(){for(let e of this.batteries)this.xrayMode?(e.concreteMat.color.setHex(Wf(e.damage.casemate,e.damage.onFire,e.destroyed)),e.steelMat.color.setHex(Wf(e.damage.gunMount,e.damage.onFire,e.damage.gunMount<=.05))):(e.concreteMat.color.setHex(e.destroyed?3092784:7304048),e.steelMat.color.setHex(e.destroyed?1974306:3883078));for(let e of this.fortifications)if(this.xrayMode){let t=Math.min(e.damage.structure,e.damage.weaponMount);e.primaryMat.color.setHex(Wf(t,e.damage.onFire,e.destroyed))}else e.primaryMat.color.setHex(e.destroyed?2894633:e.baseColorHex);for(let e of this.landingCraft)this.xrayMode?e.hullMat.color.setHex(Wf(Math.min(e.damage.buoyancy,e.damage.engine),e.damage.onFire,e.damage.sunk)):e.hullMat.color.setHex(6055517);for(let e of this.groundUnits)if(e.hullMat&&e.baseColorHex!==void 0){if(e.tankDamage){let t=e.tankDamage,n=Math.min(t.engine,t.gunBreech,t.leftTrack,t.rightTrack,t.ammoRack);e.hullMat.color.setHex(this.xrayMode?Wf(n,t.onFire,t.destroyed):t.onFire?6040350:e.baseColorHex)}else if(e.artDamage){let t=e.artDamage,n=Math.min(t.gunBarrel,t.carriage,t.crewAlive/t.crewTotal);e.hullMat.color.setHex(this.xrayMode?Wf(n,!1,t.destroyed):e.baseColorHex)}}}clear(){for(;this.root.children.length>0;)this.root.remove(this.root.children.pop());this.batteries=[],this.airfields=[],this.fortifications=[],this.capturePoints=[],this.landingCraft=[],this.groundUnits=[],this.mapConfig=null,this.waveTimer=4.5,this.wavesDispatched=0,this.defenderReinforceTimer=16,this.defenderReinforceCount=0}loadMap(e,t=Ku,n={}){if(this.clear(),this.mapConfig=e,this.battleConfig=t,this.defenderReservesLeft=Math.max(0,Math.round(t.amphibious.defenderReserveUnits)),!e.isAmphibious&&e.islands.length===0)return;let r=e.id===`sandbox`;for(let t of e.islands){for(let e of t.coastalBatteries)this.spawnCoastalBattery(e,e.fleet??t.owner);let e=[...t.airfield?[t.airfield]:[],...t.airfields??[]];for(let i of e){let e=n[i.id];this.spawnAirfield(i,i.fleet??t.owner,r,e)}for(let e of t.fortifications??[])this.spawnFortification(e,e.fleet??t.owner);for(let e of t.capturePoints??[]){let n=e.initialOwner??t.owner;this.spawnCapturePoint(e,t.id,n)}for(let e of t.initialGarrison)this.spawnGroundUnit(e.type,e.fleet??t.owner,e.x,e.z,e.label,e.weapon)}}spawnCapturePoint(e,t,n){let r=Math.max(1.5,this.terrain.getTerrainHeight(e.x,e.z)),i=new En;i.position.set(e.x,r,e.z);let a=new ro({color:0xdbe4ee,metalness:.55,roughness:.35}),o=new ro({color:6050630,roughness:.92}),s=new q(new Y(10,13,4.5,10),o);s.position.y=2,i.add(s);let c=new q(new Y(.65,.9,62,8),a);c.position.y=31,i.add(c);let l=n===`teamA`?0xff5a3d:n===`teamB`?3718648:0xe2e8f0,u=new q(new Ua(30,17),new Br({color:l,side:2}));u.position.set(15.5,52,0),i.add(u),this.root.add(i);let d=[];for(let t=0;t<48;t++){let n=t/48*Math.PI*2,r=e.x+Math.cos(n)*e.radius,i=e.z+Math.sin(n)*e.radius,a=Math.max(1.2,this.terrain.getTerrainHeight(r,i))+2.4;d.push(new G(r,a,i))}let f=new yi(new kr().setFromPoints(d),new li({color:l,transparent:!0,opacity:.85}));this.root.add(f),this.capturePoints.push({id:e.id,code:e.code,name:e.name,islandId:t,position:new G(e.x,r+2,e.z),radius:e.radius,owner:n,progress:n===`teamA`?1:n===`teamB`?-1:0,contested:!1,poleHeight:62,flagMesh:u,ringLine:f})}spawnCoastalBattery(e,t){let n=Math.max(2,this.terrain.getTerrainHeight(e.x,e.z)),r=new En;r.position.set(e.x,n,e.z);let i=new ro({color:7304048,roughness:.92}),a=new ro({color:3883078,roughness:.55,metalness:.45}),o=new Br({color:t===`teamA`?0xff6b4a:3718648}),s=new q(new Y(12.5,15.5,6.8,8),i);s.position.y=2.8,s.castShadow=!0,s.receiveShadow=!0,r.add(s);let c=new En;c.position.y=6.6;let l=new q(new J(9.2,4,11.2),a);l.position.y=2,l.castShadow=!0,c.add(l);let u=new q(new J(7.8,.35,7.8),o);u.position.y=4.15,c.add(u);let d=new En;d.position.set(0,2.3,5.2);let f=e.caliberMm>=200?15.5:11.5;for(let e of[-1.5,1.5]){let t=new Y(.38,.55,f,8);t.rotateX(Math.PI/2);let n=new q(t,a);n.position.set(e,0,f*.5),d.add(n)}c.add(d),r.add(c),this.root.add(r),this.batteries.push({id:e.id,label:e.label,fleet:t,position:new G(e.x,n+7.5,e.z),caliberMm:e.caliberMm,range:e.range*Math.max(.75,this.battleConfig.simulation.weaponRangeScale/1.55),reloadTime:e.reloadTime,reloadTimer:2+Math.random()*4,damage:Ff(),destroyed:!1,mesh:r,turretGroup:c,barrelGroup:d,concreteMat:i,steelMat:a})}syncAirfieldRoleTotals(e){let t=0,n=0,r=0;for(let i of e.stock){let e=dd(i.modelId);e.role===`fighter`?t+=i.count:e.role===`dive_bomber`?n+=i.count:r+=i.count}e.fighterReserve=t,e.diveBomberReserve=n,e.torpBomberReserve=r}spawnAirfield(e,t,n=!1,r){let i=Math.max(4,this.terrain.getTerrainHeight(e.x,e.z)),a=new q(new Y(.45,.45,28,6),new ro({color:3356736}));a.position.set(e.x+36,i+14,e.z-5),this.root.add(a);let o=new q(new Ua(16,9),new Br({color:t===`teamA`?0xff6b4a:3718648,side:2}));o.position.set(e.x+44,i+23,e.z-5),this.root.add(o);let s=[];if(r!==void 0)s=r.filter(e=>e.count>0).map(e=>({modelId:e.modelId,count:Math.max(0,Math.round(e.count))}));else if(!n&&Ju(this.battleConfig))s=(this.battleConfig.airOps.airfieldLoadout??[]).filter(e=>e.count>0).map(e=>({modelId:e.modelId,count:Math.max(0,Math.round(e.count))}));else if(e.aircraftLoadout&&e.aircraftLoadout.length>0)s=e.aircraftLoadout.filter(e=>e.count>0).map(e=>({modelId:e.modelId,count:Math.max(0,Math.round(e.count))}));else if(!n&&this.battleConfig.airOps.airfieldLoadout?.length>0)s=this.battleConfig.airOps.airfieldLoadout.filter(e=>e.count>0).map(e=>({modelId:e.modelId,count:Math.max(0,Math.round(e.count))}));else{let r=n?Math.max(0,Math.round(e.aircraftReserve)):Math.max(0,Math.round(this.battleConfig.airOps.airfieldBombers*.65)),i=n?Math.max(0,Math.round(e.torpBomberReserve??0)):Math.max(0,Math.round(e.torpBomberReserve??this.battleConfig.airOps.airfieldBombers*.35)),a=n?Math.max(0,Math.round(e.fighterReserve)):Math.max(0,Math.round(this.battleConfig.airOps.airfieldFighters));a>0&&s.push({modelId:t===`teamA`?`f4f`:`a6m5`,count:a}),r>0&&s.push({modelId:t===`teamA`?`sbd`:`d4y`,count:r}),i>0&&s.push({modelId:t===`teamA`?`tbf`:`b6n`,count:i})}let c={id:e.id,label:e.label,fleet:t,position:new G(e.x,i+2,e.z),heading:e.heading,damage:Rf(),destroyed:!1,capturedBy:null,stock:s,nextStrikeCursor:0,nextFighterCursor:0,diveBomberReserve:0,torpBomberReserve:0,fighterReserve:0,nextStrikeRole:`dive_bomber`,launchTimer:8.5,fighterTimer:3.5,smokeAccum:0,flagMesh:o};this.syncAirfieldRoleTotals(c),this.airfields.push(c)}spawnFortification(e,t){let n=Math.max(1,this.terrain.getTerrainHeight(e.x,e.z)),r=e.heading??0,i=e.length??62,a=new En;a.position.set(e.x,n,e.z),a.rotation.y=r;let o=new ro({color:7040874,roughness:.94}),s=new ro({color:9141858,roughness:.95}),c=new ro({color:4537652,roughness:.96}),l=new ro({color:3093562,metalness:.5,roughness:.5}),u=new Br({color:t===`teamA`?0xff6b4a:3718648}),d,f=420,p=1;if(e.type===`pillbox`){let e=new q(new Y(8.5,10.2,4.6,8),o);e.position.y=2,e.castShadow=!0,e.receiveShadow=!0,a.add(e);let t=new q(new Y(8.7,8.7,.9,8),l);t.position.y=3.1,a.add(t);let n=new q(new Y(9.2,9.6,1.3,8),o);n.position.y=4.6,a.add(n);let r=new q(new J(3.6,.35,3.6),u);r.position.y=5.4,a.add(r),f=430,p=.72}else if(e.type===`at_bunker`){let e=new q(new J(14.5,4.8,12.5),o);e.position.y=2.2,e.castShadow=!0,a.add(e);let t=new q(new J(17.5,2.2,15.2),c);t.position.y=.9,a.add(t),d=new En,d.position.set(0,3.4,0);let n=new q(new J(4.8,2.8,4.2),l);d.add(n);let r=new Y(.28,.38,11.5,7);r.rotateX(Math.PI/2);let i=new q(r,l);i.position.set(0,.2,6.2),d.add(i);let s=new q(new J(3.8,.35,3.8),u);s.position.set(0,2.1,0),d.add(s),a.add(d),f=760,p=4.2}else if(e.type===`aa_fort`){let e=new q(new Y(11.5,13,3.2,12,1,!0),s);e.position.y=1.6,a.add(e);let t=new q(new Y(11.2,11.2,.6,12),o);t.position.y=.4,a.add(t),d=new En,d.position.set(0,2.4,0);let n=new q(new J(4.4,2.6,4.8),l);d.add(n);for(let e of[-.9,.9]){let t=new Y(.22,.32,9.8,6);t.rotateX(Math.PI/2-.55);let n=new q(t,l);n.position.set(e,2.6,3.5),d.add(n)}let r=new q(new J(3.2,.35,3.2),u);r.position.set(0,1.5,0),d.add(r),a.add(d),f=1420,p=2.4}else{let e=i/3;for(let t=0;t<3;t++){let n=(t-1)*e*.92,r=t%2==0?-3.5:3.5,i=new q(new J(5.6,1.2,e),c);i.position.set(r,.4,n),a.add(i);for(let t of[-3.4,3.4]){let i=new q(new J(2.2,2.3,e+1.2),s);i.position.set(r+t,1.2,n),i.castShadow=!0,a.add(i)}}let t=new q(new J(2.6,1.6,.4),u);t.position.set(0,3.8,0),a.add(t),f=340,p=1.25}let m=e.type===`trench`,h=m||e.type===`aa_fort`?s:o,g=m||e.type===`aa_fort`?9141858:7040874;this.root.add(a),this.fortifications.push({id:e.id,label:e.label,type:e.type,fleet:t,position:new G(e.x,n+3,e.z),heading:r,length:i,damage:Vf(m),destroyed:!1,range:f,reloadTime:p,reloadTimer:1+Math.random()*2,mesh:a,turretGroup:d,primaryMat:h,baseColorHex:g})}spawnLandingCraft(e,t,n,r,i,a){let o=new En,s=new ro({color:6055517,roughness:.8}),c=new ro({color:2764339,roughness:.7}),l=new Br({color:e===`teamA`?0xff6b4a:3718648}),u=new q(new J(6.2,2.4,17.5),s);u.position.y=1.2,u.castShadow=!0,o.add(u);let d=new q(new J(5.6,3.2,.7),c);d.position.set(0,1.7,9),d.rotation.x=.18,o.add(d);let f=new q(new J(3.4,1.3,4.4),l);f.position.set(0,2.4,-1.5),o.add(f),o.position.set(t,.4,n),this.root.add(o),this.landingCraft.push({id:this.nextId++,fleet:e,position:new G(t,.4,n),targetBeach:r,cargo:i,infantryWeapon:a,speed:38,damage:jf(),alive:!0,wakeAccum:0,mesh:o,hullMat:s})}spawnGroundUnit(e,t,n,r,i,a){let o=Math.max(.5,this.terrain.getTerrainHeight(n,r)),s=new En;s.position.set(n,o,r);let c=t===`teamA`,l=new ro({color:c?5202242:7563599,roughness:.82}),u=new ro({color:2500909,roughness:.75}),d=new Br({color:c?0xff6b4a:3718648}),f,p=e===`infantry`?a??Kf[this.nextId%Kf.length]:void 0;if(e===`tank`){let e=new q(new J(6,2.7,10.8),l);e.position.y=1.8,e.castShadow=!0,s.add(e);for(let e of[-3.2,3.2]){let t=new q(new J(1.25,2,11),u);t.position.set(e,1,0),s.add(t)}f=new En,f.position.set(0,3.4,.4);let t=new q(new J(4.1,2,5),l);t.position.y=1,f.add(t);let n=new q(new J(2.7,.28,2.7),d);n.position.y=2.1,f.add(n);let r=new Y(.28,.34,7,6);r.rotateX(Math.PI/2);let i=new q(r,u);i.position.set(0,1.05,5.1),f.add(i),s.add(f)}else if(e===`artillery`){f=new En;let e=new q(new J(5.6,3.6,.7),l);e.position.set(0,2.2,1.3),f.add(e);let t=new q(new J(1.8,1,8),u);t.position.set(0,.8,-2.8),f.add(t);let n=new Y(.32,.46,9,7);n.rotateX(Math.PI/2-.35);let r=new q(n,u);r.position.set(0,3.6,3.9),f.add(r);let i=new q(new qa(.95,6,6),d);i.position.set(0,4.7,0),f.add(i),s.add(f)}else{for(let[e,t]of[[-3.6,-2],[3.6,-2],[-2,2.8],[2.4,2.6]]){let n=new q(new Y(.75,.9,2.8,6),l);n.position.set(e,1.5,t),s.add(n);let r=new q(new qa(.75,6,6),u);r.position.set(e,3.2,t),s.add(r)}if(p===`flamethrower`){let e=new Br({color:0xf97316}),t=new q(new Y(.55,.55,2.2,6),e);t.position.set(0,2.1,0),s.add(t)}else if(p===`mortar`){let e=new Y(.38,.45,3.6,6);e.rotateX(.45);let t=new q(e,u);t.position.set(0,1.8,.4),s.add(t)}else if(p===`mg`){let e=new q(new J(1.1,1,3.2),u);e.position.set(0,1.4,1.2),s.add(e)}else if(p===`grenade`){let e=new q(new qa(.85,6,6),new Br({color:0xfacc15}));e.position.set(0,2.6,.8),s.add(e)}let e=new q(new J(2.2,1.3,.3),d);e.position.set(0,6.2,0),s.add(e)}this.root.add(s);let m=110,h=0,g=360,_=1;if(e===`tank`)m=c?275:210,h=25,g=520,_=3.8;else if(e===`artillery`)m=135,h=0,g=1750,_=6.5;else{let e=p===`flamethrower`?135:115;m=c?Math.round(e*1.35):e,h=p===`mortar`?12.5:16.5,p===`mg`?(g=360,_=.85):p===`mortar`?(g=600,_=4.2):p===`grenade`?(g=190,_=2.4):(g=145,_=.72)}this.groundUnits.push({id:this.nextId++,label:i,fleet:t,type:e,weapon:p,position:new G(n,o,r),heading:0,speed:h,range:g,reloadTime:_,reloadTimer:.8+Math.random()*1.8,hp:m,maxHp:m,tankDamage:e===`tank`?xf(c):void 0,artDamage:e===`artillery`?Of():void 0,alive:!0,mesh:s,turretGroup:f,hullMat:e===`infantry`?void 0:l,baseColorHex:c?5202242:7563599})}getCoastalThreatInfo(e){if(!this.mapConfig?.isAmphibious)return{hasEnemyIsland:!1,activeBatteries:0,maxCoastalRange:0,islandCenter:null,islandAvoidRadius:0};let t=this.mapConfig.islands.filter(t=>t.owner!==e);if(t.length===0)return{hasEnemyIsland:!1,activeBatteries:0,maxCoastalRange:0,islandCenter:null,islandAvoidRadius:0};let n=t[0],r=0,i=0;for(let t of this.batteries)!t.destroyed&&t.fleet!==e&&(r++,t.range>i&&(i=t.range));return{hasEnemyIsland:!0,activeBatteries:r,maxCoastalRange:i,islandCenter:new G(n.x,0,n.z),islandAvoidRadius:n.avoidRadius}}getNearestEnemyGroundTarget(e,t,n){if(n&&n>0){let r=null,i=n*.98;for(let n of this.batteries){if(n.destroyed||n.fleet===e)continue;let a=t.distanceTo(n.position);a<i&&(i=a,r={id:n.id,label:n.label,fleet:n.fleet,position:n.position,radius:22})}if(r)return r;let a=null,o=n*.98;for(let n of this.groundUnits){if(!n.alive||n.fleet===e)continue;let r=t.distanceTo(n.position);r<o&&(o=r,a={id:`gu-${n.id}`,label:n.label,fleet:n.fleet,position:n.position,radius:16})}for(let n of this.airfields){if(n.destroyed||n.fleet===e)continue;let r=t.distanceTo(n.position);r<o&&(o=r,a={id:n.id,label:n.label,fleet:n.fleet,position:n.position,radius:40})}if(a)return a}let r=null,i=1/0;for(let n of this.batteries){if(n.destroyed||n.fleet===e)continue;let a=t.distanceTo(n.position);a<i&&(i=a,r={id:n.id,label:n.label,fleet:n.fleet,position:n.position,radius:22})}if(r)return r;for(let n of this.airfields){if(n.destroyed||n.fleet===e)continue;let a=t.distanceTo(n.position);a<i&&(i=a,r={id:n.id,label:n.label,fleet:n.fleet,position:n.position,radius:40})}for(let n of this.groundUnits){if(!n.alive||n.fleet===e)continue;let a=t.distanceTo(n.position);a<i&&(i=a,r={id:`gu-${n.id}`,label:n.label,fleet:n.fleet,position:n.position,radius:16})}return r}checkProjectileImpact(e,t,n){if(!this.mapConfig||!this.mapConfig.isAmphibious&&this.mapConfig.islands.length===0)return!1;let r=this.terrain.getTerrainHeight(e.position.x,e.position.z);for(let r of this.landingCraft)if(r.alive&&r.fleet!==e.ownerFleet&&e.position.distanceTo(r.position)<=19)return this.damageLandingCraft(r,Math.max(.45,e.spec.damage*1.15),e.spec.caliberMm,t,n),!0;if(!e.isTorpedo&&r>=0&&e.position.y<=r+2.6){let i=new G(e.position.x,r+1,e.position.z);e.spec.caliberMm<=85?this.effects.spawnMortarBlast(i):this.effects.spawnHitExplosion(i,e.spec.caliberMm>=300?`citadel`:`penetration`,e.spec.caliberMm);let a=e.spec.caliberMm>=300?74:e.spec.caliberMm>=150?48:34,o=Math.max(.24,e.spec.damage);for(let r of this.batteries){if(r.destroyed||r.fleet===e.ownerFleet)continue;let s=i.distanceTo(r.position);if(s<=a){let i=1-s/a*.65;this.damageCoastalBattery(r,.72*o*i,e.ownerFleet,t,n,!1)}}for(let r of this.airfields)r.destroyed||r.fleet===e.ownerFleet||i.distanceTo(r.position)<=a+52&&this.damageAirfield(r,.55*o,e.ownerFleet,t,n);for(let r of this.fortifications){if(r.destroyed||r.fleet===e.ownerFleet)continue;let s=i.distanceTo(r.position);if(s<=a+12){let i=1-s/(a+12)*.6;this.damageFortification(r,.85*o*i,e.ownerFleet,t,n,!1)}}for(let r of this.groundUnits){if(!r.alive||r.fleet===e.ownerFleet)continue;let s=i.distanceTo(r.position);if(s<=a){let c=1-s/a*.55;this.damageGroundUnit(r,{attackerFleet:e.ownerFleet,attackerLabel:e.spec.label,attackerPos:i,penetrationMm:e.spec.penetrationMm,explosivePower:o*c*1.15,infantryDmg:92*o*c,isSplash:!0,caliberMm:e.spec.caliberMm},t,n)}}return this.syncAllXRayVisuals(),!0}return!1}damageLandingCraft(e,t,n,r,i){let a=Mf(e.damage,t);this.effects.spawnHitExplosion(e.position,`penetration`,n),a.sunk&&(e.alive=!1,this.root.remove(e.mesh),i({time:r,fleet:e.fleet,severity:`hit`,text:`💥 1 艘两栖登陆艇（${a.hitDesc}）在抢滩途中沉没！`}))}damageCoastalBattery(e,t,n,r,i,a){let o=e.damage.rangefinder,s=If(e.damage,t,a);s.detonated?(e.destroyed=!0,this.effects.spawnMagazineDetonation(e.position,140),i({time:r,fleet:n,severity:`citadel`,text:`💥 ${e.label} 发生 ${s.hitDesc}`})):s.destroyed?(e.destroyed=!0,this.effects.spawnHitExplosion(e.position,`detonation`,380),i({time:r,fleet:n,severity:`citadel`,text:`💥 ${e.label} 遭摧毁（${s.hitDesc}）！`})):o>.1&&e.damage.rangefinder<=.1&&i({time:r,fleet:n,severity:`hit`,text:`🎯 ${e.label} ${s.hitDesc}！`})}damageAirfield(e,t,n,r,i){let a=zf(e.damage,t);if(a.planesDestroyedOnGround>0){let t=a.planesDestroyedOnGround;for(let n of e.stock){if(t<=0)break;let e=Math.min(n.count,t);n.count-=e,t-=e}this.syncAirfieldRoleTotals(e)}a.destroyed&&(e.destroyed=!0,this.effects.spawnHitExplosion(e.position,`detonation`,406),i({time:r,fleet:n,severity:`citadel`,text:`💥 ${e.label} 瘫痪停飞（${a.hitDesc}）！`}))}damageFortification(e,t,n,r,i,a){let o=Hf(e.damage,t,a);o.destroyed&&(e.destroyed=!0,this.effects.spawnHitExplosion(e.position,o.cookoff?`detonation`:`citadel`,o.cookoff?240:150),i({time:r,fleet:n,severity:`hit`,text:`💥 ${e.label} 被拔除（${o.hitDesc}）！`}))}damageGroundUnit(e,t,n,r){if(!e.alive)return;if(e.type===`tank`&&e.tankDamage){let i=$(Math.atan2(t.attackerPos.x-e.position.x,t.attackerPos.z-e.position.z)-e.heading),a=Sf(e.tankDamage,t.penetrationMm,t.explosivePower,t.isSplash,i);if(a.outcome===`ricochet`||a.outcome===`nonpen`){this.effects.spawnHitExplosion(e.position.clone().add(new G(0,2.5,0)),`ricochet`,75);return}a.outcome===`ammo_detonation`?(e.alive=!1,this.root.remove(e.mesh),this.effects.spawnMagazineDetonation(e.position,82),r({time:n,fleet:t.attackerFleet,severity:`citadel`,text:`💥 ${e.label} 遭击穿，${a.hitDesc}`})):a.destroyed?(e.alive=!1,this.root.remove(e.mesh),this.effects.spawnHitExplosion(e.position,`citadel`,120),r({time:n,fleet:t.attackerFleet,severity:`hit`,text:`💥 ${e.label} 被击毁（${a.hitDesc}）！`})):(a.hitDesc.includes(`履带`)||a.hitDesc.includes(`起火`)||a.hitDesc.includes(`炮闩`))&&r({time:n,fleet:e.fleet,severity:`hit`,text:`🔧 ${e.label} 模块受损：${a.hitDesc}`});return}if(e.type===`artillery`&&e.artDamage){let i=kf(e.artDamage,t.explosivePower);i.destroyed&&(e.alive=!1,this.root.remove(e.mesh),this.effects.spawnHitExplosion(e.position,i.ammoCookoff?`detonation`:`penetration`,i.ammoCookoff?200:100),r({time:n,fleet:t.attackerFleet,severity:`hit`,text:`💥 ${e.label} 损毁（${i.hitDesc}）！`}));return}let i=this.getTrenchCoverMultiplier(e);e.hp-=t.infantryDmg*i,e.hp<=0&&(e.alive=!1,this.root.remove(e.mesh),this.effects.spawnHitExplosion(e.position,`penetration`,Math.min(75,t.caliberMm)))}getTrenchCoverMultiplier(e){if(e.type!==`infantry`)return 1;for(let t of this.fortifications)if(!(t.destroyed||t.type!==`trench`||t.fleet!==e.fleet)&&e.position.distanceTo(t.position)<=Math.max(55,t.length*.95))return U.lerp(.85,.48,t.damage.structure);return 1}update(e,t,n,r,i,a){let o=[],s=[],c=[];if(!this.mapConfig||!this.mapConfig.isAmphibious&&this.mapConfig.islands.length===0)return{shoreShells:o,airLaunches:s,aaFires:c};let l=this.mapConfig.amphibiousAttacker??`teamA`,u=l===`teamA`?`teamB`:`teamA`,d=(l===`teamA`?n:r).filter(e=>e.statusState===`combat`),f=this.getSummary(),p=this.groundUnits.filter(e=>e.alive&&e.fleet===l).length;if(this.mapConfig.isAmphibious&&d.length>0&&!f.islandConquered&&p<18&&this.landingCraft.length<8&&(this.waveTimer-=e,this.waveTimer<=0)){this.waveTimer=Math.max(6,this.battleConfig.amphibious.landingWaveIntervalSec),this.wavesDispatched++;let e=this.mapConfig.islands.filter(e=>e.owner!==l&&e.beaches.length>0);if(e.length>0){let n=e[this.wavesDispatched%e.length],r=[`infantry`,`tank`,`infantry`,`infantry`,`artillery`];n.beaches.forEach((e,t)=>{let n=e.x-e.inwardX,i=e.z-e.inwardZ,a=Math.hypot(n,i)||1,o=e.x+n/a*320+(Math.random()-.5)*55,s=e.z+i/a*320+(Math.random()-.5)*55,c=r[(this.wavesDispatched+t)%r.length],u=c===`infantry`?Kf[(this.wavesDispatched*2+t)%Kf.length]:void 0;this.spawnLandingCraft(l,o,s,e,c,u)}),i({time:t,fleet:l,severity:`info`,text:`🚤 第 ${this.wavesDispatched} 波两栖登陆艇（携谢尔曼坦克、喷火工兵、迫击炮/手榴弹/机枪班）向 ${n.name} 抢滩！`})}}let m=this.capturePoints.filter(e=>e.owner===u),h=this.groundUnits.filter(e=>e.alive&&e.fleet===u).length;if(m.length>0&&this.defenderReservesLeft>0&&h<16&&!f.islandConquered&&(this.defenderReinforceTimer-=e,this.defenderReinforceTimer<=0)){this.defenderReinforceTimer=17.5,this.defenderReinforceCount++;let e=m[this.defenderReinforceCount%m.length],n=Math.min(2,this.defenderReservesLeft);this.defenderReservesLeft-=n;for(let t=0;t<n;t++){let n=t===0&&this.defenderReinforceCount%3==0,r=Math.random()*Math.PI*2,i=e.position.x+Math.cos(r)*42,a=e.position.z+Math.sin(r)*42;if(n)this.spawnGroundUnit(`tank`,u,i,a,`守岛反击九七式坦克`);else{let e=Kf[(this.defenderReinforceCount+t)%Kf.length],n=e===`flamethrower`?`喷火反击班`:e===`mortar`?`迫击炮支援班`:e===`grenade`?`手榴弹敢死班`:`重机枪增援班`;this.spawnGroundUnit(`infantry`,u,i,a,`守岛坑道${n}`,e)}}i({time:t,fleet:u,severity:`info`,text:`🪖 守军从据点 [${e.code}] ${e.name} 地下坑道派出 ${n} 支预备队反扑（剩余预备队 ${this.defenderReservesLeft}）！`})}for(let n=this.landingCraft.length-1;n>=0;n--){let r=this.landingCraft[n];if(!r.alive){this.landingCraft.splice(n,1);continue}if(Nf(r.damage,e)){r.alive=!1,this.root.remove(r.mesh),this.landingCraft.splice(n,1),i({time:t,fleet:r.fleet,severity:`flood`,text:`🌊 1 艘两栖登陆艇因破口进水浮力耗尽沉没！`});continue}r.damage.onFire&&Math.random()<e*2.5&&this.effects.spawnFirePlume(r.position);let a=r.targetBeach.x-r.position.x,o=r.targetBeach.z-r.position.z,s=Math.hypot(a,o),c=Math.atan2(a,o),l=r.speed*(.25+.75*r.damage.engine);r.position.x+=Math.sin(c)*l*e,r.position.z+=Math.cos(c)*l*e,r.position.y=.4-(1-r.damage.buoyancy)*1.1,r.mesh.position.copy(r.position),r.mesh.rotation.y=c,r.wakeAccum+=e,r.wakeAccum>=.25&&(r.wakeAccum=0,this.effects.spawnWake(r.position,6));let u=this.terrain.getTerrainHeight(r.position.x,r.position.z);if(s<26||u>=.5){let e=U.lerp(r.position.x,r.targetBeach.inwardX,.38),t=U.lerp(r.position.z,r.targetBeach.inwardZ,.38),i=`海军陆战队步兵班`;i=r.cargo===`tank`?`M4 谢尔曼登陆坦克`:r.cargo===`artillery`?`105mm 登陆野战炮`:r.infantryWeapon===`flamethrower`?`陆战队 M2 喷火工兵班`:r.infantryWeapon===`mortar`?`陆战队 60mm 迫击炮班`:r.infantryWeapon===`grenade`?`陆战队手榴弹突击班`:`陆战队重机枪火力班`,this.spawnGroundUnit(r.cargo,r.fleet,e,t,i,r.infantryWeapon),this.root.remove(r.mesh),this.landingCraft.splice(n,1)}}let g=Math.max(.25,this.battleConfig.amphibious.captureSpeed);for(let n of this.capturePoints){let r=0,a=0;for(let e of this.groundUnits)if(e.alive&&e.type!==`artillery`&&Math.hypot(e.position.x-n.position.x,e.position.z-n.position.z)<=n.radius){let t=e.type===`tank`?1.5:1;e.fleet===`teamA`?r+=t:a+=t}n.contested=r>0&&a>0;let o=n.owner;if(!n.contested&&r!==a){let s=U.clamp(r-a,-4,4);n.progress=U.clamp(n.progress+s*.048*g*e,-1,1),n.progress>=.99&&n.owner!==`teamA`?(n.owner=`teamA`,i({time:t,fleet:`teamA`,severity:`sink`,text:`🚩 红方陆军成功攻占战略据点 [${n.code}] ${n.name}！`})):n.progress<=-.99&&n.owner!==`teamB`?(n.owner=`teamB`,i({time:t,fleet:`teamB`,severity:`sink`,text:`🚩 蓝方守军成功夺回战略据点 [${n.code}] ${n.name}！`})):Math.abs(n.progress)<.08&&o!==`neutral`&&(n.owner=`neutral`,i({time:t,fleet:s>0?`teamA`:`teamB`,severity:`info`,text:`⚡ 据点 [${n.code}] ${n.name} 已被清空，进入中立争夺！`}))}let s=Math.abs(n.progress);n.flagMesh.position.y=U.lerp(12,n.poleHeight-10,s);let c=n.contested?0xfacc15:n.progress>.12?0xff5a3d:n.progress<-.12?3718648:0xe2e8f0;n.flagMesh.material.color.setHex(c),n.ringLine.material.color.setHex(c)}for(let t of this.batteries){if(t.destroyed)continue;t.reloadTimer>0&&(t.reloadTimer-=e);let i=(t.fleet===`teamA`?r:n).filter(e=>!e.isSinking()),a=null,s=new G,c=t.range;for(let e of i){let n=t.position.distanceTo(e.position);n<c&&(c=n,a=e.position.clone().add(new G(0,e.config.freeboard*.5,0)),s=e.velocity.clone())}for(let e of this.landingCraft){if(!e.alive||e.fleet===t.fleet)continue;let n=t.position.distanceTo(e.position);n<c*.72&&(c=n,a=e.position.clone(),s.set(0,0,0))}if(!a)continue;let l={id:t.id,label:t.label,category:`main`,caliberMm:t.caliberMm,barrels:2,shellType:t.caliberMm>=200?`AP`:`HE`,position:[0,0,0],restYaw:0,arcHalfWidth:Math.PI,minRange:100,maxRange:t.range,reloadTime:t.reloadTime,muzzleVelocity:580,dragCoeff:13e-5,damage:t.caliberMm>=300?.95:t.caliberMm>=200?.62:.36,penetrationMm:t.caliberMm>=300?460:t.caliberMm>=200?280:105,fireChance:.18,floodChance:.25,dispersionRad:t.damage.rangefinder<=.1?.028:U.lerp(.02,.0085,t.damage.rangefinder),traverseSpeed:.5,elevationSpeed:.5,maxElevation:.62,barrelLength:13,turretScale:1},u=lf(t.position,a,s,l);if(u.valid&&(t.turretGroup.rotation.y=u.worldYaw,t.barrelGroup.rotation.x=-u.pitch,t.reloadTimer<=0)){t.reloadTimer=t.reloadTime*(.9+Math.random()*.2);for(let e=0;e<2;e++){let e=u.worldYaw+(Math.random()-.5)*l.dispersionRad,n=Math.max(.02,u.pitch+(Math.random()-.5)*l.dispersionRad*.38),r=Math.cos(n)*l.muzzleVelocity,i=new G(Math.sin(e)*r,Math.sin(n)*l.muzzleVelocity,Math.cos(e)*r),a=t.position.clone().addScaledVector(i.clone().normalize(),13);this.effects.spawnMuzzleFlash(a,i.clone().normalize(),t.caliberMm),o.push({fleet:t.fleet,label:t.label,muzzlePos:a,velocity:i,spec:l})}}}for(let a of this.airfields){if(a.destroyed){a.smokeAccum+=e,a.smokeAccum>=.35&&(a.smokeAccum=0,this.effects.spawnFirePlume(a.position));continue}let o=this.capturePoints.find(e=>e.position.distanceTo(a.position)<e.radius+30);o&&o.owner!==`neutral`&&o.owner!==a.fleet&&(a.fleet=o.owner,a.capturedBy=o.owner,a.flagMesh.material.color.setHex(a.fleet===`teamA`?0xff6b4a:3718648),i({time:t,fleet:a.fleet,severity:`sink`,text:`✈ 随着据点 [${o.code}] 易手，${a.label} 已被接管！`})),a.damage.onFire&&(a.smokeAccum+=e,a.smokeAccum>=.45&&(a.smokeAccum=0,this.effects.spawnFirePlume(a.position)));let c=.45+.55*a.damage.controlTower,l=(a.fleet===`teamA`?r:n).filter(e=>!e.isSinking());if(l.length===0||a.damage.runway<.25)continue;a.fighterTimer-=e*c;let u=a.stock.filter(e=>e.count>0&&dd(e.modelId).role===`fighter`);if(a.fighterTimer<=0&&u.length>0){let e=u[a.nextFighterCursor%u.length];a.nextFighterCursor++;let t=Math.min(4,e.count);e.count-=t,this.syncAirfieldRoleTotals(a),a.fighterTimer=28,s.push({fleet:a.fleet,label:a.label,position:a.position.clone(),heading:a.heading,role:`fighter`,modelId:e.modelId,count:t,target:null})}a.launchTimer-=e*c;let d=a.stock.filter(e=>e.count>0&&dd(e.modelId).role!==`fighter`);if(a.launchTimer<=0&&d.length>0){let e=d[a.nextStrikeCursor%d.length];a.nextStrikeCursor++;let t=dd(e.modelId),n=Math.min(6,e.count);if(n>0){e.count-=n,this.syncAirfieldRoleTotals(a),a.launchTimer=27;let r=l.filter(e=>e.config.category===`CV`),i=r.length>0?r:l,o=i[Math.floor(Math.random()*i.length)];s.push({fleet:a.fleet,label:a.label,position:a.position.clone(),heading:a.heading,role:t.role,modelId:e.modelId,count:n,target:o})}}}for(let n of this.fortifications){if(n.destroyed){Math.random()<e*1.4&&this.effects.spawnFirePlume(n.position);continue}if(n.reloadTimer>0&&(n.reloadTimer-=e),n.type===`aa_fort`){if(a){let e=a(n.fleet,n.position,n.range);e&&(n.turretGroup&&(n.turretGroup.rotation.y=Math.atan2(e.position.x-n.position.x,e.position.z-n.position.z)-n.heading),n.reloadTimer<=0&&(n.reloadTimer=n.reloadTime*(.85+Math.random()*.3),c.push({fleet:n.fleet,label:n.label,origin:n.position.clone().add(new G(0,3.5,0)),targetPos:e.position,targetVel:e.velocity})))}continue}let r=null,o=null,s=n.range;for(let e of this.groundUnits){if(!e.alive||e.fleet===n.fleet)continue;let t=n.position.distanceTo(e.position);t*(n.type===`at_bunker`&&e.type===`tank`?.55:1)<s&&(s=t,r=e,o=null)}if(n.type===`at_bunker`||n.type===`pillbox`)for(let e of this.landingCraft){if(!e.alive||e.fleet===n.fleet)continue;let t=n.position.distanceTo(e.position);t<s&&(s=t,r=null,o=e)}let l=r?.position??o?.position??null;if(l&&(n.turretGroup&&(n.turretGroup.rotation.y=Math.atan2(l.x-n.position.x,l.z-n.position.z)-n.heading),n.reloadTimer<=0)){n.reloadTimer=n.reloadTime*(.85+Math.random()*.3);let e=n.position.clone().add(new G(0,2.2,0)),a=l.clone().sub(e).normalize();this.effects.spawnAirTracer(e,a,n.fleet),n.type===`at_bunker`&&this.effects.spawnMuzzleFlash(e,a,75);let s=n.type===`at_bunker`?62:n.type===`pillbox`?22:14;r?this.damageGroundUnit(r,{attackerFleet:n.fleet,attackerLabel:n.label,attackerPos:n.position,penetrationMm:n.type===`at_bunker`?115:18,explosivePower:n.type===`at_bunker`?.95:.28,infantryDmg:s*(.8+Math.random()*.4),isSplash:!1,caliberMm:n.type===`at_bunker`?75:20},t,i):o&&this.damageLandingCraft(o,n.type===`at_bunker`?.72:.28,n.type===`at_bunker`?75:20,t,i)}}this.groundSmokeAccum+=e;let _=this.groundSmokeAccum>=.35;if(_&&(this.groundSmokeAccum=0),_)for(let e of this.batteries)e.destroyed&&this.effects.spawnFirePlume(e.position);for(let n=this.groundUnits.length-1;n>=0;n--){let r=this.groundUnits[n];if(!r.alive){this.groundUnits.splice(n,1);continue}if(r.reloadTimer>0){let t=r.tankDamage?Math.max(.45,r.tankDamage.crewAlive/r.tankDamage.crewTotal):r.artDamage?Math.max(.45,r.artDamage.crewAlive/r.artDamage.crewTotal):1;r.reloadTimer-=e*t}if(r.tankDamage){let a=wf(r.tankDamage,e);if(r.tankDamage.onFire&&Math.random()<e*2.2&&this.effects.spawnFirePlume(r.position),a.justBurnedOut){r.alive=!1,this.root.remove(r.mesh),a.ammoCookoff?this.effects.spawnMagazineDetonation(r.position,82):this.effects.spawnHitExplosion(r.position,`citadel`,120),i({time:t,fleet:r.fleet,severity:a.ammoCookoff?`citadel`:`fire`,text:`🔥 ${r.label} ${r.tankDamage.killReason??`车体焚毁`}！`}),this.groundUnits.splice(n,1);continue}}let a=null,s=null,c=null,l=null,d=null,f=1/0;for(let e of this.groundUnits){if(!e.alive||e.fleet===r.fleet)continue;let t=r.position.distanceTo(e.position);t<f&&(f=t,a=e.position,s=e,c=null,l=null,d=null)}for(let e of this.batteries){if(e.destroyed||e.fleet===r.fleet)continue;let t=r.position.distanceTo(e.position);t*(r.weapon===`flamethrower`?.65:1)<f&&(f=t,a=e.position,s=null,c=e,l=null,d=null)}for(let e of this.fortifications){if(e.destroyed||e.fleet===r.fleet)continue;let t=r.position.distanceTo(e.position);t*(r.weapon===`flamethrower`?.6:r.type===`tank`?.85:1.05)<f&&(f=t,a=e.position,s=null,c=null,l=e,d=null)}if(r.type!==`infantry`||r.weapon===`mg`)for(let e of this.landingCraft){if(!e.alive||e.fleet===r.fleet)continue;let t=r.position.distanceTo(e.position);t<f&&t<r.range&&(f=t,a=e.position,s=null,c=null,d=e)}let p=null;if(r.speed>0&&this.capturePoints.length>0){let e=null,t=1/0;for(let n of this.capturePoints){if(!(n.owner!==r.fleet||n.contested))continue;let i=r.position.distanceTo(n.position);i<t&&(t=i,e=n)}e&&(p=e.position)}let m=r.fleet===u&&p===null,h=a!==null&&f<=(m?580:Math.max(r.range*.95,240)),g=h?a:p,_=r.tankDamage?r.speed*Tf(r.tankDamage):r.speed;if(g&&_>0&&r.position.distanceTo(g)>(h?r.weapon===`flamethrower`?85:r.weapon===`grenade`?125:r.type===`tank`?175:165:55)){let t=Math.atan2(g.x-r.position.x,g.z-r.position.z),n=r.position.x+Math.sin(t)*_*e,i=r.position.z+Math.cos(t)*_*e,a=this.terrain.getTerrainHeight(n,i);a>=.4&&(r.heading=t,r.position.set(n,a,i),r.mesh.position.copy(r.position),r.mesh.rotation.y=r.heading)}if(!a)continue;let v=Math.atan2(a.x-r.position.x,a.z-r.position.z);if(r.turretGroup&&(!r.tankDamage||r.tankDamage.turretRing>.05)&&(r.turretGroup.rotation.y=v-r.heading),(!r.tankDamage||r.tankDamage.gunBreech>.05)&&(!r.artDamage||r.artDamage.gunBarrel>.05)&&f<=r.range&&r.reloadTimer<=0){r.reloadTimer=r.reloadTime*(.85+Math.random()*.3);let e=r.position.clone().add(new G(0,3.4,0)),n=a.clone().sub(e).normalize();if(r.type===`artillery`||r.weapon===`mortar`){let t=r.weapon===`mortar`,i={id:`land-${r.id}`,label:r.label,category:`secondary`,caliberMm:t?81:120,barrels:1,shellType:`HE`,position:[0,0,0],restYaw:0,arcHalfWidth:Math.PI,minRange:65,maxRange:r.range,reloadTime:r.reloadTime,muzzleVelocity:t?235:390,dragCoeff:28e-5,damage:t?.32:.4,penetrationMm:t?25:65,fireChance:.14,floodChance:.02,dispersionRad:t?.045:.032,traverseSpeed:.8,elevationSpeed:.8,maxElevation:.78,barrelLength:5,turretScale:1},s=lf(e,a,new G,i);if(s.valid){let t=s.worldYaw+(Math.random()-.5)*i.dispersionRad,a=Math.max(.12,s.pitch+(Math.random()-.5)*.035),c=Math.cos(a)*i.muzzleVelocity,l=new G(Math.sin(t)*c,Math.sin(a)*i.muzzleVelocity,Math.cos(t)*c);this.effects.spawnMuzzleFlash(e,n,i.caliberMm),o.push({fleet:r.fleet,label:r.label,muzzlePos:e,velocity:l,spec:i})}}else if(r.weapon===`flamethrower`)this.effects.spawnFlamethrowerJet(e,n),s?this.damageGroundUnit(s,{attackerFleet:r.fleet,attackerLabel:r.label,attackerPos:r.position,penetrationMm:15,explosivePower:.45,infantryDmg:34*(.85+Math.random()*.35),isSplash:!0,caliberMm:30},t,i):c?(this.effects.spawnFirePlume(c.position),this.damageCoastalBattery(c,.72,r.fleet,t,i,!0)):l&&(this.effects.spawnFirePlume(l.position),this.damageFortification(l,.85,r.fleet,t,i,!0));else if(r.weapon===`grenade`){this.effects.spawnGrenadeBurst(a);for(let e of this.groundUnits){if(!e.alive||e.fleet===r.fleet)continue;let n=e.position.distanceTo(a);n<=45&&this.damageGroundUnit(e,{attackerFleet:r.fleet,attackerLabel:r.label,attackerPos:a,penetrationMm:12,explosivePower:.35*(1-n/65),infantryDmg:38*(1-n/65),isSplash:!0,caliberMm:40},t,i)}c?this.damageCoastalBattery(c,.38,r.fleet,t,i,!1):l&&this.damageFortification(l,.48,r.fleet,t,i,!1)}else{this.effects.spawnAirTracer(e,n,r.fleet),r.type===`tank`?this.effects.spawnMuzzleFlash(e,n,75):this.effects.spawnAirTracer(e.clone().add(new G(0,.4,0)),n.clone().add(new G((Math.random()-.5)*.05,0,(Math.random()-.5)*.05)).normalize(),r.fleet);let a=r.type===`tank`;s?this.damageGroundUnit(s,{attackerFleet:r.fleet,attackerLabel:r.label,attackerPos:r.position,penetrationMm:a?r.fleet===`teamA`?92:68:14,explosivePower:a?.88:.18,infantryDmg:(a?46:19)*(.78+Math.random()*.45),isSplash:!1,caliberMm:a?75:13},t,i):c?this.damageCoastalBattery(c,a?.48:.1,r.fleet,t,i,!1):l?this.damageFortification(l,a?.62:.16,r.fleet,t,i,!1):d&&this.damageLandingCraft(d,a?.68:.22,a?75:13,t,i)}}}return _&&this.syncAllXRayVisuals(),{shoreShells:o,airLaunches:s,aaFires:c}}getSelectableUnits(){let e=[];for(let t of this.landingCraft)t.alive&&e.push({id:`lc-${t.id}`,kind:`landing_craft`,label:`两栖登陆艇 #${t.id}`,sublabel:`${Pf(t.damage)}`,fleet:t.fleet,position:t.position.clone(),heading:t.mesh.rotation.y,followDist:65,followHeight:24,modulePills:[{name:`艇体浮力`,integrity:t.damage.buoyancy,destroyed:t.damage.buoyancy<=.02},{name:`推进主机`,integrity:t.damage.engine,onFire:t.damage.onFire,destroyed:t.damage.engine<=.05},{name:`艇首跳板`,integrity:t.damage.bowRamp,destroyed:t.damage.bowRamp<=.05}]});for(let t of this.groundUnits){if(!t.alive)continue;let n=t.tankDamage?Ef(t.tankDamage):t.artDamage?Af(t.artDamage):`兵力 ${Math.round(t.hp/t.maxHp*100)}%`,r=t.tankDamage?Df(t.tankDamage):t.artDamage?[{name:`火炮炮管`,integrity:t.artDamage.gunBarrel,destroyed:t.artDamage.gunBarrel<=.05},{name:`炮架瞄具`,integrity:t.artDamage.carriage,destroyed:t.artDamage.carriage<=.05},{name:`阵地弹药`,integrity:t.artDamage.ammoPile,destroyed:t.artDamage.ammoPile<=.1},{name:`炮班 ${t.artDamage.crewAlive}/${t.artDamage.crewTotal}`,integrity:t.artDamage.crewAlive/t.artDamage.crewTotal,destroyed:t.artDamage.crewAlive<=1}]:void 0;e.push({id:`gu-${t.id}`,kind:`ground`,label:t.label,sublabel:n,fleet:t.fleet,position:t.position.clone(),heading:t.heading,followDist:t.type===`tank`?62:52,followHeight:26,modulePills:r})}for(let t of this.batteries)t.destroyed||e.push({id:`cb-${t.id}`,kind:`battery`,label:t.label,sublabel:Lf(t.damage),fleet:t.fleet,position:t.position.clone(),heading:t.turretGroup.rotation.y,followDist:95,followHeight:42,modulePills:[{name:`混凝土炮廓`,integrity:t.damage.casemate,destroyed:t.damage.casemate<=.05},{name:`火炮机构`,integrity:t.damage.gunMount,onFire:t.damage.onFire,destroyed:t.damage.gunMount<=.05},{name:`高程测距仪`,integrity:t.damage.rangefinder,destroyed:t.damage.rangefinder<=.1},{name:`地下弹药库`,integrity:t.damage.magazine,onFire:t.damage.onFire,destroyed:t.damage.magazine<=.08}]});for(let t of this.airfields){if(t.destroyed)continue;let n=t.stock.filter(e=>e.count>0).map(e=>`${dd(e.modelId).nameCn.replace(/俯冲轰炸机|战斗机|鱼雷机|高速舰爆|高速舰攻|双翼鱼雷机|岸基轰炸机/g,``)}×${e.count}`).join(` · `);e.push({id:`af-${t.id}`,kind:`airfield`,label:t.label,sublabel:`${Bf(t.damage)} · ${n||`机库空虚`}`,fleet:t.fleet,position:t.position.clone(),heading:t.heading,followDist:210,followHeight:95,modulePills:[{name:`机场跑道`,integrity:t.damage.runway,destroyed:t.damage.runway<.22},{name:`机库停机坪`,integrity:t.damage.hangar,onFire:t.damage.onFire,destroyed:t.damage.hangar<=.05},{name:`指挥塔台`,integrity:t.damage.controlTower,destroyed:t.damage.controlTower<=.05},{name:`航油库`,integrity:t.damage.fuelDepot,onFire:t.damage.onFire,destroyed:t.damage.fuelDepot<=.1}]})}for(let t of this.fortifications)t.destroyed||e.push({id:`fort-${t.id}`,kind:`fortification`,label:t.label,sublabel:Uf(t.damage),fleet:t.fleet,position:t.position.clone(),heading:t.heading,followDist:85,followHeight:38,modulePills:[{name:`掩体结构`,integrity:t.damage.structure,destroyed:t.damage.structure<=.05},{name:`武器架`,integrity:t.damage.weaponMount,onFire:t.damage.onFire,destroyed:t.damage.weaponMount<=.05},{name:`弹药储位`,integrity:t.damage.ammoStorage,destroyed:t.damage.ammoStorage<=.08},{name:`守军 ${t.damage.garrisonAlive}/${t.damage.garrisonTotal}`,integrity:t.damage.garrisonAlive/t.damage.garrisonTotal,destroyed:t.damage.garrisonAlive<=0}]});for(let t of this.capturePoints)e.push({id:`cp-${t.id}`,kind:`capture_point`,label:`据点 [${t.code}] ${t.name}`,sublabel:t.contested?`激烈争夺中`:`${Math.round(Math.abs(t.progress)*100)}%`,fleet:t.owner,position:t.position.clone(),heading:0,followDist:240,followHeight:110});return e}getSummary(){if(!this.mapConfig?.isAmphibious)return{enabled:!1,batteriesAlive:0,batteriesTotal:0,airfieldsOperational:0,airfieldsTotal:0,redGroundCount:0,blueGroundCount:0,defenderReservesLeft:0,landingCraftActive:0,capturePoints:[],islandConquered:!1};let e=this.mapConfig.amphibiousAttacker??`teamA`,t=e===`teamA`?`teamB`:`teamA`,n=!1;if(this.capturePoints.length>0)n=this.capturePoints.every(t=>t.owner===e);else{let e=this.batteries.filter(e=>!e.destroyed&&e.fleet===t).length,r=this.airfields.filter(e=>!e.destroyed&&e.fleet===t).length,i=this.groundUnits.filter(e=>e.alive&&e.fleet===t).length;n=e===0&&r===0&&i===0}return{enabled:!0,batteriesAlive:this.batteries.filter(e=>!e.destroyed).length,batteriesTotal:this.batteries.length,airfieldsOperational:this.airfields.filter(e=>!e.destroyed).length,airfieldsTotal:this.airfields.length,redGroundCount:this.groundUnits.filter(e=>e.alive&&e.fleet===`teamA`).length,blueGroundCount:this.groundUnits.filter(e=>e.alive&&e.fleet===`teamB`).length,defenderReservesLeft:this.defenderReservesLeft,landingCraftActive:this.landingCraft.filter(e=>e.alive).length,capturePoints:this.capturePoints.map(e=>({id:e.id,code:e.code,name:e.name,owner:e.owner,progress:e.progress,contested:e.contested})),islandConquered:n}}},Jf=`battleship_sandbox_map_v1`;function Yf(){return{id:`sandbox`,name:`自定义沙盒地图`,subtitle:`由沙盒地图编辑器自由设计：自定义岛屿、岸防炮、机场机种、夺旗据点、堡垒战壕与舰队出生点`,isAmphibious:!0,amphibiousAttacker:`teamA`,fleetSpawns:{teamA:{x:-1900,z:0,heading:0},teamB:{x:2600,z:-900,heading:Math.PI}},islands:[{id:`sb-isl-1`,name:`沙盒主岛 #1`,x:750,z:0,avoidRadius:920,biome:`tropical`,owner:`teamB`,peaks:[{dx:0,dz:0,radiusX:600,radiusZ:540,height:82},{dx:180,dz:-240,radiusX:340,radiusZ:300,height:128}],beaches:[{x:220,z:-80,inwardX:520,inwardZ:-60},{x:260,z:180,inwardX:560,inwardZ:140}],coastalBatteries:[{id:`sb-cb-1`,label:`沙盒 203mm 岸防炮 #1`,x:560,z:-180,caliberMm:203,range:3300,reloadTime:9.5,fleet:`teamB`}],airfields:[{id:`sb-af-1`,label:`沙盒野战机场 #1`,x:820,z:80,heading:.25,length:300,aircraftReserve:10,torpBomberReserve:6,fighterReserve:10,fleet:`teamB`}],fortifications:[{id:`sb-f-1`,label:`沙盒防御战壕 #1`,type:`trench`,x:460,z:-60,heading:.1,length:70,fleet:`teamB`},{id:`sb-f-2`,label:`沙盒机枪碉堡 #1`,type:`pillbox`,x:520,z:40,heading:-1.5,fleet:`teamB`},{id:`sb-f-3`,label:`沙盒防空高炮阵地 #1`,type:`aa_fort`,x:780,z:-80,heading:0,fleet:`teamB`}],capturePoints:[{id:`sb-cp-1`,code:`A`,name:`据点 A`,x:540,z:-40,radius:170,initialOwner:`teamB`},{id:`sb-cp-2`,code:`B`,name:`据点 B`,x:840,z:80,radius:180,initialOwner:`teamB`}],initialGarrison:[{type:`tank`,x:600,z:20,label:`沙盒守备坦克`,fleet:`teamB`},{type:`infantry`,weapon:`mg`,x:480,z:-50,label:`沙盒重机枪班`,fleet:`teamB`}]}]}}var Xf=class{scene;terrain;overlayGroup=new En;cursorRing;active=!1;map;brush={tool:`island`,fleet:`teamB`,biome:`volcanic_black`,islandRadius:640,islandHeight:115,batteryCaliberMm:203,airfieldFighters:10,airfieldDiveBombers:12,airfieldTorpBombers:6,captureRadius:175,captureOwner:`teamB`,fortType:`pillbox`,groundType:`tank`,infantryWeapon:`flamethrower`};nextItemId=100;constructor(e,t){this.scene=e,this.terrain=t,this.map=this.loadSavedMap();let n=new Wa(24,34,28);n.rotateX(-Math.PI/2),this.cursorRing=new q(n,new Br({color:3718648,transparent:!0,opacity:.78,side:2})),this.cursorRing.visible=!1,this.overlayGroup.add(this.cursorRing),this.scene.add(this.overlayGroup)}loadSavedMap(){try{let e=localStorage.getItem(Jf);if(e){let t=JSON.parse(e);if(t&&Array.isArray(t.islands))return t.id=`sandbox`,t}}catch{}return Yf()}saveMap(){try{localStorage.setItem(Jf,JSON.stringify(this.map))}catch{}}loadTemplate(e){if(e===`blank`)this.map={id:`sandbox`,name:`自定义沙盒地图`,subtitle:`自由构建海陆战场`,isAmphibious:!0,amphibiousAttacker:`teamA`,fleetSpawns:{teamA:{x:-1800,z:0,heading:0},teamB:{x:1800,z:0,heading:Math.PI}},islands:[]};else if(e===`iwo_jima`){let e=JSON.parse(JSON.stringify(Bd(`iwo_jima`)));e.id=`sandbox`,e.name=`沙盒改版·硫磺岛`,e.fleetSpawns={teamA:{x:-1850,z:0,heading:0},teamB:{x:3300,z:0,heading:Math.PI}},this.map=e}else this.map=Yf();this.saveMap(),this.rebuildSpawnMarkers()}setActive(e){this.active=e,this.overlayGroup.visible=e,this.cursorRing.visible=e,e&&this.rebuildSpawnMarkers()}updateCursor(e){if(!this.active||!e){this.cursorRing.visible=!1;return}let t=Math.max(1.2,this.terrain.getTerrainHeight(e.x,e.z)+2.5);this.cursorRing.visible=!0,this.cursorRing.position.set(e.x,t,e.z);let n=1.6,r=3718648;this.brush.tool===`island`?(n=this.brush.islandRadius/30,r=4906624):this.brush.tool===`capture_point`?(n=this.brush.captureRadius/30,r=0xfacc15):this.brush.tool===`spawn_red`?(n=3.2,r=0xff6b4a):this.brush.tool===`spawn_blue`?(n=3.2,r=3718648):this.brush.tool===`erase`&&(n=2.8,r=0xef4444),this.cursorRing.scale.setScalar(n),this.cursorRing.material.color.setHex(r)}rebuildSpawnMarkers(){for(;this.overlayGroup.children.length>1;)this.overlayGroup.remove(this.overlayGroup.children.pop());let e=(e,t,n)=>{let r=new En;r.position.set(e,2,t);let i=new q(new Wa(85,110,32),new Br({color:n,side:2,transparent:!0,opacity:.72}));i.rotation.x=-Math.PI/2,r.add(i);let a=new q(new Y(8,12,130,8),new Br({color:n,transparent:!0,opacity:.62}));a.position.y=65,r.add(a),this.overlayGroup.add(r)};this.map.fleetSpawns?.teamA&&e(this.map.fleetSpawns.teamA.x,this.map.fleetSpawns.teamA.z,0xff5a3d),this.map.fleetSpawns?.teamB&&e(this.map.fleetSpawns.teamB.x,this.map.fleetSpawns.teamB.z,3718648);for(let e of this.map.islands)for(let t of e.beaches){let e=new q(new Ei(18,42,6),new Br({color:0xfacc15}));e.position.set(t.x,24,t.z),e.rotation.x=Math.PI,this.overlayGroup.add(e)}}findOrCreateHostIsland(e,t){let n=null,r=1/0;for(let i of this.map.islands){let a=Math.hypot(e-i.x,t-i.z);a<r&&(r=a,n=i)}if(n&&r<n.avoidRadius*1.35)return n;let i={id:`sb-isl-${this.nextItemId++}`,name:`自定义岛屿 #${this.map.islands.length+1}`,x:Math.round(e),z:Math.round(t),avoidRadius:Math.max(520,this.brush.islandRadius*1.15),biome:this.brush.biome,owner:this.brush.fleet,peaks:[{dx:0,dz:0,radiusX:Math.max(400,this.brush.islandRadius*.8),radiusZ:Math.max(360,this.brush.islandRadius*.72),height:Math.max(55,this.brush.islandHeight*.65)}],beaches:[],coastalBatteries:[],airfields:[],fortifications:[],capturePoints:[],initialGarrison:[]};return this.map.islands.push(i),i}applyClick(e){let t=Math.round(e.x),n=Math.round(e.z),r=this.brush;if(r.tool===`spawn_red`)return this.map.fleetSpawns||(this.map.fleetSpawns={}),this.map.fleetSpawns.teamA={x:t,z:n,heading:0},this.saveMap(),this.rebuildSpawnMarkers(),`⚓ 已设置红方舰队出生点 (${t}, ${n})`;if(r.tool===`spawn_blue`)return this.map.fleetSpawns||(this.map.fleetSpawns={}),this.map.fleetSpawns.teamB={x:t,z:n,heading:Math.PI},this.saveMap(),this.rebuildSpawnMarkers(),`⚓ 已设置蓝方舰队出生点 (${t}, ${n})`;if(r.tool===`island`){let e=this.map.islands.find(e=>Math.hypot(t-e.x,n-e.z)<Math.max(900,e.avoidRadius*1.05));if(e){let i=t-e.x,a=n-e.z;e.peaks.push({dx:i,dz:a,radiusX:r.islandRadius*.78,radiusZ:r.islandRadius*.72,height:r.islandHeight});let o=Math.hypot(i,a)+r.islandRadius*.9;return e.avoidRadius=Math.max(e.avoidRadius,Math.round(o)),this.saveMap(),`🏝 已向 ${e.name} 扩展山峰/陆地 (半径 ${r.islandRadius}m, 高度 ${r.islandHeight}m)`}{let e={id:`sb-isl-${this.nextItemId++}`,name:`自定义岛屿 #${this.map.islands.length+1}`,x:t,z:n,avoidRadius:Math.round(r.islandRadius*1.1),biome:r.biome,owner:r.fleet,peaks:[{dx:0,dz:0,radiusX:Math.round(r.islandRadius*.85),radiusZ:Math.round(r.islandRadius*.76),height:r.islandHeight}],beaches:[{x:t-Math.round(r.islandRadius*.62),z:n,inwardX:t-Math.round(r.islandRadius*.2),inwardZ:n}],coastalBatteries:[],airfields:[],fortifications:[],capturePoints:[],initialGarrison:[]};return this.map.islands.push(e),this.map.isAmphibious=!0,this.saveMap(),this.rebuildSpawnMarkers(),`🏝 已创建新岛屿 ${e.name} (${t}, ${n})`}}if(r.tool===`erase`){let e=this.eraseNearestAt(t,n);return this.saveMap(),this.rebuildSpawnMarkers(),e?`🗑 已删除 ${e}`:`⚠ 附近没有可删除的地图元素`}let i=this.findOrCreateHostIsland(t,n);if(this.map.isAmphibious=!0,r.tool===`battery`){let e=r.batteryCaliberMm,a=e===305?3550:e===203?3350:3e3,o=e===305?13:e===203?9.5:7.4,s=`${r.fleet===`teamA`?`红方`:`蓝方`} ${e}mm 岸防炮`;return i.coastalBatteries.push({id:`sb-cb-${this.nextItemId++}`,label:s,x:t,z:n,caliberMm:e,range:a,reloadTime:o,fleet:r.fleet}),this.saveMap(),`🎯 已放置 ${s}`}if(r.tool===`airfield`){i.airfields||=[];let e={id:`sb-af-${this.nextItemId++}`,label:`${r.fleet===`teamA`?`红方`:`蓝方`}机场 #${i.airfields.length+(i.airfield?2:1)}`,x:t,z:n,heading:.25,length:310,aircraftReserve:r.airfieldDiveBombers,torpBomberReserve:r.airfieldTorpBombers,fighterReserve:r.airfieldFighters,fleet:r.fleet};return i.airfields.push(e),this.saveMap(),`✈ 已放置 ${e.label}（战${r.airfieldFighters} / 轰${r.airfieldDiveBombers} / 雷${r.airfieldTorpBombers}）`}if(r.tool===`capture_point`){let e=this.map.islands.reduce((e,t)=>e+(t.capturePoints?.length??0),0),a=String.fromCharCode(65+e%26);return i.capturePoints.push({id:`sb-cp-${this.nextItemId++}`,code:a,name:`战略据点 ${a}`,x:t,z:n,radius:r.captureRadius,initialOwner:r.captureOwner}),this.saveMap(),`🚩 已放置夺旗据点 [${a}]（半径 ${r.captureRadius}m）`}if(r.tool===`fortification`){i.fortifications||=[];let e=`${r.fleet===`teamA`?`红方`:`蓝方`}${{pillbox:`混凝土机枪碉堡`,at_bunker:`75mm 反坦克碉堡`,aa_fort:`88mm 防空高炮阵地`,trench:`野战防御战壕`}[r.fortType]}`;return i.fortifications.push({id:`sb-ft-${this.nextItemId++}`,label:e,type:r.fortType,x:t,z:n,heading:Math.atan2(i.x-t,i.z-n)+Math.PI,length:72,fleet:r.fleet}),this.saveMap(),`🧱 已放置 ${e}`}if(r.tool===`garrison`){let e=r.groundType===`tank`?`${r.fleet===`teamA`?`红方`:`蓝方`}主战坦克`:r.groundType===`artillery`?`${r.fleet===`teamA`?`红方`:`蓝方`}野战榴弹炮`:`${r.fleet===`teamA`?`红方`:`蓝方`}${{mg:`重机枪班`,flamethrower:`喷火工兵班`,mortar:`迫击炮班`,grenade:`手榴弹突击班`}[r.infantryWeapon]}`;return i.initialGarrison.push({type:r.groundType,weapon:r.groundType===`infantry`?r.infantryWeapon:void 0,x:t,z:n,label:e,fleet:r.fleet}),this.saveMap(),`🪖 已部署 ${e}`}if(r.tool===`beach`){let e=Math.round(U.lerp(t,i.x,.35)),r=Math.round(U.lerp(n,i.z,.35));return i.beaches.push({x:t,z:n,inwardX:e,inwardZ:r}),this.saveMap(),this.rebuildSpawnMarkers(),`🏖 已设置登陆滩头点 (${t}, ${n})`}return``}eraseNearestAt(e,t){for(let n of this.map.islands){let r=n.coastalBatteries.findIndex(n=>Math.hypot(n.x-e,n.z-t)<180);if(r>=0)return n.coastalBatteries.splice(r,1)[0].label;if(n.airfield&&Math.hypot(n.airfield.x-e,n.airfield.z-t)<240){let e=n.airfield.label;return n.airfield=void 0,e}if(n.airfields){let r=n.airfields.findIndex(n=>Math.hypot(n.x-e,n.z-t)<240);if(r>=0)return n.airfields.splice(r,1)[0].label}if(n.fortifications){let r=n.fortifications.findIndex(n=>Math.hypot(n.x-e,n.z-t)<180);if(r>=0)return n.fortifications.splice(r,1)[0].label}let i=n.capturePoints.findIndex(n=>Math.hypot(n.x-e,n.z-t)<220);if(i>=0)return`据点 [${n.capturePoints.splice(i,1)[0].code}]`;let a=n.initialGarrison.findIndex(n=>Math.hypot(n.x-e,n.z-t)<180);if(a>=0)return n.initialGarrison.splice(a,1)[0].label;let o=n.beaches.findIndex(n=>Math.hypot(n.x-e,n.z-t)<180);if(o>=0)return n.beaches.splice(o,1),`登陆滩头点`}let n=this.map.islands.findIndex(n=>Math.hypot(n.x-e,n.z-t)<n.avoidRadius*.65);return n>=0?this.map.islands.splice(n,1)[0].name:null}getStatsSummary(){return`岛屿 ${this.map.islands.length} · 岸炮 ${this.map.islands.reduce((e,t)=>e+t.coastalBatteries.length,0)} · 机场 ${this.map.islands.reduce((e,t)=>e+ +!!t.airfield+(t.airfields?.length??0),0)} · 据点 ${this.map.islands.reduce((e,t)=>e+t.capturePoints.length,0)} · 堡垒战壕 ${this.map.islands.reduce((e,t)=>e+(t.fortifications?.length??0),0)} · 陆军 ${this.map.islands.reduce((e,t)=>e+t.initialGarrison.length,0)}`}},Zf=class{scene;particles=[];maxParticles=650;sphereGeo=new qa(1,7,6);coneGeo=new Ei(1,3.2,7);ringGeo=new Wa(.6,1,14);constructor(e){this.scene=e,this.ringGeo.rotateX(-Math.PI/2)}createShellMesh(e){let t=new En;if(e.shellType===`TORP`){let e=new Y(.45,.45,7.5,8);e.rotateX(Math.PI/2);let n=new q(e,new Br({color:6809849}));t.add(n);let r=new q(this.sphereGeo,new Br({color:0xe0f2fe,transparent:!0,opacity:.75}));return r.scale.set(1.2,.4,3.2),r.position.z=-3.8,t.add(r),this.scene.add(t),t}let n=e.category===`main`,r=e.category===`secondary`,i=e.shellType===`AP`?0xffe49e:0xff7b33,a=e.shellType===`AP`?0xff9e3d:0xff3c1f,o=n?1.05:r?.58:.34,s=n?18:r?10:6.5,c=new q(this.sphereGeo,new Br({color:i}));c.scale.set(o,o,o*2.2),t.add(c);let l=new Ei(o*.85,s,6);l.rotateX(-Math.PI/2);let u=new q(l,new Br({color:a,transparent:!0,opacity:.72}));return u.position.z=-s*.5,t.add(u),this.scene.add(t),t}spawnMuzzleFlash(e,t,n){let r=n>=300?7.5:n>=130?3.8:2.1;this.addParticle({geo:this.sphereGeo,color:0xffd26a,pos:e.clone(),vel:t.clone().multiplyScalar(14),gravity:0,drag:3.5,maxAge:.22,startScale:r*.7,endScale:r*1.45,startOpacity:.95,kind:`flash`});let i=n>=300?3:1;for(let a=0;a<i;a++){let i=new G((Math.random()-.5)*8,Math.random()*4,(Math.random()-.5)*8);this.addParticle({geo:this.sphereGeo,color:0xd8dce0,pos:e.clone().addScaledVector(t,3+a*3),vel:t.clone().multiplyScalar(16+Math.random()*10).add(i),gravity:-2.2,drag:1.4,maxAge:n>=300?2.6:1.3,startScale:r*.55,endScale:r*2.4,startOpacity:.55,kind:`smoke`})}}spawnWaterSplash(e,t){let n=t>=300?1:t>=130?.52:.28,r=t>=300?3:2;for(let t=0;t<r;t++)this.addParticle({geo:this.coneGeo,color:0xeaf4fb,pos:new G(e.x+(Math.random()-.5)*7*n,e.y+1.5,e.z+(Math.random()-.5)*7*n),vel:new G((Math.random()-.5)*9*n,(26+Math.random()*18)*n,(Math.random()-.5)*9*n),gravity:34,drag:.35,maxAge:2.2*(.7+n*.4),startScale:4.5*n,endScale:10.5*n,startOpacity:.88,kind:`splash`});this.addParticle({geo:this.ringGeo,color:0xffffff,pos:new G(e.x,e.y+.6,e.z),vel:new G(0,0,0),gravity:0,drag:0,maxAge:2.6*(.6+n*.5),startScale:5*n,endScale:24*n,startOpacity:.7,kind:`wake`})}spawnHitExplosion(e,t,n){let r=t===`citadel`||t===`detonation`||t===`torpedo`,i=t===`ricochet`||t===`shatter`,a=t===`detonation`?2.8:t===`torpedo`?2.1:r?1.5:n>=300?.95:n>=130?.55:.32;if(t===`torpedo`&&this.spawnWaterSplash(e,460),i){for(let t=0;t<4;t++)this.addParticle({geo:this.sphereGeo,color:0xfff3a8,pos:e.clone(),vel:new G((Math.random()-.5)*45,12+Math.random()*25,(Math.random()-.5)*45),gravity:55,drag:.4,maxAge:.55,startScale:1.4*a,endScale:.2,startOpacity:.95,kind:`spark`});return}let o=t===`detonation`?7:r?4:2;for(let t=0;t<o;t++)this.addParticle({geo:this.sphereGeo,color:t%2==0?0xffa030:0xff4514,pos:e.clone().add(new G((Math.random()-.5)*6*a,Math.random()*4*a,(Math.random()-.5)*6*a)),vel:new G((Math.random()-.5)*16*a,(10+Math.random()*14)*a,(Math.random()-.5)*16*a),gravity:-4,drag:1.3,maxAge:.8+Math.random()*.5,startScale:4*a,endScale:12*a,startOpacity:.95,kind:`fire`});let s=t===`detonation`?8:r?4:2;for(let t=0;t<s;t++)this.addParticle({geo:this.sphereGeo,color:2500910,pos:e.clone(),vel:new G((Math.random()-.5)*12*a,(14+Math.random()*12)*a,(Math.random()-.5)*12*a),gravity:-2.5,drag:.7,maxAge:2.8+Math.random()*1.4,startScale:4.5*a,endScale:17*a,startOpacity:.72,kind:`smoke`})}spawnFirePlume(e){this.addParticle({geo:this.sphereGeo,color:Math.random()<.5?0xff7b1a:0xffc13b,pos:e.clone().add(new G((Math.random()-.5)*4,0,(Math.random()-.5)*4)),vel:new G((Math.random()-.5)*4,12+Math.random()*8,(Math.random()-.5)*4),gravity:-3,drag:.8,maxAge:.65,startScale:3,endScale:5.5,startOpacity:.88,kind:`fire`}),Math.random()<.65&&this.addParticle({geo:this.sphereGeo,color:2040358,pos:e.clone().add(new G(0,4,0)),vel:new G((Math.random()-.5)*6,14+Math.random()*6,(Math.random()-.5)*6),gravity:-1.5,drag:.45,maxAge:2.8,startScale:3.5,endScale:13.5,startOpacity:.58,kind:`smoke`})}spawnFunnelSmoke(e,t){this.addParticle({geo:this.sphereGeo,color:3883079,pos:e.clone(),vel:new G(-t.x*.25+(Math.random()-.5)*4,8+Math.random()*4,-t.z*.25+(Math.random()-.5)*4),gravity:-.8,drag:.4,maxAge:3.4,startScale:2.6,endScale:11.5,startOpacity:.34,kind:`smoke`})}spawnWake(e,t){this.addParticle({geo:this.ringGeo,color:0xdbeeff,pos:new G(e.x,.55,e.z),vel:new G(0,0,0),gravity:0,drag:0,maxAge:4.2,startScale:t*.38,endScale:t*1.18,startOpacity:.34,kind:`wake`})}spawnTorpedoWake(e){this.addParticle({geo:this.ringGeo,color:0xe0f7ff,pos:new G(e.x,.5,e.z),vel:new G(0,0,0),gravity:0,drag:0,maxAge:2.2,startScale:2,endScale:6.5,startOpacity:.55,kind:`wake`})}spawnBoilerExplosion(e){for(let t=0;t<6;t++)this.addParticle({geo:this.sphereGeo,color:t%2==0?0xffb347:0xff4d1a,pos:e.clone().add(new G((Math.random()-.5)*10,4,(Math.random()-.5)*10)),vel:new G((Math.random()-.5)*26,22+Math.random()*24,(Math.random()-.5)*26),gravity:-4,drag:1,maxAge:1.3+Math.random()*.5,startScale:7.5,endScale:22,startOpacity:.95,kind:`fire`});for(let t=0;t<12;t++)this.addParticle({geo:this.sphereGeo,color:t<8?0xf1f5f9:9741240,pos:e.clone().add(new G((Math.random()-.5)*14,6+Math.random()*6,(Math.random()-.5)*14)),vel:new G((Math.random()-.5)*22,34+Math.random()*28,(Math.random()-.5)*22),gravity:-3.5,drag:.55,maxAge:3.8+Math.random()*1.4,startScale:8.5,endScale:30,startOpacity:.85,kind:`smoke`});this.addParticle({geo:this.ringGeo,color:0xffffff,pos:new G(e.x,1.2,e.z),vel:new G(0,0,0),gravity:0,drag:0,maxAge:2.8,startScale:12,endScale:72,startOpacity:.8,kind:`wake`})}spawnSinkingFX(e,t){this.addParticle({geo:this.ringGeo,color:0xe6f6ff,pos:new G(e.x+(Math.random()-.5)*t*1.4,.65,e.z+(Math.random()-.5)*t*2.2),vel:new G(0,0,0),gravity:0,drag:0,maxAge:3,startScale:t*.25,endScale:t*1.35,startOpacity:.55,kind:`wake`}),Math.random()<.7&&this.addParticle({geo:this.sphereGeo,color:Math.random()<.55?0xdbe4ec:2896440,pos:new G(e.x+(Math.random()-.5)*t,2,e.z+(Math.random()-.5)*t*1.8),vel:new G((Math.random()-.5)*10,12+Math.random()*10,(Math.random()-.5)*10),gravity:-2,drag:.5,maxAge:2.6,startScale:4.5,endScale:16,startOpacity:.52,kind:`smoke`})}spawnMagazineDetonation(e,t){let n=U.clamp(t/240,.35,1.25);this.addParticle({geo:this.sphereGeo,color:0xfff8d6,pos:e.clone().add(new G(0,8*n,0)),vel:new G(0,18*n,0),gravity:0,drag:2,maxAge:.55,startScale:14*n,endScale:48*n,startOpacity:.98,kind:`flash`});for(let t=0;t<12;t++){let r=26+t*7+Math.random()*18;this.addParticle({geo:this.sphereGeo,color:t%3==0?0xffd166:t%3==1?0xff6b1a:0xd9260f,pos:e.clone().add(new G((Math.random()-.5)*16*n,(4+t*2.5)*n,(Math.random()-.5)*16*n)),vel:new G((Math.random()-.5)*28*n,r*n,(Math.random()-.5)*28*n),gravity:-4.5,drag:.65,maxAge:1.6+Math.random()*.9,startScale:(8+Math.random()*5)*n,endScale:(26+Math.random()*12)*n,startOpacity:.96,kind:`fire`})}for(let t=0;t<16;t++){let r=t>8?36:16;this.addParticle({geo:this.sphereGeo,color:t%4==0?3810846:1447964,pos:e.clone().add(new G((Math.random()-.5)*20*n,(10+t*3.5)*n,(Math.random()-.5)*20*n)),vel:new G((Math.random()-.5)*r*n,(32+Math.random()*34)*n,(Math.random()-.5)*r*n),gravity:-2.2,drag:.42,maxAge:5+Math.random()*2.2,startScale:10*n,endScale:38*n,startOpacity:.85,kind:`smoke`})}for(let t=0;t<14;t++){let r=Math.random()*Math.PI*2,i=(35+Math.random()*65)*n;this.addParticle({geo:this.sphereGeo,color:t%2==0?0xffae34:0xffe89e,pos:e.clone().add(new G(0,10*n,0)),vel:new G(Math.cos(r)*i,(38+Math.random()*48)*n,Math.sin(r)*i),gravity:52,drag:.25,maxAge:1.8+Math.random()*.9,startScale:2.6*n,endScale:.5*n,startOpacity:.95,kind:`spark`})}this.addParticle({geo:this.ringGeo,color:0xfef3c7,pos:new G(e.x,1.5,e.z),vel:new G(0,0,0),gravity:0,drag:0,maxAge:3.4,startScale:18*n,endScale:145*n,startOpacity:.88,kind:`wake`})}spawnCollisionImpact(e,t){let n=U.clamp(t,.4,2.2);for(let t=0;t<8;t++)this.addParticle({geo:this.sphereGeo,color:t%2==0?0xffd166:0xffffff,pos:e.clone().add(new G((Math.random()-.5)*6,3,(Math.random()-.5)*6)),vel:new G((Math.random()-.5)*32*n,(14+Math.random()*20)*n,(Math.random()-.5)*32*n),gravity:48,drag:.4,maxAge:.85,startScale:2.2*n,endScale:.4,startOpacity:.92,kind:`spark`});this.addParticle({geo:this.ringGeo,color:0xe6f6ff,pos:new G(e.x,.8,e.z),vel:new G(0,0,0),gravity:0,drag:0,maxAge:2.4,startScale:8*n,endScale:38*n,startOpacity:.75,kind:`wake`})}createAAShellMesh(e){let t=new En,n=e===`contact`,r=e===`vt_proximity`?0xfde047:e===`timed`?0xff9b42:0xff4d3b,i=n?9.5:13.5,a=n?.32:.48,o=new Y(a*.5,a,i,5);o.rotateX(Math.PI/2);let s=new q(o,new Br({color:r,transparent:!0,opacity:.9}));return t.add(s),this.scene.add(t),t}spawnAirTracer(e,t,n){let r=n===`teamA`?0xff9248:8246268;this.addParticle({geo:this.sphereGeo,color:r,pos:e.clone(),vel:t.clone().multiplyScalar(320),gravity:0,drag:.2,maxAge:.32,startScale:.9,endScale:.35,startOpacity:.95,kind:`spark`})}spawnFlakBurst(e,t=!1){this.addParticle({geo:this.sphereGeo,color:t?0xfef08a:0xffb74d,pos:e.clone(),vel:new G(0,0,0),gravity:0,drag:1,maxAge:.2,startScale:2.5,endScale:5.5,startOpacity:.96,kind:`flash`}),this.addParticle({geo:this.sphereGeo,color:t?2501171:1580066,pos:e.clone(),vel:new G((Math.random()-.5)*4,1.5,(Math.random()-.5)*4),gravity:-.3,drag:.5,maxAge:2.6,startScale:3.8,endScale:11.5,startOpacity:.74,kind:`smoke`})}spawnFlamethrowerJet(e,t){for(let n=0;n<4;n++){let r=48+n*16+Math.random()*12,i=new G((Math.random()-.5)*8,1.5+Math.random()*3.5,(Math.random()-.5)*8);this.addParticle({geo:this.sphereGeo,color:n===0?0xfef08a:n<=2?0xff7b1a:0xdc2626,pos:e.clone().addScaledVector(t,3+n*5),vel:t.clone().multiplyScalar(r).add(i),gravity:6.5,drag:1.4,maxAge:.55+Math.random()*.28,startScale:2.2+n*.4,endScale:6.8+n*1.1,startOpacity:.94,kind:`fire`})}this.addParticle({geo:this.sphereGeo,color:1974308,pos:e.clone().addScaledVector(t,22),vel:t.clone().multiplyScalar(22).add(new G(0,12,0)),gravity:-2,drag:.8,maxAge:1.9,startScale:3.5,endScale:11,startOpacity:.62,kind:`smoke`})}spawnGrenadeBurst(e){this.addParticle({geo:this.sphereGeo,color:0xffc857,pos:e.clone().add(new G(0,1.5,0)),vel:new G(0,8,0),gravity:0,drag:2.2,maxAge:.35,startScale:3,endScale:8.5,startOpacity:.96,kind:`flash`});for(let t=0;t<4;t++)this.addParticle({geo:this.sphereGeo,color:t%2==0?0xff5a1f:5721153,pos:e.clone().add(new G((Math.random()-.5)*4,1.2,(Math.random()-.5)*4)),vel:new G((Math.random()-.5)*26,12+Math.random()*14,(Math.random()-.5)*26),gravity:34,drag:.6,maxAge:.95+Math.random()*.4,startScale:2.4,endScale:6.5,startOpacity:.82,kind:t%2==0?`fire`:`smoke`})}spawnMortarBlast(e){for(let t=0;t<3;t++)this.addParticle({geo:this.sphereGeo,color:t===0?0xff9f1c:0xff4d1a,pos:e.clone().add(new G((Math.random()-.5)*4,2,(Math.random()-.5)*4)),vel:new G((Math.random()-.5)*14,16+Math.random()*14,(Math.random()-.5)*14),gravity:-2,drag:1.1,maxAge:.72,startScale:3.8,endScale:10.5,startOpacity:.94,kind:`fire`});for(let t=0;t<4;t++)this.addParticle({geo:this.sphereGeo,color:t<2?4932152:2500910,pos:e.clone().add(new G((Math.random()-.5)*5,2.5,(Math.random()-.5)*5)),vel:new G((Math.random()-.5)*10,22+Math.random()*14,(Math.random()-.5)*10),gravity:8,drag:.55,maxAge:2.1+Math.random()*.8,startScale:4.2,endScale:14.5,startOpacity:.76,kind:`smoke`})}addParticle(e){if(this.particles.length>=this.maxParticles){let e=this.particles.shift();this.scene.remove(e.mesh),e.mesh.material.dispose()}let t=new Br({color:e.color,transparent:!0,opacity:e.startOpacity,depthWrite:e.kind===`splash`||e.kind===`flash`}),n=new q(e.geo,t);n.position.copy(e.pos),n.scale.setScalar(e.startScale),this.scene.add(n),this.particles.push({mesh:n,velocity:e.vel,gravity:e.gravity,drag:e.drag,age:0,maxAge:e.maxAge,startScale:e.startScale,endScale:e.endScale,startOpacity:e.startOpacity,kind:e.kind})}update(e){for(let t=this.particles.length-1;t>=0;t--){let n=this.particles[t];if(n.age+=e,n.age>=n.maxAge){this.scene.remove(n.mesh),n.mesh.material.dispose(),this.particles.splice(t,1);continue}let r=n.age/n.maxAge,i=Math.exp(-n.drag*e);n.velocity.multiplyScalar(i),n.velocity.y-=n.gravity*e,n.mesh.position.addScaledVector(n.velocity,e);let a=U.lerp(n.startScale,n.endScale,r);n.mesh.scale.setScalar(a);let o=n.mesh.material;o.opacity=n.startOpacity*(1-r*r)}}clear(){for(let e of this.particles)this.scene.remove(e.mesh),e.mesh.material.dispose();this.particles.length=0}};function Qf(e){return e.boilerExploded?{bg:`rgba(153, 27, 27, 0.55)`,border:`#f97316`,text:`#fed7aa`,status:`进水爆炸`}:e.floodedOut?{bg:`rgba(6, 182, 212, 0.25)`,border:`#06b6d4`,text:`#67e8f9`,status:`注水报废`}:e.destroyed||e.integrity<=.05?{bg:`rgba(24, 24, 30, 0.85)`,border:`#ef4444`,text:`#f87171`,status:`永久损毁`}:e.integrity<.45?{bg:`rgba(239, 68, 68, 0.26)`,border:`#ef4444`,text:`#fca5a5`,status:`重创 ${Math.round(e.integrity*100)}%`}:e.integrity<.85?{bg:`rgba(234, 179, 8, 0.24)`,border:`#eab308`,text:`#fde047`,status:`受损 ${Math.round(e.integrity*100)}%`}:{bg:`rgba(34, 197, 94, 0.2)`,border:`#22c55e`,text:`#86efac`,status:`完好`}}function $f(e){let t=e.side===`super`?0:e.waterM3/e.volumeM3,n=``;if(e.dcTask===`firefighting`?n=`🧯`:e.dcTask===`patching`?n=`🔧`:e.dcTask===`pumping`?n=`💧`:e.dcTask===`sealing`?n=`🔒`:e.counterFlooded?n=`⚖`:e.fireIntensity>.05?n=`🔥`:e.breachAreaM2>.08&&(n=`⚠`),e.fireIntensity>.05)return{bg:`rgba(239, 68, 68, ${(.3+e.fireIntensity*.55).toFixed(2)})`,border:e.temperatureC>220?`#ff3b00`:`#f97316`,icon:n};if(t>.04){let r=(.25+t*.6).toFixed(2);return{bg:e.counterFlooded?`rgba(6, 182, 212, ${r})`:`rgba(14, 165, 233, ${r})`,border:e.counterFlooded?`#22d3ee`:`#38bdf8`,icon:n}}return e.armorIntegrity<.72?{bg:`rgba(234, 179, 8, 0.22)`,border:`#eab308`,icon:n}:{bg:e.zone===`citadel`?`rgba(51, 65, 85, 0.55)`:`rgba(30, 41, 59, 0.48)`,border:e.zone===`citadel`?`rgba(148, 163, 184, 0.45)`:`rgba(100, 116, 139, 0.3)`,icon:n}}var ep=class{host;visible=!1;infoHidden=!1;selectedAId=null;selectedBId=null;lastTeamA=[];lastTeamB=[];refreshAccum=0;constructor(e){this.host=e,this.host.addEventListener(`pointerdown`,e=>{let t=e.target;if(t.closest(`[data-xray-toggle-info]`)){e.preventDefault(),e.stopPropagation(),this.infoHidden=!this.infoHidden,this.renderNow();return}let n=t.closest(`[data-xray-select]`);if(!n)return;e.preventDefault(),e.stopPropagation();let r=n.dataset.xrayFleet,i=n.dataset.xraySelect;r===`teamA`?this.selectedAId=i:r===`teamB`&&(this.selectedBId=i),this.renderNow()})}setVisible(e){this.visible=e,this.host.style.display=e?`block`:`none`,e&&this.renderNow()}setInfoHidden(e){this.infoHidden=e,this.visible&&this.renderNow()}isInfoHidden(){return this.infoHidden}isVisible(){return this.visible}update(e,t){this.lastTeamA=e,this.lastTeamB=t,this.visible&&(this.refreshAccum++,this.refreshAccum<3&&this.host.innerHTML.length>0||(this.refreshAccum=0,this.renderNow()))}renderNow(){let e=this.lastTeamA,t=this.lastTeamB;if(!this.visible||e.length===0||t.length===0)return;if(this.infoHidden){this.host.innerHTML=`
        <div class="xray-mini-bar">
          <span class="xray-mini-title">🔍 纯 3D 毁伤透视</span>
          <span class="xray-legend">
            <span class="xl-dot" style="background:#22c55e"></span>完好
            <span class="xl-dot" style="background:#eab308"></span>受损
            <span class="xl-dot" style="background:#ef4444"></span>重创/火
            <span class="xl-dot" style="background:#0ea5e9"></span>进水
            <span class="xl-dot" style="background:#18181e;border:1px solid #ef4444"></span>损毁
          </span>
          <button class="ctrl-btn xray-mini-btn" data-xray-toggle-info="1">展开详情面板</button>
        </div>
      `;return}let n=e.find(e=>e.config.id===this.selectedAId)??e[0],r=t.find(e=>e.config.id===this.selectedBId)??t[0];if(!n||!r)return;this.selectedAId=n.config.id,this.selectedBId=r.config.id;let i=e.length>1?`<div class="xray-tabs">${e.map(e=>`<button class="xray-tab ${e.config.id===n.config.id?`active`:``}" data-xray-fleet="teamA" data-xray-select="${e.config.id}">${e.config.nameCn}</button>`).join(``)}</div>`:``,a=t.length>1?`<div class="xray-tabs">${t.map(e=>`<button class="xray-tab ${e.config.id===r.config.id?`active`:``}" data-xray-fleet="teamB" data-xray-select="${e.config.id}">${e.config.nameCn}</button>`).join(``)}</div>`:``;this.host.innerHTML=`
      <div class="xray-overlay">
        <div class="xray-header">
          <span class="xray-title">🔍 战争雷霆风格 X-Ray 内部毁伤透视</span>
          <div class="xray-header-right">
            <span class="xray-legend">
              <span class="xl-dot" style="background:#22c55e"></span>完好
              <span class="xl-dot" style="background:#eab308"></span>受损
              <span class="xl-dot" style="background:#ef4444"></span>重创/火
              <span class="xl-dot" style="background:#0ea5e9"></span>进水
              <span class="xl-dot" style="background:#06b6d4"></span>注水配平
              <span class="xl-dot" style="background:#18181e;border:1px solid #ef4444"></span>损毁
            </span>
            <button class="ctrl-btn xray-hide-info-btn" data-xray-toggle-info="1">👁 隐藏信息面板（看3D船体）</button>
          </div>
        </div>
        <div class="xray-ships-grid">
          <div>${i}${this.renderShipXRay(n)}</div>
          <div>${a}${this.renderShipXRay(r)}</div>
        </div>
      </div>
    `}renderShipXRay(e){let t=e.damage.stability,n=e.damage.metrics,r=[{side:`port`,label:`左舷`},{side:`center`,label:`中舱`},{side:`starboard`,label:`右舷`}].map(t=>{let n=[];for(let r=0;r<9;r++){let i=e.damage.compartmentMap.get(`c_${r}_${t.side}`),a=$f(i),o=Math.round(i.waterM3/i.volumeM3*100),s=`${i.label} | 进水:${o}% (${Math.round(i.waterM3)}m³) | 破口:${i.breachAreaM2.toFixed(2)}m² | 温度:${Math.round(i.temperatureC)}°C | 装甲:${Math.round(i.armorIntegrity*100)}%`;n.push(`
            <div class="xray-cell" title="${s}" style="background:${a.bg};border-color:${a.border}">
              <span class="xray-cell-icon">${a.icon||(o>0?`${o}%`:``)}</span>
            </div>
          `)}return`<div class="xray-row"><span class="xray-row-label">${t.label}</span>${n.join(``)}</div>`}).join(``),i=e.damage.subsystems.map(e=>{let t=Qf(e);return`
          <div class="xray-sub-chip" style="background:${t.bg};border-color:${t.border};color:${t.text}">
            <span>${e.label}</span>
            <span>${t.status}</span>
          </div>
        `}).join(``),a=e.model.turrets.filter(e=>e.spec.category===`main`||e.spec.category===`torpedo`).map(e=>{let t=`rgba(34,197,94,0.2)`,n=`#22c55e`,r=`#86efac`,i=`完好`;return e.destroyed?(t=`rgba(24,24,30,0.85)`,n=`#ef4444`,r=`#f87171`,i=`永久损毁`):e.ammoLost?(t=`rgba(6,182,212,0.25)`,n=`#06b6d4`,r=`#67e8f9`,i=`弹药库注水`):e.jammedTimer>0?(t=`rgba(249,115,22,0.26)`,n=`#f97316`,r=`#fdba74`,i=`卡滞 ${Math.ceil(e.jammedTimer)}s`):e.integrity<.85&&(t=`rgba(234,179,8,0.24)`,n=`#eab308`,r=`#fde047`,i=`受损 ${Math.round(e.integrity*100)}%`),`
          <div class="xray-sub-chip" style="background:${t};border-color:${n};color:${r}">
            <span>${e.spec.label}</span>
            <span>${i}</span>
          </div>
        `}).join(``),o=n.fcsMode===`central_radar`?`雷达主火控`:n.fcsMode===`central_optical`?`光学主火控`:`本地光学(降级)`,s=n.steeringMode===`normal`?`舵机正常`:n.steeringMode===`differential_prop`?`双桨差速(降级)`:`失舵`;return`
      <div class="xray-ship-box">
        <div class="xray-ship-head">
          <strong style="color:${e.config.accentColor}">${e.config.nameCn} (${e.config.categoryCn})</strong>
          <span class="xray-metrics-inline">
            浮力 ${Math.round(t.reserveBuoyancyRatio*100)}% ·
            横倾 ${t.listAngleDeg>=0?`右`:`左`}${Math.abs(t.listAngleDeg).toFixed(1)}° ·
            蒸汽 ${Math.round(n.steamOutput*100)}% ·
            供电 ${Math.round(n.electricalPower*100)}% ·
            ${o} · ${s}
          </span>
        </div>
        <div class="xray-axis-labels">
          <span>← 舰首 (Bow)</span>
          <span>核心区 (Citadel)</span>
          <span>舰尾 (Stern) →</span>
        </div>
        <div class="xray-hull-grid">${r}</div>
        <div class="xray-sub-grid">${a}${i}</div>
      </div>
    `}};function tp(e){let t=Math.floor(e/60),n=Math.floor(e%60);return`${String(t).padStart(2,`0`)}:${String(n).padStart(2,`0`)}`}var np=class{root;callbacks;fleetACol;fleetBCol;rangeValEl;clockEl;logEl;modalEl;hudChromeEl;hudToggleFab;rangeTooltipEl;focusedBannerEl;unitPickerEl;sandboxPanelEl;unitPickerBtn;xrayPanel;uiHidden=!1;unitPickerOpen=!1;unitPickerFilter=`all`;lastUnitPickerRenderMs=0;latestSelectableUnits=[];latestFocusedId=null;unitPickerInitialized=!1;unitPickerListEl=null;unitPickerEmptyEl=null;unitPickerTabButtons=new Map;unitPickerRowCache=new Map;camButtons=new Map;speedButtons=new Map;pauseBtn;ringsBtn;xrayBtn;cardCache=new Map;renderedRosterKeyA=``;renderedRosterKeyB=``;lastLogCount=0;lastLogRef=null;constructor(e,t){this.root=e,this.callbacks=t,this.buildDOM(),this.xrayPanel=new ep(this.root.querySelector(`#xray-panel-host`))}buildDOM(){this.root.innerHTML=`
      <div class="hud-chrome" id="hud-chrome">
        <div class="top-bar">
          <div class="fleet-col" id="fleet-col-a"></div>
          <div class="hud-panel center-telemetry">
            <div class="range-value" id="hud-range">--- m</div>
            <div class="range-sub" id="hud-clock">战斗时长 00:00</div>
          </div>
          <div class="fleet-col" id="fleet-col-b"></div>
        </div>

        <div class="hud-panel combat-log" id="hud-log"></div>

        <div class="hud-panel controls-bar">
          <div class="ctrl-group" id="cam-group"></div>
          <div class="ctrl-group" id="speed-group"></div>
          <div class="ctrl-group" id="action-group"></div>
        </div>
      </div>

      <button class="hud-toggle-fab" id="hud-toggle-fab" title="隐藏或展开全部UI (快捷键 H)">👁 隐藏UI</button>

      <div class="focused-unit-banner" id="focused-unit-banner" style="display:none"></div>
      <div class="hud-panel unit-picker-panel" id="unit-picker-panel" style="display:none"></div>
      <div class="sandbox-panel" id="sandbox-panel" style="display:none"></div>
      <div class="range-tooltip" id="range-tooltip" style="display:none"></div>
      <div id="xray-panel-host" style="display:none"></div>
      <div id="battle-modal-host"></div>
    `,this.hudChromeEl=this.root.querySelector(`#hud-chrome`),this.hudToggleFab=this.root.querySelector(`#hud-toggle-fab`),this.rangeTooltipEl=this.root.querySelector(`#range-tooltip`),this.focusedBannerEl=this.root.querySelector(`#focused-unit-banner`),this.unitPickerEl=this.root.querySelector(`#unit-picker-panel`),this.sandboxPanelEl=this.root.querySelector(`#sandbox-panel`),this.hudToggleFab.onclick=()=>this.toggleUIHidden(),this.unitPickerEl.addEventListener(`pointerdown`,e=>{e.stopPropagation();let t=e.target.closest(`[data-unit-filter]`);if(t?.dataset.unitFilter){let e=t.dataset.unitFilter,n=e!==this.unitPickerFilter;this.unitPickerFilter=e,this.renderUnitPicker(!0),n&&this.unitPickerListEl&&(this.unitPickerListEl.scrollTop=0);return}let n=e.target.closest(`[data-pick-unit]`);n?.dataset.pickUnit?this.callbacks.onSelectFollowUnit(n.dataset.pickUnit):e.target.closest(`#unit-picker-close`)&&(this.unitPickerOpen=!1,this.unitPickerEl.style.display=`none`,this.unitPickerBtn.classList.remove(`active`))}),this.unitPickerEl.addEventListener(`wheel`,e=>e.stopPropagation(),{passive:!0}),this.focusedBannerEl.addEventListener(`pointerdown`,e=>{e.stopPropagation(),e.target.closest(`#clear-follow-btn`)&&this.callbacks.onClearFollowUnit()}),this.sandboxPanelEl.addEventListener(`pointerdown`,e=>e.stopPropagation()),this.sandboxPanelEl.addEventListener(`wheel`,e=>e.stopPropagation()),this.fleetACol=this.root.querySelector(`#fleet-col-a`),this.fleetBCol=this.root.querySelector(`#fleet-col-b`),this.rangeValEl=this.root.querySelector(`#hud-range`),this.clockEl=this.root.querySelector(`#hud-clock`),this.logEl=this.root.querySelector(`#hud-log`),this.modalEl=this.root.querySelector(`#battle-modal-host`);let e=e=>{let t=e.target.closest(`[data-ship-id]`);t?.dataset.shipId&&(e.stopPropagation(),this.callbacks.onSelectFollowShip(t.dataset.shipId))};this.fleetACol.addEventListener(`pointerdown`,e),this.fleetBCol.addEventListener(`pointerdown`,e),this.root.querySelector(`.controls-bar`).addEventListener(`pointerdown`,e=>e.stopPropagation()),this.logEl.addEventListener(`pointerdown`,e=>e.stopPropagation());let t=this.root.querySelector(`#cam-group`);for(let[e,n]of[[`overview`,`舰队全景`],[`cinematic`,`电影追踪`],[`follow`,`跟随单位`],[`free`,`自由视角`]]){let r=document.createElement(`button`);r.className=`ctrl-btn`+(e===`overview`?` active`:``),r.textContent=n,r.onclick=()=>this.callbacks.onCameraModeChange(e),t.appendChild(r),this.camButtons.set(e,r)}this.unitPickerBtn=document.createElement(`button`),this.unitPickerBtn.className=`ctrl-btn`,this.unitPickerBtn.textContent=`🎥 全部单位`,this.unitPickerBtn.title=`选择任意舰船、飞机、坦克、步兵、登陆艇或堡垒作为视角（也可直接在3D画面左键点击！）`,this.unitPickerBtn.onclick=()=>{this.unitPickerOpen=!this.unitPickerOpen,this.unitPickerBtn.classList.toggle(`active`,this.unitPickerOpen),this.unitPickerEl.style.display=this.unitPickerOpen?`block`:`none`,this.unitPickerOpen&&this.renderUnitPicker(!0)},t.appendChild(this.unitPickerBtn);let n=this.root.querySelector(`#speed-group`);for(let e of[1,2,4]){let t=document.createElement(`button`);t.className=`ctrl-btn`+(e===1?` active`:``),t.textContent=`${e}x`,t.onclick=()=>this.callbacks.onSpeedChange(e),n.appendChild(t),this.speedButtons.set(e,t)}let r=this.root.querySelector(`#action-group`);this.pauseBtn=document.createElement(`button`),this.pauseBtn.className=`ctrl-btn`,this.pauseBtn.textContent=`暂停`,this.pauseBtn.onclick=()=>this.callbacks.onTogglePause(),r.appendChild(this.pauseBtn),this.ringsBtn=document.createElement(`button`),this.ringsBtn.className=`ctrl-btn`,this.ringsBtn.textContent=`射程圈`,this.ringsBtn.onclick=()=>this.callbacks.onToggleRangeRings(),r.appendChild(this.ringsBtn),this.xrayBtn=document.createElement(`button`),this.xrayBtn.className=`ctrl-btn xray-toggle-btn`,this.xrayBtn.textContent=`🔍 毁伤透视 (X)`,this.xrayBtn.onclick=()=>this.callbacks.onToggleXRay(),r.appendChild(this.xrayBtn);let i=document.createElement(`button`);i.className=`ctrl-btn`,i.textContent=`⚓ 编队/地图`,i.onclick=()=>this.callbacks.onOpenFleetSetup(),r.appendChild(i);let a=document.createElement(`button`);a.className=`ctrl-btn`,a.textContent=`⚙ 参数配置`,a.onclick=()=>this.callbacks.onOpenConfigModal(),r.appendChild(a);let o=document.createElement(`button`);o.className=`ctrl-btn`,o.textContent=`🛠 沙盒模式`,o.onclick=()=>this.callbacks.onOpenSandboxEditor(),r.appendChild(o);let s=document.createElement(`button`);s.className=`ctrl-btn restart-btn`,s.textContent=`重新开始 (R)`,s.onclick=()=>this.callbacks.onRestart(),r.appendChild(s)}setActiveCamera(e){this.camButtons.forEach((t,n)=>t.classList.toggle(`active`,n===e))}setActiveSpeed(e){this.speedButtons.forEach((t,n)=>t.classList.toggle(`active`,n===e))}setPaused(e){this.pauseBtn.textContent=e?`继续`:`暂停`,this.pauseBtn.classList.toggle(`active`,e)}setRangeRings(e){this.ringsBtn.classList.toggle(`active`,e),this.ringsBtn.textContent=e?`隐藏射程圈`:`射程圈`}showRangeTooltip(e,t,n,r,i){let a=n.config.fleet===`teamA`?`红方`:`蓝方`;this.rangeTooltipEl.innerHTML=`
      <div class="rt-ship" style="color:${n.config.accentColor}">[${a}] ${n.config.nameCn} <small>(${n.config.categoryCn})</small></div>
      <div class="rt-weapon">${r}</div>
      <div class="rt-detail">${i}</div>
    `,this.rangeTooltipEl.style.display=`block`;let o=Math.min(window.innerWidth-260,e+16),s=Math.max(12,Math.min(window.innerHeight-90,t-12));this.rangeTooltipEl.style.left=`${o}px`,this.rangeTooltipEl.style.top=`${s}px`}hideRangeTooltip(){this.rangeTooltipEl&&(this.rangeTooltipEl.style.display=`none`)}toggleUIHidden(){this.uiHidden=!this.uiHidden,this.hudChromeEl.classList.toggle(`hud-hidden`,this.uiHidden),this.hudToggleFab.textContent=this.uiHidden?`👁 展开UI`:`👁 隐藏UI`,this.hudToggleFab.classList.toggle(`is-collapsed`,this.uiHidden),this.uiHidden&&this.xrayPanel.isVisible()&&this.xrayPanel.setInfoHidden(!0)}setXRayActive(e){this.xrayBtn.classList.toggle(`active`,e),this.xrayBtn.textContent=e?`🔍 关闭透视 (X)`:`🔍 毁伤透视 (X)`,this.xrayPanel.setVisible(e)}setFocusedUnitBanner(e){if(!e){this.focusedBannerEl.style.display=`none`;return}let t=e.fleet===`teamA`?`红方`:e.fleet===`teamB`?`蓝方`:`中立`,n=e.fleet===`teamA`?`#ff8b70`:e.fleet===`teamB`?`#7dd3fc`:`#e2e8f0`,r=e.modulePills&&e.modulePills.length>0?`<div class="fu-modules">${e.modulePills.map(e=>`<span class="fm-pill ${e.destroyed||e.integrity<=.05?`fm-dead`:e.onFire?`fm-fire`:e.integrity<.45?`fm-crit`:e.integrity<.85?`fm-dmg`:`fm-ok`}">${e.name}${e.onFire?`🔥`:e.destroyed?`✖`:` ${Math.round(e.integrity*100)}%`}</span>`).join(``)}</div>`:``;this.focusedBannerEl.style.display=`flex`,this.focusedBannerEl.innerHTML=`
      <div class="fu-main">
        <div class="fu-top">
          <span>🎥 跟随视角：<strong style="color:${n}">[${t}] ${e.label}</strong> <small>${e.sublabel}</small></span>
          <button class="ctrl-btn" id="clear-follow-btn" style="padding:2px 8px;font-size:11px">✕ 退出</button>
        </div>
        ${r}
      </div>
    `}ensureUnitPickerScaffold(){if(this.unitPickerInitialized)return;this.unitPickerInitialized=!0;let e=[[`all`,`全部(0)`],[`ship`,`⚓舰船`],[`aircraft`,`✈飞机`],[`landing_craft`,`🚤登陆艇`],[`ground`,`🪖陆军`],[`battery`,`🎯岸炮`],[`fortification`,`🧱堡垒战壕`],[`airfield`,`🛫机场`],[`capture_point`,`🚩据点`]];this.unitPickerEl.innerHTML=`
      <div class="up-header">
        <span>🎥 选中任意单位作为视角（也可直接左键点击3D场景单位）</span>
        <button class="rm-btn" id="unit-picker-close">×</button>
      </div>
      <div class="up-tabs"></div>
      <div class="up-list"></div>
    `;let t=this.unitPickerEl.querySelector(`.up-tabs`);for(let[n,r]of e){let e=document.createElement(`button`);e.className=`up-tab`,e.dataset.unitFilter=n,e.textContent=r,t.appendChild(e),this.unitPickerTabButtons.set(n,e)}this.unitPickerListEl=this.unitPickerEl.querySelector(`.up-list`),this.unitPickerEmptyEl=document.createElement(`div`),this.unitPickerEmptyEl.className=`fleet-empty`,this.unitPickerEmptyEl.textContent=`当前分类暂无存活单位`,this.unitPickerEmptyEl.style.display=`none`,this.unitPickerListEl.appendChild(this.unitPickerEmptyEl)}renderUnitPicker(e=!1){if(!this.unitPickerOpen)return;let t=performance.now();if(!e&&t-this.lastUnitPickerRenderMs<550)return;this.lastUnitPickerRenderMs=t,this.ensureUnitPickerScaffold();let n=this.unitPickerListEl,r=this.unitPickerEmptyEl;if(!n||!r)return;let i=this.unitPickerTabButtons.get(`all`);i&&(i.textContent=`全部(${this.latestSelectableUnits.length})`),this.unitPickerTabButtons.forEach((e,t)=>{e.classList.toggle(`active`,this.unitPickerFilter===t)});let a=(this.unitPickerFilter===`all`?this.latestSelectableUnits:this.latestSelectableUnits.filter(e=>e.kind===this.unitPickerFilter)).slice(0,120),o=e=>e===`ship`?`⚓`:e===`aircraft`?`✈`:e===`landing_craft`?`🚤`:e===`ground`?`🪖`:e===`battery`?`🎯`:e===`fortification`?`🧱`:e===`airfield`?`🛫`:`🚩`,s=n.scrollTop,c=0,l=new Set;for(let e of a)l.add(e.id);for(let[e,t]of this.unitPickerRowCache.entries())l.has(e)||(t.btn.offsetTop+t.btn.offsetHeight<=s&&(c+=t.btn.offsetHeight+4),t.btn.remove(),this.unitPickerRowCache.delete(e));if(a.length===0){r.style.display=`block`;return}r.style.display=`none`;let u=r.nextSibling;for(let e of a){let t=this.unitPickerRowCache.get(e.id),r=e.fleet===`teamA`?`#ff8b70`:e.fleet===`teamB`?`#7dd3fc`:`#e2e8f0`,i=`${o(e.kind)} ${e.label}`;if(!t){let n=document.createElement(`button`);n.className=`up-item`,n.dataset.pickUnit=e.id;let r=document.createElement(`span`);r.className=`up-name`;let i=document.createElement(`span`);i.className=`up-sub`,n.appendChild(r),n.appendChild(i),t={btn:n,nameEl:r,subEl:i},this.unitPickerRowCache.set(e.id,t)}t.btn.classList.toggle(`active`,e.id===this.latestFocusedId),t.nameEl.style.color!==r&&(t.nameEl.style.color=r),t.nameEl.textContent!==i&&(t.nameEl.textContent=i),t.subEl.textContent!==e.sublabel&&(t.subEl.textContent=e.sublabel),t.btn===u?u=u.nextSibling:n.insertBefore(t.btn,u)}c>0&&s>0&&(n.scrollTop=Math.max(0,s-c))}showSandboxPanel(e,t,n){this.hudChromeEl.classList.add(`hud-hidden`),this.sandboxPanelEl.style.display=`block`;let r=[[`island`,`🏝 岛屿/山峰`],[`battery`,`🎯 岸防炮`],[`airfield`,`✈ 岛屿机场`],[`capture_point`,`🚩 夺旗据点`],[`fortification`,`🧱 堡垒/战壕`],[`garrison`,`🪖 陆军部队`],[`beach`,`🏖 登陆滩头`],[`spawn_red`,`⚓ 红方出生点`],[`spawn_blue`,`⚓ 蓝方出生点`],[`erase`,`🗑 删除元素`]],i=``;e.tool===`island`?i=`
        <div class="sb-field"><span>地形风格</span>
          <select id="sb-biome">
            <option value="volcanic_black" ${e.biome===`volcanic_black`?`selected`:``}>火山黑沙(硫磺岛)</option>
            <option value="tropical" ${e.biome===`tropical`?`selected`:``}>热带火山岛</option>
            <option value="rocky" ${e.biome===`rocky`?`selected`:``}>岩石悬崖要塞</option>
          </select>
        </div>
        <div class="sb-field"><span>岛屿半径 (m)</span><input type="number" id="sb-isl-r" min="300" max="1500" step="50" value="${e.islandRadius}" /></div>
        <div class="sb-field"><span>山峰高度 (m)</span><input type="number" id="sb-isl-h" min="30" max="260" step="10" value="${e.islandHeight}" /></div>
      `:e.tool===`battery`?i=`
        <div class="sb-field"><span>岸炮口径</span>
          <select id="sb-bat-cal">
            <option value="150" ${e.batteryCaliberMm===150?`selected`:``}>150mm 海岸快炮</option>
            <option value="203" ${e.batteryCaliberMm===203?`selected`:``}>203mm 要塞重炮</option>
            <option value="305" ${e.batteryCaliberMm===305?`selected`:``}>305mm 巨型岸防炮</option>
          </select>
        </div>
      `:e.tool===`airfield`?i=`
        <div class="sb-field"><span>战斗机数量</span><input type="number" id="sb-af-f" min="0" max="80" value="${e.airfieldFighters}" /></div>
        <div class="sb-field"><span>俯冲轰炸机数</span><input type="number" id="sb-af-db" min="0" max="80" value="${e.airfieldDiveBombers}" /></div>
        <div class="sb-field"><span>鱼雷攻击机数</span><input type="number" id="sb-af-tb" min="0" max="80" value="${e.airfieldTorpBombers}" /></div>
      `:e.tool===`capture_point`?i=`
        <div class="sb-field"><span>据点半径 (m)</span><input type="number" id="sb-cp-r" min="100" max="300" step="10" value="${e.captureRadius}" /></div>
        <div class="sb-field"><span>初始归属</span>
          <select id="sb-cp-own">
            <option value="teamB" ${e.captureOwner===`teamB`?`selected`:``}>蓝方守军</option>
            <option value="neutral" ${e.captureOwner===`neutral`?`selected`:``}>中立争夺</option>
            <option value="teamA" ${e.captureOwner===`teamA`?`selected`:``}>红方阵营</option>
          </select>
        </div>
      `:e.tool===`fortification`?i=`
        <div class="sb-field"><span>工事类型</span>
          <select id="sb-fort-t">
            <option value="pillbox" ${e.fortType===`pillbox`?`selected`:``}>混凝土机枪碉堡</option>
            <option value="at_bunker" ${e.fortType===`at_bunker`?`selected`:``}>75mm 反坦克碉堡</option>
            <option value="aa_fort" ${e.fortType===`aa_fort`?`selected`:``}>88mm 防空高炮阵地</option>
            <option value="trench" ${e.fortType===`trench`?`selected`:``}>野战防御战壕(50%减伤)</option>
          </select>
        </div>
      `:e.tool===`garrison`&&(i=`
        <div class="sb-field"><span>陆军兵种</span>
          <select id="sb-gu-t">
            <option value="tank" ${e.groundType===`tank`?`selected`:``}>主战坦克</option>
            <option value="artillery" ${e.groundType===`artillery`?`selected`:``}>野战榴弹炮</option>
            <option value="infantry" ${e.groundType===`infantry`?`selected`:``}>步兵作战班</option>
          </select>
        </div>
        ${e.groundType===`infantry`?`<div class="sb-field"><span>步兵武器</span>
                <select id="sb-inf-w">
                  <option value="mg" ${e.infantryWeapon===`mg`?`selected`:``}>重机枪班</option>
                  <option value="flamethrower" ${e.infantryWeapon===`flamethrower`?`selected`:``}>M2 喷火工兵班</option>
                  <option value="mortar" ${e.infantryWeapon===`mortar`?`selected`:``}>迫击炮支援班</option>
                  <option value="grenade" ${e.infantryWeapon===`grenade`?`selected`:``}>手榴弹突击班</option>
                </select>
              </div>`:``}
      `);let a=[`island`,`battery`,`airfield`,`fortification`,`garrison`].includes(e.tool);this.sandboxPanelEl.innerHTML=`
      <div class="sb-title">🛠 沙盒地图编辑器</div>
      <div class="sb-stats">${t}</div>
      ${n?`<div class="sb-toast">${n}</div>`:``}
      <div class="sb-tip">左键点击海面/岛屿放置 · 拖拽旋转/滚轮缩放视角</div>

      <div class="sb-tools-grid">
        ${r.map(([t,n])=>`<button class="sb-tool-btn ${e.tool===t?`active`:``}" data-sb-tool="${t}">${n}</button>`).join(``)}
      </div>

      <div class="sb-inspector">
        ${a?`<div class="sb-field"><span>归属阵营</span>
                <select id="sb-fleet">
                  <option value="teamB" ${e.fleet===`teamB`?`selected`:``}>蓝方 (守岛方)</option>
                  <option value="teamA" ${e.fleet===`teamA`?`selected`:``}>红方 (进攻方)</option>
                </select>
              </div>`:``}
        ${i}
      </div>

      <div class="sb-templates">
        <button class="ctrl-btn" id="sb-tpl-blank">🌊 空白海域</button>
        <button class="ctrl-btn" id="sb-tpl-def">🏝 默认沙盒</button>
        <button class="ctrl-btn" id="sb-tpl-iwo">🌋 硫磺岛底图</button>
      </div>

      <div class="sb-actions">
        <button class="primary-restart" style="padding:8px 12px;font-size:12.5px" id="sb-play-direct">⚔ 保存并立即开战</button>
        <button class="ctrl-btn" id="sb-play-setup">⚓ 配置舰队后开战</button>
        <button class="ctrl-btn" id="sb-exit-btn">返回</button>
      </div>
    `,this.sandboxPanelEl.querySelectorAll(`[data-sb-tool]`).forEach(n=>{n.addEventListener(`click`,()=>{e.tool=n.dataset.sbTool,this.callbacks.onSandboxBrushChanged(),this.showSandboxPanel(e,t)})});let o=(n,r,i=!1)=>{let a=this.sandboxPanelEl.querySelector(`#${n}`);a&&a.addEventListener(`change`,()=>{r(a.value),this.callbacks.onSandboxBrushChanged(),i&&this.showSandboxPanel(e,t)})};o(`sb-fleet`,t=>e.fleet=t),o(`sb-biome`,t=>e.biome=t),o(`sb-isl-r`,t=>e.islandRadius=Math.max(300,Math.min(1500,Number(t)||640))),o(`sb-isl-h`,t=>e.islandHeight=Math.max(30,Math.min(260,Number(t)||115))),o(`sb-bat-cal`,t=>e.batteryCaliberMm=Number(t)||203),o(`sb-af-f`,t=>e.airfieldFighters=Math.max(0,Math.min(80,Math.round(Number(t)||0)))),o(`sb-af-db`,t=>e.airfieldDiveBombers=Math.max(0,Math.min(80,Math.round(Number(t)||0)))),o(`sb-af-tb`,t=>e.airfieldTorpBombers=Math.max(0,Math.min(80,Math.round(Number(t)||0)))),o(`sb-cp-r`,t=>e.captureRadius=Math.max(100,Math.min(300,Number(t)||175))),o(`sb-cp-own`,t=>e.captureOwner=t),o(`sb-fort-t`,t=>e.fortType=t),o(`sb-gu-t`,t=>e.groundType=t,!0),o(`sb-inf-w`,t=>e.infantryWeapon=t),this.sandboxPanelEl.querySelector(`#sb-tpl-blank`)?.addEventListener(`click`,()=>this.callbacks.onSandboxTemplate(`blank`)),this.sandboxPanelEl.querySelector(`#sb-tpl-def`)?.addEventListener(`click`,()=>this.callbacks.onSandboxTemplate(`default`)),this.sandboxPanelEl.querySelector(`#sb-tpl-iwo`)?.addEventListener(`click`,()=>this.callbacks.onSandboxTemplate(`iwo_jima`)),this.sandboxPanelEl.querySelector(`#sb-play-direct`)?.addEventListener(`click`,()=>this.callbacks.onSandboxPlay(!1)),this.sandboxPanelEl.querySelector(`#sb-play-setup`)?.addEventListener(`click`,()=>this.callbacks.onSandboxPlay(!0)),this.sandboxPanelEl.querySelector(`#sb-exit-btn`)?.addEventListener(`click`,()=>this.callbacks.onSandboxCancel())}hideSandboxPanel(){this.sandboxPanelEl.style.display=`none`,this.uiHidden||this.hudChromeEl.classList.remove(`hud-hidden`)}update(e,t,n,r,i,a,o=``,s=``,c,l=[]){this.latestSelectableUnits=l,this.latestFocusedId=n,this.unitPickerOpen&&this.renderUnitPicker();let u=1/0;for(let n of e)if(!n.isSinking())for(let e of t){if(e.isSinking())continue;let t=n.position.distanceTo(e.position);t<u&&(u=t)}let d=e.filter(e=>!e.isSinking()).length,f=t.filter(e=>!e.isSinking()).length;this.rangeValEl.textContent=Number.isFinite(u)?`${Math.round(u)} m`:c?.enabled?`两栖登陆作战`:`交战结束`;let p=o&&s?` · 红:${o} | 蓝:${s}`:``,m=``;c?.enabled&&(m=`${c.capturePoints.length>0?`<div class="amphib-objectives-row">${c.capturePoints.map(e=>{let t=e.contested?`cp-contested`:e.owner===`teamA`?`cp-red`:e.owner===`teamB`?`cp-blue`:`cp-neutral`,n=Math.round(Math.abs(e.progress)*100);return`<span class="cp-pill ${t}" title="${e.name} (${e.contested?`争夺中`:n+`%`})"><strong>${e.code}</strong> <small>${e.contested?`⚡`:n+`%`}</small></span>`}).join(``)}</div>`:``}<div class="amphib-telemetry">🏝 岸炮 ${c.batteriesAlive}/${c.batteriesTotal} · 机场 ${c.airfieldsOperational}/${c.airfieldsTotal} · 登陆艇 ${c.landingCraftActive} · 陆军 红${c.redGroundCount} vs 蓝${c.blueGroundCount} (预备${c.defenderReservesLeft})</div>`),this.clockEl.innerHTML=`时长 ${tp(r)} · 红方 ${d}/${e.length} vs 蓝方 ${f}/${t.length}${a?` · 追击击沉`:``}${p}${m}`;let h=e.length>1||t.length>1;this.syncFleetColumn(this.fleetACol,e,n,h,`A`),this.syncFleetColumn(this.fleetBCol,t,n,h,`B`),this.xrayPanel.update(e,t);let g=i.length>0?i[i.length-1]:null;if(i.length!==this.lastLogCount||g!==this.lastLogRef){this.lastLogCount=i.length,this.lastLogRef=g;let e=i.slice(-28);this.logEl.innerHTML=e.map(e=>`<div class="log-entry log-${e.severity}"><span class="log-time">[${tp(e.time)}]</span>${e.text}</div>`).join(``),this.logEl.scrollTop=this.logEl.scrollHeight}}syncFleetColumn(e,t,n,r,i){let a=t.map(e=>e.config.id).join(`,`)+`|${r}`;if(a!==(i===`A`?this.renderedRosterKeyA:this.renderedRosterKeyB)){i===`A`?this.renderedRosterKeyA=a:this.renderedRosterKeyB=a,e.innerHTML=``;for(let n of t){let t=document.createElement(`div`);t.className=`hud-panel ship-card ${r?`ship-card-compact`:``}`,t.dataset.shipId=n.config.id,t.title=`点击跟随该舰视角`,t.innerHTML=`
          <div class="ship-header">
            <span class="ship-title" style="color:${n.config.accentColor}">${n.config.nameCn} <small class="ship-cat-tag">${n.config.categoryCn}</small></span>
            <span class="ship-sub"></span>
          </div>
          <div class="mini-bar" style="margin-bottom:5px"><div class="mini-bar-fill"></div></div>
          <div class="phys-inline-row"></div>
          <div class="status-row"></div>
          <div class="weapon-badges-row"></div>
        `,e.appendChild(t),this.cardCache.set(n.config.id,{el:t,subEl:t.querySelector(`.ship-sub`),barFillEl:t.querySelector(`.mini-bar-fill`),physRowEl:t.querySelector(`.phys-inline-row`),statusRowEl:t.querySelector(`.status-row`),weaponsRowEl:t.querySelector(`.weapon-badges-row`)})}}for(let e of t)this.updateShipCardInPlace(e,e.config.id===n)}updateShipCardInPlace(e,t){let n=this.cardCache.get(e.config.id);if(!n)return;n.el.classList.toggle(`ship-card-focused`,t),n.el.classList.toggle(`ship-card-sunk`,e.isSinking());let r=e.damage.stability,i=e.damage.metrics,a=Math.max(0,r.reserveBuoyancyRatio*100),o=Math.max(0,e.damage.getCrewRatio()*100),s=Math.abs(r.listAngleDeg),c=s/e.config.capsizeAngleDeg,l=e.statusState===`sinking`||e.statusState===`sunk`?e.sinkMode===`capsize`?`侧翻沉没`:`沉没`:e.statusState===`mission_kill`?`丧失战斗力`:e.tacticalState,u=[];u.push(`<span class="badge">${l}</span>`),u.push(`<span class="badge">${e.getSpeedKnots().toFixed(1)} kt</span>`),r.activeFireCount>0&&u.push(`<span class="badge badge-fire">🔥 ×${r.activeFireCount}</span>`),r.floodedCompartmentCount>0&&u.push(`<span class="badge badge-flood">🌊 ×${r.floodedCompartmentCount}</span>`),e.stats.boilerExplosions>0&&u.push(`<span class="badge badge-warn">💥 锅炉炸</span>`),e.damage.activeDCTeams>0&&u.push(`<span class="badge badge-dcp">🛠 ×${e.damage.activeDCTeams}</span>`);let d=a>55?`#38bdf8`:a>28?`#f59e0b`:`#ef4444`,f=c<.45?`#22c55e`:c<.72?`#f59e0b`:`#ef4444`,p=[[`main`,`主炮`],[`secondary`,`副炮`],[`light`,`近防`],[`torpedo`,`鱼雷`]],m=[];if(e.config.airWing){let t=e.config.airWing,n=t.diveBomberReserve??Math.ceil(t.totalAircraft*.55),r=t.torpBomberReserve??Math.max(0,t.totalAircraft-n);if(e.flightDeckBlocked)m.push(`<span class="weapon-status ws-dead">✈ 甲板受损/停飞</span>`);else if(e.aircraftReserve<=0&&e.fighterReserve<=0)m.push(`<span class="weapon-status ws-out">✈ 机库空虚</span>`);else{let i=`${t.fighterName}: ${e.fighterReserve}/${t.fighterReserve} | ${t.diveBomberName}: ${e.diveBomberReserve}/${n} | ${t.torpBomberName}: ${e.torpBomberReserve}/${r}`;m.push(`<span class="weapon-status ws-firing" title="${i}">✈ 战${e.fighterReserve}/${t.fighterReserve} · 轰${e.diveBomberReserve}/${n} · 雷${e.torpBomberReserve}/${r}</span>`)}}for(let[t,n]of p){let r=e.getWeaponCategorySummary(t);if(r.total===0)continue;let i=`ws-out`,a=`${n} 超距`;r.operational===0?(i=`ws-dead`,a=`${n} 损毁`):r.inRange>0&&(i=r.firingReady>0?`ws-firing`:`ws-arc`,a=r.firingReady>0?`${n} 开火(${r.firingReady}/${r.total})`:`${n} 转向`),m.push(`<span class="weapon-status ${i}">${a}</span>`)}n.subEl.innerHTML=`浮力 ${a.toFixed(0)}% · <span style="color:${f}">${r.listAngleDeg>=0?`右`:`左`}${s.toFixed(1)}°</span>`,n.barFillEl.style.width=`${a.toFixed(1)}%`,n.barFillEl.style.background=d,n.physRowEl.innerHTML=`<span>动力 ${Math.round(i.propulsionOutput*100)}%</span><span>供电 ${Math.round(i.electricalPower*100)}%</span><span>舰员 ${o.toFixed(0)}%</span>`,n.statusRowEl.innerHTML=u.join(``),n.weaponsRowEl.innerHTML=m.join(``)}showFleetSetupModal(e,t=10,n=`open_ocean`,r={min:2200,max:2800},i=Ku,a={},o={}){let s={teamA:[...e.teamA],teamB:[...e.teamB]},c=n,l=Math.round(r.min),u=Math.max(l,Math.round(r.max)),d={};for(let[e,t]of Object.entries(a))t&&Object.keys(t).length>0&&(d[e]={...t});let f={};for(let[e,t]of Object.entries(o))Array.isArray(t)&&(f[e]=t.map(e=>({modelId:e.modelId,count:e.count})));let p=`setup`,m=null,h=()=>{let e=Bd(c),t=[];for(let n of e.islands){n.airfield&&t.push({af:n.airfield,fleet:n.airfield.fleet??n.owner});for(let e of n.airfields??[])t.push({af:e,fleet:e.fleet??n.owner})}return t},g=(e,t)=>{if(c!==`sandbox`&&Ju(i))return(i.airOps.airfieldLoadout??[]).map(e=>({modelId:e.modelId,count:e.count}));if(e.aircraftLoadout&&e.aircraftLoadout.length>0)return e.aircraftLoadout.map(e=>({modelId:e.modelId,count:e.count}));if(i.airOps.airfieldLoadout&&i.airOps.airfieldLoadout.length>0)return i.airOps.airfieldLoadout.map(e=>({modelId:e.modelId,count:e.count}));let n=[];return e.fighterReserve>0&&n.push({modelId:t===`teamA`?`f4f`:`a6m5`,count:e.fighterReserve}),e.aircraftReserve>0&&n.push({modelId:t===`teamA`?`sbd`:`d4y`,count:e.aircraftReserve}),(e.torpBomberReserve??0)>0&&n.push({modelId:t===`teamA`?`tbf`:`b6n`,count:e.torpBomberReserve}),n},_=e=>e===`fighter`?`制空`:e===`dive_bomber`?`俯冲`:`鱼雷`,v=(e,t,n)=>`${e}:${t}:${n}`,y=(e,t,n)=>{let r=d[v(e,t,n)];return!!r&&Object.keys(r).length>0},b=()=>{let e=0;s.teamA.forEach((t,n)=>{y(`teamA`,n,t)&&e++}),s.teamB.forEach((t,n)=>{y(`teamB`,n,t)&&e++});for(let{af:t}of h())f[t.id]!==void 0&&e++;return e},x=(e,t)=>{let n=[...s[e]];s[e].splice(t,1);let r={};for(let[t,n]of Object.entries(d))t.startsWith(`${e}:`)||(r[t]=n);n.forEach((n,i)=>{if(i===t)return;let a=d[v(e,i,n)];if(a&&Object.keys(a).length>0){let o=i>t?i-1:i;r[v(e,o,n)]=a}}),d=r},S=()=>{let e=h();if(m?.kind===`airfield`){let t=m.airfieldId,n=e.find(e=>e.af.id===t);if(n)return{kind:`airfield`,af:n.af,fleet:n.fleet}}return m?.kind===`ship`&&s[m.fleet][m.idx]?{kind:`ship`,fleet:m.fleet,idx:m.idx,cid:s[m.fleet][m.idx]}:s.teamA.length>0?(m={kind:`ship`,fleet:`teamA`,idx:0},{kind:`ship`,fleet:`teamA`,idx:0,cid:s.teamA[0]}):s.teamB.length>0?(m={kind:`ship`,fleet:`teamB`,idx:0},{kind:`ship`,fleet:`teamB`,idx:0,cid:s.teamB[0]}):e.length>0?(m={kind:`airfield`,airfieldId:e[0].af.id},{kind:`airfield`,af:e[0].af,fleet:e[0].fleet}):(m=null,null)},C=()=>{let e=Math.max(800,Math.min(8e3,Math.round(l))),t=Math.max(e,Math.min(8e3,Math.round(u))),n={};[`teamA`,`teamB`].forEach(e=>{s[e].forEach((t,r)=>{let i=v(e,r,t);d[i]&&Object.keys(d[i]).length>0&&(n[i]={...d[i]})})});let r={};for(let{af:e}of h())f[e.id]!==void 0&&(r[e.id]=f[e.id].filter(e=>e.count>0).map(e=>({modelId:e.modelId,count:Math.max(0,Math.round(e.count))})));this.hideModal(),this.callbacks.onStartWithRoster({teamA:[...s.teamA],teamB:[...s.teamB]},c,{min:e,max:t},n,r)},w=[{label:`近距 1200m`,min:1200,max:1200},{label:`中距 2500m`,min:2500,max:2500},{label:`远距 3800m`,min:3800,max:3800},{label:`航母超视距 4800m`,min:4800,max:4800},{label:`随机 2200~2800m`,min:2200,max:2800}],T=[{label:`✈ 中途岛海战(1942)`,mapId:`midway`,teamA:[`enterprise`,`yorktown`,`hornet`,`atlanta`,`helena`,`fletcher`,`fletcher`],teamB:[`akagi`,`kaga`,`hiryu`,`soryu`,`kongo`,`tone`,`yukikaze`],startDist:4600},{label:`🏝 硫磺岛战役(1945)`,mapId:`iwo_jima`,teamA:[`iowa`,`essex`,`helena`,`fletcher`,`fletcher`],teamB:[]},{label:`✈ 莱特湾海空决战(1944)`,mapId:`open_ocean`,teamA:[`essex`,`enterprise`,`iowa`,`atlanta`,`fletcher`],teamB:[`yamato`,`shokaku`,`mogami`,`shimakaze`,`yukikaze`],startDist:4400},{label:`⚓ 围歼俾斯麦(1941)`,mapId:`open_ocean`,teamA:[`kgv`,`hood`,`illustrious`,`fletcher`],teamB:[`bismarck`,`prinz_eugen`,`s100`,`s100`],startDist:2800},{label:`地中海主力决战`,mapId:`open_ocean`,teamA:[`vittorio_veneto`,`richelieu`,`prinz_eugen`,`shimakaze`],teamB:[`illustrious`,`warspite`,`helena`,`fletcher`]},{label:`太平洋群岛争夺`,mapId:`archipelago`,teamA:[`enterprise`,`atlanta`,`helena`,`fletcher`],teamB:[`shokaku`,`yamato`,`tone`,`yukikaze`]},{label:`日德兰海战(一战)`,mapId:`open_ocean`,teamA:[`derfflinger`,`derfflinger`,`emden`,`v25`,`v25`],teamB:[`iron_duke`,`warspite`,`dreadnought`,`dreadnought`],startDist:2200}],E=e=>pd.find(t=>t.classId===e)?.nameCn??e,D=e=>pd.find(t=>t.classId===e)?.categoryCn??``,O=e=>{if(!e.airWing)return`${e.maxSpeedKnots.toFixed(1)}kt · 浮力${e.reserveBuoyancyM3}m³ · 带甲${e.armor.beltMm}mm`;let t=e.airWing,n=t.diveBomberReserve??Math.ceil(t.totalAircraft*.55),r=t.torpBomberReserve??Math.max(0,t.totalAircraft-n);return`✈ 战${t.fighterReserve} · 轰${n} · 雷${r} · ${t.squadronSize}架/波`},k=()=>{let e=Bd(c),t=s.teamA.length>0&&(s.teamB.length>0||e.isAmphibious),n=S();if(!n){p=`setup`,A();return}let r=h(),a=(e,t,r)=>{let a=s[e];return a.length===0?`<div class="tuning-side-group"><div class="tuning-side-title" style="color:${r}">${t} (0)</div><div class="fleet-empty">无参战舰船</div></div>`:`
          <div class="tuning-side-group">
            <div class="tuning-side-title" style="color:${r}">${t} (${a.length})</div>
            ${a.map((t,r)=>{let a=n.kind===`ship`&&n.fleet===e&&n.idx===r,o=y(e,r,t),s=Ld(t,e,r,i,d[v(e,r,t)]);return`
                  <button class="tuning-ship-btn ${a?`active`:``} ${o?`modified`:``}" data-tune-fleet="${e}" data-tune-idx="${r}">
                    <div class="tuning-item-head">
                      <span><strong>#${r+1} ${E(t)}</strong> <small>(${D(t)})</small></span>
                      ${o?`<span class="mod-dot" title="已自定义修改">● 已改</span>`:``}
                    </div>
                    <div class="tuning-item-sub">${O(s)}</div>
                  </button>`}).join(``)}
          </div>`},o=()=>r.length===0?``:`
          <div class="tuning-side-group">
            <div class="tuning-side-title" style="color:#facc15">🛫 岛屿机场航空联队 (${r.length})</div>
            ${r.map(({af:e,fleet:t})=>{let r=n.kind===`airfield`&&n.af.id===e.id,i=f[e.id]!==void 0,a=f[e.id]??g(e,t),o=a.reduce((e,t)=>e+t.count,0),s=t===`teamA`?`红方`:`蓝方`;return`
                  <button class="tuning-ship-btn ${r?`active`:``} ${i?`modified`:``}" data-tune-af-id="${e.id}">
                    <div class="tuning-item-head">
                      <span><strong>🛫 ${e.label}</strong></span>
                      ${i?`<span class="mod-dot">● 已改</span>`:``}
                    </div>
                    <div class="tuning-item-sub">${s} · ${a.length} 种型号 · 共 ${o} 架</div>
                  </button>`}).join(``)}
          </div>`,l=(e,t=0)=>t>0?Number(e.toFixed(t)):Math.round(e),u=``;if(n.kind===`airfield`){let e=n.af,t=n.fleet,r=f[e.id]??g(e,t),i=r.reduce((e,t)=>e+t.count,0);u=`
          <div class="tuning-editor-header">
            <div>
              <div class="tuning-ship-heading">
                <span class="cat-pill" style="background:${t===`teamA`?`rgba(255,107,74,0.28);color:#ffb19e`:`rgba(56,189,248,0.26);color:#99e2ff`}">
                  ${t===`teamA`?`红方机场`:`蓝方机场`}
                </span>
                <strong>🛫 ${e.label}</strong>
                <small style="color:#94b1cc">共 ${r.length} 种机型 · ${i} 架</small>
              </div>
            </div>
            <div class="tuning-header-actions">
              <button class="ctrl-btn" id="tune-af-reset-btn">↺ 恢复机场默认机队</button>
            </div>
          </div>

          <div class="tuning-sections-scroll">
            <div class="tuning-section tuning-section-cv">
              <div class="config-group-title">✈ 机场驻扎飞机型号与数量清单（可自由增删任意二战机种）</div>
              <div class="airfield-loadout-list" id="af-loadout-list">
                ${r.length===0?`<div class="fleet-empty">当前机场无驻扎飞机，请从下方添加机种</div>`:r.map((e,t)=>{let n=dd(e.modelId);return`
                            <div class="airfield-model-row">
                              <div class="af-model-info">
                                <strong>${n.nameCn}</strong>
                                <span class="cat-pill">${n.nation}</span>
                                <span class="cat-pill">${_(n.role)}</span>
                                <small class="af-model-desc">${n.summary}</small>
                              </div>
                              <div class="af-model-controls">
                                <input type="number" class="af-count-input" data-af-row-idx="${t}" min="0" max="200" step="1" value="${e.count}" />
                                <span>架</span>
                                <button class="rm-btn" data-af-rm-idx="${t}" title="移除该机种">×</button>
                              </div>
                            </div>`}).join(``)}
              </div>

              <div class="airfield-add-bar">
                <select id="af-add-model-select">
                  ${ld.map(e=>`<option value="${e.id}">[${e.nation}·${_(e.role)}] ${e.nameCn}</option>`).join(``)}
                </select>
                <input type="number" id="af-add-model-count" min="1" max="120" step="1" value="12" title="添加架数" />
                <button class="ctrl-btn tune-fleet-btn" id="af-add-model-btn">+ 添加机种</button>
              </div>
            </div>
          </div>
        `}else{let e=v(n.fleet,n.idx,n.cid),t=Ld(n.cid,n.fleet,n.idx,i),r=d[e]??{},a=Ld(n.cid,n.fleet,n.idx,i,r),o=t.turrets.find(e=>e.category===`main`),c=t.turrets.some(e=>e.shellType!==`TORP`),f=t.turrets.some(e=>!!e.aaFuze),p=s.teamA.filter(e=>e===n.cid).length+s.teamB.filter(e=>e===n.cid).length,m=fd(`fighter`),h=fd(`dive_bomber`),g=fd(`torp_bomber`),_=t.airWing?t.airWing.diveBomberReserve??Math.ceil(t.airWing.totalAircraft*.55):0,y=t.airWing?t.airWing.torpBomberReserve??Math.max(0,t.airWing.totalAircraft-_):0,b=a.airWing?a.airWing.diveBomberReserve??Math.ceil(a.airWing.totalAircraft*.55):0,x=a.airWing?a.airWing.torpBomberReserve??Math.max(0,a.airWing.totalAircraft-b):0;u=`
          <div class="tuning-editor-header">
            <div>
              <div class="tuning-ship-heading">
                <span class="cat-pill" style="background:${n.fleet===`teamA`?`rgba(255,107,74,0.28);color:#ffb19e`:`rgba(56,189,248,0.26);color:#99e2ff`}">
                  ${n.fleet===`teamA`?`红方`:`蓝方`} #${n.idx+1}
                </span>
                <strong>${t.nameCn}</strong>
                <small style="color:#94b1cc">${t.shipClass} · ${t.displacementTons.toLocaleString()}吨</small>
              </div>
            </div>
            <div class="tuning-header-actions">
              ${p>1?`<button class="ctrl-btn" id="tune-sync-class-btn" title="将本舰修改同步复制到本场所有同型舰船">📋 同步全部 ${t.nameCn}</button>`:``}
              <button class="ctrl-btn" id="tune-reset-one-btn">↺ 恢复本舰默认</button>
            </div>
          </div>

          <div class="tuning-sections-scroll">
            ${a.airWing&&t.airWing?`
            <div class="tuning-section tuning-section-cv">
              <div class="config-group-title">✈ 航母舰载机型号与各机种数量配置（按具体型号独立配机）</div>
              <div class="cv-model-slots">
                <div class="cv-model-row">
                  <span class="cv-slot-label">🛡 制空战斗机</span>
                  <select class="cv-model-select" data-ov-model="fighterModelId">
                    ${m.map(e=>`<option value="${e.id}" ${a.airWing.fighterModelId===e.id?`selected`:``}>[${e.nation}] ${e.nameCn}</option>`).join(``)}
                  </select>
                  <div class="cv-slot-count">
                    <input type="number" data-ov-field="fighterReserve" min="0" max="180" step="1" value="${a.airWing.fighterReserve}" />
                    <span>架 <small>(默认 ${t.airWing.fighterReserve})</small></span>
                  </div>
                </div>

                <div class="cv-model-row">
                  <span class="cv-slot-label">💣 俯冲轰炸机</span>
                  <select class="cv-model-select" data-ov-model="diveBomberModelId">
                    ${h.map(e=>`<option value="${e.id}" ${a.airWing.diveBomberModelId===e.id?`selected`:``}>[${e.nation}] ${e.nameCn}</option>`).join(``)}
                  </select>
                  <div class="cv-slot-count">
                    <input type="number" data-ov-field="diveBomberReserve" min="0" max="200" step="1" value="${b}" />
                    <span>架 <small>(默认 ${_})</small></span>
                  </div>
                </div>

                <div class="cv-model-row">
                  <span class="cv-slot-label">🌊 鱼雷攻击机</span>
                  <select class="cv-model-select" data-ov-model="torpBomberModelId">
                    ${g.map(e=>`<option value="${e.id}" ${a.airWing.torpBomberModelId===e.id?`selected`:``}>[${e.nation}] ${e.nameCn}</option>`).join(``)}
                  </select>
                  <div class="cv-slot-count">
                    <input type="number" data-ov-field="torpBomberReserve" min="0" max="200" step="1" value="${x}" />
                    <span>架 <small>(默认 ${y})</small></span>
                  </div>
                </div>
              </div>

              <div class="tuning-fields-grid" style="margin-top:10px">
                <label class="config-field"><span>单波次出动架次 <small>(默认 ${t.airWing.squadronSize})</small></span><input type="number" data-ov-field="squadronSize" min="1" max="16" step="1" value="${a.airWing.squadronSize}" /></label>
                <label class="config-field"><span>放飞整备冷却 (秒) <small>(默认 ${t.airWing.launchCooldownSec})</small></span><input type="number" data-ov-field="launchCooldownSec" min="4" max="90" step="1" value="${l(a.airWing.launchCooldownSec,1)}" /></label>
                <label class="config-field"><span>航空打击半径 (m) <small>(默认 ${t.airWing.strikeRange})</small></span><input type="number" data-ov-field="strikeRange" min="1200" max="10000" step="100" value="${a.airWing.strikeRange}" /></label>
                <label class="config-field"><span>攻击机航速 <small>(默认 ${t.airWing.planeSpeed})</small></span><input type="number" data-ov-field="planeSpeed" min="80" max="450" step="5" value="${a.airWing.planeSpeed}" /></label>
                <label class="config-field"><span>战斗机航速 <small>(默认 ${t.airWing.fighterSpeed})</small></span><input type="number" data-ov-field="fighterSpeed" min="100" max="520" step="5" value="${a.airWing.fighterSpeed}" /></label>
                <label class="config-field"><span>穿甲航弹毁伤 <small>(默认 ${t.airWing.bombDamage})</small></span><input type="number" data-ov-field="bombDamage" min="0.1" max="3.5" step="0.05" value="${l(a.airWing.bombDamage,2)}" /></label>
                <label class="config-field"><span>航空鱼雷毁伤 <small>(默认 ${t.airWing.torpDamage})</small></span><input type="number" data-ov-field="torpDamage" min="0.2" max="5.0" step="0.05" value="${l(a.airWing.torpDamage,2)}" /></label>
              </div>
            </div>`:``}

            <div class="tuning-section">
              <div class="config-group-title">🛡 舰体浮力、航速、装甲与损管（无血条物理参数）</div>
              <div class="tuning-fields-grid">
                <label class="config-field"><span>最大航速 (kt) <small>(默认 ${t.maxSpeedKnots})</small></span><input type="number" data-ov-field="maxSpeedKnots" min="8" max="60" step="0.5" value="${l(a.maxSpeedKnots,1)}" /></label>
                <label class="config-field"><span>储备浮力 (m³) <small>(默认 ${t.reserveBuoyancyM3})</small></span><input type="number" data-ov-field="reserveBuoyancyM3" min="150" max="80000" step="200" value="${a.reserveBuoyancyM3}" /></label>
                <label class="config-field"><span>舰员编制 (人) <small>(默认 ${t.crewTotal})</small></span><input type="number" data-ov-field="crewTotal" min="10" max="6000" step="20" value="${a.crewTotal}" /></label>
                <label class="config-field"><span>损管编队数量 <small>(默认 ${t.dcTeamCapacity})</small></span><input type="number" data-ov-field="dcTeamCapacity" min="1" max="12" step="1" value="${a.dcTeamCapacity}" /></label>
                <label class="config-field"><span>排水泵排量 (m³/s) <small>(默认 ${t.pumpRateM3PerSec})</small></span><input type="number" data-ov-field="pumpRateM3PerSec" min="2" max="200" step="2" value="${l(a.pumpRateM3PerSec,1)}" /></label>
                <label class="config-field"><span>主装甲带 (mm) <small>(默认 ${t.armor.beltMm})</small></span><input type="number" data-ov-field="beltMm" min="5" max="800" step="10" value="${a.armor.beltMm}" /></label>
                <label class="config-field"><span>水平甲板甲 (mm) <small>(默认 ${t.armor.deckMm})</small></span><input type="number" data-ov-field="deckMm" min="5" max="500" step="5" value="${a.armor.deckMm}" /></label>
                <label class="config-field"><span>炮塔正面甲 (mm) <small>(默认 ${t.armor.turretFaceMm})</small></span><input type="number" data-ov-field="turretFaceMm" min="5" max="900" step="10" value="${a.armor.turretFaceMm}" /></label>
              </div>
            </div>

            ${c||f?`
            <div class="tuning-section">
              <div class="config-group-title">💥 武器火控、穿深与防空修正</div>
              <div class="tuning-fields-grid">
                ${o?`
                <label class="config-field"><span>主炮装填 (秒) <small>(默认 ${l(o.reloadTime,1)})</small></span><input type="number" data-ov-field="mainReloadTime" min="1" max="40" step="0.2" value="${l(a.turrets.find(e=>e.category===`main`)?.reloadTime??o.reloadTime,1)}" /></label>
                <label class="config-field"><span>主炮穿深 (mm) <small>(默认 ${o.penetrationMm})</small></span><input type="number" data-ov-field="mainPenetrationMm" min="10" max="1200" step="10" value="${a.turrets.find(e=>e.category===`main`)?.penetrationMm??o.penetrationMm}" /></label>
                <label class="config-field"><span>主炮毁伤倍率 (×) <small>(默认 1.0)</small></span><input type="number" data-ov-field="mainDamageMult" min="0.2" max="4.0" step="0.1" value="${l(r.mainDamageMult??1,2)}" /></label>
                `:``}
                ${c?`<label class="config-field"><span>火炮射程倍率 (×) <small>(默认 1.0)</small></span><input type="number" data-ov-field="gunRangeMult" min="0.4" max="3.0" step="0.05" value="${l(r.gunRangeMult??1,2)}" /></label>`:``}
                ${f?`<label class="config-field"><span>防空效能倍率 (×) <small>(默认 1.0)</small></span><input type="number" data-ov-field="aaEffectivenessMult" min="0.1" max="4.0" step="0.1" value="${l(r.aaEffectivenessMult??1,2)}" /></label>`:``}
              </div>
            </div>`:``}
          </div>
        `}if(this.modalEl.innerHTML=`
        <div class="modal-backdrop">
          <div class="modal-card ship-tuning-card">
            <div class="modal-title" style="color:#f8fafc">🔧 参战舰船数据与航空联队配置</div>
            <div class="modal-subtitle">自由调整本场战役中每一艘舰船的物理参数、全部航母搭载的具体飞机型号与数量，以及岛屿机场驻扎机种清单</div>

            <div class="ship-tuning-layout">
              <div class="tuning-sidebar">
                ${a(`teamA`,`红方参战舰队`,`#ff6b4a`)}
                ${a(`teamB`,`蓝方参战舰队`,`#38bdf8`)}
                ${o()}
              </div>

              <div class="tuning-editor">
                ${u}
              </div>
            </div>

            <div class="modal-actions">
              <button class="ctrl-btn" style="padding:10px 16px;font-size:13.5px" id="tune-back-btn">← 返回舰队编成</button>
              <button class="ctrl-btn" style="padding:10px 16px;font-size:13.5px" id="tune-reset-all-btn">↺ 重置全部数据</button>
              <button class="primary-restart" id="tune-start-btn" ${t?``:`disabled`}>
                ${e.isAmphibious?`🚤 应用并开始两栖战役`:`⚔ 应用并开始战斗`}
              </button>
            </div>
          </div>
        </div>
      `,this.modalEl.querySelectorAll(`[data-tune-idx]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e;m={kind:`ship`,fleet:t.dataset.tuneFleet,idx:Number(t.dataset.tuneIdx)},A()})}),this.modalEl.querySelectorAll(`[data-tune-af-id]`).forEach(e=>{e.addEventListener(`click`,()=>{m={kind:`airfield`,airfieldId:e.dataset.tuneAfId},A()})}),n.kind===`airfield`){let e=n.af,t=n.fleet,r=()=>(f[e.id]||(f[e.id]=g(e,t)),f[e.id]);this.modalEl.querySelectorAll(`[data-af-row-idx]`).forEach(n=>{n.addEventListener(`input`,()=>{let i=Number(n.dataset.afRowIdx),a=Number(n.value);if(!Number.isFinite(a))return;let o=r();if(o[i]){o[i].count=Math.max(0,Math.min(200,Math.round(a)));let n=this.modalEl.querySelector(`.tuning-ship-btn[data-tune-af-id="${e.id}"]`);if(n){n.classList.add(`modified`);let e=n.querySelector(`.tuning-item-sub`),r=o.reduce((e,t)=>e+t.count,0);e&&(e.textContent=`${t===`teamA`?`红方`:`蓝方`} · ${o.length} 种型号 · 共 ${r} 架`)}}})}),this.modalEl.querySelectorAll(`[data-af-rm-idx]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=Number(e.dataset.afRmIdx);r().splice(t,1),A()})}),this.modalEl.querySelector(`#af-add-model-btn`)?.addEventListener(`click`,()=>{let e=this.modalEl.querySelector(`#af-add-model-select`),t=this.modalEl.querySelector(`#af-add-model-count`);if(!e)return;let n=e.value,i=Math.max(1,Math.min(200,Math.round(Number(t?.value??12)||12))),a=r(),o=a.find(e=>e.modelId===n);o?o.count=Math.min(200,o.count+i):a.push({modelId:n,count:i}),A()}),this.modalEl.querySelector(`#tune-af-reset-btn`)?.addEventListener(`click`,()=>{delete f[e.id],A()})}else{let e=v(n.fleet,n.idx,n.cid);this.modalEl.querySelectorAll(`[data-ov-model]`).forEach(t=>{t.addEventListener(`change`,()=>{let n=t.dataset.ovModel;d[e]||(d[e]={}),d[e][n]=t.value,A()})}),this.modalEl.querySelectorAll(`[data-ov-field]`).forEach(t=>{t.addEventListener(`input`,()=>{let r=t.dataset.ovField,a=Number(t.value);if(!Number.isFinite(a))return;let o=t.min?Number(t.min):-1/0,s=t.max?Number(t.max):1/0,c=Math.max(o,Math.min(s,a));d[e]||(d[e]={}),d[e][r]=c;let l=this.modalEl.querySelector(`.tuning-ship-btn[data-tune-fleet="${n.fleet}"][data-tune-idx="${n.idx}"]`);if(l){l.classList.add(`modified`);let t=l.querySelector(`.tuning-item-head`);if(t&&!t.querySelector(`.mod-dot`)){let e=document.createElement(`span`);e.className=`mod-dot`,e.textContent=`● 已改`,t.appendChild(e)}let r=l.querySelector(`.tuning-item-sub`);if(r){let t=Ld(n.cid,n.fleet,n.idx,i,d[e]);r.textContent=O(t)}}})}),this.modalEl.querySelector(`#tune-sync-class-btn`)?.addEventListener(`click`,()=>{let t=d[e];[`teamA`,`teamB`].forEach(e=>{s[e].forEach((r,i)=>{if(r===n.cid){let n=v(e,i,r);t&&Object.keys(t).length>0?d[n]={...t}:delete d[n]}})}),A()}),this.modalEl.querySelector(`#tune-reset-one-btn`)?.addEventListener(`click`,()=>{delete d[e],A()})}this.modalEl.querySelector(`#tune-reset-all-btn`)?.addEventListener(`click`,()=>{d={},f={},A()}),this.modalEl.querySelector(`#tune-back-btn`)?.addEventListener(`click`,()=>{p=`setup`,A()}),this.modalEl.querySelector(`#tune-start-btn`)?.addEventListener(`click`,()=>{t&&C()})},A=()=>{if(p===`ship_tuning`){k();return}let e=Bd(c),n=s.teamA.length>0&&(s.teamB.length>0||e.isAmphibious),r=s.teamA.length+s.teamB.length,i=h().length,a=b();this.modalEl.innerHTML=`
        <div class="modal-backdrop">
          <div class="modal-card fleet-setup-card">
            <div class="modal-title" style="color:#f8fafc">⚓ 战场地图与舰队编成</div>
            <div class="modal-subtitle">选择海战/两栖登陆地图，自由配置双方舰队，并可点每舰旁的 ⚙ 或下方按钮独立调整所有舰船数据、航母机种与岛屿机场机队</div>

            <div class="map-selector-bar">
              ${zd.map(e=>`
                <button class="map-card-btn ${e.id===c?`active`:``}" data-map-id="${e.id}">
                  <div class="map-card-name">${e.id===`midway`?`✈`:e.isAmphibious?`🏝`:`🌊`} ${e.name}</div>
                  <div class="map-card-sub">${e.subtitle}</div>
                </button>`).join(``)}
            </div>

            <div class="preset-bar">
              <span class="preset-label">经典战役预设：</span>
              ${T.map((e,t)=>`<button class="ctrl-btn" data-preset="${t}">${e.label}</button>`).join(``)}
            </div>

            <div class="distance-config-bar">
              <span class="preset-label">📏 初始交战距离：</span>
              <div class="distance-presets">
                ${w.map((e,t)=>`<button class="ctrl-btn ${l===e.min&&u===e.max?`active`:``}" data-dist-preset="${t}">${e.label}</button>`).join(``)}
              </div>
              <div class="distance-inputs">
                <input type="number" id="setup-dist-min" min="800" max="8000" step="100" value="${l}" title="初始交战距离下限 (m)" />
                <span>~</span>
                <input type="number" id="setup-dist-max" min="800" max="8000" step="100" value="${u}" title="初始交战距离上限 (m)，与下限相同即为精确固定距离" />
                <span class="dist-unit">m</span>
              </div>
            </div>

            <div class="fleet-builder-grid">
              <div class="fleet-box fleet-box-a">
                <div class="fleet-box-title" style="color:#ff6b4a">红方${e.isAmphibious?`进攻登陆舰队`:`舰队`} (${s.teamA.length}/${t})</div>
                <div class="fleet-list">
                  ${s.teamA.length===0?`<div class="fleet-empty">请从中间舰船库添加舰船</div>`:s.teamA.map((e,t)=>{let n=y(`teamA`,t,e);return`
                            <div class="fleet-member">
                              <span>${E(e)} <small>(${D(e)})</small></span>
                              <div class="fleet-member-actions">
                                <button class="tune-mini-btn ${n?`modified`:``}" data-tune-open-fleet="teamA" data-tune-open-idx="${t}" title="配置该舰属性 / 航母飞机型号与数量">${n?`⚙已改`:`⚙`}</button>
                                <button class="rm-btn" data-rm-fleet="teamA" data-rm-idx="${t}">×</button>
                              </div>
                            </div>`}).join(``)}
                </div>
              </div>

              <div class="catalog-box">
                <div class="fleet-box-title">历史舰船库 (${pd.length} 型)</div>
                <div class="catalog-list">
                  ${pd.map(e=>`
                    <div class="catalog-item">
                      <div class="catalog-info">
                        <strong>${e.nameCn}</strong> <span class="cat-pill ${e.era===`WWI`?`era-wwi`:`era-wwii`}">${e.era===`WWI`?`一战`:`二战`}</span> <span class="cat-pill">${e.categoryCn}</span>
                        <div class="catalog-desc">${e.summary}</div>
                      </div>
                      <div class="catalog-btns">
                        <button class="add-a-btn" data-add-fleet="teamA" data-add-cid="${e.classId}" ${s.teamA.length>=t?`disabled`:``}>+ 红方</button>
                        <button class="add-b-btn" data-add-fleet="teamB" data-add-cid="${e.classId}" ${s.teamB.length>=t?`disabled`:``}>+ 蓝方</button>
                      </div>
                    </div>`).join(``)}
                </div>
              </div>

              <div class="fleet-box fleet-box-b">
                <div class="fleet-box-title" style="color:#38bdf8">蓝方${e.isAmphibious?`守岛舰队(+要塞)`:`舰队`} (${s.teamB.length}/${t})</div>
                <div class="fleet-list">
                  ${s.teamB.length===0?`<div class="fleet-empty">${e.isAmphibious?`仅由岛屿岸防要塞、机场与守备陆军驻守（也可添加护航舰）`:`请从中间舰船库添加舰船`}</div>`:s.teamB.map((e,t)=>{let n=y(`teamB`,t,e);return`
                            <div class="fleet-member">
                              <span>${E(e)} <small>(${D(e)})</small></span>
                              <div class="fleet-member-actions">
                                <button class="tune-mini-btn ${n?`modified`:``}" data-tune-open-fleet="teamB" data-tune-open-idx="${t}" title="配置该舰属性 / 航母飞机型号与数量">${n?`⚙已改`:`⚙`}</button>
                                <button class="rm-btn" data-rm-fleet="teamB" data-rm-idx="${t}">×</button>
                              </div>
                            </div>`}).join(``)}
                </div>
              </div>
            </div>

            <div class="modal-actions">
              <button class="ctrl-btn" style="padding:10px 14px;font-size:13px" id="open-sandbox-from-setup-btn">🛠 沙盒编辑器</button>
              <button class="ctrl-btn" style="padding:10px 14px;font-size:13px" id="open-config-from-setup-btn">⚙ 战场全局参数</button>
              <button class="ctrl-btn tune-fleet-btn" style="padding:10px 15px;font-size:13.5px" id="open-ship-tuning-btn" ${r===0&&i===0?`disabled`:``}>
                🔧 配置舰船与机场机队${a>0?` (${a}项已改)`:``}
              </button>
              <button class="primary-restart" id="start-fleet-battle-btn" ${n?``:`disabled`}>
                ${e.isAmphibious?`🚤 开始两栖登陆战役`:`⚔ 开始舰队对轰`}
              </button>
            </div>
          </div>
        </div>
      `,this.modalEl.querySelectorAll(`[data-map-id]`).forEach(e=>{e.addEventListener(`click`,()=>{c=e.dataset.mapId;let n=Bd(c);n.recommendedRoster&&(s.teamA=n.recommendedRoster.teamA.slice(0,t),s.teamB=n.recommendedRoster.teamB.slice(0,t),d={}),f={},n.recommendedStartDistance&&(l=n.recommendedStartDistance,u=n.recommendedStartDistance),A()})}),this.modalEl.querySelectorAll(`[data-preset]`).forEach(e=>{e.addEventListener(`click`,()=>{let n=T[Number(e.dataset.preset)];c=n.mapId,s.teamA=n.teamA.slice(0,t),s.teamB=n.teamB.slice(0,t),d={},f={},n.startDist&&(l=n.startDist,u=n.startDist),A()})}),this.modalEl.querySelectorAll(`[data-add-cid]`).forEach(e=>{e.addEventListener(`click`,()=>{let n=e,r=n.dataset.addFleet,i=n.dataset.addCid;s[r].length<t&&(s[r].push(i),A())})}),this.modalEl.querySelectorAll(`[data-rm-idx]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e,n=t.dataset.rmFleet,r=Number(t.dataset.rmIdx);x(n,r),A()})}),this.modalEl.querySelectorAll(`[data-tune-open-idx]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e;m={kind:`ship`,fleet:t.dataset.tuneOpenFleet,idx:Number(t.dataset.tuneOpenIdx)},p=`ship_tuning`,A()})}),this.modalEl.querySelector(`#open-ship-tuning-btn`)?.addEventListener(`click`,()=>{(r>0||i>0)&&(p=`ship_tuning`,A())});let o=this.modalEl.querySelector(`#setup-dist-min`),g=this.modalEl.querySelector(`#setup-dist-max`),_=()=>{this.modalEl.querySelectorAll(`[data-dist-preset]`).forEach(e=>{let t=Number(e.dataset.distPreset),n=w[t];e.classList.toggle(`active`,l===n.min&&u===n.max)})};this.modalEl.querySelectorAll(`[data-dist-preset]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=w[Number(e.dataset.distPreset)];l=t.min,u=t.max,o&&(o.value=String(l)),g&&(g.value=String(u)),_()})}),o?.addEventListener(`input`,()=>{let e=Number(o.value);Number.isFinite(e)&&(l=Math.max(800,Math.min(8e3,Math.round(e))),u<l&&(u=l,g&&(g.value=String(u))),_())}),g?.addEventListener(`input`,()=>{let e=Number(g.value);Number.isFinite(e)&&(u=Math.max(800,Math.min(8e3,Math.round(e))),l>u&&(l=u,o&&(o.value=String(l))),_())}),this.modalEl.querySelector(`#open-sandbox-from-setup-btn`)?.addEventListener(`click`,()=>{this.callbacks.onOpenSandboxEditor()}),this.modalEl.querySelector(`#open-config-from-setup-btn`)?.addEventListener(`click`,()=>{this.callbacks.onOpenConfigModal()}),this.modalEl.querySelector(`#start-fleet-battle-btn`)?.addEventListener(`click`,()=>{n&&(l=Math.max(800,Math.min(8e3,Math.round(Number(o?.value??l)||l))),u=Math.max(l,Math.min(8e3,Math.round(Number(g?.value??u)||u))),C())})};A()}showConfigModal(e,t,n,r){let i=(e.airOps.airfieldLoadout??[]).map(e=>({modelId:e.modelId,count:e.count})),a=e=>e===`fighter`?`制空`:e===`dive_bomber`?`俯冲`:`鱼雷`,o=()=>{let e=this.modalEl.querySelector(`#cfg-af-loadout-rows`);e&&(i.length===0?e.innerHTML=`<div class="fleet-empty" style="padding:10px">暂无默认驻场机型，请在下方添加</div>`:(e.innerHTML=i.map((e,t)=>{let n=dd(e.modelId);return`
            <div class="cfg-af-row">
              <span class="cfg-af-name" title="${n.summary}">${n.nameCn} <small>(${a(n.role)})</small></span>
              <div class="cfg-af-ctrl">
                <input type="number" data-gaf-idx="${t}" min="0" max="200" step="1" value="${e.count}" />
                <button class="rm-btn" data-gaf-rm="${t}" title="移除该机种">×</button>
              </div>
            </div>`}).join(``),e.querySelectorAll(`[data-gaf-idx]`).forEach(e=>{e.addEventListener(`input`,()=>{let t=Number(e.dataset.gafIdx),n=Number(e.value);Number.isFinite(n)&&i[t]&&(i[t].count=Math.max(0,Math.min(200,Math.round(n))))})}),e.querySelectorAll(`[data-gaf-rm]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=Number(e.dataset.gafRm);i.splice(t,1),o()})})))};this.modalEl.innerHTML=`
      <div class="modal-backdrop">
        <div class="modal-card config-modal-card">
          <div class="modal-title" style="color:#f8fafc">⚙ 战场全局参数配置</div>
          <div class="modal-subtitle">可视化调整岛屿机场默认机种清单、两栖占点节奏、火炮射程与物理毁伤系数</div>

          <div class="config-sections-grid">
            <div class="config-group">
              <div class="config-group-title">🏝 岛屿机场默认机种与数量</div>
              <div id="cfg-af-loadout-rows" class="cfg-af-rows"></div>
              <div class="cfg-af-add">
                <select id="cfg-af-add-sel">
                  ${ld.map(e=>`<option value="${e.id}">[${e.nation}·${a(e.role)}] ${e.nameCn}</option>`).join(``)}
                </select>
                <input type="number" id="cfg-af-add-cnt" min="1" max="120" step="1" value="12" />
                <button class="ctrl-btn" id="cfg-af-add-btn" style="padding:4px 8px;font-size:11.5px">+添加</button>
              </div>
              <div style="margin-top:8px;font-size:11px;line-height:1.45;color:#8cb4d6">💡 单个战役的各艘航母机种/数量及当前地图岛屿机场，均可在「⚓ 编队/地图 → 🔧 配置舰船与机场机队」中独立设置。</div>
            </div>

            <div class="config-group">
              <div class="config-group-title">🏝 两栖夺岛与陆战</div>
              <label class="config-field"><span>登陆艇波次间隔 (秒)</span><input type="number" id="cfg-wave-sec" min="5" max="60" step="1" value="${e.amphibious.landingWaveIntervalSec}" /></label>
              <label class="config-field"><span>据点占领速度倍率</span><input type="number" id="cfg-cap-spd" min="0.2" max="4.0" step="0.1" value="${e.amphibious.captureSpeed}" /></label>
              <label class="config-field"><span>守岛增援预备队数</span><input type="number" id="cfg-def-res" min="0" max="60" step="1" value="${e.amphibious.defenderReserveUnits}" /></label>
              <div class="config-group-title" style="margin-top:10px">🛡 物理毁伤与船员</div>
              <label class="config-field"><span>船员伤亡倍率</span><input type="number" id="cfg-crew-sc" min="0.1" max="3.0" step="0.05" value="${e.damageRules.crewCasualtyScale}" /></label>
              <label class="config-field"><span>破口进水速率 (m³/s·m²)</span><input type="number" id="cfg-flood-sc" min="10" max="120" step="2" value="${e.damageRules.floodRatePerM2}" /></label>
              <label class="config-field"><span>直接殉爆概率</span><input type="number" id="cfg-det-ch" min="0" max="0.5" step="0.01" value="${e.damageRules.directMagazineDetonationChance}" /></label>
            </div>

            <div class="config-group">
              <div class="config-group-title">⚔ 战区规模与火炮射程</div>
              <label class="config-field"><span>单方最大舰船数</span><input type="number" id="cfg-max-ships" min="1" max="15" step="1" value="${e.simulation.maxShipsPerFleet}" /></label>
              <label class="config-field"><span>全域射程倍率</span><input type="number" id="cfg-range-sc" min="0.5" max="2.5" step="0.05" value="${e.simulation.weaponRangeScale}" /></label>
              <label class="config-field"><span>防空炮拦截半径 (m)</span><input type="number" id="cfg-aa-range" min="300" max="2500" step="50" value="${e.simulation.aaRange}" /></label>
              <label class="config-field"><span>海域战区半径 (m)</span><input type="number" id="cfg-arena-r" min="1500" max="12000" step="100" value="${e.ai.arenaRadius}" /></label>
              <label class="config-field"><span>航母防区外距离 (m)</span><input type="number" id="cfg-cv-standoff" min="1800" max="6500" step="100" value="${e.ai.carrierStandoffRange}" /></label>
              <label class="config-field"><span>初始交战距离下限 (m)</span><input type="number" id="cfg-start-min" min="800" max="8000" step="100" value="${e.simulation.startDistanceMin}" /></label>
              <label class="config-field"><span>初始交战距离上限 (m)</span><input type="number" id="cfg-start-max" min="800" max="8000" step="100" value="${e.simulation.startDistanceMax}" /></label>
            </div>
          </div>

          <div class="modal-actions">
            <button class="primary-restart" id="cfg-save-btn">💾 保存并应用</button>
            <button class="ctrl-btn" style="padding:10px 16px;font-size:13px" id="cfg-reset-btn">↺ 恢复默认</button>
            <button class="ctrl-btn" style="padding:10px 16px;font-size:13px" id="cfg-cancel-btn">取消</button>
          </div>
        </div>
      </div>
    `,o(),this.modalEl.querySelector(`#cfg-af-add-btn`)?.addEventListener(`click`,()=>{let e=this.modalEl.querySelector(`#cfg-af-add-sel`),t=this.modalEl.querySelector(`#cfg-af-add-cnt`);if(!e)return;let n=e.value,r=Math.max(1,Math.min(200,Math.round(Number(t?.value??12)||12))),a=i.find(e=>e.modelId===n);a?a.count=Math.min(200,a.count+r):i.push({modelId:n,count:r}),o()});let s=(e,t,n,r)=>{let i=this.modalEl.querySelector(`#${e}`),a=i?Number(i.value):t;return Number.isFinite(a)?Math.max(n,Math.min(r,a)):t};this.modalEl.querySelector(`#cfg-save-btn`)?.addEventListener(`click`,()=>{let n=i.filter(e=>e.count>0).map(e=>({modelId:e.modelId,count:Math.max(0,Math.round(e.count))})),r=0,a=0;for(let e of n)dd(e.modelId).role===`fighter`?r+=e.count:a+=e.count;let o={simulation:{...e.simulation,maxShipsPerFleet:Math.round(s(`cfg-max-ships`,e.simulation.maxShipsPerFleet,1,15)),weaponRangeScale:s(`cfg-range-sc`,e.simulation.weaponRangeScale,.5,2.5),aaRange:s(`cfg-aa-range`,e.simulation.aaRange,300,2500),startDistanceMin:s(`cfg-start-min`,e.simulation.startDistanceMin,800,8e3),startDistanceMax:Math.max(s(`cfg-start-min`,e.simulation.startDistanceMin,800,8e3),s(`cfg-start-max`,e.simulation.startDistanceMax,800,8e3))},ai:{...e.ai,arenaRadius:s(`cfg-arena-r`,e.ai.arenaRadius,1500,12e3),carrierStandoffRange:s(`cfg-cv-standoff`,e.ai.carrierStandoffRange,1800,6500)},damageRules:{...e.damageRules,crewCasualtyScale:s(`cfg-crew-sc`,e.damageRules.crewCasualtyScale,.1,3),floodRatePerM2:s(`cfg-flood-sc`,e.damageRules.floodRatePerM2,10,120),directMagazineDetonationChance:s(`cfg-det-ch`,e.damageRules.directMagazineDetonationChance,0,.5)},airOps:{airfieldLoadout:n,airfieldBombers:a,airfieldFighters:r},amphibious:{landingWaveIntervalSec:s(`cfg-wave-sec`,e.amphibious.landingWaveIntervalSec,5,60),captureSpeed:s(`cfg-cap-spd`,e.amphibious.captureSpeed,.2,4),defenderReserveUnits:Math.round(s(`cfg-def-res`,e.amphibious.defenderReserveUnits,0,60))},ships:{...e.ships}};this.hideModal(),t(o)}),this.modalEl.querySelector(`#cfg-reset-btn`)?.addEventListener(`click`,()=>{n()}),this.modalEl.querySelector(`#cfg-cancel-btn`)?.addEventListener(`click`,()=>{this.hideModal(),r()})}showMissionKillChoiceModal(e,t,n,r){let i=e===`teamA`?`红方舰队`:`蓝方舰队`,a=e===`teamA`?`#ff6b4a`:`#38bdf8`,o=t===`teamA`?`红方舰队`:`蓝方舰队`,s=n.filter(e=>!e.isSinking()).map(e=>e.config.nameCn).join(`、`);this.modalEl.innerHTML=`
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-title" style="color:${a}">
            ${i} 取得战术胜利 — 敌方丧失战斗力！
          </div>
          <div class="modal-subtitle">
            ${o} 已全部失去战斗力（耗时 ${tp(r)}），但以下舰船尚未彻底沉没：<strong>${s}</strong>
          </div>
          <div class="modal-actions" style="margin-top:20px">
            <button class="primary-restart" id="btn-continue-sink">🔥 继续演示直至彻底沉没</button>
            <button class="ctrl-btn" style="padding:10px 18px;font-size:14px" id="btn-mk-setup">⚙ 重新配置舰队</button>
            <button class="ctrl-btn" style="padding:10px 18px;font-size:14px" id="btn-mk-restart">🔄 重新开始</button>
          </div>
        </div>
      </div>
    `,this.modalEl.querySelector(`#btn-continue-sink`)?.addEventListener(`click`,()=>{this.hideModal(),this.callbacks.onContinueUntilSunk()}),this.modalEl.querySelector(`#btn-mk-setup`)?.addEventListener(`click`,()=>{this.callbacks.onOpenFleetSetup()}),this.modalEl.querySelector(`#btn-mk-restart`)?.addEventListener(`click`,()=>{this.callbacks.onRestart()})}showBattleEndModal(e,t,n,r){let i=e===`teamA`?`红方舰队`:`蓝方舰队`,a=e===`teamA`?`#ff6b4a`:`#38bdf8`,o=(e,t)=>e.reduce((e,n)=>e+t(n),0),s=t.filter(e=>e.isSinking()).length,c=n.filter(e=>e.isSinking()).length,l=[...t,...n].map(e=>{let t=e.isSinking()?e.sinkMode===`capsize`?`侧翻沉没`:e.sinkMode===`detonation`?`殉爆沉没`:`浮力耗尽沉没`:e.statusState===`mission_kill`?`丧失战斗力`:`存活作战`;return`
          <tr>
            <td style="color:${e.config.accentColor}">${e.config.fleet===`teamA`?`[红]`:`[蓝]`} ${e.config.nameCn}</td>
            <td>${t}</td>
            <td>${Math.round(e.damage.stability.reserveBuoyancyRatio*100)}% / ${Math.abs(e.damage.stability.listAngleDeg).toFixed(1)}°</td>
            <td>${e.stats.hits}/${e.stats.shotsFired} (核心${e.stats.citadels} 雷${e.stats.torpedoHits})</td>
          </tr>
        `}).join(``);this.modalEl.innerHTML=`
      <div class="modal-backdrop">
        <div class="modal-card" style="width:680px">
          <div class="modal-title" style="color:${a}">
            🏆 ${i} 彻底击沉敌方舰队获胜！
          </div>
          <div class="modal-subtitle">
            战损：红方沉没 ${s}/${t.length} · 蓝方沉没 ${c}/${n.length} · 耗时 ${tp(r)} · 击落舰载机 ${o([...t,...n],e=>e.stats.planesShotDown)} 架 · 锅炉爆炸 ${o([...t,...n],e=>e.stats.boilerExplosions)} 次
          </div>
          <table class="stats-table">
            <thead>
              <tr>
                <th>舰船</th>
                <th>最终状态</th>
                <th>浮力 / 横倾</th>
                <th>命中/发射 (核心/鱼雷)</th>
              </tr>
            </thead>
            <tbody>${l}</tbody>
          </table>
          <div class="modal-actions">
            <button class="primary-restart" id="modal-restart-btn">🔄 同编队重新演示</button>
            <button class="ctrl-btn" style="padding:10px 20px;font-size:14px" id="modal-setup-btn">⚙ 重新配置舰队</button>
          </div>
        </div>
      </div>
    `,this.modalEl.querySelector(`#modal-restart-btn`)?.addEventListener(`click`,()=>{this.callbacks.onRestart()}),this.modalEl.querySelector(`#modal-setup-btn`)?.addEventListener(`click`,()=>{this.callbacks.onOpenFleetSetup()})}hideModal(){this.modalEl.innerHTML=``}};new class{renderer;scene;camera;controls;ocean;terrain;effects;airWing;amphibious;sandbox;hud;battleConfig=Ku;defaultLoadedConfig=Ku;userConfigOverride=null;currentMapId=`open_ocean`;currentRoster={teamA:[`bismarck`,`prinz_eugen`],teamB:[`hood`,`fletcher`]};currentShipOverrides={};currentAirfieldOverrides={};teamA=[];teamB=[];allShips=[];shipById=new Map;focusedShipId=null;focusedUnitId=null;lastFocusedPos=new G;pointerDownClient={x:0,y:0,button:-1};commanderA=new hf(`teamA`);commanderB=new hf(`teamB`);tacticTextA=`战列线机动`;tacticTextB=`战列线机动`;projectiles=[];nextProjectileId=1;collisionCooldowns=new Map;logs=[];initialized=!1;inSetupScreen=!0;battleTime=0;timeScale=1;paused=!1;showRangeRings=!1;xrayMode=!1;cameraMode=`overview`;continueUntilSunkMode=!1;missionKillModalShown=!1;finalSunkTriggered=!1;finalModalDelay=0;finalModalShown=!1;winnerFleet=null;lastFrameMs=performance.now();hudUpdateAccum=0;cinematicAngle=0;raycaster=new ts;pointerNdc=new W;seaPlane=new ii(new G(0,1,0),-1.5);pointerScreen={x:0,y:0,inside:!1};constructor(){let e=document.getElementById(`canvas-container`),t=document.getElementById(`hud-root`);this.renderer=new Su({antialias:!0,powerPreference:`high-performance`}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)),this.renderer.setSize(window.innerWidth,window.innerHeight),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=2,this.renderer.toneMapping=4,this.renderer.toneMappingExposure=1.08,e.appendChild(this.renderer.domElement),this.scene=new Fn,this.camera=new Po(48,window.innerWidth/window.innerHeight,3,48e3),this.camera.position.set(0,680,2400),this.controls=new Nu(this.camera,this.renderer.domElement),this.controls.enableDamping=!0,this.controls.dampingFactor=.06,this.controls.maxPolarAngle=Math.PI*.485,this.controls.minDistance=60,this.controls.maxDistance=16e3,this.controls.addEventListener(`start`,()=>{this.cameraMode!==`free`&&(this.cameraMode=`free`,this.hud.setActiveCamera(`free`))}),this.ocean=new Vd(this.scene),this.terrain=new Hd(this.scene),this.effects=new Zf(this.scene),this.airWing=new Gf(this.scene,this.effects),this.amphibious=new qf(this.scene,this.terrain,this.effects),this.sandbox=new Xf(this.scene,this.terrain),this.hud=new np(t,{onCameraModeChange:e=>{this.cameraMode=e,this.hud.setActiveCamera(e),e!==`follow`&&this.hud.setFocusedUnitBanner(null)},onSelectFollowShip:e=>{this.focusedShipId=e,this.focusedUnitId=e,this.cameraMode=`follow`,this.hud.setActiveCamera(`follow`)},onSelectFollowUnit:e=>{this.focusedUnitId=e,this.shipById.has(e)&&(this.focusedShipId=e),this.cameraMode=`follow`,this.hud.setActiveCamera(`follow`)},onClearFollowUnit:()=>{this.focusedUnitId=null,this.cameraMode=`overview`,this.hud.setActiveCamera(`overview`),this.hud.setFocusedUnitBanner(null)},onOpenSandboxEditor:()=>{this.enterSandboxMode()},onSandboxBrushChanged:()=>{},onSandboxTemplate:e=>{this.sandbox.loadTemplate(e),this.refreshSandboxScene()},onSandboxPlay:e=>{this.exitSandboxMode(e)},onSandboxCancel:()=>{this.sandbox.setActive(!1),this.hud.hideSandboxPanel(),this.inSetupScreen=!1,this.startNewBattle(!0)},onSpeedChange:e=>{this.timeScale=e,this.hud.setActiveSpeed(e)},onTogglePause:()=>{this.paused=!this.paused,this.hud.setPaused(this.paused)},onToggleRangeRings:()=>{this.showRangeRings=!this.showRangeRings,this.hud.setRangeRings(this.showRangeRings);for(let e of this.allShips)e.setRangeRingsVisible(this.showRangeRings);this.showRangeRings||this.hud.hideRangeTooltip()},onToggleXRay:()=>{this.toggleXRay()},onOpenFleetSetup:()=>{this.inSetupScreen=!0,this.paused=!0,this.hud.setPaused(!0),this.openFleetSetupModal()},onOpenConfigModal:()=>{let e=this.inSetupScreen;this.inSetupScreen=!0,this.paused=!0,this.hud.setPaused(!0),this.hud.showConfigModal(this.battleConfig,t=>{this.userConfigOverride=t,this.battleConfig=t,e?this.openFleetSetupModal():(this.inSetupScreen=!1,this.startNewBattle())},()=>{this.userConfigOverride=null,this.battleConfig=this.defaultLoadedConfig,this.hud.showConfigModal(this.battleConfig,t=>{this.userConfigOverride=t,this.battleConfig=t,e?this.openFleetSetupModal():(this.inSetupScreen=!1,this.startNewBattle())},()=>{this.userConfigOverride=null,this.battleConfig=this.defaultLoadedConfig},()=>{e?this.openFleetSetupModal():(this.inSetupScreen=!1,this.paused=!1,this.hud.setPaused(!1))})},()=>{e?this.openFleetSetupModal():(this.inSetupScreen=!1,this.paused=!1,this.hud.setPaused(!1))})},onStartWithRoster:(e,t,n,r,i)=>{if(this.currentRoster=e,this.currentMapId=t,this.currentShipOverrides=r?{...r}:{},this.currentAirfieldOverrides=i?{...i}:{},n){let e=Math.max(800,Math.min(8e3,Math.round(n.min))),t=Math.max(e,Math.min(8e3,Math.round(n.max))),r=this.userConfigOverride??this.battleConfig,i={...r,simulation:{...r.simulation,startDistanceMin:e,startDistanceMax:t}};this.userConfigOverride=i,this.battleConfig=i}this.inSetupScreen=!1,this.startNewBattle()},onContinueUntilSunk:()=>{this.continueUntilSunkMode=!0,this.paused=!1,this.hud.setPaused(!1),this.addLog({time:this.battleTime,severity:`info`,text:`🔥 指令已确认：继续炮击失能敌舰，直至彻底沉没！`})},onRestart:()=>{this.inSetupScreen=!1,this.startNewBattle()}}),window.addEventListener(`resize`,()=>this.onResize()),this.renderer.domElement.addEventListener(`pointerdown`,e=>{this.pointerDownClient={x:e.clientX,y:e.clientY,button:e.button}}),this.renderer.domElement.addEventListener(`pointerup`,e=>{if(this.pointerDownClient.button===0&&e.button===0&&!(Math.hypot(e.clientX-this.pointerDownClient.x,e.clientY-this.pointerDownClient.y)>6)){if(this.sandbox.active){let t=this.raycastSeaOrTerrain(e.clientX,e.clientY);if(t){let e=this.sandbox.applyClick(t);this.refreshSandboxScene(e)}}else this.inSetupScreen||this.pick3DUnitAtScreen(e.clientX,e.clientY)}}),this.renderer.domElement.addEventListener(`pointermove`,e=>{if(this.pointerScreen.x=e.clientX,this.pointerScreen.y=e.clientY,this.pointerScreen.inside=!0,this.pointerNdc.x=e.clientX/window.innerWidth*2-1,this.pointerNdc.y=-(e.clientY/window.innerHeight)*2+1,this.sandbox.active){let t=this.raycastSeaOrTerrain(e.clientX,e.clientY);this.sandbox.updateCursor(t)}}),this.renderer.domElement.addEventListener(`pointerleave`,()=>{this.pointerScreen.inside=!1,this.hud.hideRangeTooltip()}),window.addEventListener(`keydown`,e=>{this.inSetupScreen||(e.key===`r`||e.key===`R`?this.startNewBattle():e.key===`x`||e.key===`X`?this.toggleXRay():e.key===`h`||e.key===`H`?this.hud.toggleUIHidden():e.key===` `&&(e.preventDefault(),this.paused=!this.paused,this.hud.setPaused(this.paused)))}),this.startNewBattle(!0).then(()=>{this.animate()})}openFleetSetupModal(){this.hud.showFleetSetupModal(this.currentRoster,this.battleConfig.simulation.maxShipsPerFleet,this.currentMapId,{min:this.battleConfig.simulation.startDistanceMin,max:this.battleConfig.simulation.startDistanceMax},this.battleConfig,this.currentShipOverrides,this.currentAirfieldOverrides)}toggleXRay(){this.xrayMode=!this.xrayMode,this.hud.setXRayActive(this.xrayMode);for(let e of this.allShips)e.setXRayMode(this.xrayMode);this.airWing.setXRayMode(this.xrayMode),this.amphibious.setXRayMode(this.xrayMode)}addLog=e=>{this.logs.push(e),this.logs.length>140&&this.logs.shift()};async startNewBattle(e=!1){this.defaultLoadedConfig=await Yu(),this.battleConfig=this.userConfigOverride??this.defaultLoadedConfig,sf(this.battleConfig.simulation.gravity);for(let e of this.allShips)this.scene.remove(e.model.root);for(let e of this.projectiles)this.scene.remove(e.mesh);this.teamA=[],this.teamB=[],this.allShips=[],this.shipById.clear(),this.projectiles.length=0,this.collisionCooldowns.clear(),this.effects.clear(),this.airWing.clear(),this.logs.length=0,this.hud.hideModal();let t=this.currentMapId===`sandbox`?this.sandbox.map:Bd(this.currentMapId);this.sandbox.setActive(!1),this.hud.hideSandboxPanel(),this.terrain.loadMap(t),this.amphibious.loadMap(t,this.battleConfig,this.currentAirfieldOverrides),this.battleTime=0,this.continueUntilSunkMode=!1,this.missionKillModalShown=!1,this.finalSunkTriggered=!1,this.finalModalDelay=0,this.finalModalShown=!1,this.winnerFleet=null,this.inSetupScreen=e,this.paused=e,this.hud.setPaused(this.paused);let n=Math.max(800,this.battleConfig.simulation.startDistanceMin),r=Math.max(n,this.battleConfig.simulation.startDistanceMax),i=n===r?n:n+Math.random()*(r-n),a=t.isAmphibious?0:Math.random()*Math.PI*2,o=Math.cos(a),s=Math.sin(a),c=-s,l=o,u=i*.5,d=Math.random()<.5?1:-1,f=this.terrain.getIslandObstacles(),p=Math.max(this.battleConfig.ai.arenaRadius,Math.round(i*.72+1500)),m=p===this.battleConfig.ai.arenaRadius?this.battleConfig:{...this.battleConfig,ai:{...this.battleConfig.ai,arenaRadius:p}},h={};if(t.fleetSpawns?.teamA&&t.fleetSpawns?.teamB){let e=t.fleetSpawns.teamA,n=t.fleetSpawns.teamB,r=(e.x+n.x)*.5,a=(e.z+n.z)*.5,o=n.x-e.x,s=n.z-e.z,c=Math.max(1,Math.hypot(o,s)),l=o/c,u=s/c,d=i*.5;h.teamA={x:r-l*d,z:a-u*d,heading:e.heading},h.teamB={x:r+l*d,z:a+u*d,heading:n.heading}}else if(t.fleetSpawns?.teamA){let e=t.fleetSpawns.teamA,n=Math.max(1,Math.hypot(e.x,e.z)),r=Math.max(1200,i*.65);h.teamA={x:e.x/n*r,z:e.z/n*r,heading:e.heading}}else t.fleetSpawns?.teamB&&(h.teamB={...t.fleetSpawns.teamB});let g=(e,t)=>{let n=e,r=t;for(let e of f){let t=n-e.x,i=r-e.z,a=Math.hypot(t,i),o=e.radius+320;if(a<o){let s=a>1?Math.atan2(i,t):Math.PI;n=e.x+Math.cos(s)*o,r=e.z+Math.sin(s)*o}}return[n,r]};this.commanderA=new hf(`teamA`,m.ai),this.commanderB=new hf(`teamB`,m.ai);let _=e=>pd.find(t=>t.classId===e)?.category??`BB`,v=(e,t,n)=>{let r=[],i=t.map((e,t)=>({cid:e,rosterIdx:t})).sort((e,t)=>{let n=e=>{let t=_(e);return t===`BB`||t===`BC`?0:t===`CA`||t===`CL`?1:t===`CV`?2:3};return n(e.cid)-n(t.cid)}),a=h[e],f=a?a.heading:Math.atan2(c*d,l*d)+n*.14,p=Math.sin(f),v=Math.cos(f),y=v,b=-p,x=0,S=0,C=0,w=i.some(e=>_(e.cid)!==`CV`),T=i.every(e=>{let t=_(e.cid);return t===`DD`||t===`TB`});return i.forEach(({cid:t,rosterIdx:i},c)=>{let l=`${e}:${i}:${t}`,d=this.currentShipOverrides[l],h=Ld(t,e,c,m,d),_=new mf(h,m),E=h.category===`DD`||h.category===`TB`,D=h.category===`CV`,O,k,A=a?a.x:n*o*u,j=a?a.z:n*s*u;if(D&&w){let e=S*420+120,t=n*o,r=n*s;if(a){let e=Math.hypot(a.x,a.z);e>1&&(t=a.x/e,r=a.z/e)}O=A+t*650-p*e,k=j+r*650-v*e,S++}else if(!E||T){let e=x*365;O=A-p*e,k=j-v*e,x++}else{let e=-n,t=(C-.5)*280;O=A+y*e*240-p*t,k=j+b*e*240-v*t,C++}let[ee,M]=g(O,k);_.setInitialTransform(ee,M,f),_.setRangeRingsVisible(this.showRangeRings),_.setXRayMode(this.xrayMode),this.scene.add(_.model.root),r.push(_),this.allShips.push(_),this.shipById.set(h.id,_)}),r};this.teamA=v(`teamA`,this.currentRoster.teamA,-1),this.teamB=v(`teamB`,this.currentRoster.teamB,1),this.focusedShipId=this.teamA[0]?.config.id??this.teamB[0]?.config.id??null,this.focusedUnitId=this.focusedShipId,this.hud.setFocusedUnitBanner(null),this.addLog({time:0,severity:`info`,text:t.id===`midway`?`✈ 【中途岛海战 (1942)】打响！红方 ${this.teamA.length} 艘(+中途岛东岛机场) vs 蓝方 ${this.teamB.length} 艘，初始交战距离 ${Math.round(i)} m，双方航母大编队升空决战！`:t.isAmphibious?`🏝 【${t.name}】两栖登陆战役打响！红方舰队 ${this.teamA.length} 艘发起抢滩登陆（设定初始交战距离 ${Math.round(i)} m）！`:`⚔ 舰队遭遇战打响！红方 ${this.teamA.length} 艘 vs 蓝方 ${this.teamB.length} 艘，初始交战距离 ${Math.round(i)} m。`});let{mid:y,span:b}=this.computeFleetBounds(),x=this.computeOverviewDistance(b);this.controls.target.copy(y),this.camera.position.copy(y).add(new G(c*x.dist,x.height,l*x.dist)),this.camera.lookAt(y),this.cameraMode=`overview`,this.hud.setActiveCamera(`overview`),this.hud.update(this.teamA,this.teamB,this.focusedShipId,0,this.logs,this.continueUntilSunkMode,this.tacticTextA,this.tacticTextB,this.amphibious.getSummary()),this.initialized=!0,e&&this.openFleetSetupModal()}pickTargetFor(e){let t=e.config.fleet===`teamA`?this.teamB:this.teamA,n=e.config.category===`CV`,r=null,i=1/0;for(let a of t){if(a.isSinking())continue;let t=e.position.distanceTo(a.position),o=a.statusState===`mission_kill`?180:0,s=0;n&&(a.config.category===`CV`?s=-1650:(a.config.category===`BB`||a.config.category===`BC`)&&(s=-550));let c=t+o+s;c<i&&(i=c,r=a)}return r}stepSimulation(e){this.battleTime+=e;let t=(e,t,n)=>this.ocean.getWaveHeight(e,t,n),n=e=>{this.addLog({time:this.battleTime,severity:`info`,text:`⚓ ${e} 战列线成功抢占 T 字有利阵位，全舰舷侧齐射压制敌方先导舰！`})},r=this.commanderA.computeOrders(e,this.battleTime,this.teamA,this.teamB,n),i=this.commanderB.computeOrders(e,this.battleTime,this.teamB,this.teamA,n);this.tacticTextA=r.tacticSummary,this.tacticTextB=i.tacticSummary;let a=this.allShips.filter(e=>!e.isSinking()).map(e=>({id:e.config.id,position:e.position,velocity:e.velocity,length:e.config.length,isDisabled:e.statusState===`mission_kill`})),o=this.terrain.getIslandObstacles(),s=this.amphibious.getCoastalThreatInfo(`teamA`),c=this.amphibious.getCoastalThreatInfo(`teamB`);for(let n of this.allShips){let l=this.pickTargetFor(n),u=n.getMainGunCapability(),d=this.amphibious.getNearestEnemyGroundTarget(n.config.fleet,n.position,u.maxRange>0?u.maxRange:void 0),f=n.config.fleet===`teamA`?s:c,p=n.config.fleet===`teamA`?r.orders.get(n.config.id):i.orders.get(n.config.id),m=this.airWing.getActiveCountForCarrier(n.config.id),h=n.update(e,this.battleTime,l,a,p,t,this.addLog,m,o,d,f);if(n.config.airWing){if(l||d){let t=this.airWing.getActiveStrikeCountForCarrier(n.config.id),r=n.tryLaunchAirWave(e,l??(d?{position:d.position,isSinking:()=>!1}:null),t);r&&this.airWing.launchSquadron(n,l,l?r.role:`dive_bomber`,r.count,this.battleTime,this.addLog,l?null:d?.position??null)}let t=this.airWing.getActiveFightersForCarrier(n.config.id),r=n.tryLaunchFighterCAP(e,t);r>0&&this.airWing.launchSquadron(n,null,`fighter`,r,this.battleTime,this.addLog)}for(let e of h.firedShells)this.spawnProjectile(n,e.muzzlePos,e.velocity,e.turret.spec);if(h.boilerExplosionPos&&this.effects.spawnBoilerExplosion(h.boilerExplosionPos),h.detonationPos&&this.effects.spawnMagazineDetonation(h.detonationPos,n.config.length),h.emitSinkingFx&&this.effects.spawnSinkingFX(n.position,n.config.beam),n.consumeWakeInterval(e)){let e=new G(0,0,-n.config.length*.45).applyMatrix4(n.model.root.matrixWorld);this.effects.spawnWake(e,n.config.beam)}if(n.consumeSmokeInterval(e)){if(!n.isSinking())for(let e of n.model.funnelTips){let t=e.clone().applyMatrix4(n.model.hullGroup.matrixWorld);this.effects.spawnFunnelSmoke(t,n.velocity)}for(let e of n.damage.compartments)if(e.fireIntensity>.08){let t=new G(e.center.x,Math.max(n.config.freeboard+1.2,e.localBox.maxY),e.center.z).applyMatrix4(n.model.hullGroup.matrixWorld);this.effects.spawnFirePlume(t)}}}for(let[t,n]of this.collisionCooldowns.entries())n-e<=0?this.collisionCooldowns.delete(t):this.collisionCooldowns.set(t,n-e);for(let e=0;e<this.allShips.length;e++){let t=this.allShips[e];if(!t.isSinking())for(let n=e+1;n<this.allShips.length;n++){let e=this.allShips[n];if(e.isSinking())continue;let r=e.position.x-t.position.x,i=e.position.z-t.position.z,a=Math.hypot(r,i),o=(t.config.beam+e.config.beam)*.95+14;if(a>.1&&a<o){let n=`${t.config.id}|${e.config.id}`,s=new G((t.position.x+e.position.x)*.5,2.5,(t.position.z+e.position.z)*.5),c=t.velocity.distanceTo(e.velocity);!this.collisionCooldowns.has(n)&&c>2.5&&(this.collisionCooldowns.set(n,4),t.applyCollisionImpact(e,s,c,this.battleTime,this.addLog),e.applyCollisionImpact(t,s,c,this.battleTime,this.addLog),this.effects.spawnCollisionImpact(s,c/16));let l=t.config.displacementTons+e.config.displacementTons,u=e.config.displacementTons/l,d=t.config.displacementTons/l,f=o-a,p=r/a,m=i/a;t.position.x-=p*f*u,t.position.z-=m*f*u,e.position.x+=p*f*d,e.position.z+=m*f*d,t.model.root.position.x=t.position.x,t.model.root.position.z=t.position.z,e.model.root.position.x=e.position.x,e.model.root.position.z=e.position.z}}}let l=this.amphibious.update(e,this.battleTime,this.teamA,this.teamB,this.addLog,(e,t,n)=>this.airWing.getNearestEnemyAircraft(e,t,n));for(let e of l.shoreShells)this.spawnRawProjectile(`shore`,e.fleet,e.muzzlePos,e.velocity,e.spec);for(let e of l.aaFires)this.airWing.fireLandAAShell(e.fleet,e.label,e.origin,e.targetPos,e.targetVel);for(let e of l.airLaunches)this.airWing.launchFromAirfield(e.fleet,e.label,e.position,e.heading,e.role,e.count,e.target,this.battleTime,this.addLog,e.modelId);let u=this.airWing.update(e,this.battleTime,this.allShips,t,this.addLog,this.battleConfig.simulation.aaRange);for(let e of u)e.carrier?(this.spawnProjectile(e.carrier,e.position,e.velocity,e.spec),e.carrier.stats.shotsFired++,e.spec.shellType===`TORP`?e.carrier.stats.torpedoesFired++:e.carrier.stats.mainShots++):this.spawnRawProjectile(`airfield`,e.fleet,e.position,e.velocity,e.spec);for(let t=this.projectiles.length-1;t>=0;t--){let n=this.projectiles[t];uf(n,e),n.isTorpedo&&(n.wakeAccum+=e,n.wakeAccum>=.09&&(n.wakeAccum=0,this.effects.spawnTorpedoWake(n.position)));let r=this.shipById.get(n.ownerId),i=n.ownerFleet===`teamA`?this.teamB:this.teamA,a=!1;for(let e of i){if(e.isSinking())continue;let t=r??{config:{id:n.ownerId,fleet:n.ownerFleet,nameCn:n.spec.label},stats:{hits:0,citadels:0,penetrations:0,overpens:0,ricochets:0,torpedoHits:0,firesStarted:0,breachesCaused:0}},i=e.checkProjectileHit(n,this.battleTime,t,this.addLog);if(i&&i.hit){i.outcome===`detonation`?this.effects.spawnMagazineDetonation(i.worldPoint,e.config.length):this.effects.spawnHitExplosion(i.worldPoint,i.outcome,n.spec.caliberMm),n.alive=!1,a=!0;break}}if(!a&&this.amphibious.checkProjectileImpact(n,this.battleTime,this.addLog)&&(n.alive=!1,a=!0),!a&&!n.isTorpedo){let e=this.ocean.getWaveHeight(n.position.x,n.position.z,this.battleTime);n.position.y<=e&&(this.effects.spawnWaterSplash(new G(n.position.x,e,n.position.z),n.spec.caliberMm),n.alive=!1)}n.alive||(this.scene.remove(n.mesh),this.projectiles.splice(t,1))}this.effects.update(e);let d=this.amphibious.getSummary(),f=this.teamA.length>0&&this.teamA.every(e=>e.isSinking()),p=this.teamB.every(e=>e.isSinking()),m=d.enabled?p&&d.islandConquered:this.teamB.length>0&&p;if(!this.finalSunkTriggered&&(f||m)&&(this.finalSunkTriggered=!0,this.winnerFleet=f?`teamB`:`teamA`,d.enabled&&m&&this.addLog({time:this.battleTime,fleet:`teamA`,severity:`sink`,text:`🚩 两栖夺岛大捷！岛上全部战略据点已成功占领，战役胜利！`}),this.finalModalDelay=this.battleConfig.simulation.endModalDelaySec),this.finalSunkTriggered&&!this.finalModalShown)this.finalModalDelay-=e,this.finalModalDelay<=0&&(this.finalModalShown=!0,this.hud.showBattleEndModal(this.winnerFleet,this.teamA,this.teamB,this.battleTime));else if(!this.continueUntilSunkMode&&!this.missionKillModalShown){let e=this.teamA.length>0&&this.teamA.every(e=>e.isOutOfAction()),t=!d.enabled&&this.teamB.length>0&&this.teamB.every(e=>e.isOutOfAction());if(e||t){this.missionKillModalShown=!0,this.paused=!0,this.hud.setPaused(!0);let t=e?`teamB`:`teamA`,n=e?`teamA`:`teamB`,r=n===`teamA`?this.teamA:this.teamB;this.hud.showMissionKillChoiceModal(t,n,r,this.battleTime)}}}spawnRawProjectile(e,t,n,r,i){let a=i.shellType===`TORP`,o=this.effects.createShellMesh(i),s=a?new G(n.x,-.6,n.z):n.clone();o.position.copy(s),this.projectiles.push({id:this.nextProjectileId++,ownerId:e,ownerFleet:t,spec:i,isTorpedo:a,position:s,prevPosition:s.clone(),velocity:r.clone(),initialSpeed:r.length(),distanceTraveled:0,age:0,maxAge:a?38:22,alive:!0,mesh:o,wakeAccum:0})}spawnProjectile(e,t,n,r){let i=r.shellType===`TORP`,a=this.effects.createShellMesh(r),o=i?new G(t.x,-.6,t.z):t.clone();if(a.position.copy(o),!i){let e=n.clone().normalize();this.effects.spawnMuzzleFlash(t,e,r.caliberMm)}this.projectiles.push({id:this.nextProjectileId++,ownerId:e.config.id,ownerFleet:e.config.fleet,spec:r,isTorpedo:i,position:o,prevPosition:o.clone(),velocity:n.clone(),initialSpeed:n.length(),distanceTraveled:0,age:0,maxAge:i?38:20,alive:!0,mesh:a,wakeAccum:0})}computeFleetBounds(){let e=this.allShips.filter(e=>!e.isSinking()),t=(e.length>0?e:this.allShips).map(e=>e.position);for(let e of this.terrain.getIslandObstacles())t.push(new G(e.x,0,e.z));let n=new G;for(let e of t)n.add(e);n.divideScalar(Math.max(1,t.length));let r=600;for(let e=0;e<t.length;e++)for(let n=e+1;n<t.length;n++)r=Math.max(r,t[e].distanceTo(t[n]));return{mid:n,span:r}}computeOverviewDistance(e){let t=U.degToRad(this.camera.fov),n=2*Math.atan(Math.tan(t/2)*this.camera.aspect),r=(e+540)*.5,i=Math.max(720,r/(Math.tan(n/2)*.78));return{dist:i,height:Math.max(260,i*.36)}}updateCamera(e){let{mid:t,span:n}=this.computeFleetBounds();if(this.ocean.update(this.battleTime,t),this.cameraMode===`free`){this.controls.update();return}let r=Math.min(1,e*2.8);if(this.cameraMode===`overview`){let e=this.teamA[0]?.position??new G(-400,0,0),i=this.teamB[0]?.position??new G(400,0,0),a=new G().subVectors(i,e);a.lengthSq()<1&&a.set(1,0,0),a.normalize();let o=new G(-a.z,0,a.x),{dist:s,height:c}=this.computeOverviewDistance(n),l=t.clone().addScaledVector(o,s).add(new G(0,c,0));this.controls.target.lerp(t,r),this.camera.position.lerp(l,r*.7),this.camera.lookAt(this.controls.target)}else if(this.cameraMode===`cinematic`){this.cinematicAngle+=e*.14;let i=Math.max(540,n*.72),a=new G(t.x+Math.cos(this.cinematicAngle)*i,160+Math.sin(this.cinematicAngle*.7)*65,t.z+Math.sin(this.cinematicAngle)*i);this.controls.target.lerp(t,r),this.camera.position.lerp(a,r*.65),this.camera.lookAt(this.controls.target)}else if(this.cameraMode===`follow`){let e=this.focusedUnitId??this.focusedShipId,t=e?this.shipById.get(e):void 0;if(t){let e=this.pickTargetFor(t),n=e?new G().subVectors(e.position,t.position).normalize():new G(Math.sin(t.heading),0,Math.cos(t.heading)),i=Math.max(110,t.config.length*1.05),a=Math.max(42,t.config.length*.34),o=t.position.clone().addScaledVector(n,-i).add(new G(0,a,0)),s=e?t.position.clone().lerp(e.position,.25):t.position.clone();s.y=t.config.freeboard*1.2,this.lastFocusedPos.copy(t.position),this.controls.target.lerp(s,r*1.4),this.camera.position.lerp(o,r*1.2),this.camera.lookAt(this.controls.target),this.hud.setFocusedUnitBanner({id:t.config.id,kind:`ship`,label:`${t.config.nameCn} (${t.config.categoryCn})`,sublabel:`${t.getSpeedKnots().toFixed(1)} kt · ${t.tacticalState}`,fleet:t.config.fleet,position:t.position,heading:t.heading,followDist:i,followHeight:a})}else{let t=this.getAllSelectableUnits(),n=e?t.find(t=>t.id===e):void 0;if(n){this.lastFocusedPos.copy(n.position);let e=new G(Math.sin(n.heading),0,Math.cos(n.heading)),t=n.position.clone().addScaledVector(e,-n.followDist).add(new G(0,n.followHeight,0)),i=n.position.clone().add(new G(0,n.kind===`aircraft`?0:4,0));this.controls.target.lerp(i,r*2.2),this.camera.position.lerp(t,r*1.8),this.camera.lookAt(this.controls.target),this.hud.setFocusedUnitBanner(n)}else this.controls.target.lerp(this.lastFocusedPos,r),this.camera.lookAt(this.controls.target),this.hud.setFocusedUnitBanner(null)}}}animate=()=>{if(requestAnimationFrame(this.animate),!this.initialized)return;let e=performance.now(),t=Math.min((e-this.lastFrameMs)/1e3,.08);if(this.lastFrameMs=e,!this.paused){let e=t*this.timeScale;for(;e>1e-4;){let t=Math.min(e,.04);this.stepSimulation(t),e-=t}}this.updateCamera(t),this.updateRangeRingHover(),this.renderer.render(this.scene,this.camera),this.hudUpdateAccum+=t,this.hudUpdateAccum>=.12&&(this.hudUpdateAccum=0,this.hud.update(this.teamA,this.teamB,this.focusedUnitId??this.focusedShipId,this.battleTime,this.logs,this.continueUntilSunkMode,this.tacticTextA,this.tacticTextB,this.amphibious.getSummary(),this.getAllSelectableUnits()))};getAllSelectableUnits(){let e=[];for(let t of this.allShips)t.isSinking()||e.push({id:t.config.id,kind:`ship`,label:`${t.config.nameCn} (${t.config.categoryCn})`,sublabel:`${t.getSpeedKnots().toFixed(1)} kt · 浮力 ${Math.round(t.damage.stability.reserveBuoyancyRatio*100)}%`,fleet:t.config.fleet,position:t.position.clone(),heading:t.heading,followDist:Math.max(110,t.config.length*1.05),followHeight:Math.max(42,t.config.length*.34)});return e.push(...this.airWing.getSelectableUnits()),e.push(...this.amphibious.getSelectableUnits()),e}raycastSeaOrTerrain(e,t){let n=new W(e/window.innerWidth*2-1,-(t/window.innerHeight)*2+1);this.raycaster.setFromCamera(n,this.camera);let r=new G;if(!this.raycaster.ray.intersectPlane(this.seaPlane,r))return null;let i=this.terrain.getTerrainHeight(r.x,r.z);return i>0&&(r.y=i),r}pick3DUnitAtScreen(e,t){let n=this.getAllSelectableUnits(),r=null,i=40,a=new G;for(let o of n){if(a.copy(o.position).project(this.camera),a.z<-1||a.z>1)continue;let n=(a.x*.5+.5)*window.innerWidth,s=(-a.y*.5+.5)*window.innerHeight,c=Math.hypot(n-e,s-t);c<i&&(i=c,r=o)}r&&(this.focusedUnitId=r.id,r.kind===`ship`&&(this.focusedShipId=r.id),this.cameraMode=`follow`,this.hud.setActiveCamera(`follow`),this.hud.setFocusedUnitBanner(r))}enterSandboxMode(){this.hud.hideModal(),this.inSetupScreen=!0,this.paused=!0,this.hud.setPaused(!0);for(let e of this.allShips)this.scene.remove(e.model.root);for(let e of this.projectiles)this.scene.remove(e.mesh);this.teamA=[],this.teamB=[],this.allShips=[],this.shipById.clear(),this.projectiles.length=0,this.effects.clear(),this.airWing.clear(),this.sandbox.setActive(!0),this.refreshSandboxScene(`🛠 沙盒地图编辑器已就绪：左键点击海面/岛屿放置，右键或拖拽旋转视角`),this.cameraMode=`free`,this.hud.setActiveCamera(`free`),this.controls.target.set(450,0,0),this.camera.position.set(-1400,2200,2600),this.controls.update()}refreshSandboxScene(e){this.terrain.loadMap(this.sandbox.map),this.amphibious.loadMap(this.sandbox.map,this.battleConfig),this.sandbox.rebuildSpawnMarkers(),this.hud.showSandboxPanel(this.sandbox.brush,this.sandbox.getStatsSummary(),e)}exitSandboxMode(e){this.sandbox.saveMap(),this.sandbox.setActive(!1),this.hud.hideSandboxPanel(),this.currentMapId=`sandbox`,this.inSetupScreen=e,this.startNewBattle(e)}updateRangeRingHover(){if(!this.showRangeRings||!this.pointerScreen.inside||this.inSetupScreen){this.hud.hideRangeTooltip();return}this.raycaster.setFromCamera(this.pointerNdc,this.camera);let e=new G;if(!this.raycaster.ray.intersectPlane(this.seaPlane,e)){this.hud.hideRangeTooltip();return}let t=Math.max(48,this.camera.position.y*.065),n=null;for(let r of this.allShips){if(r.isSinking())continue;let i=Math.hypot(e.x-r.position.x,e.z-r.position.z);r.model.rangeRings.forEach((e,a)=>{let o=e.line.material;o.opacity=e.baseOpacity;let s=Math.abs(i-e.radius);s<=t&&(!n||s<n.diff)&&(n={ship:r,ringIdx:a,diff:s})})}if(n){let{ship:e,ringIdx:t}=n,r=e.model.rangeRings[t];r.line.material.opacity=.98,this.hud.showRangeTooltip(this.pointerScreen.x,this.pointerScreen.y,e,r.weaponLabel,r.detail)}else this.hud.hideRangeTooltip()}onResize(){this.camera.aspect=window.innerWidth/window.innerHeight,this.camera.updateProjectionMatrix(),this.renderer.setSize(window.innerWidth,window.innerHeight)}};