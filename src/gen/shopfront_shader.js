// ---------- street fronts: where the picture ends and the real front begins ----------
// SFU.d = distance from the camera in metres. Nearer than that the picture (material zfront) is cut away and the model of gen/shopfronts.js stands there;
// both shaders test the same distance in the wall plane, so there is no gap and no overlap. SFU.n = how strongly rooms glow (day, dusk, night).
const SFU={d:{value:0},n:{value:.4}};
const sfPicture=m=>{m.onBeforeCompile=sh=>{sh.uniforms.sfD=SFU.d;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSF;').replace('#include <project_vertex>','#include <project_vertex>\nvSF=transformed;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSF;uniform float sfD;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(distance(vSF,cameraPosition)<sfD)discard;')};m.customProgramCacheKey=()=>'sfpicture';return m};
