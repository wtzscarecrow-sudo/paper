const levels = [
  {name:"橘子狐", kind:"初次见面", color:"#f8dfcf", sides:["left","right"], order:[], description:"给小狐狸接上两只耳朵。"},
  {name:"柠檬汽水", kind:"沿着线条", color:"#f7edbf", sides:["top","bottom"], order:[], description:"从吸管到杯底，拼出一杯汽水。"},
  {name:"月亮邮局", kind:"留意遮挡", color:"#e9dff8", sides:["left","top"], order:[["left","top"]], description:"给月亮寄一封带星星的信。"},
  {name:"春日盆栽", kind:"三道折痕", color:"#e3edcf", sides:["left","right","bottom"], order:[["left","bottom"],["right","bottom"]], description:"让花叶和花盆接成一幅画。"},
  {name:"鲸鱼来信", kind:"看看顺序", color:"#d8edf2", sides:["left","top","right","bottom"], order:[["left","top"],["right","top"],["right","bottom"]], description:"把跃出浪花的鲸鱼折出来。"},
  {name:"午夜小屋", kind:"最后一折", color:"#efdef1", sides:["left","top","right","bottom"], order:[["left","top"],["top","right"],["right","bottom"]], description:"拼好屋顶、窗户和夜空。"},
  {name:"枝头来客", season:"春", kind:"初识镂空", color:"#f6e5dc", sides:["left","top"], order:[["left","top"]], holes:{top:[[38,44,31,29]]}, description:"让左上角的小窗刚好露出花枝。"},
  {name:"海风帆影", season:"夏", kind:"一纸双窗", color:"#e2eddf", sides:["left","right","top"], order:[["left","top"],["right","top"]], holes:{top:[[31,42,35,29],[194,36,35,27]]}, description:"两个小窗分别对准云朵和太阳。"},
  {name:"提灯晚归", season:"秋", kind:"镂空 · 剪影", color:"#f7e7cb", sides:["left","top","right"], order:[["left","top"],["top","right"]], holes:{top:[[38,43,29,30]],right:[[190,41,30,31]]}, secret:true, description:"对照剪影，让两个窗洞都露出图案。"},
  {name:"雪地朋友", season:"冬", kind:"镂空 · 剪影", color:"#e0e8f5", sides:["left","top","right","bottom"], order:[["left","top"],["top","right"],["right","bottom"]], holes:{top:[[35,43,34,28]],right:[[197,37,31,29]],bottom:[[191,190,36,30]]}, secret:true, description:"看清三扇小窗里的线索，再猜猜轮廓里是谁。"},
  {
    name:"枝间山雀", irregular:true, kind:"两道斜折痕", color:"#e2ead1", sides:["nw","right"], order:[],
    outline:[[-18,-20],[168,-20],[278,77],[278,235],[190,279],[-18,279]],
    creases:{nw:[[5,.31],[0,.72]],right:[[1,.5],[3,.90]]},
    description:"沿两道斜折痕接上山雀的羽毛和脚下的枝条。"
  },
  {
    name:"追风风筝", irregular:true, kind:"三折 · 局部重叠", color:"#f8e4cf", sides:["top","sw","se"], order:[["se","sw"]],
    outline:[[-34,43],[47,-38],[230,-38],[288,20],[288,246],[242,292],[-34,292]],
    creases:{top:[[0,.52],[3,.08]],sw:[[5,.50],[6,.75]],se:[[3,.42],[5,.44]]},
    description:"观察风筝的骨架和飘带，判断下面两折的顺序。"
  },
  {
    name:"珊瑚舞会", irregular:true, kind:"四折 · 斜角拼图", color:"#dbe9ef", sides:["nw","ne","sw","se"], order:[["sw","se"]],
    outline:[[-45,18],[31,-52],[258,-52],[305,1],[305,239],[244,303],[8,303],[-45,250]],
    creases:{nw:[[7,.68],[1,.46]],ne:[[1,.57],[3,.29]],sw:[[5,.52],[7,.61]],se:[[3,.40],[5,.49]]},
    description:"沿四道斜折痕向内折，拼起鱼群和珊瑚。"
  },
  {
    name:"池塘倒影", branch:"lotus", kind:"三步 · 分支折叠", color:"#dcebe1",
    outline:[[-23,-12],[172,-12],[278,63],[278,224],[209,278],[-23,278]],
    steps:[[[-25,.38],[18,.32]],[[80,.33],[124,.37]],[[-158,.44],[-110,.34]]],
    goal:"aab", description:"根据纸形和接缝选择每一步的折痕，拼出莲花。"
  },
  {
    name:"晚风信标", branch:"lighthouse", kind:"四步 · 多层折叠", color:"#e9e0f3",
    outline:[[-38,38],[45,-43],[239,-43],[297,25],[297,230],[238,291],[-38,291]],
    steps:[[[-15,.43],[22,.34]],[[-100,.38],[95,.32]],[[142,.38],[-163,.42]],[[57,.35],[103,.39]]],
    goal:"babb", description:"后面的折痕会穿过叠好的纸。让灯塔和光束落到一起。"
  }
];

const seasonStart = levels.findIndex(level=>level.season);
const irregularStart = levels.findIndex(level=>level.irregular);
const branchStart = levels.findIndex(level=>level.branch);
const size = 260;
const depth = 86;
const origin = {x:250, y:90};
const geometry = {
  left:   {flat:[-depth,0,depth,size], folded:[0,0,depth,size], axis:0, vertical:false, label:"左", icon:"→"},
  right:  {flat:[size,0,depth,size], folded:[size-depth,0,depth,size], axis:size, vertical:false, label:"右", icon:"←"},
  top:    {flat:[0,-depth,size,depth], folded:[0,0,size,depth], axis:0, vertical:true, label:"上", icon:"↓"},
  bottom: {flat:[0,size,size,depth], folded:[0,size-depth,size,depth], axis:size, vertical:true, label:"下", icon:"↑"}
};

const sheetBounds = {left:-45,top:-52,right:305,bottom:303};
const panelLabels = {nw:"左上斜角",ne:"右上斜角",sw:"左下斜角",se:"右下斜角",top:"上缘",right:"右侧"};

function mirrorPoint([x,y],[ax,ay],angle) {
  const along = (x-ax)*Math.cos(angle)+(y-ay)*Math.sin(angle);
  return [2*(ax+along*Math.cos(angle))-x,2*(ay+along*Math.sin(angle))-y];
}

function lerpPoint(from,to,fraction) {
  return from.map((coord,i)=>coord+(to[i]-coord)*fraction);
}

// A crease separates the entire sheet along one line, so all other flap
// edges are inherited from the outside of the paper.
function alongCrease(polygon,[from,to],side) {
  const signedDistance = ([x,y])=>side*((to[0]-from[0])*(y-from[1])-(to[1]-from[1])*(x-from[0]));
  const clipped = [];
  for (const [i,point] of polygon.entries()) {
    const next = polygon[(i+1)%polygon.length];
    const a = signedDistance(point);
    const b = signedDistance(next);
    if (a>=-1e-7) clipped.push(point);
    if ((a>1e-7 && b< -1e-7) || (a< -1e-7 && b>1e-7)) {
      clipped.push(lerpPoint(point,next,a/(a-b)));
    }
  }
  return clipped;
}

