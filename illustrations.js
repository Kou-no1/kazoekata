/* Original vector illustrations drawn for かぞえかた名人. */
(() => {
const I="#243d55", R="#d86a4e", Y="#edbd68", B="#7ba6c1", P="#e2bca9", W="#fff9e9", G="#8aa99a", N="#dfe8ed";
const rect=(x,y,w,h,f=W,r=5)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'"/>';
const circ=(x,y,r,f=W)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>';
const ell=(x,y,rx,ry,f=W)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"/>';
const path=(d,f="none")=>'<path d="'+d+'" fill="'+f+'"/>';
const line=(x,y,X,Y)=>path("M"+x+" "+y+"L"+X+" "+Y);
const dot=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="2.7" stroke="none" fill="'+I+'"/>';
const txt=(s,x,y,size=28)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" font-weight="700" fill="'+I+'" stroke="none">'+s+'</text>';
const apple=(x,y)=>'<g transform="translate('+x+' '+y+')">'+path("M0 -13C-24 -26 -27 2 -18 18Q-8 35 0 23Q11 34 21 14Q31 -23 0 -13Z",R)+path("M0 -12Q-2 -26 6 -32")+path("M2 -24Q13 -42 26 -28Q15 -17 2 -24Z",G)+'</g>';
const book=(x,y,f)=>rect(x,y,27,66,f,3)+line(x+7,y+2,x+7,y+64)+rect(x+11,y+12,12,22,W,1);
const fish=(x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+path("M-36 0Q-13 -26 15 -13L35 -24L29 0L35 24L15 13Q-13 26 -36 0Z",B)+path("M-5 -16L8 -29L19 -12",Y)+dot(-22,-3)+path("M-11 -12Q-1 0 -11 12")+'</g>';
const bird=(x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+ell(0,7,30,23,B)+circ(-17,-13,17,Y)+path("M-33 -14L-49 -7L-32 -4Z",R)+path("M14 -2L38 -18L29 12Z",B)+path("M-7 4Q22 -9 16 19Q3 27 -7 4Z",W)+dot(-21,-17)+line(-6,28,-8,39)+line(7,28,10,39)+'</g>';
const flower=(x,y)=>'<g transform="translate('+x+' '+y+')">'+path("M0 0Q4 26 -5 49")+path("M0 29Q-27 15 -23 34Q-8 44 0 29Z",G)+path("M0 35Q25 18 24 34Q12 46 0 35Z",G)+[-90,-18,54,126,198].map(a=>'<ellipse cx="0" cy="-17" rx="10" ry="15" transform="rotate('+a+') rotate(90)" fill="'+R+'"/>').join("")+circ(0,0,10,Y)+'</g>';
const shoe=(x,y)=>'<g transform="translate('+x+' '+y+')">'+path("M-30 -17H-9L-5 5Q9 1 19 9L31 15V28H-30Z",B)+rect(-31,25,63,9,W,3)+line(-5,4,7,5)+line(-5,12,11,12)+'</g>';
const cup=(x,y)=>'<g transform="translate('+x+' '+y+')">'+path("M-29 -27H24L18 26H-22Z",W)+path("M24 -18Q51 -22 47 -2Q45 12 20 10", "none")+ell(-3,-27,26,7,B)+path("M-11 -40Q-17 -48 -11 -57M5 -40Q-1 -48 5 -57")+'</g>';
const house=(x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+rect(-40,-5,80,61,W,2)+path("M-49 -3L0 -43L49 -3Z",R)+rect(-12,20,24,36,B,1)+rect(-32,7,15,17,Y,1)+rect(19,7,15,17,Y,1)+'</g>';
const person=(x,y,s=1,f=B)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+circ(0,-25,15,P)+path("M-22 -7Q0 -18 22 -7L28 25H-28Z",f)+path("M-10 25V46M10 25V46M-22 -2L-36 18M22 -2L36 18")+dot(-5,-26)+dot(5,-26)+path("M-4 -19Q0 -15 4 -19")+'</g>';
const letter=(x,y)=>rect(x,y,100,67,W,5)+path("M"+x+" "+y+"L"+(x+50)+" "+(y+37)+"L"+(x+100)+" "+y)+path("M"+x+" "+(y+67)+"L"+(x+34)+" "+(y+33)+"M"+(x+100)+" "+(y+67)+"L"+(x+66)+" "+(y+33));
const calendar=()=>rect(38,24,104,87,W,6)+rect(38,24,104,25,R,5)+line(60,14,60,34)+line(120,14,120,34)+[0,1,2].map(y=>[0,1,2,3].map(x=>rect(48+x*23,56+y*16,14,10,y===1&&x===1?Y:N,2)).join("")).join("");
const clock=()=>circ(90,69,45,W)+path("M90 39V69L113 82")+dot(90,69)+[0,90,180,270].map(a=>'<g transform="rotate('+a+' 90 69)">'+line(90,29,90,35)+'</g>').join("");
const plate=()=>ell(90,72,65,42,W)+ell(90,72,48,28,Y)+path("M50 65Q68 43 89 63Q101 82 77 92Q52 88 50 65Z",R)+[0,1,2,3].map(i=>ell(100+i*8,65+i%2*14,8,5,W)).join("");
const bookstack=()=>book(47,29,B)+book(78,21,Y)+book(109,33,R);
const train=()=>rect(24,35,65,52,B,7)+rect(95,35,61,52,Y,7)+rect(34,45,20,21,W,2)+rect(59,45,20,21,W,2)+rect(105,45,20,21,W,2)+rect(130,45,16,21,W,2)+line(89,76,95,76)+[40,73,109,142].map(x=>circ(x,94,8,I)).join("")+line(17,107,163,107);
const art={
car:"",dog:"",
blocks:rect(35,65,43,43,Y)+rect(80,65,43,43,B)+rect(58,20,43,43,R),
apple:apple(65,71)+apple(119,78),
pencil:'<g transform="rotate(-30 90 70)">'+rect(78,13,24,83,Y,2)+rect(78,13,24,13,R,2)+path("M78 96L90 122L102 96Z",W)+path("M85 111L90 122L95 111Z",I)+line(90,28,90,96)+'</g>',
paper:rect(41,29,84,83,B,2)+rect(53,19,84,83,W,2)+line(68,43,120,43)+line(68,56,112,56)+line(68,69,119,69),
books:bookstack(),
monitor:rect(27,21,126,76,B,6)+rect(36,30,108,58,W,3)+path("M80 97V110H56V117H124V110H100V97",Y),
box:path("M28 41L86 17L151 41L94 67Z",Y)+path("M28 41V99L94 123V67Z",P)+path("M151 41V99L94 123V67Z",Y)+path("M58 29L123 55V80L109 85V62",W),
bag:path("M49 39L58 20H122L131 39L146 109Q92 126 34 109Z",Y)+path("M53 37H127M61 24H119")+rect(63,57,54,34,W)+txt("米",90,83,21),
bundle:path("M60 98L45 30M84 98L77 22M99 98L120 28M112 98L138 41", "none")+flower(43,30)+flower(79,22)+flower(123,28)+path("M48 73L90 116L135 73Z",P)+path("M77 101Q90 87 104 101L95 109L108 120M95 109L78 120",R),
pair:rect(28,32,52,64,B,6)+rect(100,32,52,64,Y,6)+path("M80 64H100")+circ(90,64,4,R),
glove:path("M30 64L25 46Q28 39 38 48L44 54V24Q47 17 53 23V41V18Q58 12 64 18V42V23Q70 18 75 24V47V32Q82 29 85 37V73Q80 95 73 106H48V93Z",B)+path("M150 64L155 46Q152 39 142 48L136 54V24Q133 17 127 23V41V18Q122 12 116 18V42V23Q110 18 105 24V47V32Q98 29 95 37V73Q100 95 107 106H132V93Z",B),
chair:rect(51,22,63,43,B,8)+rect(46,70,80,17,Y,4)+path("M57 87L51 119M115 87L121 119M59 65V70M107 65V70"),
mirror:ell(90,65,48,51,Y)+ell(90,65,39,42,N)+path("M68 39L86 26M67 56L103 30"),
tofu:path("M36 47L93 24L145 49L88 73Z",W)+path("M36 47V92L88 116V73Z",N)+path("M145 49V94L88 116V73Z",W)+path("M94 35L126 49"),
tent:path("M22 104L91 20L159 104Z",Y)+path("M91 20L128 104H53Z",R)+path("M91 60L110 104H72Z",W)+line(14,104,166,104),
tower:path("M75 111L87 46H94L106 111Z",B)+circ(91,43,7,Y)+path("M91 43L66 12Q85 5 91 43L125 33Q124 49 91 43L89 81Q73 73 91 43Z",W)+rect(63,111,57,10,R),
flower:flower(90,52),
cat:ell(91,85,44,28,B)+path("M119 86Q156 82 151 58Q147 45 139 56", "none")+path("M46 54L42 22L66 39Q85 30 99 39L119 22L118 64Q116 89 81 89Q44 87 46 54Z",Y)+dot(65,61)+dot(99,61)+path("M77 71L82 75L87 71Z",R)+path("M82 75V80M47 67L31 63M47 74L31 78M117 67L132 63M117 74L132 78"),
elephant:ell(96,69,55,38,B)+rect(63,91,20,27,B,4)+rect(113,91,20,27,B,4)+circ(54,63,30,B)+ell(79,65,20,28,P)+path("M34 70V99Q34 112 20 108Q10 103 16 93",B)+dot(43,56)+path("M39 79L24 82L37 88Z",W),
bird:bird(90,67,1.15),
fish:fish(90,70,1.5),
person:person(90,62,1.25),
badge:rect(37,30,106,80,W,6)+rect(75,15,30,19,B,4)+circ(66,58,13,P)+path("M44 91Q66 66 88 91",B)+line(98,53,131,53)+line(98,65,124,65)+line(98,79,131,79),
statue:rect(49,108,82,12,Y,2)+path("M62 107Q55 78 74 68L73 48Q70 25 90 21Q110 25 107 48L106 68Q125 78 118 107Z",B)+path("M66 91Q90 72 114 91M77 49L83 51M97 51L103 49M84 59Q90 62 96 59"),
flock:bird(52,45,.58)+bird(120,37,.53)+bird(94,96,.62),
plant:rect(62,80,56,35,Y,4)+path("M54 77H126L119 92H61Z",R)+path("M90 77V28M90 53Q47 57 48 30Q79 19 90 53Z",G)+path("M90 43Q110 12 138 21Q132 49 90 43Z",G),
cup:cup(90,80),
plate:plate(),
chopsticks:rect(27,97,126,12,Y,4)+'<g transform="rotate(17 90 65)">'+path("M72 12H81L78 117H75Z",R)+path("M95 12H104L101 117H98Z",B)+'</g>',
slice:path("M39 91L95 20L144 91Z",Y)+path("M39 91V111H144V91Z",P)+path("M39 98H144M39 104H144")+path("M95 22L144 91H39Z",W)+circ(97,53,11,R),
beans:[[52,51,-25],[89,42,18],[123,58,-10],[64,94,22],[105,91,-25]].map(([x,y,a])=>'<ellipse cx="'+x+'" cy="'+y+'" rx="17" ry="11" transform="rotate('+a+' '+x+' '+y+')" fill="'+Y+'"/>').join(""),
grapes:path("M88 26Q89 12 103 12M90 26Q57 10 53 28Q69 42 90 26Z",G)+[[70,43],[98,43],[125,43],[82,67],[112,67],[95,90],[95,111]].map(([x,y])=>circ(x,y,15,"#a5a0c4")).join(""),
noodles:ell(90,82,66,34,W)+[0,1,2,3,4].map(i=>path("M40 "+(66+i*8)+"Q60 "+(45+i*8)+" 80 "+(66+i*8)+"T120 "+(66+i*8)+"T143 "+(66+i*8))).join(""),
bread:path("M40 51Q18 16 68 15Q90 0 112 15Q162 16 140 51V115H40Z",Y)+path("M51 53Q34 27 71 26Q90 13 109 26Q146 27 129 53V104H51Z",W),
can:rect(54,29,72,84,R,9)+ell(90,29,36,11,N)+ell(90,113,36,9,N)+rect(62,49,56,42,W,3)+path("M81 26Q89 18 98 26Q91 33 81 26Z",B),
bottle:rect(76,13,28,18,R,3)+path("M78 31V48L58 63V117H122V63L102 48V31Z",B)+rect(59,71,62,31,W,2)+path("M75 55H105"),
drop:path("M90 17Q79 42 61 64Q33 105 73 119Q101 131 124 107Q144 85 112 50Z",B)+path("M63 76Q55 95 72 105"),
skewer:'<g transform="rotate(-30 90 65)">'+rect(87,9,6,115,Y,1)+circ(90,34,18,P)+circ(90,65,18,W)+circ(90,96,18,G)+'</g>',
rice:rect(44,41,92,74,Y,3)+path("M44 41L62 21H118L136 41Z",P)+[0,1,2,3,4,5].map(i=>ell(68+i*9,31+(i%2)*5,6,3,W)).join("")+txt("合",90,88,27),
bale:rect(29,37,122,71,Y,29)+[49,70,110,131].map(x=>path("M"+x+" 40V105")).join("")+path("M33 66H147M33 79H147"),
meal:rect(24,31,132,82,R,5)+rect(34,40,52,63,W,3)+rect(94,40,52,28,Y,3)+rect(94,74,52,29,G,3)+[0,1,2,3,4,5].map(i=>ell(46+i%2*23,55+Math.floor(i/2)*16,8,5,N)).join(""),
shirt:path("M50 27L72 16Q90 36 108 16L130 27L151 58L126 73L117 61V116H63V61L54 73L29 58Z",B)+path("M72 16Q90 45 108 16"),
shoes:shoe(56,50)+shoe(119,76),
kimono:path("M57 20L79 15L90 29L101 15L123 20L153 82L121 94L113 65V117H67V65L59 94L27 82Z",B)+path("M79 15L116 76M101 15L71 65")+rect(67,65,46,20,Y,2)+circ(90,75,8,R),
cloth:rect(40,32,92,72,P,6)+ell(40,68,16,36,Y)+ell(40,68,7,18,W)+path("M132 32L149 44V113L132 104Z",R)+line(71,34,71,102)+line(92,34,92,102),
train:train(),
plane:path("M80 57L26 86L24 96L80 81L85 109L68 119L69 125L90 121L111 125L112 119L95 109L100 81L156 96L154 86L100 57V32Q90 8 80 32Z",B)+path("M85 34Q90 21 95 34"),
ship:path("M24 79H155L142 108H42Z",B)+rect(55,43,72,36,W,3)+rect(79,23,30,20,R,2)+[66,84,102].map(x=>rect(x,53,12,11,B,1)).join("")+path("M16 119Q28 111 40 119T64 119T88 119T112 119T136 119T160 119"),
boat:path("M26 82H154L126 106H54Z",Y)+line(86,22,86,81)+path("M86 25L139 74H86Z",W)+path("M82 36L45 74H82Z",R)+path("M18 116Q30 109 42 116T66 116T90 116T114 116T138 116T162 116"),
house:house(90,63,1.05),
building:rect(40,18,100,99,B,2)+[0,1,2].map(y=>[0,1,2].map(x=>rect(50+x*30,28+y*25,20,16,W,2)).join("")).join("")+rect(78,96,24,21,Y,1),
door:rect(51,14,78,103,Y,4)+rect(61,24,58,93,W,2)+circ(106,70,4,R),
stairs:path("M24 115V97H51V74H78V51H105V28H132V9H153V115Z",B)+path("M24 115H159"),
school:rect(23,48,134,69,W,2)+rect(68,24,44,93,B,2)+path("M61 24L90 7L119 24Z",R)+circ(90,47,12,Y)+path("M90 39V47L97 51")+rect(78,87,24,30,Y,1)+[33,124].map(x=>rect(x,62,22,17,B,1)+rect(x,87,22,17,B,1)).join(""),
office:rect(38,27,104,89,B,3)+rect(68,17,44,10,Y,2)+[0,1,2].map(i=>rect(49,40+i*22,31,13,W,2)+rect(100,40+i*22,31,13,W,2)).join("")+rect(81,90,18,26,Y,1),
pin:path("M90 119Q49 77 49 54Q49 15 90 15Q131 15 131 54Q131 77 90 119Z",R)+circ(90,54,17,W),
letter:letter(40,35),
lines:rect(45,19,90,100,W,3)+[0,1,2,3,4,5].map(i=>line(60,35+i*14,120-i%3*8,35+i*14)).join(""),
quiz:rect(43,16,94,105,W,5)+txt("?",90,79,64)+line(65,99,115,99),
music:path("M74 95V26L130 14V85L120 85V42L84 50V95Z",B)+ell(62,96,19,13,R)+ell(117,86,18,12,R),
painting:rect(28,24,124,94,Y,5)+rect(39,35,102,72,W,3)+circ(112,55,11,R)+path("M40 105L78 61L100 88L113 73L140 105Z",B),
newspaper:rect(36,23,108,93,W,3)+txt("NEWS",90,44,15)+rect(47,51,39,34,B,2)+[0,1,2,3].map(i=>line(94,54+i*10,134,54+i*10)).join("")+line(47,95,134,95)+line(47,105,134,105),
scroll:rect(50,19,80,101,Y,3)+rect(40,13,100,15,R,7)+rect(40,111,100,15,R,7)+rect(59,36,62,67,W,2)+path("M63 95L89 55L108 80L120 67V103H59Z",B),
poem:rect(41,15,98,108,W,4)+[0,1,2].map(i=>line(62+i*26,30,62+i*26,96-i*10)).join("")+circ(116,106,8,R),
pill:'<g transform="rotate(-35 90 70)">'+rect(65,22,50,96,W,25)+path("M65 70V47Q65 22 90 22Q115 22 115 47V70Z",R)+line(65,70,115,70)+'</g>',
clipboard:rect(45,27,90,94,B,6)+rect(53,35,74,77,W,3)+rect(71,17,38,23,Y,4)+[0,1,2].map(i=>path("M63 "+(53+i*20)+"l5 5 8 -9")+line(83,55+i*20,117,55+i*20)).join(""),
repeat:path("M47 65Q47 29 88 29H128L116 15M128 29L116 43M133 73Q133 110 92 110H52L64 96M52 110L64 124", "none")+circ(47,66,5,R)+circ(133,73,5,B),
numbers:rect(25,44,39,55,B)+rect(70,44,39,55,Y)+rect(115,44,39,55,R)+txt("1",45,83)+txt("2",90,83)+txt("3",135,83),
cake:rect(37,68,106,48,Y,4)+ell(90,69,53,14,W)+path("M37 84Q50 104 63 84Q76 104 90 84Q104 104 117 84Q130 104 143 84")+[66,90,114].map(x=>rect(x-3,39,6,24,R,1)+path("M"+x+" 20q-11 17 0 17q11 0 0 -17Z",Y)).join(""),
coin:circ(90,69,49,Y)+circ(90,69,40,W)+txt("¥",90,88,49),
clock:clock(),
calendar:calendar(),
fishMarket:rect(18,31,144,83,N,8)+path("M25 42L155 105M25 105L155 42", "none")+fish(90,70,1.4),
fishSlice:path("M44 48Q91 11 137 47L149 88Q126 116 91 112Q47 111 31 88Z",P)+path("M55 53Q89 37 124 53L133 82Q113 99 91 96Q63 99 48 82Z",R)+path("M67 55Q57 77 75 90M92 47V96M117 55Q128 77 109 90", "none")+circ(92,76,8,W),
grapeSingle:ell(90,73,35,42,"#a5a0c4")+path("M90 31Q87 19 99 13")+path("M73 51Q64 68 71 78", "none"),
banana:path("M38 34Q70 83 133 53L149 35Q162 41 149 53Q122 105 79 107Q48 105 27 53Z",Y)+path("M33 44Q58 91 98 91Q127 89 145 51")+path("M27 53L25 39L38 34L44 43Z",G),
bananaBunch:path("M30 33Q57 82 123 55L144 36Q154 42 141 61Q105 109 69 100Q39 87 25 48Z",Y)+path("M45 27Q83 73 142 47L157 27Q164 43 153 57Q122 101 89 90Q59 77 40 43Z",Y)+path("M27 49Q53 99 112 86L145 68Q149 80 135 92Q87 127 52 113Q29 99 22 61Z",Y)+path("M22 61L18 41L45 27L51 38Z",G),
grain:'<g transform="rotate(-28 90 70)">'+ell(90,70,21,45,W)+path("M90 28Q103 68 90 112")+'</g>',
riceBowl:ell(90,63,52,32,W)+[0,1,2,3,4].map(i=>ell(58+i*16,48+(i%2)*8,12,7,W)).join("")+path("M36 66H144Q134 113 90 115Q46 113 36 66Z",B)+path("M48 88Q90 109 132 88", "none"),
shoe:shoe(90,71),
chopstick:'<g transform="rotate(24 90 70)">'+path("M84 12H96L92 125H88Z",R)+line(86,30,94,30)+'</g>',
oneGlove:'<g transform="translate(35 0)">'+path("M30 64L25 46Q28 39 38 48L44 54V24Q47 17 53 23V41V18Q58 12 64 18V42V23Q70 18 75 24V47V32Q82 29 85 37V73Q80 95 73 106H48V93Z",B)+'</g>',
railcar:rect(23,36,134,58,B,8)+[35,65,95,125].map(x=>rect(x,46,22,22,W,2)).join("")+rect(82,72,16,22,Y,2)+circ(51,100,9,I)+circ(130,100,9,I)+line(18,115,163,115),
emptyPlate:ell(90,69,67,45,W)+ell(90,69,51,31,N)+ell(90,69,40,23,W),
breadSlice:path("M43 54Q22 18 69 20Q90 5 111 20Q158 18 137 54V116H43Z",Y)+path("M53 56Q41 34 73 31Q90 18 107 31Q139 34 127 56V106H53Z",W)+[0,1,2,3,4].map(i=>ell(65+(i%3)*23,62+Math.floor(i/3)*24,4,6,P)).join(""),
tofuSlice:path("M36 67L92 44L143 69L87 92Z",W)+path("M36 67V87L87 112V92Z",N)+path("M143 69V89L87 112V92Z",W),
rabbit:ell(103,91,40,27,W)+circ(53,86,13,W)+ell(71,35,10,30,W)+ell(97,33,10,31,W)+ell(71,35,4,20,P)+ell(97,33,4,20,P)+circ(83,74,30,W)+dot(73,70)+dot(93,70)+path("M78 79L83 83L88 79Z",R)+path("M83 83L80 89M83 83L86 89"),
squid:path("M90 12L53 67L67 79Q90 97 113 79L127 67Z",P)+path("M64 46L47 57L51 82L68 73M116 46L133 57L129 82L112 73",B)+[0,1,2,3,4].map(i=>path("M"+(68+i*11)+" 83Q"+(58+i*15)+" 105 "+(65+i*12)+" 122")).join("")+dot(76,68)+dot(104,68),
squidMarket:rect(20,25,140,96,N,8)+path("M90 34L58 71Q90 101 122 71Z",P)+[0,1,2,3].map(i=>path("M"+(68+i*14)+" 85Q"+(60+i*18)+" 96 "+(65+i*16)+" 110")).join("")+dot(78,70)+dot(102,70),
bicycle:circ(44,87,29,W)+circ(137,87,29,W)+path("M44 87L77 43L107 87H44L85 85L117 43L137 87M107 87L117 43M117 43L113 29H137M67 43H86", "none")+circ(87,87,8,Y)+line(87,87,94,97),
beetle:ell(90,83,28,36,R)+circ(90,43,17,I)+path("M83 28L74 15L80 10L90 25L100 10L106 15L97 28",I)+line(90,48,90,119)+[0,1,2].map(i=>path("M66 "+(60+i*21)+"L44 "+(50+i*24)+"L33 "+(63+i*25)+"M114 "+(60+i*21)+"L136 "+(50+i*24)+"L147 "+(63+i*25))).join(""),
giraffe:ell(100,88,39,24,Y)+path("M70 84L67 26L82 26L104 75Z",Y)+ell(61,25,25,15,Y)+path("M57 12V3M74 12V3")+dot(53,22)+rect(76,99,10,27,Y,2)+rect(119,99,10,27,Y,2)+path("M139 85Q154 88 156 104", "none")+[ [76,51],[83,70],[108,84],[126,95],[90,96] ].map(([x,y])=>circ(x,y,5,R)).join(""),
penguin:ell(90,74,39,49,I)+ell(90,83,29,36,W)+circ(90,34,27,I)+ell(79,38,11,15,W)+ell(101,38,11,15,W)+dot(80,36)+dot(100,36)+path("M82 47L90 55L98 47Z",Y)+path("M55 59L36 92L57 87M125 59L144 92L123 87",B)+ell(73,121,16,7,Y)+ell(107,121,16,7,Y),
ball:circ(90,70,47,W)+path("M90 43L112 58L104 84H76L68 58Z",I)+path("M90 43V23M112 58L133 43M104 84L122 105M76 84L58 105M68 58L47 43")
};

Object.assign(art,{
memorial:rect(49,107,82,15,I,3)+rect(65,90,50,17,Y,3)+path("M67 90V32Q90 3 113 32V90Z",I)+path("M74 85V35Q90 13 106 35V85Z",Y)+rect(79,38,22,42,I,2)+line(85,48,95,48)+line(85,57,95,57)+line(85,66,95,66),
rider:path("M30 86L24 61L42 37L59 43L66 60L115 57Q141 58 146 75L153 101L146 105L134 82L129 114H119L115 88L73 87L64 115H54L57 82L43 76Z",P)+path("M141 72Q164 75 157 99",I)+circ(88,23,12,W)+path("M75 36L101 36L109 59L98 69L87 51L75 64L62 59Z",B)+path("M90 60L104 83L96 93M101 46L124 52", "none")+dot(43,53),
scissors:ell(49,99,23,19,R)+ell(106,104,23,19,B)+ell(49,99,13,10,W)+ell(106,104,13,10,W)+path("M62 85L132 14Q148 6 141 25L83 91Z",N)+path("M93 89L36 15Q21 7 28 26L72 92Z",N)+circ(78,77,6,Y),
lunchBox:rect(16,34,148,84,P,6)+rect(23,40,134,70,W,4)+rect(25,43,64,64,Y,3)+[0,1,2,3,4].map(i=>ell(35+i*10,69,7,12,W)).join("")+rect(94,43,59,29,G,3)+rect(94,77,59,29,R,3)+ell(110,88,9,6,Y)+ell(137,90,9,6,Y),
strawHat:ell(90,108,77,12,N)+path("M17 102L83 18Q90 8 97 18L163 102Q90 123 17 102Z",Y)+[36,57,79,101,123,144].map(x=>path("M90 20L"+x+" 106")).join("")+path("M41 73Q90 87 139 73M28 91Q90 105 152 91"),
teaSet:ell(90,100,68,18,N)+path("M45 44H119L113 87Q82 108 50 87Z",W)+ell(82,44,37,11,Y)+path("M119 52Q153 45 151 69Q148 87 117 80",W)+path("M52 69Q83 83 115 69",B),
donation:rect(31,61,118,64,Y,4)+path("M24 61L41 43H139L156 61Z",P)+rect(64,49,52,5,I,1)+circ(90,22,17,Y)+txt("¥",90,28,18)+path("M84 38L90 46L96 38",R)+txt("寄付",90,102,23),
bell:path("M38 100L49 33Q90 9 131 33L142 100Z",Y)+ell(90,100,55,11,P)+path("M73 24Q73 6 90 6Q107 6 107 24M48 54H132M44 76H136")+[63,90,117].map(x=>circ(x,44,5,P)).join("")+rect(86,108,8,15,I,2),
postcard:rect(16,28,148,82,W,5)+rect(128,34,25,28,P,2)+[0,1,2,3,4,5,6].map(i=>rect(35+10*i,38,8,10,"none",1)).join("")+[0,1,2].map(i=>line(31,67+i*11,95,67+i*11)).join("")+line(107,36,107,101),
bank:path("M15 39L90 10L165 39Z",B)+rect(22,39,136,10,Y,1)+[37,66,96,125].map(x=>rect(x,52,15,59,W,2)).join("")+rect(17,111,146,10,N,2)+txt("銀行",90,33,16),
medicine:rect(56,34,68,85,W,8)+rect(61,17,58,17,B,3)+rect(60,61,60,34,N,2)+path("M82 69H98V76H105V88H98V95H82V88H75V76H82Z",R)+ell(135,110,19,8,Y),
sachet:rect(46,22,88,98,W,4)+path("M47 35H133M47 107H133")+rect(59,48,62,41,B,2)+txt("薬",90,78,25)+[0,1,2,3,4,5].map(i=>line(53+i*14,25,53+i*14,33)).join(""),
mountain:path("M6 113L48 45L75 75L116 14L174 113Z",G)+path("M88 56L116 14L143 59L129 53L117 64L106 51Z",W)+path("M7 113H173",I)+circ(39,24,13,Y),
stream:path("M7 19H173V120H7Z",G)+path("M100 20Q52 39 104 54Q158 71 83 86Q32 101 68 120H105Q70 101 124 85Q173 66 120 46Q81 36 126 20Z",B)+path("M113 26Q74 41 111 53Q157 70 95 85"),
smoke:rect(36,88,42,34,P,3)+path("M39 88V69H75V88Z",I)+path("M57 66Q37 47 77 39Q111 31 91 9Q144 23 108 49Q89 59 101 79",N)+path("M63 81Q50 64 75 54", "none"),
goBoard:rect(36,19,108,108,Y,3)+[0,1,2,3,4,5,6,7].map(i=>line(45+i*13,29,45+i*13,117)+line(45,29+i*12.5,136,29+i*12.5)).join("")+[[58,54,I],[84,79,W],[110,54,I],[97,91,W],[71,42,W],[123,104,I]].map(([x,y,f])=>circ(x,y,7,f)).join(""),
fishBlock:path("M18 56L109 35L160 59L66 82Z",R)+path("M18 56V86L66 113V82Z",P)+path("M66 82L160 59V89L66 113Z",R)+path("M31 63L77 91M51 51L102 77M77 44L129 69M88 78L88 104M116 71L116 96"),
shamisen:'<g transform="rotate(-28 90 70)">'+rect(56,75,67,50,W,9)+rect(83,13,12,70,P,2)+rect(77,4,24,14,I,2)+path("M75 13H67M102 13H111M75 19H67M102 19H111")+path("M86 13V109M90 13V109M94 13V109")+rect(75,108,33,4,Y,2)+'</g>',
stackBoxes:rect(30,30,120,30,R,3)+rect(30,61,120,30,R,3)+rect(30,92,120,30,R,3)+rect(26,23,128,12,I,3)+path("M30 60H150M30 91H150")+[46,66,86,106,126].map(x=>path("M"+x+" 45l5 -5 5 5 -5 5Z",Y)).join(""),
manuscript:rect(38,23,104,96,P,3)+rect(44,15,100,98,W,3)+[0,1,2,3,4].map(i=>line(59+i*15,29,59+i*15,99)).join("")+[0,1,2,3].map(i=>line(53,40+i*15,136,40+i*15)).join("")+path("M142 49L155 37L160 42L111 92L104 95L107 87Z",Y),
bookCase:rect(25,23,130,100,B,4)+rect(36,31,108,84,W,2)+[0,1,2,3].map(i=>rect(43+i*23,39,20,68,i%2?Y:P,2)).join("")+path("M25 59H155M25 91H155")+rect(82,55,16,40,R,2),
storehouse:rect(36,49,108,74,W,1)+path("M20 48L90 16L160 48Z",I)+rect(75,65,30,57,I,2)+path("M40 55H140M40 114H140M44 86H68M112 86H136")+rect(81,74,18,34,N,2),
cannon:path("M26 48L138 34L151 50L141 65L30 66Z",N)+path("M69 67H127L140 101H54Z",P)+circ(80,102,21,Y)+circ(80,102,6,I)+path("M80 81V123M59 102H101"),
tatami:path("M15 42L115 17L165 91L65 119Z",G)+path("M15 42L65 119L75 116L25 40Z",I)+path("M105 20L155 94L165 91L115 17Z",I)+[0,1,2,3,4,5].map(i=>line(33+i*12,40-i*3,79+i*12,108-i*3)).join(""),
nori:rect(36,36,112,85,I,3)+rect(31,31,112,85,G,3)+rect(26,26,112,85,I,3)+[0,1,2,3,4,5].map(i=>line(34,36+i*12,129,40+i*12)).join("")+rect(49,54,65,32,W,2)+txt("10枚",81,75,16),
carton:rect(25,43,130,77,Y,4)+path("M25 43L44 25H136L155 43Z",P)+[0,1,2,3,4].map(i=>rect(35+22*i,49,19,29,W,1)+rect(35+22*i,82,19,29,N,1)).join(""),
roe:path("M29 91Q19 47 61 29Q89 18 83 55Q70 103 43 110Z",R)+path("M100 31Q140 16 151 56Q163 100 125 113Q98 111 98 66Z",R)+[0,1,2,3,4,5].map(i=>circ(41+i*5,56+i*5,3,Y)+circ(114+i*3,46+i*8,3,Y)).join(""),
fireworks:circ(90,62,6,Y)+Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return line(90+18*Math.cos(a),62+18*Math.sin(a),90+49*Math.cos(a),62+49*Math.sin(a))+circ(90+54*Math.cos(a),62+54*Math.sin(a),3,i%2?R:Y)}).join("")+path("M90 116V130",B),
temple:rect(39,72,102,48,W,2)+path("M14 70Q46 55 90 35Q134 55 166 70L145 79H35Z",I)+path("M34 42L90 14L146 42L132 49H48Z",B)+rect(70,82,40,38,P,2)+rect(49,80,14,31,N,1)+rect(117,80,14,31,N,1)+rect(27,120,126,8,Y,1),
templeHall:rect(35,68,110,52,P,2)+path("M9 67Q48 49 67 22L90 13L113 22Q132 49 171 67L156 77H24Z",I)+rect(47,80,14,40,W,1)+rect(119,80,14,40,W,1)+rect(72,82,36,38,N,1)+rect(22,120,136,8,Y,1),
sword:'<g transform="rotate(35 90 69)">'+path("M86 11Q117 44 96 98H82Q102 44 86 11Z",N)+path("M72 97H105V104H72Z",Y)+rect(83,104,12,27,I,2)+path("M83 108L95 115M83 117L95 124",W)+'</g>',
parcel:rect(36,33,108,89,P,4)+path("M36 33L58 19H126L144 33Z",Y)+path("M81 33H99V122H81ZM36 68H144V82H36Z",W)+path("M90 33Q61 4 62 24Q63 40 90 33Q119 4 118 24Q117 40 90 33",R),
tie:path("M62 21H118L104 44H76Z",B)+path("M76 44H104L117 106L90 127L63 106Z",R)+path("M72 66L107 57M69 81L111 70M66 97L114 84"),
flight:path("M17 67L70 59L88 16H100L92 59L154 56Q169 66 154 75L93 76L100 116H88L70 78L17 76L27 71Z",W)+path("M33 62L25 44H16L22 68",B)+path("M123 61L145 61",I)+path("M13 122H168",B),
film:rect(15,33,150,79,I,3)+[0,1,2].map(i=>rect(23+i*47,48,41,49,i===1?Y:N,1)).join("")+[0,1,2,3,4,5,6].map(i=>rect(21+i*21,37,11,6,W,1)+rect(21+i*21,102,11,6,W,1)).join("")+path("M75 95L90 59L110 95Z",G),
setClothes:path("M15 35L43 18L57 27L71 18L99 35L87 55L76 50V96H38V50L27 55Z",B)+path("M111 28H158L165 121H145L135 64L125 121H105Z",P)+path("M43 18Q57 47 71 18M111 42H158"),
bridge:path("M10 71H170V88H10Z",Y)+path("M20 88V126H33V88M147 88V126H160V88",P)+path("M33 92Q90 30 147 92M38 70V48H48V70M132 70V48H142V70")+[55,72,90,108,125].map(x=>line(x,70,x,55)).join("")+path("M7 128Q30 117 53 128T99 128T145 128T176 128",B),
flag:rect(31,13,8,113,I,2)+path("M39 19Q69 7 96 20T156 19V80Q127 95 96 81T39 80Z",R)+circ(97,51,18,W)+path("M38 103H47"),
hospitalBed:rect(24,72,133,26,N,5)+rect(23,35,12,90,B,2)+rect(145,67,12,58,B,2)+path("M36 71V58Q36 47 48 47H77Q88 47 91 58V71Z",W)+rect(93,61,51,12,G,3)+circ(30,125,6,I)+circ(151,125,6,I)+path("M127 17H139V29H151V41H139V53H127V41H115V29H127Z",R),
japaneseRoom:rect(21,15,138,109,P,2)+rect(29,24,122,60,W,1)+rect(29,24,40,60,N,1)+rect(111,24,40,60,N,1)+[0,1,2].map(i=>line(29,39+i*13,69,39+i*13)+line(111,39+i*13,151,39+i*13)).join("")+path("M21 84H159L166 123H14Z",G)+path("M67 84L54 123M113 84L126 123M16 104H164"),
store:rect(26,46,128,77,W,3)+path("M18 45L30 17H150L162 45Z",R)+[0,1,2,3,4].map(i=>rect(19+i*29,43,26,19,i%2?W:R,3)).join("")+rect(38,69,45,35,B,2)+rect(98,69,38,54,N,2)+txt("店",90,37,17),
driedFish:line(23,35,157,107)+[[50,47],[90,70],[130,93]].map(([x,y])=>'<g transform="translate('+x+' '+y+') rotate(24)">'+path("M0 -33Q15 -12 9 15L17 26L0 21L-17 26L-9 15Q-15 -12 0 -33Z",P)+dot(0,-24)+path("M0 -14V15")+'</g>').join(""),
dryNoodles:[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>rect(45+i*8,15+(i%3)*2,4,113-(i%3)*2,Y,1)).join("")+rect(40,48,104,14,W,2)+rect(40,82,104,12,R,2),
portion:ell(90,90,72,29,N)+ell(90,86,61,23,W)+path("M48 86Q52 34 88 35Q119 34 128 86Z",Y)+[0,1,2,3,4].map(i=>circ(62+i*12,59+(i%2)*10,5,R)).join("")+path("M147 15L157 21L121 84L113 80Z",I),
telephone:rect(31,43,118,76,B,8)+path("M20 33Q25 10 50 10H130Q154 10 160 33L148 47L124 43V31H56V43L32 47Z",I)+rect(51,57,78,24,W,3)+[0,1,2].map(i=>[0,1,2].map(j=>rect(61+j*22,87+i*9,13,6,N,1)).join("")).join("")
});

const GENERATED_ART={"blocks":"assets/illustrations/blocks.webp","apple":"assets/illustrations/apple.webp","pencil":"assets/illustrations/pencil.webp","paper":"assets/illustrations/paper.webp","books":"assets/illustrations/books.webp","flower":"assets/illustrations/flower.webp","cat":"assets/illustrations/cat.webp","fish":"assets/illustrations/fish.webp","cup":"assets/illustrations/cup.webp","chopsticks":"assets/illustrations/chopsticks.webp","grapes":"assets/illustrations/grapes.webp","shoes":"assets/illustrations/shoes.webp","house":"assets/illustrations/house.webp","quiz":"assets/illustrations/quiz.webp","fishMarket":"assets/illustrations/fishMarket.webp","fishSlice":"assets/illustrations/fishSlice.webp","grapeSingle":"assets/illustrations/grapeSingle.webp","banana":"assets/illustrations/banana.webp","bananaBunch":"assets/illustrations/bananaBunch.webp","shoe":"assets/illustrations/shoe.webp","chopstick":"assets/illustrations/chopstick.webp","car":"assets/illustrations/car.webp","dog":"assets/illustrations/dog.webp"}; // sync-art: verified derivatives only
const legacyArt=(key,label="")=>'<svg viewBox="0 0 180 138" role="img" aria-label="'+label.replace(/[<>&"']/g,"")+'のイラスト" xmlns="http://www.w3.org/2000/svg"><g stroke="'+I+'" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">'+(art[key]??"")+'</g></svg>';
window.counterArt=(key,label="",allowGenerated=true)=>{
 if(!allowGenerated||!Object.hasOwn(GENERATED_ART,key))return legacyArt(key,label);
 const safeLabel=String(label).replace(/[<>&"']/g,"");
 return '<span class="art-layer" role="img" aria-label="'+safeLabel+'のイラスト"><img class="generated-art" src="./'+GENERATED_ART[key]+'" alt="" aria-hidden="true" decoding="async"><span class="art-fallback" aria-hidden="true">'+legacyArt(key,label)+'</span></span>';
};
window.ART_KEYS=Object.keys(art);
})();