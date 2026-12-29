/* Stabilizacja: mierzymy przesunięcie obrazu między klatkami i wygładzamy je, więc drżenie ręki znika, a celowy ruch zostaje. Wszystko w telefonie. */
const STABIL=(()=>{
  const N=112; /* bok małego, szarego obrazu do pomiaru */
  /* dwa sposoby pobrania małego obrazu: przez układ graficzny albo przez procesor. Zależnie od telefonu jeden bywa wielokrotnie wolniejszy, więc na starcie mierzymy oba i zostaje szybszy */
  const mgi=[false,true].map(r=>{const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:r});g.imageSmoothingQuality=r?'low':'medium';return g}),PROBA=6;
  let mg=mgi[0],proba=0,pomiar=[[],[]];
  function wybierz(ms){if(proba>=2*PROBA)return;const k=proba<PROBA?0:1;if(proba%PROBA>1)pomiar[k].push(ms);proba++;if(proba<2*PROBA)mg=mgi[proba<PROBA?0:1];else{const[a,b]=pomiar.map(l=>l.sort((x,y)=>x-y)[l.length>>1]);mg=mgi[b<a?1:0];czas=0;ile=0}}
  let pop=null,klucz='',P=[0,0],S=[0,0],czas=0,ile=0;
  const zeruj=()=>{pop=null;P=[0,0];S=[0,0]};
  function szary(){const d=mg.getImageData(0,0,N,N).data,o=new Float32Array(N*N);let m=0;for(let i=0,j=0;i<o.length;i++,j+=4)m+=o[i]=.3*d[j]+.59*d[j+1]+.11*d[j+2];m/=o.length;for(let i=0;i<o.length;i++)o[i]-=m;return o} /* bez średniej jasności: rozjaśnianie obrazu przez aparat nie udaje ruchu */
  const mniejszy=(a,n)=>{const M=n>>1,o=new Float32Array(M*M);for(let y=0;y<M;y++)for(let x=0;x<M;x++){const i=2*y*n+2*x;o[y*M+x]=(a[i]+a[i+1]+a[i+n]+a[i+n+1])/4}return o};
  /* lekkie rozmycie: ostra i poruszona klatka stają się porównywalne */
  const zmiekcz=a=>{for(const k of[1,N,1,N]){const o=a.slice();for(let i=N;i<N*N-N;i++)o[i]=(a[i-k]+2*a[i]+a[i+k])/4;a=o}return a};
  const piramida=a=>{a=zmiekcz(a);const b=mniejszy(a,N);return[a,b,mniejszy(b,N>>1)]};
  /* podobieństwo części wspólnej obu klatek: 0 = identyczne; puste, gładkie miejsca nie liczą się jako trafienie */
  const roznica=(A,B,M,dx,dy)=>{let n=0,a=0,b=0,aa=0,bb=0,ab=0;const x0=Math.max(1,1-dx),x1=Math.min(M-1,M-1-dx),y0=Math.max(1,1-dy),y1=Math.min(M-1,M-1-dy);for(let y=y0;y<y1;y++)for(let i=y*M+x0,k=y*M+x1,o=dy*M+dx;i<k;i++){const p=A[i],q=B[i+o];a+=p;b+=q;aa+=p*p;bb+=q*q;ab+=p*q;n++}return 1-2*(ab-a*b/n)/(aa-a*a/n+bb-b*b/n+n*.05)};
  /* o ile przesunęła się treść: b(x+u) ≈ a(x); najpierw zgrubnie na pomniejszeniu, potem dokładnie do ułamka piksela */
  function ruch(pa,pb){
    const[a,A2,A4]=pa,[b,B2,B4]=pb,R=9,D=2*R+1,t=new Float32Array(D*D),kand=[];
    for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++)t[(dy+R)*D+dx+R]=roznica(A4,B4,N>>2,dx,dy)+.0006*(dx*dx+dy*dy);
    /* wiersze tekstu są do siebie podobne: bierzemy kilka najlepszych miejsc i rozstrzygamy na dokładniejszym obrazie */
    for(let y=0;y<D;y++)for(let x=0;x<D;x++){const w=t[y*D+x];let m=true;for(let j=-1;j<2&&m;j++)for(let i=-1;i<2;i++)if((i||j)&&x+i>=0&&x+i<D&&y+j>=0&&y+j<D&&t[(y+j)*D+x+i]<w){m=false;break}if(m)kand.push([w,x-R,y-R])}
    kand.sort((p,q)=>p[0]-q[0]);let naj=1e18,u=0,v=0;
    for(const[,p,q]of kand.slice(0,5)){let n=1e18,x=0,y=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const s=roznica(A2,B2,N>>1,2*p+dx,2*q+dy);if(s<n){n=s;x=2*p+dx;y=2*q+dy}}n=roznica(a,b,N,2*x,2*y)+.00015*(x*x+y*y);if(n<naj){naj=n;u=x;v=y}}
    u*=2;v*=2;const u1=u,v1=v,x0=Math.max(3,3-u+4|0),x1=Math.min(N-4,N-4-u-4|0),y0=Math.max(3,3-v+4|0),y1=Math.min(N-4,N-4-v-4|0);
    for(let k=0;k<4;k++){let bx=0,by=0,gxx=0,gyy=0,gxy=0,n=0;const fu=Math.floor(u),fv=Math.floor(v),p=u-fu,q=v-fv;
      for(let y=y0;y<y1;y++)for(let x=x0+(y&1);x<x1;x+=2){const i=y*N+x,j=(y+fv)*N+x+fu,gx=(a[i+1]-a[i-1])/2,gy=(a[i+N]-a[i-N])/2,w=(b[j]*(1-p)+b[j+1]*p)*(1-q)+(b[j+N]*(1-p)+b[j+N+1]*p)*q-a[i];if(w>60||w<-60)continue;n++;gxx+=gx*gx;gyy+=gy*gy;gxy+=gx*gy;bx+=gx*w;by+=gy*w}
      /* gładka powierzchnia bez żadnego szczegółu: nie ma czego mierzyć */
      if(!n||gxx/n<.02||gyy/n<.02)return null;gxx*=1.01;gyy*=1.01;const D=gxx*gyy-gxy*gxy,du=-(gyy*bx-gxy*by)/D,dv=-(gxx*by-gxy*bx)/D;u+=du;v+=dv;if(!(Math.abs(u-u1)<3&&Math.abs(v-v1)<3))return[u1,v1];if(du*du+dv*dv<1e-4)break}
    return[u,v];
  }
  /* rysuj(g,w,h): ten sam widok co na ekranie, bez poprawki. zakres: ile px wolno przesunąć [x0,x1,y0,y1]. Zwraca poprawkę w px ekranu */
  function klatka(rysuj,W,H,zakres,k){
    const t=performance.now(),bok=Math.min(W,H),s=N/(bok*Math.min(1.6,1+2*Math.max(0,Math.min(-zakres[0],zakres[1],-zakres[2],zakres[3]))/bok));if(k!==klucz){klucz=k;zeruj()}
    mg.setTransform(s,0,0,s,(N-W*s)/2,(N-H*s)/2);rysuj(mg);const dane=szary();wybierz(performance.now()-t);const a=piramida(dane);
    if(pop){const m=ruch(pop,a);if(m){P[0]+=m[0]/s;P[1]+=m[1]/s}
      /* im bliżej końca zapasu, tym szybciej obraz podąża za ręką */
      for(const i of[0,1]){const L=Math.max(8,Math.min(bok*.4,-zakres[2*i],zakres[2*i+1])),d=P[i]-S[i],r=Math.min(1,Math.abs(d)/L);S[i]+=d*(.035+.5*r**4)}}
    pop=a;const c=[S[0]-P[0],S[1]-P[1]].map((x,i)=>Math.min(zakres[2*i+1],Math.max(zakres[2*i],x)));S=[P[0]+c[0],P[1]+c[1]];
    ile++;const ms=performance.now()-t;czas+=(ms-czas)*Math.max(.05,1/ile);return c;
  }
  /* ostrość środka kadru w pełnej rozdzielczości: rozmazane klatki mają mało drobnych różnic */
  const oc=document.createElement('canvas');oc.width=oc.height=360;const og=oc.getContext('2d',{willReadFrequently:true});
  function ostrosc(z,cx,cy){og.drawImage(z,cx-180,cy-180,360,360,0,0,360,360);const d=og.getImageData(0,0,360,360).data;let s=0;const l=i=>d[i]+2*d[i+1]+d[i+2];for(let y=2;y<358;y+=2)for(let x=2;x<358;x++){const i=(y*360+x)*4,w=4*l(i)-l(i-4)-l(i+4)-l(i-1440)-l(i+1440);s+=w*w}return s}
  return{klatka,zeruj,ostrosc,ruch,piramida,czas:()=>Math.round(czas),wolno:()=>ile>60&&czas>130};
})();