function shapeSheet(level) {
  const {outline,creases} = level;
  let rest = outline;
  const panels = Object.fromEntries(level.sides.map(side=>{
    const hinge = creases[side].map(([edge,fraction])=>lerpPoint(outline[edge],outline[(edge+1)%outline.length],fraction));
    const [from,to] = hinge;
    const angle = Math.atan2(to[1]-from[1],to[0]-from[0]);
    const flat = alongCrease(outline,hinge,-1);
    rest = alongCrease(rest,hinge,1);
    return [side,{flat,hinge,angle,label:panelLabels[side],
      points:flat.map(point=>mirrorPoint(point,from,angle))}];
  }));
  return {panels,rest};
}

const shapedSheets = levels.slice(irregularStart,branchStart).map(shapeSheet);

function polygon(points) {
  const shape = new Path2D();
  shape.moveTo(...points[0]);
  for (const point of points.slice(1)) shape.lineTo(...point);
  shape.closePath();
  return shape;
}

function centerOf(points) {
  return points.reduce(([cx,cy],[x,y])=>[cx+x/points.length,cy+y/points.length],[0,0]);
}

function path(ctx, shape, color, stroke, width = 2) {
  const outline = new Path2D(shape);
  if (color) {
    ctx.fillStyle = color;
    ctx.fill(outline);
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke(outline);
  }
}

function dot(ctx,x,y,r,color) {
  ctx.beginPath();
  ctx.arc(x,y,r,0,Math.PI*2);
  ctx.fillStyle = color;
  ctx.fill();
}

function sparkle(ctx,x,y,span,color) {
  path(ctx,"M "+x+" "+(y-span)+" Q "+(x+2)+" "+(y-2)+" "+(x+span)+" "+y+
    " Q "+(x+2)+" "+(y+2)+" "+x+" "+(y+span)+" Q "+(x-2)+" "+(y+2)+" "+(x-span)+" "+y+
    " Q "+(x-2)+" "+(y-2)+" "+x+" "+(y-span)+" Z",color);
}

const drawings = [
  (c) => {
    path(c,"M59 99 49 43Q48 37 54 40L108 69Q131 60 153 69L208 39Q213 36 211 44L201 99 222 137 194 181Q175 202 130 218Q86 204 66 181L38 137Z","#ab492e");
    path(c,"M60 97 54 46 107 75Q131 65 153 75L206 46 200 97 216 138 191 176Q169 198 130 211Q88 196 69 176L44 138Z","#ed814d");
    path(c,"M63 56 91 76 66 91Z M197 56 169 76 194 91Z","#f9b8a5");
    path(c,"M44 138Q90 133 130 180Q171 132 216 138L191 176Q166 196 130 211Q94 198 69 176Z","#fff5df");
    path(c,"M74 133Q86 120 99 133 M161 133Q174 120 186 133",null,"#562e36",4);
    path(c,"M120 173Q130 169 140 173L132 182Q130 184 128 182Z","#562e36");
    path(c,"M130 181V188M130 188Q126 192 121 188M130 188Q134 192 139 188",null,"#562e36",2);
    dot(c,78,153,5,"#ef9d81");
    dot(c,182,153,5,"#ef9d81");
  },
  (c) => {
    path(c,"M136 106 155 45 180 42",null,"#506b59",9);
    path(c,"M136 106 155 45 180 42",null,"#fdf9e1",5);
    path(c,"M75 105 91 211Q130 224 169 211L185 105Z","#fff8de","#526e5c",4);
    path(c,"M81 126 94 205Q130 217 166 205L178 126Q132 139 81 126Z","#f3c348");
    path(c,"M75 105Q130 88 185 105Q130 122 75 105Z","#f4df8c","#526e5c",3);
    dot(c,175,97,32,"#e39d31");
    dot(c,175,97,27,"#ffe482");
    path(c,"M175 74V120 M152 97H198 M159 81 191 113 M159 113 191 81",null,"#fcf8d2",2.5);
    [[118,151,8],[143,176,9],[115,189,4],[153,146,4]].forEach(p=>dot(c,...p,"#fff3b8"));
    path(c,"M78 69Q54 65 53 50Q72 47 78 69Z","#7b9b64");
  },
  (c) => {
    path(c,"M165 42Q107 43 94 96Q78 145 124 169Q63 172 47 118Q32 60 82 38Q123 19 165 42Z","#f7c755");
    path(c,"M59 152 130 105 203 151V203Q201 214 191 215H71Q59 214 59 202Z","#735c9f");
    path(c,"M65 151 130 109 197 151 130 197Z","#c1abd9");
    path(c,"M82 94H175V169L130 198 82 168Z","#fff3da","#836aa9",3);
    path(c,"M65 153 130 191 197 153V203Q197 208 192 209H70Q65 208 65 203Z","#a58acc");
    path(c,"M66 204 111 180 M194 204 149 180",null,"#715992",2);
    path(c,"M130 145Q108 133 116 122Q123 115 130 125Q138 115 144 122Q152 133 130 145Z","#eb906c");
  },
  (c) => {
    path(c,"M129 192Q140 117 111 64 M130 170Q112 140 83 116 M135 153Q162 120 191 106",null,"#4b754d",5);
    path(c,"M83 115Q55 122 42 88Q79 86 92 117 M164 122Q168 93 211 91Q199 125 164 122Z","#73a671");
    path(c,"M123 134Q96 109 62 137Q87 156 123 134 M139 160Q169 129 205 150Q178 178 139 160Z","#508356");
    [[103,43],[128,59],[110,80],[82,68],[80,47]].forEach(p=>dot(c,...p,17,"#ea8f86"));
    dot(c,105,60,13,"#ffd768");
    path(c,"M79 165H181L168 219H92Z","#b9654c");
    path(c,"M86 175H174L164 213H96Z","#e58c6e");
    path(c,"M75 159H185V177H75Z","#f5ad81","#b9654c",3);
    path(c,"M104 194Q130 182 156 194",null,"#f9b99a",4);
  },
  (c) => {
    path(c,"M45 143Q53 84 107 82Q158 82 179 137Q200 132 216 103Q228 124 216 148Q209 162 188 163Q157 207 99 199Q54 193 45 157Z","#447f9b");
    path(c,"M48 144Q57 90 107 89Q158 87 176 144Q195 144 215 112Q222 145 188 158Q169 187 134 190Z","#74bad0");
    path(c,"M48 148Q71 171 113 175Q154 182 188 158Q167 198 113 197Q59 194 48 148Z","#f9f3df");
    dot(c,77,131,5,"#314960");
    path(c,"M64 150Q74 158 85 151",null,"#314960",3);
    path(c,"M111 153Q141 148 152 170Q122 182 111 153Z","#5498b5");
    path(c,"M101 75Q96 51 76 49 M111 74Q112 48 133 41 M116 66Q130 50 148 57",null,"#599fb9",5);
    path(c,"M31 202Q48 195 68 206T104 207 M163 215Q183 207 202 216T230 214",null,"#599fb9",4);
  },
  (c) => {
    path(c,"M203 34Q186 51 201 65Q211 75 225 64Q219 83 198 79Q172 74 175 53Q179 37 203 34Z","#f3bf68");
    path(c,"M64 112 130 56 196 112V205H64Z","#633a68");
    path(c,"M71 118 130 68 189 118V199H71Z","#b86883");
    path(c,"M47 114 124 52Q131 47 137 53L213 114 202 128 130 70 58 128Z","#7b4b84");
    path(c,"M144 205V151Q143 136 130 136Q117 136 116 151V205Z","#67456d");
    path(c,"M80 142H105V169H80Z M155 142H180V169H155Z","#ffdc84","#67456d",3);
    path(c,"M92 142V169 M168 142V169 M80 155H105 M155 155H180",null,"#67456d",2);
    dot(c,136,175,3,"#ffc77a");
    path(c,"M42 210Q80 190 113 211 M149 211Q185 190 217 210",null,"#825882",5);
  }
];

