// Time is absolute throughout. All entrances are keyed to the first spoken word.
window.episode = time => {
  const T = i => window.take.spans[i][0];
  const before = i => time < T(i);
  set("live","opacity",0);
  node("front").replaceChildren();
  show("opening", before(54));
  show("film", !before(54));
  if (before(54)) {
    draw(time);
    return;
  }
  const p = (i, d = .42, wait = 0) => clamp((time - T(i) - wait) / d);
  const e = (...args) => smooth(p(...args));
  const b = (...args) => Math.max(0, pop(p(...args)));
  const wave = sin(3.2 * time);
  const cut = (i, d = .5) => Math.sin(PI * p(i, d));
  const ink = "#141322", cream = "#fff8e9", sky = "#93ceff", blue = "#1756eb";
  const red = "#ff4425", yellow = "#ffda59", mint = "#77f5b1", brown = "#efa959";
  const group = (x, y, body, s = 1, angle = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${body}</g>`;
  const use = (id, x = 0, y = 0, s = 1, angle = 0) => group(x, y, `<use href="#${id}"/>`, s, angle);
  const rect = (x, y, w, h, fill, r = 0, sw = 9) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke-width="${sw}"/>`;
  const path = (d, fill = "none", sw = 9, stroke = ink) =>
    `<path d="${d}" fill="${fill}" stroke-width="${sw}" stroke="${stroke}"/>`;
  const circle = (x, y, r, color, sw = 7) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke-width="${sw}"/>`;
  const label = (x, y, text, size, color = ink, anchor = "middle", code = false) =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" style="font-size:${size}px;fill:${color};font-family:${code ? "Code" : "Amt"};letter-spacing:${code ? 0 : -size * .038}px">${text}</text>`;
  const repeat = (n, f) => Array.from({ length:n }, (_, i) => f(i)).join("");
  const tag = (x, y, title, w, size = 48, color = cream, angle = 0) => group(x,y,
    rect(-w/2,-size,w,size*1.95,color,13,7)+label(0,size*.33,title,size,color===blue||color===ink ? "#fff" : ink),1,angle);
  const note = (x,y,text,size = 58,angle = -6) => group(x,y,
    rect(-225,-145,450,290,yellow,4)+rect(-79,-176,158,62,"#ffefaa",0,4)+
    text.split("|").map((line,i)=>label(0, -50+i*size*1.18,line,size)).join(""),1,angle);
  const paper = (title, color = cream) => path("M-161-202H84L161-125V202H-161Z",color)+
    path("M84-202V-125H161",sky)+label(0,3,title,54)+path("M-104 61h208M-104 102H48", "none",9);
  const bg = (color = sky) => rect(-200,-200,2320,1480,color,0,0)+
    `<path d="M-200 ${820+20*wave}L2200 109V1300H-200Z" fill="url(#dots)" opacity=".15" stroke="none"/>`;
  const arrow = (x,y,w) => group(x,y,path(`M0 0H${w}m-46-40 46 40-46 40`,"none",19));
  const screen = (x,y,title,sub,scale=1,a=0) => group(x,y,use("crt")+
    label(0,-52,title,69,mint)+label(0,39,sub,48,"#fff"),scale,a);
  const folder = title => path("M-229-127V-193H-55L-10-132H229V151H-229Z",brown)+
    path("M-229 151L-257-79H257L229 151Z",yellow)+label(0,62,title,65);
  const pointer = (x,y,s=1) => group(x,y,path("M0 0L10 106L38 78L68 132L97 114L65 64L104 57Z","#fff"),s,-9);
  function actor(pose = 15.71) {
    draw(time,pose);
    for (const id of ["minister","fax","sheet","container","porter","trolley","pointer","cardboard"]) {
      node(id).removeAttribute("transform");
    }
    show("shine", false);
    set("head","transform",`translate(0 ${5*wave}) rotate(${(pose===5?-6:pose===17?5:0)+2.8*sin(4*time)} 0 418)`);
    set("eyes","transform",`translate(0 265) scale(1 ${1-.95*Math.max(0,cos(time*2.35))**160}) translate(0 -265)`);
    place("pupils",-24+6*wave,270+4*wave);
    return use("minister",1460,143+wave*6,1.08);
  }
  const desk = (pose, prop) => use("office")+actor(pose)+use("desk")+prop;
  const form = (title, button) => rect(-470,-303,940,606,cream,29)+
    path("M-470-209H470")+repeat(3,i=>circle(-420+i*53,-255,14,[red,yellow,blue][i],4))+
    label(0,-45,title,106)+label(0,49,"Abschaffung des Faxgeräts",52)+tag(0,174,button,528,47,blue);
  const pane = (x,y,w,h,title,body,fill=ink) => group(x,y,
    rect(17,21,w,h,ink,27)+rect(0,0,w,h,fill,27)+
    path(`M0 94V26Q0 0 26 0H${w-26}Q${w} 0 ${w} 26V94Z`,cream)+
    repeat(3,i=>circle(53+49*i,47,14,[red,yellow,blue][i],4))+
    label(w/2,63,title,43)+body);
  const code = (x,y,str,size=46,color=cream) =>
    label(x,y,str,size,color,"start",true).replace("<text ",'<text xml:space="preserve" ');
  const command = (x,y,str,size,emphasis,count=str.length) => {
    const start = str.indexOf(emphasis);
    const shown = str.slice(0,Math.floor(count));
    return group(x,y,code(0,0,shown.slice(0,start),size)+
      code(size*.6*start,0,shown.slice(start,start+emphasis.length),size,yellow)+
      code(size*.6*(start+emphasis.length),0,shown.slice(start+emphasis.length),size)+
      (count<str.length?rect(size*.6*shown.length,-size*.79,size*.51,size,mint,0,0):""));
  };
  const website = () => pane(224,137,1472,779,"http://127.0.0.1:8181/",
    "","#fff");
  let frame = "";
  let front = "";
  let focus = 0;
  let pose = 15.71;
  if (before(78)) {
    pose = before(67)?15.71:before(69)?11:5;
    const network = repeat(23,i=>{
      const a=i*2.4, r=120+12*i, x=cos(a)*r*1.34, y=sin(a)*r;
      const f=b(62,.42,.065*i);
      return group(0,0,path(`M0 0L${x} ${y}`,"none",6)+
        group(x,y,path("M0-57L49-28V28L0 57L-49 28V-28Z",blue)+circle(0,0,18,cream,5)),f);
    });
    frame = desk(pose,group(565,471,before(62)||!before(70)?form("Antrag 17-B","Digital einreichen"):"",.92*b(54,.6),-2+wave)+
      group(560-1340*e(69,.38),493,network+tag(0,0,"Kubernetes?",485,65,yellow,-6),b(62))+
      pointer(850-241*e(72),808-162*e(72)+wave*8));
  } else if (before(100)) {
    const f=e(78,2.4), g=e(89,2);
    frame=bg()+screen(401,547,"Entwickler","Webserver",.91)+screen(1519,547,"Minister","Browser",.91)+
      arrow(765,540,383)+group(300+1250*f,285-100*cut(78,2.4),folder("Dateien"),.6,6*wave)+
      group(950,760,tag(0,0,"Webserver",435,58,ink),b(84)*(1-e(89,.25)))+
      group(390+1110*g,855-133*cut(89,2),paper("17-B"),.47*b(89)*(1-e(96)),10*wave)+
      group(960,570,note(0,0,"Python|fehlt.",76),b(96));
  } else if (before(116)) {
    frame=bg(yellow)+screen(458,558,"Python","installiert",1.14)+screen(1458,558,before(106)?"Python?":"","",1.14)+
      group(1458,495,note(0,0,"Austausch|im Jahr|2000",61),1.27*b(106),3*wave);
  } else if (before(128)) {
    const drop=e(123,.6);
    frame=desk(before(123)?5:11,
      screen(515,567-125*drop,"Bei mir","läuft’s.",1,-3+wave)+
      group(528,906-1250*(1-drop),use("crate",0,0,2.26)+tag(0,-234,"DIENSTAG",477,67,cream,-7),1,6*cut(123,.85)));
  }
  else if (before(143)) {
    frame=desk(before(138)?15.71:17,screen(547,558,"Python",before(132)?"":"installiert",1.3,-4*cut(131))+
      group(866,343,use("star"),1.7*b(132),time*30));
  } else if (before(159)) {
    frame=bg()+screen(460,542,"Antrag","Python 3.13",1.11)+
      group(1420,542,screen(0,0,"Archiv","andere Version",1.11),b(145,.59))+
      repeat(4,i=>group(1016+i*218,857-256*(1-b(156,.38,i*.14)),rect(-94,-57,188,121,[brown,yellow,mint,cream][i],8)+label(0,21,`Lib ${i+1}`,52),b(156,.38,i*.14),-6+i*3));
  } else if (before(169)) {
    frame=bg(yellow)+repeat(30,i=>group(231+i%6*291,169+Math.floor(i/6)*184,use("crt")+
      label(0,27,String(i+1),194,mint),.317*b(159,.45,.089*i),wave*2));
  } else if (before(198)) {
    const stack=e(184,1);
    const start=e(186,.8);
    actor();
    frame=bg()+group(960,893,use("cardboard"),1.48*(1-stack))+
      ["App","Python","Dateien"].map((s,i)=>group(447+i*513+(1-i)*507*stack,306+291*stack+9*sin(time*4+i),
        paper(s,[yellow,cream,mint][i]),.94*b([169,176,181][i])*(1-stack),(-1+i)*12*(1-stack))).join("")+
      group(960,788-40*start+8*wave,use("container"),1.52*b(184,1))+
      group(960,131,tag(0,0,before(191)?"Container":"Webserver läuft",641,69,ink),b(186))+
      group(960,912,tag(0,0,"isolierter Prozess",636,60,mint),b(194));
  } else if (before(249)) {
    const heat=b(213,.72);
    const kernel=e(222,.6);
    const vm=e(235,1.3);
    const room=(x,i)=>group(x,370,rect(-372,-215,744,430,cream,8)+
      rect(-344,-186,688,105,i?yellow:mint,3,5)+label(0,-111,i?"Zimmer 2":"Zimmer 1",63)+
      path("M-246 187V98H246V187M-246 128H246","none",18)+
      screen(0,1,i?"Archiv":"Antrag","",.33*b(203,.46,i*.45),2*wave)+
      group(i?-201:205,94,paper(i?"B":"A",i?brown:sky),.32*b(209,.6,.23*i),4*wave),
      b(i?201:198,.64));
    const pipe = repeat(2,i=>group(i?1373:547,574,path("M0 0V195","none",34)+
      path("M0 0V195","none",18,red)+circle(0,175*(1-((time*.8+i*.5)%1)),21,yellow,6),heat));
    const heater=repeat(15,i=>{
      const x=431+i*71;
      if (i<3 || i>11) return rect(x,701,61,195,cream,30,7);
      // Die mittleren Rippen enden hinter dem oberen und unteren Schildrand.
      return rect(x,701,61,49,cream,24,7)+rect(x,844,61,52,cream,24,7);
    });
    const home=rect(115,79,1690,912,"#f4af64",18)+room(547,0)+room(1373,1)+pipe+
      group(960,795,group(-960,-795,heater)+tag(0,0,kernel<.5?"Heizung":"Linux-Kernel",640,69,ink),heat);
    frame=bg(vm>.5?blue:sky)+group(960,540-84*vm,group(-960,-540,home),1-.26*vm)+
      group(960,939,tag(0,0,"Docker Desktop  ·  Linux-VM",1090,64,cream),vm);
  } else if (before(266)) {
    const f=e(249,2.4);
    frame=bg(yellow)+screen(301,569,"A","",.72)+screen(1619,569,"B","",.72)+
      arrow(629,550,662)+group(590+369*f,530-166*cut(249,2.4),
      use("crate",0,160,1.55)+tag(0,0,before(258)?"?":"Image",367,73,cream,-7),.75+.54*f,6*wave*(1-f))+
      group(960,882,tag(0,0,"schreibgeschützt",643,64,ink),b(261));
  } else if (before(282)) {
    frame=bg()+group(437,736,use("crate",0,0,1.97)+tag(0,-232,"Image",479,92,cream,-8),1,wave*2)+
      repeat(3,i=>group(1356,263+i*274,tag(0,0,["Python","index.html","Startbefehl"][i],723,79,[mint,cream,yellow][i]),b([266,270,274][i])));
  } else if (before(323)) {
    const room=(x,n)=>group(x,480,rect(-356,-220,712,451,cream,9)+
      rect(-356,-220,712,123,n===1?mint:yellow,7)+label(0,-130,`Container ${n}`,61)+
      path("M-227 208V96H227V208M-227 127H227","none",17)+
      (n===1?group(0,-3-491*(1-e(293,1.04)),paper("17-B",brown),.46*b(293,.47),wave*2):
      group(0,18,label(0,23,before(309)?"?":"Nein.",80,"#bc270e"),b(302)*(1-e(313))))+
      group(0,174,tag(0,0,"Schreibschicht",665,50,sky),b(313)),b(n===1?284:287,.61));
    frame=bg()+rect(143,815,1634,158,blue,18)+label(960,917,"Image",79,cream)+
      repeat(2,i=>group(507+i*906,794,path("M0 0V-67m-32 31 32-31 32 31","none",13),b(i?287:284)))+
      room(507,1)+room(1413,2)+group(960,122,tag(0,0,"unverändert",549,61,yellow,-4),b(317));
  } else if (before(333)) {
    frame=desk(17,screen(545,555,"Image","kompatibel",1.19)+group(886,655+10*wave,use("star"),1.76*b(327),time*24));
  }
  else if (before(348)) {
    frame=desk(15.71,group(554,752+9*wave,use("container"),1.23*b(333),-3)+
      group(560,272,tag(0,0,"Linux-Container",699,69,yellow,-3),b(340)));
  } else if (before(365)) {
    const reveal=e(353,1.3);
    frame=bg()+group(960-538*reveal,587,folder("faxamt"),1.56-.34*reveal,-3+wave)+
      group(985,531,paper("index.html"),1.27*b(353),-5+wave)+
      group(1506,531,paper("Dockerfile",mint),1.27*b(356),5+wave);
  } else if (before(378)) {
    frame=bg(blue)+group(960,539,form("Antrag 17-B","Digital einreichen"),1.44+e(370)*.08)+
      pointer(1544-491*e(370,1.6)+300*e(374,.4),900-103*e(370,1.6)+wave*9);
  } else if (before(460)) {
    const lines=['FROM python:3.13-alpine','WORKDIR /amt','COPY index.html .','RUN test -s index.html',
      'CMD ["python", "-m", "http.server", "8000"]'];
    const row=[388,401,410,416,444].filter(i=>!before(i)).length-1;
    const steps=["Basis mit Python","Arbeitsordner","Datei ins Image","Prüfung beim Build","Startbefehl"];
    const current=-1+e(388)+e(401)+e(410)+e(416)+e(444);
    const stampY=242+current*108;
    const check=!before(425)&&before(444);
    frame=bg(sky)+pane(106,94,1687,708,"Dockerfile",
      (row<0?"":rect(28,stampY-80,1631,96,"#294488",10,0))+
      lines.map((str,i)=>label(84,224+i*108,i+1,36,sky)+
      code(144,224+i*108,str,48,i===row?yellow:cream)).join("")+
      (row<0?"":use("stamp",1570,stampY-7-94*cut([388,401,410,416,444][row],.46),.69,5*wave)));
    if (check) {
      frame+=tag(960,933,"Leere index.html   →   Dockerfile:4   ·   exit code: 1",1484,53,cream);
      if(!before(435)) frame+=group(1478,342,note(0,0,"Frist|6 Wochen",60),b(435),wave*3);
    } else {
      frame+=tag(960,933,row<0?"Dockerfile  ·  ohne Dateiendung":steps[row],1088,61,yellow,-1);
    }
  } else if (before(515)) {
    const build="docker build -t sm-fax:1 .";
    const run="docker run -d --rm --name faxamt -p 127.0.0.1:8181:8000 sm-fax:1";
    const part=before(471)?"docker build":before(482)?"-t sm-fax:1":".";
    const option=before(504)?"docker run":before(511)?"-d":"--name faxamt";
    const hint=before(471)?"Image bauen":before(482)?"Name und Tag":before(494)?"Der Punkt gehört dazu.":
      before(504)?"Container starten":before(511)?"Im Hintergrund":"Name des Containers";
    frame=bg(yellow)+pane(81,160,1742,624,"Terminal  ·  faxamt",
      command(60,269,build,59,part,build.length*p(460,1.76))+
      (before(494)?group(61,472,code(0,0,"#9 naming to docker.io/library/sm-fax:1 0.0s done",46,mint)+
        code(0,68,"#9 DONE 0.9s",46,mint),b(465)):command(52,480,run,42,option,run.length*p(494,1.46)))+
      (!before(482)&&before(494)?group(960,316+wave*8,path("M0 71V0M-32 31L0 0L32 31","none",14,yellow),b(482)):""))+
      tag(960,907,hint,924,67,cream);
  } else if (before(546)) {
    const opt=before(526)?"127.0.0.1":before(536)?"8181":"8000";
    const f=e(536,2.38);
    actor();
    frame=bg()+pane(157,84,1606,312,"Portfreigabe",
      command(170,245,"-p 127.0.0.1:8181:8000",87,opt))+
      screen(443,732,"Browser","127.0.0.1:8181",.97)+
      use("container",1486,838,1.06)+tag(1450,922,"Port 8000",382,48,cream)+
      arrow(822,700,252)+group(806+281*f,612-66*cut(536,2.38),paper("17-B"),.25*b(536),wave*5);
  } else if (before(567)) {
    const stop=e(557,.35);
    frame=bg()+website();
    front=pointer(1345-870*e(549,2)+358*stop,768-270*e(549,2)+42*stop+wave*5,1.16)+
      group(1244,683,tag(0,0,"Erst das Archiv!",692,67,yellow,-7),b(557));
  }
  else if (before(592)) {
    const exit=e(581,.56);
    actor();
    frame=bg()+pane(182,97,1556,302,"Terminal",
      command(116,239,"docker stop faxamt",78,"stop",18*p(567,1.17)))+
      group(502,888,use("container"),.98*(1-exit),22*exit)+
      group(504,486,tag(0,0,"--rm",274,50,ink),b(576)*(1-exit))+
      group(1393,884,use("crate",0,0,1.65)+tag(0,-201,"Image",406,76,cream,-4),1+.09*cut(587))+
      group(505,730,repeat(9,i=>group(cos(i*PI*2/9)*311*exit,sin(i*PI*2/9)*246*exit,
        use("star"),1.25*cut(581,.56),210*exit)));
  } else if (before(628)) {
    const archive=e(608,.75);
    const link=(x,title,port,f)=>group(x,0,tag(0,230,title,531,72,title==="antrag"?mint:yellow)+
      path("M0 308V484m-37-35 37 35 37-35","none",14)+
      screen(0,721,"8000","im Container",.83)+group(0,405,tag(0,0,port,286,54,cream),b(616)),f);
    frame=bg(blue)+pane(87,87,896,886,"compose.yaml  ·  Auszug",
      ["services:","  antrag:","    image: sm-fax:1","    ports:",'      - "127.0.0.1:8181:8000"',
        "  archiv:","    image: python:3.13-alpine","    ports:",'      - "127.0.0.1:8182:8000"',
        "    volumes:","      - ablage:/akten"].map((str,i)=>code(58,175+62*i,str,43,
        (i===1||i===5)?yellow:(i===4||i===8)&&!before(616)?mint:cream)).join(""))+
      group(0,147*archive,link(1445-209*archive,"antrag","8181",.96-.29*archive))+
      group(1664,147,link(0,"archiv","8182",.67),archive);
  } else if (before(644)) {
    const ask=e(634,.31);
    const sorry=e(638,.38);
    frame=desk(before(634)?15.71:5,
      group(559,483,rect(-311,-216,622,425,cream,73)+rect(-260,-160,520,204,ink,47)+
        circle(-104,-63,29,mint)+circle(104,-63,29,mint)+label(0,155,"KI",78)+
        group(0,210,rect(-214,0,428,349,"#fff")+label(0,98,"Tut mir leid.",57)+
          label(0,190,"Tut mir leid.",57)+label(0,282,"Tut mir leid.",57),sorry),1,4*wave)+
      group(533,162,tag(0,0,"+ Redis?",431,65,yellow,-6),b(628)*(1-ask))+
      group(918,246,tag(0,0,"Wofür?",342,62,cream,6),ask*(1-sorry)));
  } else if (before(655)) {
    frame=bg()+pane(150,134,1620,367,"Terminal",
      command(162,262,"docker compose up -d",83,"up -d",20*p(644,1.45)))+
      group(511,749,tag(0,0,"antrag  ·  8181",656,68,mint),b(649))+
      group(1401,749,tag(0,0,"archiv  ·  8182",656,68,mint),b(650));
  } else if (before(673)) {
    const shrink=e(666,.62);
    frame=bg(yellow)+group(960,471,
      rect(-524,-307,1048,617,cream,11)+rect(-524,-307,1048,149,mint,11)+
      label(0,-205,"Container 1",84)+group(0,15,paper("17-B",brown),.74,4*wave)+
      tag(0,228,"Schreibschicht",923,58,sky),1-shrink,-9*shrink)+
      group(960,907,tag(0,0,"Container entfernt",829,64,ink),b(666));
  } else if (before(727)) {
    const down=e(704,.65), up=e(709,.66);
    const scale=1-down+up;
    const container=(x,title,file)=>group(x,353,rect(-356,-161,712,325,cream,16)+
      rect(-356,-161,712,109,blue,16)+label(0,-85,title,54,cream)+file,scale);
    const keep=b(691,.65);
    const lose=b(696,.54)*(1-down);
    const status=before(703)?"compose.yaml":before(708)?"docker compose down":"docker compose up -d";
    frame=bg()+tag(960,104,status,842,52,ink)+
      group(1358,626,rect(-19,-127,38,53,blue,0)+rect(-19,21,38,53,blue,0)+tag(0,-28,"/akten",345,53,cream),scale)+
      container(512,"antrag",group(0,52,label(0,17,"8181",59),1))+
      container(1397,"archiv",group(0,49,before(714)?tag(0,0,"/tmp/ohne-volume",555,48,yellow):
        tag(0,0,"Datei weg",423,52,cream),before(714)?lose:b(714)))+
      group(960,836,rect(-806,-145,1612,290,brown,11)+rect(-763,-106,1526,212,cream,6)+
        label(-413,25,"Volume",77)+group(329,1,tag(0,0,"beleg.txt   ·   17-B",652,58,mint,-3),
        keep+.12*cut(722,.64)),b(676,.83))+
      group(944,351,repeat(11,i=>use("star",605*cos(i*2.35)*down,258*sin(i*2.35)*down,
        1.48*cut(704,.65),i*30+time*55)));
  } else if (before(747)) {
    const gone=e(735,.68);
    frame=bg(yellow)+group(515,546,folder("Volume"),1.41)+
      group(527,343-157*gone,paper("17-B"),.86*(1-gone),6*wave+23*gone)+
      group(1396,549,rect(-291,-342,582,684,"#7896af",27)+rect(-238,-289,476,578,cream,9)+
      circle(0,-60,125,sky)+repeat(4,i=>group(0,-60,path("M0-87V87","none",22),1,i*45+time*50))+
      circle(0,-60,41,ink)+label(0,202,"Backup",76),b(739,.74));
  }
  else if (before(770)) {
    actor();
    frame=bg()+group(330,381,paper("Dockerfile"),1.12*b(747),-4+wave)+
      group(945,506,use("crate",0,0,1.44)+tag(0,-158,"Image",331,64,cream,-4),b(752))+
      group(1551,531,use("container"),.87*b(757),wave)+
      group(615,359,arrow(-74,0,148),b(752))+group(1237,359,arrow(-59,0,118),b(757))+
      group(512,818,tag(0,0,"Compose",621,82,yellow),b(761))+
      group(1401,818,tag(0,0,"Volume",620,82,mint),b(765));
  } else if (before(782)) {
    frame=desk(17,group(528,616,use("fax"),1.48+cut(779)*.1,2*wave)+
      group(565,193,tag(0,0,"Tag 1",318,65,yellow,-5),b(771)));
  } else if (before(790)) {
    const click=cut(783,.33);
    focus=e(782,1.31);
    frame=bg()+group(-492*focus,-630*focus,website(),1+1.37*focus);
    front=group(-492*focus,-630*focus,
      pointer(652-e(782,.56)*201+713*e(784,.34),632-100*e(782,.56)+162*e(784,.34)+wave*4,1.12-.25*click),1+1.37*focus);
  } else if (before(801)) {
    const pack=e(796,.56);
    const leave=e(792,1.19);
    const fall=e(797,.53);
    const minister=actor(before(796)?15.71:17);
    frame=use("office")+minister+use("desk")+
      group(-1141*leave,0,use("porter",298,908,.89,-3*wave)+
      screen(762,643+6*wave,"Läuft.","",.70,4))+
      group(558,483-979*(1-pack)+134*fall,use("fax"),1.05,9*wave)+
      group(552,943+567*(1-pack),use("cardboard"),1.05);
  } else {
    const hit=clamp((time-T(804))/.18);
    frame=bg(yellow)+group(960,543+4*wave,
      rect(-756,-342,1512,684,cream,16)+label(0,-193,"SKILL MINISTER",66,blue)+
      path("M-612-131H612","none",5)+label(0,-12,"Antrag auf Weiterbildung",87)+
      group(0,168,rect(-528,-106,1056,217,cream,11,0)+
        rect(-519,-98,1038,196,"#c32c12",7,0)+rect(-505,-84,1010,168,cream,2,0)+label(0,47,"GENEHMIGT",133,"#c32c12"),
        hit>0?1+.36*(1-hit):0,-3),b(801,.49),-2)+
      group(1274,668-1363*(1-cut(804,.38)),use("stamp"),2.18,-4);
  }
  set("stage","viewBox","0 0 1920 1080");
  const zoom=1.008+.008*sin(time*1.7);
  if (front) {
    const k=1+1.37*focus;
    const x=960*(1-zoom), y=540*(1-zoom);
    place("live",x+zoom*(254*k-492*focus),y+zoom*(283*k-630*focus),0,k*zoom);
    set("live","opacity",1);
    set("vor","opacity",Number(before(784)));
    set("nach","opacity",Number(!before(784)));
    node("front").innerHTML=group(x,y,front,zoom);
  }
  node("film").innerHTML=group(960*(1-zoom),540*(1-zoom),frame,zoom);
};
