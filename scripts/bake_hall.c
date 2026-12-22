// Light baker for the 2F station hall. Called by scripts/bake_hall.mjs; reads a scene file, writes raw RGB8 (sqrt(v/4) per channel).
// r = lamps, g = daylight, b = coves. Direct light: importance-sampled emitters; then two bounces of cosine-weighted gathering.
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef struct{float x,y,z;}V;
static V v3(float x,float y,float z){V r={x,y,z};return r;}
static V add(V a,V b){return v3(a.x+b.x,a.y+b.y,a.z+b.z);}static V sub(V a,V b){return v3(a.x-b.x,a.y-b.y,a.z-b.z);}static V mul(V a,float s){return v3(a.x*s,a.y*s,a.z*s);}
static float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static V cross(V a,V b){return v3(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}static V norm(V a){float l=sqrtf(dot(a,a));return l>1e-12f?mul(a,1/l):v3(0,1,0);}
typedef struct{int x,y,w,h;float alb;V p[4];V n;}Quad;// n: geometric normal
typedef struct{V a,e1,e2;int q,k;float u0,v0,du,dv;}Tri;// piece of a quad; q<0: emitter or plain blocker; k: which half of the quad
typedef struct{V c,u,v,n;float area,L;int g;}Em;
typedef struct{V lo,hi;int l,r,n;}Node;
static int W,H,NQ,NE,NB;static Quad*Q;static Tri*T;static int NT;static Em*E;static Node*N;static int nn;static float*A[3],*B[3],*D[3];static uint8_t*bad;
static V mn(V a,V b){return v3(fminf(a.x,b.x),fminf(a.y,b.y),fminf(a.z,b.z));}static V mx(V a,V b){return v3(fmaxf(a.x,b.x),fmaxf(a.y,b.y),fmaxf(a.z,b.z));}
static float cenA(const Tri*t,int ax){V c=add(t->a,mul(add(t->e1,t->e2),1/3.f));return ax==0?c.x:ax==1?c.y:c.z;}static float area(V lo,V hi){V d=sub(hi,lo);return d.x*d.y+d.y*d.z+d.z*d.x;}
static int build(int s,int e){int id=nn++;V lo=v3(1e9,1e9,1e9),hi=v3(-1e9,-1e9,-1e9);for(int i=s;i<e;i++){V a=T[i].a,b=add(a,T[i].e1),c=add(a,T[i].e2);lo=mn(lo,mn(a,mn(b,c)));hi=mx(hi,mx(a,mx(b,c)));}
 N[id].lo=lo;N[id].hi=hi;if(e-s<=4){N[id].l=s;N[id].n=e-s;return id;}// binned surface-area split
 float bc=1e30f,bs=0;int ba=-1;for(int x=0;x<3;x++){float a=1e9,b=-1e9;for(int i=s;i<e;i++){float v=cenA(T+i,x);a=fminf(a,v);b=fmaxf(b,v);}if(b-a<1e-5f)continue;V L[16],G[16];int C[16]={0};for(int k=0;k<16;k++){L[k]=v3(1e9,1e9,1e9);G[k]=v3(-1e9,-1e9,-1e9);}
  for(int i=s;i<e;i++){int k=(int)((cenA(T+i,x)-a)/(b-a)*15.99f);V p=T[i].a,q=add(p,T[i].e1),r=add(p,T[i].e2);L[k]=mn(L[k],mn(p,mn(q,r)));G[k]=mx(G[k],mx(p,mx(q,r)));C[k]++;}
  for(int k=1;k<16;k++){V l0=v3(1e9,1e9,1e9),h0=v3(-1e9,-1e9,-1e9),l1=l0,h1=h0;int n0=0,n1=0;for(int z=0;z<16;z++)if(C[z]){if(z<k){l0=mn(l0,L[z]);h0=mx(h0,G[z]);n0+=C[z];}else{l1=mn(l1,L[z]);h1=mx(h1,G[z]);n1+=C[z];}}if(!n0||!n1)continue;float co=area(l0,h0)*n0+area(l1,h1)*n1;if(co<bc){bc=co;ba=x;bs=a+(b-a)*k/15.99f;}}}
 int m=s;if(ba>=0)for(int i=s;i<e;i++)if(cenA(T+i,ba)<bs){Tri t=T[i];T[i]=T[m];T[m++]=t;}if(m==s||m==e)m=(s+e)/2;N[id].n=0;int l=build(s,m);int r=build(m,e);N[id].l=l;N[id].r=r;return id;}
static int hit(V o,V d,float tmax,int any,float*tt,float*uu,float*vv){V iv=v3(1/d.x,1/d.y,1/d.z);int st[64],sp=0,best=-1;st[sp++]=0;while(sp){Node*n=N+st[--sp];float x0=(n->lo.x-o.x)*iv.x,x1=(n->hi.x-o.x)*iv.x,y0=(n->lo.y-o.y)*iv.y,y1=(n->hi.y-o.y)*iv.y,z0=(n->lo.z-o.z)*iv.z,z1=(n->hi.z-o.z)*iv.z;
  float a=fmaxf(fmaxf(fminf(x0,x1),fminf(y0,y1)),fminf(z0,z1)),b=fminf(fminf(fmaxf(x0,x1),fmaxf(y0,y1)),fmaxf(z0,z1));if(b<fmaxf(a,0)||a>tmax)continue;if(!n->n){Node*x=N+n->l,*y=N+n->r;float dl=(x->lo.x+x->hi.x-y->lo.x-y->hi.x)*d.x+(x->lo.y+x->hi.y-y->lo.y-y->hi.y)*d.y+(x->lo.z+x->hi.z-y->lo.z-y->hi.z)*d.z;if(dl<0){st[sp++]=n->r;st[sp++]=n->l;}else{st[sp++]=n->l;st[sp++]=n->r;}continue;}
  for(int i=n->l;i<n->l+n->n;i++){Tri*t=T+i;V p=cross(d,t->e2);float det=dot(t->e1,p);if(fabsf(det)<1e-10f)continue;float f=1/det;V s=sub(o,t->a);float u=f*dot(s,p);if(u<0||u>1)continue;V q=cross(s,t->e1);float v=f*dot(d,q);if(v<0||u+v>1)continue;float r=f*dot(t->e2,q);if(r>1e-4f&&r<tmax){if(any)return i;tmax=r;best=i;*tt=r;*uu=u;*vv=v;}}}return best;}
static float rnd(uint32_t*s){*s^=*s<<13;*s^=*s>>17;*s^=*s<<5;return(*s>>8)/16777216.f;}
static void basis(V n,V*t,V*b){*t=norm(fabsf(n.x)>.5f?cross(n,v3(0,1,0)):cross(n,v3(1,0,0)));*b=cross(n,*t);}
static V at(Quad*q,float u,float v){V a=add(mul(q->p[0],1-u),mul(q->p[1],u)),b=add(mul(q->p[3],1-u),mul(q->p[2],u));return add(mul(a,1-v),mul(b,v));}
static V texelPos(Quad*q,int i,int j){float u=(float)i/(q->w-1),v=(float)j/(q->h-1);u=.03f/q->w+u*(1-.06f/q->w);v=.03f/q->h+v*(1-.06f/q->h);V p=at(q,u,v),c=at(q,.5f,.5f),d=sub(c,p);float l=sqrtf(dot(d,d));if(l>1e-6f)p=add(p,mul(d,fminf(.02f,l*.3f)/l));return add(p,mul(q->n,.004f));}
static void look(float**S,Tri*t,float u,float v,float*o){Quad*q=Q+t->q;float x,y;if(!t->k){x=u+v;y=v;}else{x=u;y=u+v;}x=t->u0+x*t->du;y=t->v0+y*t->dv;int i=q->x+(int)(x*(q->w-1)+.5f),j=q->y+(int)(y*(q->h-1)+.5f);for(int g=0;g<3;g++)o[g]=S[g][j*W+i]*q->alb;}
static void smooth(float**S){for(int p=0;p<2;p++)
#pragma omp parallel for schedule(dynamic,32)
 for(int k=0;k<NQ;k++){Quad*q=Q+k;float*t=malloc(sizeof(float)*q->w*q->h);for(int g=0;g<3;g++){for(int j=0;j<q->h;j++)for(int i=0;i<q->w;i++){float s=0,w=0;for(int b=-1;b<=1;b++)for(int a=-1;a<=1;a++){int x=i+a,y=j+b;if(x<0||y<0||x>=q->w||y>=q->h)continue;int id=(q->y+y)*W+q->x+x;if(bad[id])continue;float f=(a?1:2)*(b?1:2);s+=S[g][id]*f;w+=f;}t[j*q->w+i]=w?s/w:-1;}
  for(int j=0;j<q->h;j++)for(int i=0;i<q->w;i++)if(t[j*q->w+i]>=0)S[g][(q->y+j)*W+q->x+i]=t[j*q->w+i];}free(t);}}
int main(int c,char**a){FILE*f=fopen(a[1],"rb");int hd[5];if(fread(hd,4,5,f)!=5)return 1;W=hd[0];H=hd[1];NQ=hd[2];NE=hd[3];NB=hd[4];Q=calloc(NQ,sizeof(Quad));E=calloc(NE+1,sizeof(Em));int cap=4*(NQ+NB)+64;T=calloc(cap,sizeof(Tri));float b[17];
 for(int i=0;i<NQ+NB;i++){if(fread(b,4,17,f)!=17)return 1;V p[4];for(int k=0;k<4;k++)p[k]=v3(b[5+k*3],b[6+k*3],b[7+k*3]);if(i<NQ){Quad*q=Q+i;q->x=b[0];q->y=b[1];q->w=b[2];q->h=b[3];q->alb=b[4];memcpy(q->p,p,sizeof p);V n=cross(sub(p[1],p[0]),sub(p[3],p[0]));if(dot(n,n)<1e-12f)n=cross(sub(p[2],p[1]),sub(p[3],p[2]));q->n=norm(n);}
  Quad tq;memcpy(tq.p,p,sizeof p);V lu=sub(p[1],p[0]),lv=sub(p[3],p[0]);int nu=(int)ceilf(sqrtf(dot(lu,lu))/3),nv=(int)ceilf(sqrtf(dot(lv,lv))/3);if(nu<1)nu=1;if(nv<1)nv=1;if(NT+2*nu*nv>cap)T=realloc(T,sizeof(Tri)*(cap=2*cap+2*nu*nv));
  for(int y=0;y<nv;y++)for(int x=0;x<nu;x++){float a0=(float)x/nu,a1=(x+1.f)/nu,b0=(float)y/nv,b1=(y+1.f)/nv;V A0=at(&tq,a0,b0),B0=at(&tq,a1,b0),C0=at(&tq,a1,b1),D0=at(&tq,a0,b1);int id=i<NQ?i:-1;Tri t={A0,sub(B0,A0),sub(C0,A0),id,0,a0,b0,a1-a0,b1-b0},r={A0,sub(C0,A0),sub(D0,A0),id,1,a0,b0,a1-a0,b1-b0};T[NT++]=t;T[NT++]=r;}}
 for(int i=0;i<NE;i++){if(fread(b,4,14,f)!=14)return 1;V p[4];for(int k=0;k<4;k++)p[k]=v3(b[2+k*3],b[3+k*3],b[4+k*3]);Em*e=E+i;e->g=b[0];e->L=b[1];e->u=sub(p[1],p[0]);e->v=sub(p[3],p[0]);e->c=p[0];V n=cross(e->u,e->v);e->area=sqrtf(dot(n,n));e->n=norm(n);}
 fclose(f);N=calloc(2*NT+2,sizeof(Node));build(0,NT);for(int g=0;g<3;g++){A[g]=calloc(W*H,4);B[g]=calloc(W*H,4);D[g]=calloc(W*H,4);}bad=calloc(W*H,1);int SD=atoi(a[3]),SG=atoi(a[4]);
 // direct light from the emitters
#pragma omp parallel
 {float*w=malloc(4*(NE+1));
#pragma omp for schedule(dynamic,8)
 for(int k=0;k<NQ;k++){Quad*q=Q+k;for(int J=0;J<q->h;J+=4)for(int I=0;I<q->w;I+=4)for(int g=0;g<3;g+=2){V p=texelPos(q,I+2<q->w?I+2:q->w-1,J+2<q->h?J+2:q->h-1);/* one emitter table per 4×4 texels */float tot=0;for(int e=0;e<NE;e++){Em*m=E+e;float r=0;if(m->g==g){V d=sub(add(m->c,mul(add(m->u,m->v),.5f)),p);float l2=dot(d,d),l=sqrtf(l2);float cs=dot(d,q->n)/l,ce=-dot(d,m->n)/l;cs=fmaxf(cs,l<2.5f?.15f:0);ce=fmaxf(ce,l<2.5f?.15f:0);r=m->L*m->area*cs*ce/(l2+m->area);}tot+=r;w[e]=tot;}
   if(tot<=0)continue;for(int j=J;j<J+4&&j<q->h;j++)for(int i=I;i<I+4&&i<q->w;i++){int id=(q->y+j)*W+q->x+i;uint32_t s=id*2654435761u+12345;s|=1;p=texelPos(q,i,j);int n=g?SD/2:SD;float sum=0;for(int z=0;z<n;z++){float r=(z+rnd(&s))/n*tot;int lo=0,hi=NE-1;while(lo<hi){int m=(lo+hi)/2;if(w[m]<r)lo=m+1;else hi=m;}Em*m=E+lo;float pr=(w[lo]-(lo?w[lo-1]:0))/tot;if(pr<=0)continue;V d=sub(add(m->c,add(mul(m->u,rnd(&s)),mul(m->v,rnd(&s)))),p);float l2=dot(d,d),l=sqrtf(l2);d=mul(d,1/l);float cs=dot(d,q->n),ce=-dot(d,m->n);if(cs<=0||ce<=0)continue;float t,u,v;if(hit(p,d,l-.012f,1,&t,&u,&v)<0)sum+=m->L*cs*ce*m->area/(M_PI*fmaxf(l2,.01f)*pr);}
   D[g][id]=sum/n;}}}free(w);}
 // bounces; the first pass also finds the daylight and the texels buried inside other objects
 for(int bn=0;bn<3;bn++){float*src[3];for(int g=0;g<3;g++){src[g]=B[g];for(int i=0;i<W*H;i++)B[g][i]=A[g][i]+D[g][i];}if(bn)smooth(src);
#pragma omp parallel for schedule(dynamic,8)
 for(int k=0;k<NQ;k++){Quad*q=Q+k;V t,bt;basis(q->n,&t,&bt);for(int j=0;j<q->h;j++)for(int i=0;i<q->w;i++){int id=(q->y+j)*W+q->x+i;uint32_t s=id*1597334677u+bn*977+7;s|=1;V p=texelPos(q,i,j);float sum[3]={0,0,0};int back=0,m=(int)sqrtf(SG);float r0=rnd(&s),r1=rnd(&s);
   for(int y=0;y<m;y++)for(int x=0;x<m;x++){float u1=(x+rnd(&s)*.999f)/m,u2=fmodf((y+r1)/m+r0,1),r=sqrtf(u1),ph=6.2831853f*u2;V d=add(add(mul(t,r*cosf(ph)),mul(bt,r*sinf(ph))),mul(q->n,sqrtf(1-u1)));float tt,u,v;int h=hit(p,d,1e4,0,&tt,&u,&v);if(h<0){sum[1]+=d.y>0?2.2f:.7f;continue;}Tri*z=T+h;if(z->q<0)continue;if(dot(d,Q[z->q].n)>0){back++;continue;}float o[3];look(src,z,u,v,o);for(int g=0;g<3;g++)sum[g]+=o[g];}
   if(!bn)bad[id]=back>m*m*.45f;for(int g=0;g<3;g++)A[g][id]=sum[g]/(m*m);}}}
 float*O[3];for(int g=0;g<3;g++){O[g]=A[g];for(int i=0;i<W*H;i++)A[g][i]+=D[g][i];}
 // grow good values into buried texels, then a light blur inside each quad
 for(int it=0;it<6;it++)
#pragma omp parallel for schedule(dynamic,32)
  for(int k=0;k<NQ;k++){Quad*q=Q+k;uint8_t*nb=calloc(q->w*q->h,1);for(int j=0;j<q->h;j++)for(int i=0;i<q->w;i++){int id=(q->y+j)*W+q->x+i;if(!bad[id])continue;float s[3]={0},w=0;for(int b2=-1;b2<=1;b2++)for(int a2=-1;a2<=1;a2++){int x=i+a2,y=j+b2;if(x<0||y<0||x>=q->w||y>=q->h)continue;int z=(q->y+y)*W+q->x+x;if(bad[z])continue;for(int g=0;g<3;g++)s[g]+=O[g][z];w++;}if(w){for(int g=0;g<3;g++)O[g][id]=s[g]/w*.9f;nb[j*q->w+i]=1;}}
   for(int j=0;j<q->h;j++)for(int i=0;i<q->w;i++)if(nb[j*q->w+i])bad[(q->y+j)*W+q->x+i]=0;free(nb);}
 smooth(O);double av[3]={0};long n=0;for(int k=0;k<NQ;k++)if(Q[k].n.y>.9f&&Q[k].w*Q[k].h>4000)for(int j=0;j<Q[k].h;j++)for(int i=0;i<Q[k].w;i++){n++;for(int g=0;g<3;g++)av[g]+=O[g][(Q[k].y+j)*W+Q[k].x+i];}
 printf("floor average: lamps %.3f daylight %.3f coves %.3f\n",av[0]/n,av[1]/n,av[2]/n);
 uint8_t*o=calloc(W*H,3);for(int i=0;i<W*H;i++)for(int g=0;g<3;g++)o[i*3+g]=(uint8_t)fminf(255,sqrtf(fmaxf(O[g][i],0)/4)*255+.5f);f=fopen(a[2],"wb");fwrite(o,3,W*H,f);fclose(f);return 0;}