const seasonMotifs = [
  (c)=>{
    path(c,"M27 23Q34 46 77 65T111 112",null,"#805a5d",5);
    for (const [x,y] of [[52,55],[67,61],[33,42],[95,81]]) {
      dot(c,x,y,11,"#de7187");
      dot(c,x-4,y-3,6,"#f5a4a5");
      dot(c,x+2,y,3,"#f8d488");
    }
    path(c,"M112 128V187H181V128Z","#dea262","#744c56",3);
    path(c,"M101 132 147 86 193 132Z","#c56b73","#744c56",3);
    dot(c,147,146,13,"#744c56");
    path(c,"M137 170H158M146 86V72",null,"#744c56",3);
    path(c,"M72 174Q86 149 107 163Q110 181 91 187Q75 187 72 174Z","#6f897b");
    path(c,"M91 160Q101 149 111 156L111 164Z","#6f897b");
    dot(c,103,157,2,"#47394f");
  },
  (c)=>{
    dot(c,212,49,22,"#efa957");
    path(c,"M23 61Q25 48 40 50Q45 36 59 44Q68 45 71 57Q82 58 84 64Q81 70 69 70H30Q24 69 23 61Z","#fff9e8");
    path(c,"M129 86V179 M122 95 81 159H122Z M137 104 137 157 177 157Z","#fcf5dd","#427d85",3);
    path(c,"M71 170H190L175 196H88Z","#c66e60","#824858",3);
    path(c,"M102 181H121M132 181H152M161 181H171",null,"#fce0ae",3);
    path(c,"M42 207Q59 201 75 207T108 207 M153 217Q172 211 189 217T224 217",null,"#619da1",4);
  },
  (c)=>{
    path(c,"M34 68Q29 45 65 41Q68 72 45 76Z M194 58Q196 36 225 35Q225 59 210 69Z","#cb7855","#9e534a",2);
    path(c,"M37 72 58 50 M191 70 219 44",null,"#f3a760",2);
    c.save();
    c.translate(34,-36);
    path(c,"M117 101Q116 74 142 74Q169 75 167 101",null,"#744b55",6);
    path(c,"M98 112Q101 97 117 98H167Q184 99 186 113L177 183Q175 197 161 198H124Q108 198 105 184Z","#bd6a59","#744b55",4);
    path(c,"M118 118Q141 109 166 118L158 176Q142 184 125 176Z","#ffcf74");
    path(c,"M142 122Q158 144 145 158Q135 162 132 151Q129 143 142 122Z","#fff4c4");
    path(c,"M112 185H172M107 112H179",null,"#744b55",4);
    c.restore();
  },
  (c)=>{
    sparkle(c,52,56,17,"#fbfbf6");
    sparkle(c,211,50,19,"#fff3ca");
    sparkle(c,207,205,18,"#f8f8f0");
    c.save();
    c.translate(-22,26);
    path(c,"M96 167Q80 163 66 145 M176 162 195 146 202 131 M195 146 211 150",null,"#72627f",4);
    dot(c,137,168,44,"#faf9f4");
    dot(c,136,117,32,"#faf9f4");
    path(c,"M105 134Q128 148 165 135L165 146Q141 154 109 144Z M153 145 168 145 175 171 163 177Z","#b56c86");
    path(c,"M106 102H166L162 109H107Z M115 101 119 77 151 77 159 102Z","#5f567d");
    dot(c,127,115,3,"#554f72");
    dot(c,145,115,3,"#554f72");
    dot(c,136,164,3,"#9088ac");
    dot(c,136,179,3,"#9088ac");
    path(c,"M134 119 153 124 135 128Z","#e59767");
    c.restore();
  }
];

const seasonGrounds = ["#c3d4ae","#99c5c2","#dfb485","#b8c9e1"];
const seasonEdges = ["#d5dfbb","#abd2ca","#eace9d","#cbd7eb"];

function seasonTile(c,index,shadow = false) {
  const offset = index-seasonStart;
  const level = levels[index];
  c.fillStyle = shadow ? "#eee8f4" : level.color;
  c.fillRect(0,0,size,size);
  if (shadow) {
    c.drawImage(seasonSilhouettes[offset],0,0);
    return;
  }
  path(c,"M0 214Q65 179 130 204T260 214V260H0Z",seasonEdges[offset]);
  path(c,"M0 229Q65 210 130 228T260 229V260H0Z",seasonGrounds[offset]);
  seasonMotifs[offset](c);
}

const irregularMotifs = [
  (c)=>{
    path(c,"M0 191Q78 221 160 190T260 156",null,"#6f664e",8);
    path(c,"M43 197Q61 168 82 175Q75 194 43 197 M185 183Q202 196 224 183Q210 172 185 183Z","#82986b");
    path(c,"M64 152Q45 116 74 94Q91 80 107 90Q132 52 172 66Q205 74 200 108L228 116 199 127Q179 180 125 180Q87 176 64 152Z","#547688","#3e5b64",3);
    path(c,"M168 83Q135 73 111 100Q96 123 119 153Q159 179 182 147Q195 125 188 102Z","#f5d47c");
    path(c,"M121 106Q83 73 38 57Q37 94 67 134Q91 159 125 140Z","#709ba0","#3e5b64",3);
    path(c,"M52 75Q87 99 109 126M65 111Q83 122 99 126M126 176 128 194M146 177 150 194",null,"#4e6570",3);
    dot(c,179,91,5,"#29394f");
    sparkle(c,72,58,12,"#e4a467");
    sparkle(c,215,208,11,"#f4d878");
  },
  (c)=>{
    path(c,"M108 172Q81 173 75 200T22 212 M124 175Q148 203 177 180Q203 161 221 190",null,"#9b5f5d",4);
    path(c,"M118 24 211 106 127 181 51 102Z","#fff2c9","#64465e",4);
    path(c,"M118 26 125 109 53 102Z","#e68a82");
    path(c,"M118 26 208 106 125 109Z","#f0b95c");
    path(c,"M53 102 125 109 127 178Z","#7c9b8c");
    path(c,"M125 109 208 106 127 178Z","#9d82a7");
    path(c,"M118 25 127 181M52 102 209 106",null,"#614c63",3);
    path(c,"M83 178 62 181 69 197 81 193 95 205 101 191Z M197 173 182 165 175 180 190 183 200 194 209 181Z","#d67b73");
    path(c,"M27 67Q53 49 76 56 M180 51Q209 39 232 54 M28 222Q52 224 74 213",null,"#be9477",3);
    sparkle(c,61,65,10,"#be756d");
    sparkle(c,197,63,12,"#a4829a");
  },
  (c)=>{
    path(c,"M0 233Q48 205 100 225T260 210V260H0Z","#a4c8ca");
    path(c,"M64 245Q70 204 49 171M61 210Q37 207 27 185M67 223Q86 197 83 174M199 247Q191 224 204 195M198 232Q218 225 229 205",null,"#cb7b85",7);
    path(c,"M60 94Q108 48 148 91L181 69 183 120 150 108Q108 146 60 94Z","#77aeb3","#477582",3);
    path(c,"M109 84Q113 97 106 110M124 83Q130 95 123 109",null,"#c7e6de",4);
    dot(c,82,92,4,"#355265");
    path(c,"M206 158Q171 122 141 149L114 134 117 174 143 161Q169 193 206 158Z","#efba75","#a96866",3);
    dot(c,187,156,4,"#633e60");
    for (const [x,y,r] of [[44,62,9],[62,47,4],[209,109,8],[225,86,5],[90,162,5]]) dot(c,x,y,r,"#f3f8f1");
  }
];

function irregularCore(index) {
  return polygon(shapedSheets[index-irregularStart].rest);
}

function irregularArt(c,index) {
  c.fillStyle = levels[index].color;
  const {left,top,right,bottom} = sheetBounds;
  c.fillRect(left,top,right-left,bottom-top);
  irregularMotifs[index-irregularStart](c);
}

function artwork(ctx,index) {
  if (levels[index].branch) {
    showBranchTarget(ctx,index);
    return;
  }
  if (levels[index].irregular) {
    ctx.fillStyle = "#f4ece3";
    ctx.fillRect(0,0,size,size);
    ctx.save();
    const {left,top,right,bottom} = sheetBounds;
    const scale = (size-16)/(right-left);
    ctx.translate(8,(size-(bottom-top)*scale)/2);
    ctx.scale(scale,scale);
    ctx.translate(-left,-top);
    ctx.clip(irregularCore(index));
    irregularArt(ctx,index);
    ctx.restore();
    return;
  }
  if (index>=seasonStart) {
    seasonTile(ctx,index);
    return;
  }
  ctx.fillStyle = levels[index].color;
  ctx.fillRect(0,0,size,size);
  path(ctx,"M19 19H241V241H19Z",null,"#ffffffa8",1.5);
  ctx.save();
  ctx.translate(130,130);
  ctx.scale(1.1,1.1);
  ctx.translate(-130,-130);
  drawings[index](ctx);
  ctx.restore();
  const accents = ["#bb5a3a","#7e8551","#9b64b0","#698e61","#518dae","#875683"];
  const accent = accents[index];
  sparkle(ctx,52,55,9,accent);
  sparkle(ctx,217,66,7,accent);
  sparkle(ctx,46,195,7,accent);
  sparkle(ctx,213,199,10,accent);
  dot(ctx,38,72,2,accent);
  dot(ctx,227,188,2,accent);
}

function intersect(a,b) {
  const x = Math.max(a[0],b[0]);
  const y = Math.max(a[1],b[1]);
  return [x,y,Math.min(a[0]+a[2],b[0]+b[2])-x,Math.min(a[1]+a[3],b[1]+b[3])-y];
}

function toggle(stack,side) {
  return stack.includes(side) ? stack.filter(item=>item!==side) : [...stack,side];
}

function isSolved(level,stack) {
  if (level.branch) return stack.join("")===level.goal;
  return stack.length === level.sides.length && level.order.every(([below,above])=>stack.indexOf(below)<stack.indexOf(above));
}

function solutionStep(level,start) {
  const queue = [{stack:start,first:null}];
  const seen = new Set([start.join(",")]);
  for (const node of queue) {
    if (isSolved(level,node.stack)) return node.first;
    for (const side of level.sides) {
      const stack = toggle(node.stack,side);
      const key = stack.join(",");
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push({stack,first:node.first ?? side});
    }
  }
  return null;
}

const paperColor = "#f9f2e7";
const sideColors = {left:"#fbf3e7",right:"#fff6e9",top:"#f6ebdf",bottom:"#f3e7df"};
const el = Object.fromEntries([
  "paper","target","board","flaps","caption","moves","level-tag","level-kind","level-name","level-description",
  "status-card","status-title","status-icon","status-text","next","levels","progress","sound","sound-label","instructions","help","hint","reset","undo",
  "target-label","peek","season-levels","panorama","chapter-note","chapter-progress","chapter-play","irregular-play","irregular-levels",
  "branch-play","branch-levels","branch-preview","preview-a","preview-b"
].map(id=>[id,document.getElementById(id)]));
const ctx = el.paper.getContext("2d");
const seasonSilhouettes = seasonMotifs.map(draw=>{
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const image = canvas.getContext("2d");
  draw(image);
  image.globalCompositeOperation = "source-in";
  image.fillStyle = "#564668";
  image.fillRect(0,0,size,size);
  return canvas;
});
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let progress = {};
try { progress = JSON.parse(localStorage.getItem("paper-folds-progress")) || {}; } catch {}
let index = Number.isInteger(progress.resume) && levels[progress.resume] ? progress.resume : 0;
let best = progress.best && typeof progress.best === "object" ? progress.best : {};
let sound = progress.sound === true;
let audioContext;
let stack = [];
let count = 0;
let history = [];
let suggested = null;
let playing = false;
let animationFrame = 0;
let peek = false;

function save() {
  try { localStorage.setItem("paper-folds-progress",JSON.stringify({resume:index,best,sound})); } catch {}
}

function soundEffect(solved = false) {
  if (!sound) return;
  try {
    audioContext ??= new AudioContext();
    void audioContext.resume().catch(()=>{});
    const now = audioContext.currentTime;
    const notes = solved ? [523,659,784] : [290];
    notes.forEach((pitch,i)=>{
      const node = audioContext.createOscillator();
      const volume = audioContext.createGain();
      const start = now+i*.09;
      node.type = "sine";
      node.frequency.setValueAtTime(pitch,start);
      volume.gain.setValueAtTime(.0001,start);
      volume.gain.exponentialRampToValueAtTime(.07,start+.018);
      volume.gain.exponentialRampToValueAtTime(.0001,start+.19);
      node.connect(volume).connect(audioContext.destination);
      node.start(start);
      node.stop(start+.2);
    });
  } catch {}
}

function paperShape(rect,holes) {
  const shape = new Path2D();
  shape.rect(...rect);
  for (const hole of holes) shape.roundRect(...hole,4);
  return shape;
}

function openings(side,back) {
  const holes = levels[index].holes?.[side] ?? [];
  if (back) return holes;
  const {axis,vertical} = geometry[side];
  return holes.map(([x,y,w,h])=>vertical ? [x,2*axis-y-h,w,h] : [2*axis-x-w,y,w,h]);
}

function face(side,back) {
  const spec = geometry[side];
  const rect = back ? spec.folded : spec.flat;
  const holes = openings(side,back);
  ctx.save();
  ctx.clip(paperShape(rect,holes),"evenodd");
  if (back) {
    artwork(ctx,index);
    for (const [below,above] of levels[index].order) {
      if (below === side) {
        const cover = geometry[above].folded;
        ctx.save();
        ctx.clip(paperShape(cover,openings(above,true)),"evenodd");
        ctx.fillStyle = sideColors[side];
        ctx.fillRect(...intersect(rect,cover));
        ctx.restore();
      }
    }
  } else {
    const [x,y,w,h] = rect;
    const fade = spec.vertical ? ctx.createLinearGradient(0,y,0,y+h) : ctx.createLinearGradient(x,0,x+w,0);
    fade.addColorStop(0,sideColors[side]);
    fade.addColorStop(1,paperColor);
    ctx.fillStyle = fade;
    ctx.fillRect(...rect);
    ctx.strokeStyle = "#fffaf1";
    ctx.lineWidth = 1;
    ctx.strokeRect(x+5,y+5,w-10,h-10);
    const midX = x+w/2;
    const midY = y+h/2;
    dot(ctx,midX,midY,19,"#e4d5f4");
    ctx.fillStyle = "#644297";
    ctx.font = "bold 23px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(spec.icon,midX,midY-1);
  }
  ctx.restore();
  ctx.strokeStyle = back ? "#a68d792f" : "#a6948866";
  ctx.lineWidth = 1;
  ctx.strokeRect(...rect);
  ctx.strokeStyle = back ? "#624d6770" : "#80678d";
  for (const hole of holes) {
    ctx.beginPath();
    ctx.roundRect(...hole,4);
    ctx.stroke();
  }
}

function irregularFace(side,back) {
  const {panels:flapShapes} = shapedSheets[index-irregularStart];
  const spec = flapShapes[side];
  const points = back ? spec.points : spec.flat;
  const outline = polygon(points);
  ctx.save();
  ctx.clip(outline);
  if (back) {
    irregularArt(ctx,index);
    for (const [below,above] of levels[index].order) {
      if (below!==side) continue;
      ctx.fillStyle = sideColors[side] ?? paperColor;
      ctx.fill(polygon(flapShapes[above].points));
    }
  } else {
    const [x,y] = centerOf(points);
    const inner = centerOf(spec.points);
    const angle = Math.atan2(inner[1]-y,inner[0]-x);
    ctx.fillStyle = paperColor;
    ctx.fill(outline);
    dot(ctx,x,y,16,"#e4d5f4");
    ctx.translate(x,y);
    ctx.rotate(angle);
    path(ctx,"M-7 0H7M2 -5 7 0 2 5",null,"#644297",2);
  }
  ctx.restore();
  if (back) {
    ctx.strokeStyle = "#a68d7945";
    ctx.lineWidth = 1;
    ctx.stroke(outline);
  }
}

function drawIrregular(stack,animated) {
  const level = levels[index];
  const {panels:flapShapes} = shapedSheets[index-irregularStart];
  const core = irregularCore(index);
  const openSides = level.sides.filter(side=>!stack.includes(side) && animated?.side!==side);
  const whole = openSides.length===level.sides.length;
  const sheet = whole ? polygon(level.outline) : new Path2D(core);
  if (!whole) for (const side of openSides) sheet.addPath(polygon(flapShapes[side].flat));
  ctx.save();
  ctx.shadowColor = "#53336555";
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 9;
  ctx.fillStyle = paperColor;
  ctx.fill(sheet);
  ctx.restore();
  ctx.save();
  ctx.clip(core);
  irregularArt(ctx,index);
  ctx.fillStyle = paperColor;
  for (const side of level.sides) ctx.fill(polygon(flapShapes[side].points));
  ctx.restore();
  for (const side of openSides) irregularFace(side,false);
  for (const side of stack) if (animated?.side!==side) irregularFace(side,true);
  if (animated) {
    const spec = flapShapes[animated.side];
    const [axisX,axisY] = spec.hinge[0];
    const back = animated.fraction>=.5;
    const scale = Math.max(.015,Math.abs(Math.cos(animated.fraction*Math.PI)));
    ctx.save();
    ctx.translate(axisX,axisY);
    ctx.rotate(spec.angle);
    ctx.scale(1,scale);
    ctx.rotate(-spec.angle);
    ctx.translate(-axisX,-axisY);
    irregularFace(animated.side,back);
    ctx.globalAlpha = (1-scale)*.16;
    ctx.fillStyle = "#4f356f";
    ctx.fill(polygon(back ? spec.points : spec.flat));
    ctx.restore();
  }
  ctx.strokeStyle = "#886fab";
  ctx.lineWidth = 1;
  ctx.setLineDash([4,5]);
  ctx.beginPath();
  for (const side of openSides) {
    const [from,to] = flapShapes[side].hinge;
    ctx.moveTo(...from);
    ctx.lineTo(...to);
  }
  ctx.stroke();
}

const branchKeys = ["a","b"];

function paperBounds(layers) {
  const points = layers.flatMap(layer=>layer.points);
  const xs = points.map(([x])=>x), ys = points.map(([,y])=>y);
  return {left:Math.min(...xs),top:Math.min(...ys),right:Math.max(...xs),bottom:Math.max(...ys)};
}

function moveMatrix(c,matrix) {
  c.transform(matrix.a,matrix.b,matrix.c,matrix.d,matrix.e,matrix.f);
}

function joinedOutline(layers) {
  const shape = new Path2D();
  for (const layer of layers) {
    // A flipped face reverses winding. Give all contours the same winding
    // so overlapping paper remains solid.
    shape.addPath(polygon(layer.back ? [...layer.points].reverse() : layer.points));
  }
  return shape;
}

function planFold(layers,[degrees,ratio]) {
  const angle = degrees*Math.PI/180;
  const nx = Math.cos(angle), ny = Math.sin(angle);
  const project = ([x,y])=>nx*x+ny*y;
  const distances = layers.flatMap(layer=>layer.points.map(project));
  const min = Math.min(...distances), max = Math.max(...distances);
  const cut = min+(max-min)*ratio;
  const from = [nx*cut,ny*cut], to = [from[0]+ny,from[1]-nx];
  const crease = [from,to];
  const fixed = [], moving = [];
  for (const layer of layers) {
    const keep = alongCrease(layer.points,crease,1);
    const fold = alongCrease(layer.points,crease,-1);
    if (keep.length>=3) fixed.push({...layer,points:keep});
    if (fold.length>=3) moving.push({...layer,points:fold});
  }
  const reflection = new DOMMatrix([1-2*nx*nx,-2*nx*ny,-2*nx*ny,1-2*ny*ny,2*cut*nx,2*cut*ny]);
  const layersAfter = fixed.concat([...moving].reverse().map(layer=>{
    const points = layer.points.map(([x,y])=>{
      const distance = 2*(project([x,y])-cut);
      return [x-distance*nx,y-distance*ny];
    });
    return {points,back:!layer.back,matrix:reflection.multiply(layer.matrix)};
  }));
  const along = ([x,y])=>ny*x-nx*y;
  const endpoints = moving.flatMap(layer=>layer.points).filter(point=>Math.abs(project(point)-cut)<1e-5).map(along);
  const first = Math.min(...endpoints), last = Math.max(...endpoints);
  const positions = [.18,.34,.50,.66,.82].map(fraction=>{
    const offset = first+(last-first)*fraction;
    return [from[0]+ny*offset,from[1]-nx*offset];
  });
  return {fixed,moving,layersAfter,cut,nx,ny,angle,from,to,positions};
}

function placeBranchButtons([a,b]) {
  let best = -Infinity;
  for (const [i,p] of a.positions.entries()) for (const [j,q] of b.positions.entries()) {
    const distance = Math.hypot(p[0]-q[0],p[1]-q[1]);
    const score = Math.min(distance,88)-Math.abs(i-1)*2-Math.abs(j-3)*2;
    if (score<=best) continue;
    best = score;
    a.marker = p;
    b.marker = q;
  }
}

function branchImage(c,level,bounds) {
  const {left,top,right,bottom} = bounds;
  c.fillStyle = level.color;
  c.fillRect(left-1,top-1,right-left+2,bottom-top+2);
  c.save();
  c.translate((left+right)/2,(top+bottom)/2);
  const scale = Math.min(right-left,bottom-top)/170;
  c.scale(scale,scale);
  if (level.branch==="lotus") {
    path(c,"M-49 25Q-17 3 17 21Q3 53-30 42Z","#77a58f");
    path(c,"M-39 25Q-17 11 8 16Q20 11 44 25Q17 42-11 39Z","#9ab798");
    path(c,"M0 20Q-31 14-41-12Q-13-12 0 12Q-18-14 0-35Q21-17 6 12Q20-13 42-13Q34 16 0 20Z","#d97999","#75546c",2);
    path(c,"M-22 28Q0 38 26 27 M-52 43Q-42 37-33 41 M30 45Q41 40 52 43",null,"#5c958c",2);
    dot(c,-37,-36,4,"#f6df86");
    sparkle(c,32,-34,8,"#fff4c3");
  } else {
    path(c,"M-7 -25 61-43 57-14-7-10Z","#fbe198");
    path(c,"M-31 32-23-10H-7L1 32Z","#f8dfb6","#60567e",2);
    path(c,"M-29 19-26 5H-4L-2 19Z","#f18f84");
    path(c,"M-25-11V-26H-5V-11Z","#facf76","#60567e",2);
    path(c,"M-31-26-15-39 1-26Z","#8870a5","#60567e",2);
    path(c,"M-47 36Q-31 27-16 36T16 37 M18 44Q31 38 48 45",null,"#7c88a8",3);
    sparkle(c,25,-25,6,"#fff3c5");
    dot(c,-40,-13,3,"#fff1c4");
  }
  c.restore();
}

function branchPuzzle(level) {
  const states = new Map();
  function expand(key,layers) {
    const options = level.steps[key.length]?.map(rule=>planFold(layers,rule)) ?? [];
    if (options.length) placeBranchButtons(options);
    states.set(key,{layers,options});
    options.forEach((option,i)=>expand(key+branchKeys[i],option.layersAfter));
  }
  expand("",[{points:level.outline,back:false,matrix:new DOMMatrix()}]);
  const goal = states.get(level.goal).layers;
  const bounds = paperBounds(goal);
  const faces = [false,true].map(back=>{
    const canvas = document.createElement("canvas");
    canvas.width = sheetBounds.right-sheetBounds.left;
    canvas.height = sheetBounds.bottom-sheetBounds.top;
    const paint = canvas.getContext("2d");
    paint.translate(-sheetBounds.left,-sheetBounds.top);
    goal.forEach((layer,i)=>{
      if (layer.back!==back) return;
      paint.save();
      moveMatrix(paint,layer.matrix.inverse());
      paint.clip(polygon(layer.points));
      for (const cover of goal.slice(i+1)) {
        const exposed = new Path2D();
        exposed.rect(bounds.left-2,bounds.top-2,bounds.right-bounds.left+4,bounds.bottom-bounds.top+4);
        exposed.addPath(polygon(cover.points));
        paint.clip(exposed,"evenodd");
      }
      branchImage(paint,level,bounds);
      paint.restore();
    });
    return canvas;
  });
  return {states,goal,bounds,faces};
}

const branchPuzzles = levels.slice(branchStart).map(branchPuzzle);

function showBranchTarget(c,index) {
  const {goal,bounds} = branchPuzzles[index-branchStart];
  const w = bounds.right-bounds.left, h = bounds.bottom-bounds.top;
  const scale = 224/Math.max(w,h);
  c.fillStyle = "#f4ece3";
  c.fillRect(0,0,size,size);
  c.save();
  c.translate((size-w*scale)/2,(size-h*scale)/2);
  c.scale(scale,scale);
  c.translate(-bounds.left,-bounds.top);
  c.clip(joinedOutline(goal));
  branchImage(c,levels[index],bounds);
  c.restore();
}

function paintBranchLayers(c,layers,puzzle,flipFace = false) {
  for (const layer of layers) {
    const shape = polygon(layer.points);
    c.save();
    c.clip(shape);
    c.fillStyle = paperColor;
    c.fill(shape);
    moveMatrix(c,layer.matrix);
    c.drawImage(puzzle.faces[Number(layer.back!==flipFace)],sheetBounds.left,sheetBounds.top);
    c.restore();
    c.strokeStyle = "#8c78704d";
    c.lineWidth = .8;
    c.stroke(shape);
  }
}

function drawBranch(stack,animated) {
  const puzzle = branchPuzzles[index-branchStart];
  const state = puzzle.states.get(stack.join(""));
  const option = animated ? state.options[branchKeys.indexOf(animated.side)] : null;
  const shadow = joinedOutline(option?.fixed ?? state.layers);
  ctx.save();
  ctx.shadowColor = "#53336555";
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 9;
  ctx.fillStyle = paperColor;
  ctx.fill(shadow);
  ctx.restore();
  if (option) {
    paintBranchLayers(ctx,option.fixed,puzzle);
    const flipped = animated.fraction>=.5;
    const flatness = Math.cos(Math.PI*animated.fraction);
    const factor = 1-flatness;
    const {nx,ny,cut} = option;
    ctx.save();
    ctx.transform(1-factor*nx*nx,-factor*nx*ny,-factor*nx*ny,1-factor*ny*ny,factor*cut*nx,factor*cut*ny);
    paintBranchLayers(ctx,flipped ? [...option.moving].reverse() : option.moving,puzzle,flipped);
    ctx.restore();
    return;
  }
  paintBranchLayers(ctx,state.layers,puzzle);
  ctx.save();
  ctx.clip(shadow);
  ctx.setLineDash([5,5]);
  ctx.lineWidth = 1.45;
  state.options.forEach(({from,to},i)=>{
    const dx = to[0]-from[0], dy = to[1]-from[1];
    ctx.strokeStyle = i===0 ? "#7046b4" : "#a05b36";
    ctx.beginPath();
    ctx.moveTo(from[0]-900*dx,from[1]-900*dy);
    ctx.lineTo(from[0]+900*dx,from[1]+900*dy);
    ctx.stroke();
  });
  ctx.restore();
}

function createDrawing(stack,animated = null) {
  ctx.clearRect(0,0,760,440);
  ctx.save();
  ctx.translate(origin.x,origin.y);
  if (levels[index].branch) {
    drawBranch(stack,animated);
    ctx.restore();
    return;
  }
  if (levels[index].irregular) {
    drawIrregular(stack,animated);
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.shadowColor = "#53336558";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 11;
  ctx.fillStyle = paperColor;
  ctx.fillRect(0,0,size,size);
  for (const side of levels[index].sides) {
    if (!stack.includes(side) && animated?.side !== side) {
      ctx.fill(paperShape(geometry[side].flat,openings(side,false)),"evenodd");
    }
  }
  ctx.restore();
  artwork(ctx,index);
  for (const side of levels[index].sides) {
    ctx.fillStyle = paperColor;
    ctx.fillRect(...geometry[side].folded);
    if (!stack.includes(side) && animated?.side !== side) face(side,false);
  }
  for (const side of stack) {
    if (animated?.side !== side) face(side,true);
  }
  if (animated) {
    const spec = geometry[animated.side];
    const back = animated.fraction>=.5;
    const scale = Math.max(.013,Math.abs(Math.cos(animated.fraction*Math.PI)));
    ctx.save();
    ctx.translate(spec.vertical ? 0 : spec.axis,spec.vertical ? spec.axis : 0);
    ctx.scale(spec.vertical ? 1 : scale,spec.vertical ? scale : 1);
    ctx.translate(spec.vertical ? 0 : -spec.axis,spec.vertical ? -spec.axis : 0);
    face(animated.side,back);
    ctx.globalAlpha = (1-scale)*.16;
    ctx.fillStyle = "#4f356f";
    ctx.fill(paperShape(back ? spec.folded : spec.flat,openings(animated.side,back)),"evenodd");
    ctx.restore();
  }
  if (!isSolved(levels[index],stack)) {
    ctx.strokeStyle = "#886fab91";
    ctx.lineWidth = 1;
    ctx.setLineDash([4,5]);
    for (const side of levels[index].sides) {
      if (stack.includes(side)) continue;
      const {axis,vertical} = geometry[side];
      ctx.beginPath();
      ctx.moveTo(vertical ? 0 : axis,vertical ? axis : 0);
      ctx.lineTo(vertical ? size : axis,vertical ? axis : size);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function focusFlap(side) {
  el.flaps.querySelector('[data-side="'+side+'"]')?.focus({preventScroll:true});
}

function move(side,restoreFocus) {
  const level = levels[index];
  if (playing || isSolved(level,stack) || (level.branch && stack.length>=level.steps.length)) return;
  const before = stack;
  const after = level.branch ? [...before,side] : toggle(before,side);
  const folding = after.includes(side);
  const solved = isSolved(level,after);
  history.push({stack:before,count});
  if (folding) count++;
  suggested = null;
  playing = true;
  el.flaps.setAttribute("inert","");
  setControls();
  soundEffect();
  const duration = reducedMotion.matches ? 0 : 355;
  const start = performance.now();
  function frame(now) {
    const progress = duration ? Math.min(1,(now-start)/duration) : 1;
    if (progress < 1) {
      const eased = progress*progress*(3-2*progress);
      createDrawing(before,{side,fraction:folding ? eased : 1-eased});
      animationFrame = requestAnimationFrame(frame);
      return;
    }
    stack = after;
    playing = false;
    if (solved) {
      best[index] = Math.min(best[index] ?? count,count);
      save();
      soundEffect(true);
    }
    refresh();
    if (restoreFocus) {
      if (solved) el.next.focus();
      else if (level.branch && after.length===level.steps.length) el.undo.focus();
      else focusFlap(side);
    }
  }
  animationFrame = requestAnimationFrame(frame);
}

function setControls() {
  const solved = isSolved(levels[index],stack);
  el.undo.disabled = playing || !history.length;
  el.reset.disabled = playing || !history.length;
  el.hint.disabled = playing || solved;
  el.undo.classList.toggle("undo-suggested",suggested==="undo");
}

function branchButton(option,i) {
  const side = branchKeys[i];
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.side = side;
  button.className = "flap branch-option "+(i===0 ? "branch-a" : "branch-b")+(suggested===side ? " highlight" : "");
  const label = side.toUpperCase();
  button.textContent = label;
  button.setAttribute("aria-label","沿折痕 "+label+" 折叠");
  const arrow = document.createElement("span");
  arrow.setAttribute("aria-hidden","true");
  arrow.textContent = "→";
  arrow.style.transform = "rotate("+option.angle+"rad)";
  button.append(arrow);
  const [x,y] = option.marker;
  button.style.left = (origin.x+x)/760*100+"%";
  button.style.top = (origin.y+y)/440*100+"%";
  button.addEventListener("click",event=>move(side,event.detail===0));
  return button;
}

function buttonFor(side) {
  const irregular = levels[index].irregular;
  const spec = irregular ? shapedSheets[index-irregularStart].panels[side] : geometry[side];
  const back = stack.includes(side);
  let points;
  let rect;
  if (irregular) {
    // A crease-side strip remains clickable when tips overlap.
    points = back ? spec.points.map(point=>{
      const reflected = mirrorPoint(point,spec.hinge[0],spec.angle);
      return point.map((value,axis)=>.78*value+.22*reflected[axis]);
    }) : spec.flat;
    // Put the button's center inside the paper so a focused click hits it.
    const [cx,cy] = centerOf(points);
    const halfWidth = Math.max(...points.map(([x])=>Math.abs(x-cx)));
    const halfHeight = Math.max(...points.map(([,y])=>Math.abs(y-cy)));
    rect = [cx-halfWidth,cy-halfHeight,2*halfWidth,2*halfHeight];
  } else {
    rect = back ? [...spec.folded] : spec.flat;
  }
  if (back && !irregular) {
    // The middle of each strip never overlaps another strip.
    if (spec.vertical) {
      rect[0] = depth;
      rect[2] = size-2*depth;
    } else {
      rect[1] = depth;
      rect[3] = size-2*depth;
    }
  }
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.side = side;
  button.className = "flap"+(side===suggested ? " highlight" : "");
  button.setAttribute("aria-label",(back ? "展开" : "折叠")+spec.label+(irregular ? "纸片" : "侧纸边"));
  if (!irregular && openings(side,back).length) button.setAttribute("aria-description","纸片有镂空窗");
  button.title = button.getAttribute("aria-label");
  const [x,y,w,h] = rect;
  Object.assign(button.style,{left:(origin.x+x)/760*100+"%",top:(origin.y+y)/440*100+"%",width:w/760*100+"%",height:h/440*100+"%"});
  if (points) {
    button.classList.add("polygon-flap");
    button.style.clipPath = "polygon("+points.map(([px,py])=>((px-x)/w*100)+"% "+((py-y)/h*100)+"%").join(",")+")";
  }
  button.addEventListener("click",event=>move(side,event.detail===0));
  return button;
}

function targetPreview(solved) {
  const level = levels[index];
  const secret = level.secret && !solved;
  const showShadow = secret && !peek;
  el["target-label"].textContent = showShadow ? "目标剪影" : "目标图案";
  el["level-name"].textContent = secret ? level.season+"日谜题" : level.name;
  el["level-description"].textContent = level.description;
  el.target.setAttribute("aria-label",showShadow ? level.season+"日谜题的剪影" : "完整目标图案："+level.name);
  el.peek.hidden = !secret;
  el.peek.setAttribute("aria-pressed",String(Boolean(secret && peek)));
  el.peek.textContent = peek ? "返回剪影" : "查看完整图案";
  const preview = el.target.getContext("2d");
  if (showShadow) seasonTile(preview,index,true);
  else artwork(preview,index);
  el["branch-preview"].hidden = true;
  if (!level.branch || solved) return;
  const puzzle = branchPuzzles[index-branchStart];
  const options = puzzle.states.get(stack.join("")).options;
  if (!options.length) return;
  el["branch-preview"].hidden = false;
  options.forEach((option,i)=>{
    const canvas = el["preview-"+branchKeys[i]];
    const preview = canvas.getContext("2d");
    const {left,top,right,bottom} = paperBounds(option.layersAfter);
    const w = right-left, h = bottom-top;
    const scale = Math.min((canvas.width-12)/w,(canvas.height-12)/h);
    preview.clearRect(0,0,canvas.width,canvas.height);
    preview.save();
    preview.translate((canvas.width-w*scale)/2,(canvas.height-h*scale)/2);
    preview.scale(scale,scale);
    preview.translate(-left,-top);
    paintBranchLayers(preview,option.layersAfter,puzzle);
    preview.restore();
  });
}

const chapterLevels = levels.slice(seasonStart,irregularStart);
const levelCards = [];
const panoramaTiles = [];

function firstUncollectedSeason() {
  return chapterLevels.findIndex((_,i)=>!Number.isInteger(best[i+seasonStart]));
}

function updateCollection() {
  levelCards.forEach(({button,label,image},i)=>{
    const level = levels[i];
    const collected = Number.isInteger(best[i]);
    button.setAttribute("aria-current",String(i===index));
    button.querySelector("small").textContent = collected ? "✓ "+best[i]+" 折" : "第 "+String(i+1).padStart(2,"0")+" 关";
    const concealed = level.secret && !collected;
    label.textContent = concealed ? level.season+"日谜题" : level.name;
    if (image.dataset.concealed!==String(Boolean(concealed))) {
      const thumb = image.getContext("2d");
      if (concealed) seasonTile(thumb,i,true);
      else artwork(thumb,i);
      image.dataset.concealed = String(Boolean(concealed));
    }
  });
  let collectedCount = 0;
  panoramaTiles.forEach(({tile,image,label},i)=>{
    const collected = Number.isInteger(best[i+seasonStart]);
    if (collected) collectedCount++;
    image.hidden = !collected;
    tile.classList.toggle("collected",collected);
    tile.setAttribute("aria-label",chapterLevels[i].season+(collected ? " · "+chapterLevels[i].name+" · 已收藏" : " · 待收集"));
    label.hidden = collected;
  });
  el["chapter-progress"].textContent = "已收藏 "+collectedCount+" / "+chapterLevels.length;
  el["chapter-note"].textContent = collectedCount===chapterLevels.length ? "四季长图已拼好。" : "每通关一次，收集一幅小画。集齐四季，拼成一张长图。";
  el.panorama.classList.toggle("assembled",collectedCount===chapterLevels.length);
}

function refresh() {
  const level = levels[index];
  const solved = isSolved(level,stack);
  const allFolded = stack.length === (level.branch ? level.steps.length : level.sides.length);
  const total = levels.filter((_,i)=>Number.isInteger(best[i])).length;
  const activeSide = el.flaps.contains(document.activeElement) ? document.activeElement.dataset.side : null;
  createDrawing(stack);
  const buttons = level.branch ? branchPuzzles[index-branchStart].states.get(stack.join("")).options.map(branchButton) :
    level.sides.map(buttonFor);
  el.flaps.replaceChildren(...(solved ? [] : buttons));
  el.flaps.removeAttribute("inert");
  if (activeSide && !solved) focusFlap(activeSide);
  el.board.classList.toggle("complete",solved);
  el["status-card"].classList.toggle("solved",solved);
  el.moves.textContent = count;
  el.progress.textContent = "已完成 "+total+" / "+levels.length;
  el["status-icon"].textContent = solved ? "✓" : "✦";
  el["status-title"].textContent = solved ? (total===levels.length ? "图鉴已集齐" : "拼好啦") : "折纸手记";
  el.next.hidden = !solved;
  const chapterComplete = level.season && firstUncollectedSeason()===-1;
  el.next.firstChild.textContent = chapterComplete ? "查看四季长图 " :
    (index===irregularStart-1 ? "继续收集 " : (index===levels.length-1 ? "回到分支第一关 " : "下一关 "));
  if (solved) {
    el.caption.textContent = "图案完整 · "+level.name;
    el["status-text"].textContent = "本次 "+count+" 折 · 最佳 "+best[index]+" 折";
  } else if (level.branch) {
    const stage = "第 "+(stack.length+1)+" / "+level.steps.length+" 折";
    el.caption.textContent = allFolded ? "图案没有对齐，撤销一折再试。" : stage+" · 选择折痕 A 或 B";
    el["status-text"].textContent = suggested==="undo" ? "这条路线需要回退。撤销上一步，再看提示。" :
      (suggested ? "试试沿折痕 "+suggested.toUpperCase()+" 折叠。" :
      (allFolded ? "对照目标图案，找出哪一步把图案折偏了。" : "每条折痕都会带动它一侧的整叠纸。可以先比较两种折后的纸形。"));
  } else if (suggested) {
    const action = stack.includes(suggested) ? "展开" : "折起";
    const part = level.irregular ? panelLabels[suggested]+"纸片" : geometry[suggested].label+"侧纸边";
    const message = "试试"+action+part+"。";
    el.caption.textContent = message;
    el["status-text"].textContent = message;
  } else if (allFolded) {
    el.caption.textContent = level.holes ? "有些线索被挡住了，试着换个折叠顺序。" : "有图案被盖住了，试着换个折叠顺序。";
    el["status-text"].textContent = "点纸片中央可展开，也可以撤销刚才的操作。";
  } else {
    el.caption.textContent = stack.length ? "再折 "+(level.sides.length-stack.length)+" 片纸边" : "点一下带箭头的纸边";
    el["status-text"].textContent = level.irregular ? "点击箭头，沿虚线翻起整侧纸张。" :
      (level.holes ? "镂空会露出下面一层。看看哪些图案应该从窗里露出来。" :
      (level.order.length ? "重叠的地方会留下最后折上来的纸片。" : "观察折起的图案，把断开的部分接上。"));
  }
  targetPreview(solved);
  updateCollection();
  setControls();
}

function loadLevel(newIndex) {
  cancelAnimationFrame(animationFrame);
  index = newIndex;
  stack = [];
  count = 0;
  history = [];
  suggested = null;
  playing = false;
  peek = false;
  el["branch-preview"].open = false;
  el["level-tag"].textContent = "第 "+String(index+1).padStart(2,"0")+" 关";
  el["level-kind"].textContent = levels[index].kind;
  save();
  refresh();
}

function undo() {
  if (playing || !history.length) return;
  const previous = history.pop();
  stack = previous.stack;
  count = previous.count;
  suggested = null;
  refresh();
}

function hint() {
  if (playing || isSolved(levels[index],stack)) return;
  const level = levels[index];
  const route = stack.join("");
  suggested = level.branch ? (level.goal.startsWith(route) ? level.goal[stack.length] : "undo") : solutionStep(level,stack);
  refresh();
}

function selectLevel(i) {
  if (i!==index) loadLevel(i);
  el.board.scrollIntoView({block:"nearest"});
  (el.flaps.querySelector("button") ?? el.reset).focus({preventScroll:true});
}

levels.forEach((level,i)=>{
  const button = document.createElement("button");
  button.type = "button";
  button.className = "level";
  const image = document.createElement("canvas");
  image.width = 260;
  image.height = 260;
  image.setAttribute("aria-hidden","true");
  const label = document.createElement("span");
  const title = document.createElement("strong");
  label.append(title,document.createElement("small"));
  button.append(image,label);
  button.addEventListener("click",()=>selectLevel(i));
  (level.branch ? el["branch-levels"] : (level.irregular ? el["irregular-levels"] : (level.season ? el["season-levels"] : el.levels))).append(button);
  levelCards.push({button,label:title,image});
});

chapterLevels.forEach((level,i)=>{
  const tile = document.createElement("div");
  tile.className = "panorama-tile";
  tile.setAttribute("role","img");
  const image = document.createElement("canvas");
  image.width = image.height = size;
  image.setAttribute("aria-hidden","true");
  artwork(image.getContext("2d"),i+seasonStart);
  const label = document.createElement("span");
  label.textContent = level.season;
  tile.append(image,label);
  el.panorama.append(tile);
  panoramaTiles.push({tile,image,label});
});

function showSound() {
  el.sound.setAttribute("aria-pressed",String(sound));
  el["sound-label"].textContent = sound ? "音效开" : "音效关";
}

el.sound.addEventListener("click",()=>{
  sound = !sound;
  showSound();
  save();
  soundEffect();
});
el.help.addEventListener("click",()=>el.instructions.showModal());
el.peek.addEventListener("click",()=>{
  peek = !peek;
  targetPreview(false);
});
el["chapter-play"].addEventListener("click",()=>selectLevel(seasonStart+Math.max(0,firstUncollectedSeason())));
el["irregular-play"].addEventListener("click",()=>selectLevel(irregularStart));
el["branch-play"].addEventListener("click",()=>selectLevel(branchStart));
el.undo.addEventListener("click",undo);
el.hint.addEventListener("click",hint);
el.reset.addEventListener("click",()=>loadLevel(index));
el.next.addEventListener("click",()=>{
  const remaining = firstUncollectedSeason();
  if (levels[index].season && remaining===-1) {
    document.getElementById("chapter-title").focus({preventScroll:true});
    el.panorama.scrollIntoView({block:"center"});
    return;
  }
  if (index===irregularStart-1) {
    selectLevel(seasonStart+remaining);
    return;
  }
  if (index<levels.length-1) {
    selectLevel(index+1);
    return;
  }
  selectLevel(branchStart);
});
document.addEventListener("keydown",event=>{
  if (el.instructions.open || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
  const key = event.key.toLowerCase();
  if (key==="z") undo();
  if (key==="h") hint();
  if (key==="r" && !playing && history.length) loadLevel(index);
});

showSound();
loadLevel(index);
