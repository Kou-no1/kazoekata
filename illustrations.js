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
experiment:"",
curry:"",
cakeSlice:"",
bouquet:"",
birthdayCake:"",
dishes:"",
origami:"",
notebook:"",
uniform:"",
kanji:"",
television:"",
schoolLunch:"",
mealOne:"",
plates:"",
medaka:"",
trainSet:"",
homeDoor:"",
classroom:"",
zukan:"",
hangingScroll:"",
waka:"",
haiku:"",
mangaVolumes:"",
calendarFirst:"",
oneDay:"",
family:"",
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

const GENERATED_ART={"blocks":"assets/illustrations/blocks.webp?v=0c5cadf0bb53","apple":"assets/illustrations/apple.webp?v=f62051e0593b","pencil":"assets/illustrations/pencil.webp?v=fe8b7a372e85","paper":"assets/illustrations/paper.webp?v=f6085658f4a2","books":"assets/illustrations/books.webp?v=544c13ab29b5","monitor":"assets/illustrations/monitor.webp?v=4d9e157954fc","box":"assets/illustrations/box.webp?v=869f40481b48","bag":"assets/illustrations/bag.webp?v=bf7708eca45f","glove":"assets/illustrations/glove.webp?v=404a67ec24c4","chair":"assets/illustrations/chair.webp?v=cec676219fc0","mirror":"assets/illustrations/mirror.webp?v=c516b93b98c5","tofu":"assets/illustrations/tofu.webp?v=1e803b11d29a","tent":"assets/illustrations/tent.webp?v=34798e11189b","tower":"assets/illustrations/tower.webp?v=918925c1c554","flower":"assets/illustrations/flower.webp?v=15aaf6879239","cat":"assets/illustrations/cat.webp?v=7f692c23e940","elephant":"assets/illustrations/elephant.webp?v=38f9587983d5","bird":"assets/illustrations/bird.webp?v=ed0e068d3ccf","fish":"assets/illustrations/fish.webp?v=43960ab07415","person":"assets/illustrations/person.webp?v=15d342d554ae","badge":"assets/illustrations/badge.webp?v=6aa908645097","statue":"assets/illustrations/statue.webp?v=a250c252eea0","plant":"assets/illustrations/plant.webp?v=ca9fbb0ac917","cup":"assets/illustrations/cup.webp?v=29aa156ad811","chopsticks":"assets/illustrations/chopsticks.webp?v=2fff32605213","beans":"assets/illustrations/beans.webp?v=50516e915bb3","grapes":"assets/illustrations/grapes.webp?v=1923a9908be4","noodles":"assets/illustrations/noodles.webp?v=c7cd3f352e8e","bread":"assets/illustrations/bread.webp?v=90b48e81b091","can":"assets/illustrations/can.webp?v=b6a3a99f7066","drop":"assets/illustrations/drop.webp?v=72b42d4251a8","rice":"assets/illustrations/rice.webp?v=b7d44034b072","shirt":"assets/illustrations/shirt.webp?v=7c4e79d5ca41","shoes":"assets/illustrations/shoes.webp?v=11e53f2c04ec","plane":"assets/illustrations/plane.webp?v=a3a46e7ede51","ship":"assets/illustrations/ship.webp?v=6126482196b7","boat":"assets/illustrations/boat.webp?v=f24f4f215929","house":"assets/illustrations/house.webp?v=2cca91df4f6e","building":"assets/illustrations/building.webp?v=4ea9d6d04431","stairs":"assets/illustrations/stairs.webp?v=354b480675f5","school":"assets/illustrations/school.webp?v=4d3ce094346a","letter":"assets/illustrations/letter.webp?v=02d184b054b9","quiz":"assets/illustrations/quiz.webp?v=1d97aee0214d","music":"assets/illustrations/music.webp?v=e112388df391","painting":"assets/illustrations/painting.webp?v=1c2934cc415f","newspaper":"assets/illustrations/newspaper.webp?v=03e8d72305fc","pill":"assets/illustrations/pill.webp?v=8fd7797a1b3e","repeat":"assets/illustrations/repeat.webp?v=51fc8e08178f","coin":"assets/illustrations/coin.webp?v=6789867a2537","clock":"assets/illustrations/clock.webp?v=2cb51ca674f6","calendar":"assets/illustrations/calendar.webp?v=806f7443635b","fishMarket":"assets/illustrations/fishMarket.webp?v=2826409e9a4f","fishSlice":"assets/illustrations/fishSlice.webp?v=389d6e25b883","grapeSingle":"assets/illustrations/grapeSingle.webp?v=3056c17b936c","banana":"assets/illustrations/banana.webp?v=cde82884084d","bananaBunch":"assets/illustrations/bananaBunch.webp?v=f148909bb74e","riceBowl":"assets/illustrations/riceBowl.webp?v=758270f162ff","shoe":"assets/illustrations/shoe.webp?v=c74078c06268","chopstick":"assets/illustrations/chopstick.webp?v=69b5d2cf283d","oneGlove":"assets/illustrations/oneGlove.webp?v=7b820f045dc1","railcar":"assets/illustrations/railcar.webp?v=9ef8c050bfad","emptyPlate":"assets/illustrations/emptyPlate.webp?v=21790c039d5b","breadSlice":"assets/illustrations/breadSlice.webp?v=4e1b444a2996","tofuSlice":"assets/illustrations/tofuSlice.webp?v=92732dae4264","rabbit":"assets/illustrations/rabbit.webp?v=5bc701fd590a","squidMarket":"assets/illustrations/squidMarket.webp?v=e104ccda53c9","bicycle":"assets/illustrations/bicycle.webp?v=990068b2c775","beetle":"assets/illustrations/beetle.webp?v=12f70c8ecfb2","giraffe":"assets/illustrations/giraffe.webp?v=8a336860b596","penguin":"assets/illustrations/penguin.webp?v=ba63ed4df38d","ball":"assets/illustrations/ball.webp?v=5f589cd2a57a","rider":"assets/illustrations/rider.webp?v=54c4f717adf5","teaSet":"assets/illustrations/teaSet.webp?v=b2469154a191","bell":"assets/illustrations/bell.webp?v=be6be0284289","medicine":"assets/illustrations/medicine.webp?v=f3d1ccb4fd61","sachet":"assets/illustrations/sachet.webp?v=b16859e8c3ee","mountain":"assets/illustrations/mountain.webp?v=26abbdb4c3d3","stream":"assets/illustrations/stream.webp?v=2e0e7f6b67e1","goBoard":"assets/illustrations/goBoard.webp?v=e23b42dc42aa","fishBlock":"assets/illustrations/fishBlock.webp?v=966d274cfb6d","shamisen":"assets/illustrations/shamisen.webp?v=b939139f8d15","manuscript":"assets/illustrations/manuscript.webp?v=b367840d19d1","bookCase":"assets/illustrations/bookCase.webp?v=441c0be7143b","tatami":"assets/illustrations/tatami.webp?v=3279c1cce2ee","nori":"assets/illustrations/nori.webp?v=a61ac86287a0","roe":"assets/illustrations/roe.webp?v=19e5bc9db6b4","fireworks":"assets/illustrations/fireworks.webp?v=60e0f5050009","temple":"assets/illustrations/temple.webp?v=f7c9b4108edc","flight":"assets/illustrations/flight.webp?v=46d247873cf3","film":"assets/illustrations/film.webp?v=27d540d1134f","hospitalBed":"assets/illustrations/hospitalBed.webp?v=0fd98d3f69a5","store":"assets/illustrations/store.webp?v=583b420d1b15","driedFish":"assets/illustrations/driedFish.webp?v=2d127d52c7a7","dryNoodles":"assets/illustrations/dryNoodles.webp?v=53cf993a73b5","telephone":"assets/illustrations/telephone.webp?v=3e29af344fd6","car":"assets/illustrations/car.webp?v=dec999430386","dog":"assets/illustrations/dog.webp?v=9220a83e849a","experiment":"assets/illustrations/experiment.webp?v=3031e449d753","curry":"assets/illustrations/curry.webp?v=9617c9847586","cakeSlice":"assets/illustrations/cakeSlice.webp?v=f625954b4eaf","bouquet":"assets/illustrations/bouquet.webp?v=3c04df53c289","birthdayCake":"assets/illustrations/birthdayCake.webp?v=36f6ac6e0b39","dishes":"assets/illustrations/dishes.webp?v=4cddfc6ab4a0","origami":"assets/illustrations/origami.webp?v=6989e44a9faf","notebook":"assets/illustrations/notebook.webp?v=2c8d3d6d1b7d","uniform":"assets/illustrations/uniform.webp?v=e1a78ff869b8","kanji":"assets/illustrations/kanji.webp?v=099310deda38","television":"assets/illustrations/television.webp?v=b55850706b3d","schoolLunch":"assets/illustrations/schoolLunch.webp?v=26d37ce5529d","mealOne":"assets/illustrations/mealOne.webp?v=e75708524f73","plates":"assets/illustrations/plates.webp?v=2a076dffb812","medaka":"assets/illustrations/medaka.webp?v=1ae7a0b5cf44","trainSet":"assets/illustrations/trainSet.webp?v=ffd570811ac8","homeDoor":"assets/illustrations/homeDoor.webp?v=e2ee8714ac41","classroom":"assets/illustrations/classroom.webp?v=f7728118ca8c","zukan":"assets/illustrations/zukan.webp?v=30432fdf894f","hangingScroll":"assets/illustrations/hangingScroll.webp?v=99e3688b1cd7","waka":"assets/illustrations/waka.webp?v=63a323a015a0","haiku":"assets/illustrations/haiku.webp?v=d7b68a94d267","mangaVolumes":"assets/illustrations/mangaVolumes.webp?v=a5b488721724","calendarFirst":"assets/illustrations/calendarFirst.webp?v=390705f603dc","oneDay":"assets/illustrations/oneDay.webp?v=623c34533b43","family":"assets/illustrations/family.webp?v=256b2dfd3747","eraser":"assets/illustrations/eraser.webp?v=e86802899837","pen":"assets/illustrations/pen.webp?v=ede000680e82","umbrella":"assets/illustrations/umbrella.webp?v=8a5e254dfdf8","straw":"assets/illustrations/straw.webp?v=4e00716a8e96","leaf":"assets/illustrations/leaf.webp?v=0dd6735eba4c","handkerchief":"assets/illustrations/handkerchief.webp?v=fe38db74282f","pictureBook":"assets/illustrations/pictureBook.webp?v=c0a692fe90e3","toyTop":"assets/illustrations/toyTop.webp?v=4e812f8a4675","stone":"assets/illustrations/stone.webp?v=81db3b51f5f2","stamp":"assets/illustrations/stamp.webp?v=8772c709e39c","tree":"assets/illustrations/tree.webp?v=750db09bb1a9","mandarin":"assets/illustrations/mandarin.webp?v=ac50f03f622e","egg":"assets/illustrations/egg.webp?v=86e8422064ce","cucumber":"assets/illustrations/cucumber.webp?v=0d0439d4041d","milkGlass":"assets/illustrations/milkGlass.webp?v=f841d1f900b7","greenTea":"assets/illustrations/greenTea.webp?v=49a85cb3c3e0","juiceGlass":"assets/illustrations/juiceGlass.webp?v=7940ddf708b1","ramen":"assets/illustrations/ramen.webp?v=3ed6cc69adae","salad":"assets/illustrations/salad.webp?v=0928836347f2","pasta":"assets/illustrations/pasta.webp?v=f5227b3f52d7","watermelonSlice":"assets/illustrations/watermelonSlice.webp?v=762c3e458cff","watermelon":"assets/illustrations/watermelon.webp?v=8dbd43c218e1","skirt":"assets/illustrations/skirt.webp?v=c75959b3ae7b","trousers":"assets/illustrations/trousers.webp?v=ddb633046309","towel":"assets/illustrations/towel.webp?v=7fcc654c3f70","jacket":"assets/illustrations/jacket.webp?v=8be539fe0b31","coat":"assets/illustrations/coat.webp?v=0505a833f220","dress":"assets/illustrations/dress.webp?v=3ae751332944","socks":"assets/illustrations/socks.webp?v=ab29227d44b3","slippers":"assets/illustrations/slippers.webp?v=b2072f3814db","zori":"assets/illustrations/zori.webp?v=ec7882c99d37","soap":"assets/illustrations/soap.webp?v=3ec8c24a3e9c","tissueBox":"assets/illustrations/tissueBox.webp?v=3848f310d463","cardboardBox":"assets/illustrations/cardboardBox.webp?v=6f5ae2d8b5f8","goldfish":"assets/illustrations/goldfish.webp?v=ef2fa39994f7","snake":"assets/illustrations/snake.webp?v=2265b0c6520b","pigeon":"assets/illustrations/pigeon.webp?v=e41c1af3b0a1","owl":"assets/illustrations/owl.webp?v=134a8e3b10be","chicken":"assets/illustrations/chicken.webp?v=7160ef5c921c","dolphin":"assets/illustrations/dolphin.webp?v=0425e6c58350","whale":"assets/illustrations/whale.webp?v=9f27707a3fef","lion":"assets/illustrations/lion.webp?v=e2f506bf5e0c","cow":"assets/illustrations/cow.webp?v=1978b9e38b67","horse":"assets/illustrations/horse.webp?v=c5cca2be4178","freightCar":"assets/illustrations/freightCar.webp?v=b0e34eced93c","passengerCar":"assets/illustrations/passengerCar.webp?v=35dc676e0694","laptop":"assets/illustrations/laptop.webp?v=194a91276fa1","fridge":"assets/illustrations/fridge.webp?v=e35cae555db5","camera":"assets/illustrations/camera.webp?v=bb0bea38e500","milkBottle":"assets/illustrations/milkBottle.webp?v=fe173b52fa6c","futon":"assets/illustrations/futon.webp?v=4ef72a7223fd","spinachBunch":"assets/illustrations/spinachBunch.webp?v=29c098f46b8b","hamSlice":"assets/illustrations/hamSlice.webp?v=8a4c2ca5b810","candy":"assets/illustrations/candy.webp?v=189e6caa0c67","cabbage":"assets/illustrations/cabbage.webp?v=9dc0fcffb0aa","jamJar":"assets/illustrations/jamJar.webp?v=5a136437985f","dango":"assets/illustrations/dango.webp?v=6bddba4cc4a9","bento":"assets/illustrations/bento.webp?v=b6bdfbc988d5","photoFilmRoll":"assets/illustrations/photoFilmRoll.webp?v=ba679ec3b11c","newspaperBundle":"assets/illustrations/newspaperBundle.webp?v=4b2f0524a485","giftBox":"assets/illustrations/giftBox.webp?v=28d9a1434990","sodaBottle":"assets/illustrations/sodaBottle.webp?v=fb9728f27b4c","cassetteTape":"assets/illustrations/cassetteTape.webp?v=d8fa17d82345","documentSheet":"assets/illustrations/documentSheet.webp?v=c4b376148047","textbook":"assets/illustrations/textbook.webp?v=013da22b92a5","magazine":"assets/illustrations/magazine.webp?v=c6de3caca35d","flourBag":"assets/illustrations/flourBag.webp?v=5849593675cf","baggedVegetables":"assets/illustrations/baggedVegetables.webp?v=b37943017f4f","firewoodBundle":"assets/illustrations/firewoodBundle.webp?v=5a55e1b3b963","incenseBundle":"assets/illustrations/incenseBundle.webp?v=569588f4012f","studyDesk":"assets/illustrations/studyDesk.webp?v=8b93f921d74e","roundTable":"assets/illustrations/roundTable.webp?v=4b96a989d0cc","stool":"assets/illustrations/stool.webp?v=517e622d872b","uprightPiano":"assets/illustrations/uprightPiano.webp?v=a4fba074356b","wheel":"assets/illustrations/wheel.webp?v=c6bf616da77f","clothesSet":"assets/illustrations/clothesSet.webp?v=137527a7e23f","rainBoots":"assets/illustrations/rainBoots.webp?v=a4cfd45e1c90","beddingSet":"assets/illustrations/beddingSet.webp?v=49d5df2c97a0","dishSet":"assets/illustrations/dishSet.webp?v=857231e7cc9e","tablewareSet":"assets/illustrations/tablewareSet.webp?v=450b944a07c4","medicinePacket":"assets/illustrations/medicinePacket.webp?v=8fddbb30e7c9","zaruSoba":"assets/illustrations/zaruSoba.webp?v=dcc02d7e47d9","platedDish":"assets/illustrations/platedDish.webp?v=c683fefcd3e4","trayMeal":"assets/illustrations/trayMeal.webp?v=9780ec047de7","sashimi":"assets/illustrations/sashimi.webp?v=018835988055","riceGrain":"assets/illustrations/riceGrain.webp?v=3194051a5df1","sugarCrystal":"assets/illustrations/sugarCrystal.webp?v=d50af794643e","sunflowerSeed":"assets/illustrations/sunflowerSeed.webp?v=87e1ca02738e","lettuce":"assets/illustrations/lettuce.webp?v=2ab9123b9841","foodTin":"assets/illustrations/foodTin.webp?v=63bf780024ee","cannedTea":"assets/illustrations/cannedTea.webp?v=6481714b7e1b","soySauceBottle":"assets/illustrations/soySauceBottle.webp?v=2c4d90f11a2f","yakitori":"assets/illustrations/yakitori.webp?v=ac3df03e0d38","kushiage":"assets/illustrations/kushiage.webp?v=d2ef39abb97a","emergencyMeal":"assets/illustrations/emergencyMeal.webp?v=7dc9eb2da415","udon":"assets/illustrations/udon.webp?v=21326e46c1f9","vegetableSeedling":"assets/illustrations/vegetableSeedling.webp?v=19a4a0cac304","floweringPlant":"assets/illustrations/floweringPlant.webp?v=e60777bd8131","pottedTree":"assets/illustrations/pottedTree.webp?v=2e47a0f0c11b","waterfall":"assets/illustrations/waterfall.webp?v=400f311e2b99","ricePaddy":"assets/illustrations/ricePaddy.webp?v=0f8678b29f23","tennisCourt":"assets/illustrations/tennisCourt.webp?v=d10dddf0fafb","schoolGround":"assets/illustrations/schoolGround.webp?v=90337ecc2b7b","tunnel":"assets/illustrations/tunnel.webp?v=f0411a7e682f","helicopter":"assets/illustrations/helicopter.webp?v=e5b0a227e6aa","drone":"assets/illustrations/drone.webp?v=6e6a50b88b61","cruiseShip":"assets/illustrations/cruiseShip.webp?v=d8a1cda7c52f","tanker":"assets/illustrations/tanker.webp?v=3aa71fc935c2","restaurant":"assets/illustrations/restaurant.webp?v=51ff83583bfa","officeBuilding":"assets/illustrations/officeBuilding.webp?v=9193be234bba","shrine":"assets/illustrations/shrine.webp?v=08c23f672f2c","guestRoom":"assets/illustrations/guestRoom.webp?v=865a3d0d7e48","meetingRoom":"assets/illustrations/meetingRoom.webp?v=21dcb3677eec","livingRoom":"assets/illustrations/livingRoom.webp?v=13dd5d1035fc","tatamiRoom":"assets/illustrations/tatamiRoom.webp?v=f02f5afd3d50","bedroom":"assets/illustrations/bedroom.webp?v=30121b7420b6","doll":"assets/illustrations/doll.webp?v=111e28549c8b","frog":"assets/illustrations/frog.webp?v=4d560de5a62f","die":"assets/illustrations/die.webp?v=07084266f433","movie":"assets/illustrations/movie.webp?v=c40b99be9ab9","acousticGuitar":"assets/illustrations/acousticGuitar.webp?v=23dfe46e8161","phoneLine":"assets/illustrations/phoneLine.webp?v=13e78f23f452","phoneCall":"assets/illustrations/phoneCall.webp?v=26363412432e","floralWreath":"assets/illustrations/floralWreath.webp?v=12996344692f","stageBanner":"assets/illustrations/stageBanner.webp?v=34d6d5ee3b34","lantern":"assets/illustrations/lantern.webp?v=0fcab05b71ee","curtainPanel":"assets/illustrations/curtainPanel.webp?v=7750d32ab402","bambooBlind":"assets/illustrations/bambooBlind.webp?v=4f2f78e563c0","splitDriedFish":"assets/illustrations/splitDriedFish.webp?v=0921e430e4d5","elevator":"assets/illustrations/elevator.webp?v=4e31b8a127b5","desktopComputer":"assets/illustrations/desktopComputer.webp?v=adb55cca7c29","singleBed":"assets/illustrations/singleBed.webp?v=a3a31f616af5","pairedVases":"assets/illustrations/pairedVases.webp?v=01870fa7f557","pairedOrnaments":"assets/illustrations/pairedOrnaments.webp?v=0a4b6fe16cdd","guardianPair":"assets/illustrations/guardianPair.webp?v=5e8019f1fc24","foldingScreens":"assets/illustrations/foldingScreens.webp?v=58347707f218","koto":"assets/illustrations/koto.webp?v=398df57f81e3","shogiBoard":"assets/illustrations/shogiBoard.webp?v=895a6dfa1d6c","inkstone":"assets/illustrations/inkstone.webp?v=eb1257acf3cc","taiko":"assets/illustrations/taiko.webp?v=d830eef158f8","mosquitoNet":"assets/illustrations/mosquitoNet.webp?v=793a73add855","monument":"assets/illustrations/monument.webp?v=77e5263c169e","trafficSignal":"assets/illustrations/trafficSignal.webp?v=e20d26b246cc","ferrisWheel":"assets/illustrations/ferrisWheel.webp?v=ae88c9c38f93","reactor":"assets/illustrations/reactor.webp?v=c40e103f0f5b","ant":"assets/illustrations/ant.webp?v=8402ea570f2a","liveSquid":"assets/illustrations/liveSquid.webp?v=e4845f00c474","octopus":"assets/illustrations/octopus.webp?v=a00a866a4e9e","crab":"assets/illustrations/crab.webp?v=23762ca5cc84","shrimp":"assets/illustrations/shrimp.webp?v=54b5a824c955","anatomyModel":"assets/illustrations/anatomyModel.webp?v=cc405e11d45f","dinosaurSkeleton":"assets/illustrations/dinosaurSkeleton.webp?v=a0502da354ba","birdFlock":"assets/illustrations/birdFlock.webp?v=d7f6ada880c3","fishSchool":"assets/illustrations/fishSchool.webp?v=6727ec352fff","sheepFlock":"assets/illustrations/sheepFlock.webp?v=70f3ff27a7cb","eyeDrop":"assets/illustrations/eyeDrop.webp?v=bdb77ce679c6","liquidDrop":"assets/illustrations/liquidDrop.webp?v=fbca44a70704","sakeMeasure":"assets/illustrations/sakeMeasure.webp?v=bc4e746a9875","riceBale":"assets/illustrations/riceBale.webp?v=2f74cb326e7a","formalKimono":"assets/illustrations/formalKimono.webp?v=ead961c7a410","armor":"assets/illustrations/armor.webp?v=1979aec99c27","motorboat":"assets/illustrations/motorboat.webp?v=b30e7fa68041","rowboat":"assets/illustrations/rowboat.webp?v=a5e855cc026c","trainFormation":"assets/illustrations/trainFormation.webp?v=db3a73ddbf1c","primarySchool":"assets/illustrations/primarySchool.webp?v=6ce1f2fd0a6c","juniorHigh":"assets/illustrations/juniorHigh.webp?v=1013908d4bfd","company":"assets/illustrations/company.webp?v=a659424f0d64","wallHanging":"assets/illustrations/wallHanging.webp?v=ec87956e5889","necktie":"assets/illustrations/necktie.webp?v=2580234cc5a6","scissorsPair":"assets/illustrations/scissorsPair.webp?v=7c5f0c3fffef","archedBridge":"assets/illustrations/archedBridge.webp?v=0e9c1b3e2ced","plainFlag":"assets/illustrations/plainFlag.webp?v=4224fc113a12","cord":"assets/illustrations/cord.webp?v=c26577b64f8b","yokan":"assets/illustrations/yokan.webp?v=d867db3bca7c","dresser":"assets/illustrations/dresser.webp?v=ebd297c89bb6","photoPrint":"assets/illustrations/photoPrint.webp?v=34596b7ac461","dryNoodleBundle":"assets/illustrations/dryNoodleBundle.webp?v=14015559099a","warehouse":"assets/illustrations/warehouse.webp?v=65b70783e01b","chimneySmoke":"assets/illustrations/chimneySmoke.webp?v=f404cd0c4c96","straightSword":"assets/illustrations/straightSword.webp?v=868fab7b0770","violin":"assets/illustrations/violin.webp?v=3310f7122548","postalCard":"assets/illustrations/postalCard.webp?v=0ee8180b70f3","travelHat":"assets/illustrations/travelHat.webp?v=b9a1af1d34d4","wishStrip":"assets/illustrations/wishStrip.webp?v=6cd838f37ff4","soroban":"assets/illustrations/soroban.webp?v=5846b2a5118e","jubako":"assets/illustrations/jubako.webp?v=50123a82b299","prayerBeads":"assets/illustrations/prayerBeads.webp?v=fa8b1b3e3991","kitchenKnife":"assets/illustrations/kitchenKnife.webp?v=842355bf2cd2","woodAxe":"assets/illustrations/woodAxe.webp?v=1dc3c3b8fdab","cuttingBoard":"assets/illustrations/cuttingBoard.webp?v=16a652a4ba8b","mikoshi":"assets/illustrations/mikoshi.webp?v=09c9358bde07","shintoStatue":"assets/illustrations/shintoStatue.webp?v=3830dd68a196","ihai":"assets/illustrations/ihai.webp?v=310045bb8d2f","mountedHorse":"assets/illustrations/mountedHorse.webp?v=1ca388844c0a","paperLantern":"assets/illustrations/paperLantern.webp?v=35b7b6b00ac2","sweetsGift":"assets/illustrations/sweetsGift.webp?v=18a014c07cef","sedgeHat":"assets/illustrations/sedgeHat.webp?v=5c05ac93030b","wovenHat":"assets/illustrations/wovenHat.webp?v=9d9c5e6ece93","ceramicBowl":"assets/illustrations/ceramicBowl.webp?v=782ff42f6fe3","soupBowl":"assets/illustrations/soupBowl.webp?v=b6ef73aa5efe","mealTray":"assets/illustrations/mealTray.webp?v=29762f56cb4e","potteryJar":"assets/illustrations/potteryJar.webp?v=356121b85804","teaKettle":"assets/illustrations/teaKettle.webp?v=502b03d40d3c","woodenBowl":"assets/illustrations/woodenBowl.webp?v=a1e553e4a52f","singleDose":"assets/illustrations/singleDose.webp?v=9e234cfc8550","sunbeam":"assets/illustrations/sunbeam.webp?v=591c63b5ab77","riverFlow":"assets/illustrations/riverFlow.webp?v=f463f4f9bd46","stackedFutons":"assets/illustrations/stackedFutons.webp?v=e871ed643c9b","nestedBowls":"assets/illustrations/nestedBowls.webp?v=5610ed3c5ab5","sculptedBust":"assets/illustrations/sculptedBust.webp?v=fc10a67efad5","buddhaFigure":"assets/illustrations/buddhaFigure.webp?v=2d5da2387e96","timberStorehouse":"assets/illustrations/timberStorehouse.webp?v=908e6a01758b","earthenStorehouse":"assets/illustrations/earthenStorehouse.webp?v=e53d5f799ddb","accordionBook":"assets/illustrations/accordionBook.webp?v=1b3711fbc743","mentaiko":"assets/illustrations/mentaiko.webp?v=a32caea63932","fishRoePair":"assets/illustrations/fishRoePair.webp?v=1b026b056079","templeGrounds":"assets/illustrations/templeGrounds.webp?v=4d2c0135221d","buddhistHall":"assets/illustrations/buddhistHall.webp?v=c94d69238fee","octagonalHall":"assets/illustrations/octagonalHall.webp?v=3e71e05f609c","katana":"assets/illustrations/katana.webp?v=ee392dfcaff1","waistSword":"assets/illustrations/waistSword.webp?v=6eeb1b706eab","tachi":"assets/illustrations/tachi.webp?v=ea8d7f2f4436","packedParcel":"assets/illustrations/packedParcel.webp?v=a1afa1177f5c","clothParcel":"assets/illustrations/clothParcel.webp?v=74b82f5325cd","neckAccessory":"assets/illustrations/neckAccessory.webp?v=1c7e3094fef5","steelBridge":"assets/illustrations/steelBridge.webp?v=7fa2061882d5","overpass":"assets/illustrations/overpass.webp?v=318c931c7ba8","nobori":"assets/illustrations/nobori.webp?v=0a2e58e4f0e1","festivalBanner":"assets/illustrations/festivalBanner.webp?v=bd29e8b1480b","pearlNecklace":"assets/illustrations/pearlNecklace.webp?v=14b22414d0d0","vegetableBunch":"assets/illustrations/vegetableBunch.webp?v=d4586d1201db","firewoodBunch":"assets/illustrations/firewoodBunch.webp?v=f14e69e843ff","mountainPeak":"assets/illustrations/mountainPeak.webp?v=f3dc8b6b7ee7","ridgePeaks":"assets/illustrations/ridgePeaks.webp?v=9dfd166f479a","highMountain":"assets/illustrations/highMountain.webp?v=850bccabc92a","threeChildren":"assets/illustrations/threeChildren.webp?v=c8aa25c2c205","twoTeachers":"assets/illustrations/twoTeachers.webp?v=7bb85d2203d4","fourFamilyMembers":"assets/illustrations/fourFamilyMembers.webp?v=bb62dd5a17bc","threeFriends":"assets/illustrations/threeFriends.webp?v=9b40f573c584","fourParticipants":"assets/illustrations/fourParticipants.webp?v=abc1819bfdbf","twoCustomers":"assets/illustrations/twoCustomers.webp?v=16c205705b2a","threeGuests":"assets/illustrations/threeGuests.webp?v=c805009104b4","threeOnRoster":"assets/illustrations/threeOnRoster.webp?v=a26c5f80554e","twoUdonPortions":"assets/illustrations/twoUdonPortions.webp?v=68c8ca78d11d","twoChineseNoodles":"assets/illustrations/twoChineseNoodles.webp?v=9d593eccdb8e","twoBoiledNoodles":"assets/illustrations/twoBoiledNoodles.webp?v=0e54cc28511c","parentPairs":"assets/illustrations/parentPairs.webp?v=b1673b6991e8","childGroups":"assets/illustrations/childGroups.webp?v=2453ec23a6ca","twoFamilies":"assets/illustrations/twoFamilies.webp?v=5b8d68989ce0","twoHouseholds":"assets/illustrations/twoHouseholds.webp?v=31111128a533","twoTroupes":"assets/illustrations/twoTroupes.webp?v=9b1f5355ba9f","exampleMailPair":"assets/illustrations/exampleMailPair.webp?v=467ca194796b","exampleFormalDocument":"assets/illustrations/exampleFormalDocument.webp?v=f4fa882f3258","exampleProseLines":"assets/illustrations/exampleProseLines.webp?v=fc9c0122b48f","exampleVerseLines":"assets/illustrations/exampleVerseLines.webp?v=d06ec8ea7965","exampleNotebookLines":"assets/illustrations/exampleNotebookLines.webp?v=58100b459400","exampleLetterTiles":"assets/illustrations/exampleLetterTiles.webp?v=f3eb26df5a1e","exampleKanjiTiles":"assets/illustrations/exampleKanjiTiles.webp?v=08a2a499cbf8","exampleKanaTiles":"assets/illustrations/exampleKanaTiles.webp?v=4dd9b38f5bc7","exampleExercises":"assets/illustrations/exampleExercises.webp?v=2c677b331d56","exampleQueries":"assets/illustrations/exampleQueries.webp?v=ba93e1b94160","exampleQuizBuzzers":"assets/illustrations/exampleQuizBuzzers.webp?v=19d35eb6372b","exampleAssignments":"assets/illustrations/exampleAssignments.webp?v=b364851552e9","exampleSpeeches":"assets/illustrations/exampleSpeeches.webp?v=da6a191b42b0","exampleStorybook":"assets/illustrations/exampleStorybook.webp?v=49587b99c7a6","exampleNovel":"assets/illustrations/exampleNovel.webp?v=4d32da3e15ad","exampleBookChapters":"assets/illustrations/exampleBookChapters.webp?v=ccda2d8469a4","exampleEssayChapters":"assets/illustrations/exampleEssayChapters.webp?v=701e02e4aa0a","exampleSenryu":"assets/illustrations/exampleSenryu.webp?v=436f902c9ee2","examplePoem":"assets/illustrations/examplePoem.webp?v=d9be5776b6cc","exampleProse":"assets/illustrations/exampleProse.webp?v=9097a0ef4f6b","exampleHandouts":"assets/illustrations/exampleHandouts.webp?v=10822238bbd3","exampleApplications":"assets/illustrations/exampleApplications.webp?v=23d65826665f","exampleNewspaperTitles":"assets/illustrations/exampleNewspaperTitles.webp?v=55481b86042c","exampleNewspaperEditions":"assets/illustrations/exampleNewspaperEditions.webp?v=aa455e7ba77e","exampleSongs":"assets/illustrations/exampleSongs.webp?v=2573de7d5ee3","exampleMusic":"assets/illustrations/exampleMusic.webp?v=7000cce7b8b2","exampleCompositions":"assets/illustrations/exampleCompositions.webp?v=a2ff3f1df062","exampleEpisodes":"assets/illustrations/exampleEpisodes.webp?v=5c5c2ee64419","exampleArtworks":"assets/illustrations/exampleArtworks.webp?v=3b4a8ffb5c8f","exampleVolumes":"assets/illustrations/exampleVolumes.webp?v=d5b857f3b6e0","exampleComicVolumes":"assets/illustrations/exampleComicVolumes.webp?v=eea0011049e1","exampleCollectedVolumes":"assets/illustrations/exampleCollectedVolumes.webp?v=8634c1c687f4","exampleBanks":"assets/illustrations/exampleBanks.webp?v=907f2f498ce7","exampleRegionalBanks":"assets/illustrations/exampleRegionalBanks.webp?v=5b7defeb1ad6","exampleIncidents":"assets/illustrations/exampleIncidents.webp?v=1065a37527cd","exampleAccidents":"assets/illustrations/exampleAccidents.webp?v=b468c563bfab","exampleDeities":"assets/illustrations/exampleDeities.webp?v=f7f4c06f7490","exampleMinuteTimer":"assets/illustrations/exampleMinuteTimer.webp?v=f14897b212bc","exampleTimeRecord":"assets/illustrations/exampleTimeRecord.webp?v=b8479371b5cb","exampleCalendarDate":"assets/illustrations/exampleCalendarDate.webp?v=2b43038f7531","exampleDays":"assets/illustrations/exampleDays.webp?v=903032d83f75","exampleMonthName":"assets/illustrations/exampleMonthName.webp?v=e3a73b646757","exampleBirthMonth":"assets/illustrations/exampleBirthMonth.webp?v=f8ff6a814f47","exampleYears":"assets/illustrations/exampleYears.webp?v=2f4ff6586c30","exampleGrade":"assets/illustrations/exampleGrade.webp?v=6332f5bcd002","exampleStudyTime":"assets/illustrations/exampleStudyTime.webp?v=e674901b8616","exampleSleepTime":"assets/illustrations/exampleSleepTime.webp?v=f8d525da00ee","exampleTravelTime":"assets/illustrations/exampleTravelTime.webp?v=eab961e331eb","exampleFortnight":"assets/illustrations/exampleFortnight.webp?v=d57e95109da5","exampleInfantMonths":"assets/illustrations/exampleInfantMonths.webp?v=232ebc825f47","exampleAge":"assets/illustrations/exampleAge.webp?v=90b2598553e5","exampleRightAngle":"assets/illustrations/exampleRightAngle.webp?v=2ca562033817","exampleTemperature":"assets/illustrations/exampleTemperature.webp?v=266ed1ccac80","exampleRepeats":"assets/illustrations/exampleRepeats.webp?v=62d658b05939","exampleOrder":"assets/illustrations/exampleOrder.webp?v=53ec2b7b5756","exampleNumber":"assets/illustrations/exampleNumber.webp?v=ba966445cfad","exampleSeatOrder":"assets/illustrations/exampleSeatOrder.webp?v=c993d063e810","exampleFloors":"assets/illustrations/exampleFloors.webp?v=5de1ccc4d61a","exampleRoomSize":"assets/illustrations/exampleRoomSize.webp?v=371e8bb3c917","exampleFloorLevel":"assets/illustrations/exampleFloorLevel.webp?v=d8031649fb08","exampleLocations":"assets/illustrations/exampleLocations.webp?v=12fa83bab1fd","exampleParkLocations":"assets/illustrations/exampleParkLocations.webp?v=f1a86213adce","exampleRepairSpots":"assets/illustrations/exampleRepairSpots.webp?v=889cffb18bda","examplePrice":"assets/illustrations/examplePrice.webp?v=eff98b384e29","exampleMoney":"assets/illustrations/exampleMoney.webp?v=f609adbb97cc","exampleFlowers":"assets/illustrations/exampleFlowers.webp?v=a87f33870ce7","exampleAnimals":"assets/illustrations/exampleAnimals.webp?v=ba0c03625047","exampleProductTypes":"assets/illustrations/exampleProductTypes.webp?v=b09550015a4c","exampleExhibits":"assets/illustrations/exampleExhibits.webp?v=127dee172019","exampleProducts":"assets/illustrations/exampleProducts.webp?v=cc14959de2a0","exampleGoMatches":"assets/illustrations/exampleGoMatches.webp?v=1b63d89f2731","exampleShogiMatches":"assets/illustrations/exampleShogiMatches.webp?v=ec0f8cdefc9a","exampleSumoBouts":"assets/illustrations/exampleSumoBouts.webp?v=b74e2545a975","exampleFlights":"assets/illustrations/exampleFlights.webp?v=90d9d88207e6","exampleScheduledServices":"assets/illustrations/exampleScheduledServices.webp?v=ba9a55d3d5a4","exampleBusServices":"assets/illustrations/exampleBusServices.webp?v=b518ed1dea9d","exampleFrames":"assets/illustrations/exampleFrames.webp?v=3aedee6ea19c","exampleLessons":"assets/illustrations/exampleLessons.webp?v=f47cb221e91c","exampleTrip":"assets/illustrations/exampleTrip.webp?v=2a79de791b27","exampleStay":"assets/illustrations/exampleStay.webp?v=4737dea77112","exampleConsultations":"assets/illustrations/exampleConsultations.webp?v=59278b365a28","exampleInquiries":"assets/illustrations/exampleInquiries.webp?v=c0ecab5a8277","exampleAppointments":"assets/illustrations/exampleAppointments.webp?v=574959e35da6","examplePractices":"assets/illustrations/examplePractices.webp?v=18ee3bb93695","exampleMatches":"assets/illustrations/exampleMatches.webp?v=dc8b763b6c99","exampleExperiments":"assets/illustrations/exampleExperiments.webp?v=f835b0a376b8","exampleVisits":"assets/illustrations/exampleVisits.webp?v=db50932823f2","exampleChances":"assets/illustrations/exampleChances.webp?v=c5bd2ad2ec0e","exampleDonations":"assets/illustrations/exampleDonations.webp?v=3d96330e9de9","exampleSubscriptions":"assets/illustrations/exampleSubscriptions.webp?v=5fbdc5e7415e","exampleBankAccounts":"assets/illustrations/exampleBankAccounts.webp?v=1d71d314f150","examplePencilBoxes":"assets/illustrations/examplePencilBoxes.webp?v=1fafb7360b36","exampleSweetsBags":"assets/illustrations/exampleSweetsBags.webp?v=64b6a823c4a6","exampleFabricBolts":"assets/illustrations/exampleFabricBolts.webp?v=0bb1e3e9f49c","exampleKimonoFabric":"assets/illustrations/exampleKimonoFabric.webp?v=e5339f81c05b","examplePillars":"assets/illustrations/examplePillars.webp?v=41258b6e2f11","exampleBentoBoxes":"assets/illustrations/exampleBentoBoxes.webp?v=2236ae07d955","exampleWoodenBoxes":"assets/illustrations/exampleWoodenBoxes.webp?v=e08df950d1fa","exampleCartons":"assets/illustrations/exampleCartons.webp?v=d67e257798a0","exampleHeaps":"assets/illustrations/exampleHeaps.webp?v=69e9a9f7adc8","exampleTears":"assets/illustrations/exampleTears.webp?v=501706bfc8f5","exampleLightning":"assets/illustrations/exampleLightning.webp?v=73a4f117677f","exampleBites":"assets/illustrations/exampleBites.webp?v=5d4bd57c792a","exampleScrolls":"assets/illustrations/exampleScrolls.webp?v=8489d078ccb0","headingFabricRoll":"assets/illustrations/headingFabricRoll.webp?v=28cebc1612eb","headingMapPin":"assets/illustrations/headingMapPin.webp?v=e3322fbe04aa","headingTextLine":"assets/illustrations/headingTextLine.webp?v=b70b72766343","headingCase":"assets/illustrations/headingCase.webp?v=d57d330d2931","headingOrder":"assets/illustrations/headingOrder.webp?v=5cff6e89f677","headingContribution":"assets/illustrations/headingContribution.webp?v=399ecae0501c","headingBank":"assets/illustrations/headingBank.webp?v=29d85c5242d9","headingCarton":"assets/illustrations/headingCarton.webp?v=fdab8655db5e","newspaperSheet":"assets/illustrations/newspaperSheet.webp?v=9e4b33cfae2f","drawingSheet":"assets/illustrations/drawingSheet.webp?v=247a0176b265","singleNori":"assets/illustrations/singleNori.webp?v=8de2585dd507","snackBag":"assets/illustrations/snackBag.webp?v=8584c6dee815"}; // sync-art: verified derivatives only
const legacyArt=(key,label="")=>'<svg viewBox="0 0 180 138" role="img" aria-label="'+label.replace(/[<>&"']/g,"")+'のイラスト" xmlns="http://www.w3.org/2000/svg"><g stroke="'+I+'" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">'+(art[key]??"")+'</g></svg>';
window.hasGeneratedArt=key=>!!key&&Object.hasOwn(GENERATED_ART,key);
window.counterArt=(key,label="",allowGenerated=true)=>{
 if(!allowGenerated||!Object.hasOwn(GENERATED_ART,key))return legacyArt(key,label);
 const safeLabel=String(label).replace(/[<>&"']/g,"");
 return '<span class="art-layer" role="img" aria-label="'+safeLabel+'のイラスト"><img class="generated-art" src="./'+GENERATED_ART[key]+'" alt="" aria-hidden="true" decoding="async"><span class="art-fallback" aria-hidden="true">'+legacyArt(key,label)+'</span></span>';
};
// Explicit question IDs prevent unsuitable generic substitutions.
window.QUIZ_ART=Object.freeze({
  "b0": "pencil",
  "b1": "origami",
  "b2": "notebook",
  "b3": "bicycle",
  "b4": "cat",
  "b5": "elephant",
  "b6": "bird",
  "b7": "person",
  "b8": "cup",
  "b9": "shoes",
  "b10": "uniform",
  "b11": "railcar",
  "b12": "house",
  "b13": "plane",
  "b14": "curry",
  "b15": "cakeSlice",
  "b16": "beans",
  "b17": "banana",
  "b18": "chopsticks",
  "b19": "letter",
  "b20": "quiz",
  "b21": "music",
  "b22": "kanji",
  "b23": "television",
  "b24": "beetle",
  "b25": "giraffe",
  "b26": "penguin",
  "b27": "ball",
  "b28": "can",
  "b29": "box",
  "b30": "bouquet",
  "b31": "bag",
  "b32": "flower",
  "b33": "schoolLunch",
  "b34": "experiment",
  "b35": "stairs",
  "b36": "birthdayCake",
  "b37": "coin",
  "ext0": "dishes",
  "ext1": "mealOne",
  "ext2": "fireworks",
  "ext3": "store",
  "ext4": "tatami",
  "ext5": "telephone",
  "r0": "pencil",
  "r1": "pencil",
  "r2": "pencil",
  "r3": "cat",
  "r4": "cat",
  "r5": "cat",
  "r6": "cup",
  "r7": "cup",
  "r8": "cup",
  "r9": "apple",
  "r10": "apple",
  "r11": "apple",
  "r12": "books",
  "r13": "books",
  "r14": "shirt",
  "r15": "shirt",
  "r16": "shoes",
  "r17": "shoes",
  "r18": "person",
  "r19": "person",
  "r20": "person",
  "r21": "blocks",
  "r22": "blocks",
  "r23": "blocks",
  "r24": "paper",
  "r25": "paper",
  "r26": "monitor",
  "r27": "monitor",
  "r28": "elephant",
  "r29": "elephant",
  "r30": "bird",
  "r31": "bird",
  "r32": "house",
  "r33": "house",
  "r34": "plane",
  "r35": "plane",
  "r36": "railcar",
  "r37": "cakeSlice",
  "r38": "grapes",
  "r39": "plates",
  "r40": "repeat",
  "r41": "repeat",
  "r42": "clock",
  "r43": "clock",
  "r44": "clock",
  "r45": "calendar",
  "r46": "calendar",
  "r47": "calendar",
  "r48": "birthdayCake",
  "ext6": "teaSet",
  "ext7": "goBoard",
  "ext8": "fireworks",
  "ext9": "manuscript",
  "ext10": "tatami",
  "ext11": "flight",
  "ext12": "shamisen",
  "ext13": "nori",
  "a0": "medaka",
  "a1": "fishMarket",
  "a2": "fishSlice",
  "a3": "squidMarket",
  "a4": "rabbit",
  "a5": "grapes",
  "a6": "grapeSingle",
  "a7": "bouquet",
  "a8": "flower",
  "a9": "shoes",
  "a10": "chopsticks",
  "a11": "glove",
  "a12": "trainSet",
  "a13": "ship",
  "a14": "boat",
  "a15": "building",
  "a16": "homeDoor",
  "a17": "school",
  "a18": "classroom",
  "a19": "zukan",
  "a20": "newspaper",
  "a21": "painting",
  "a22": "hangingScroll",
  "a23": "waka",
  "a24": "haiku",
  "a25": "mangaVolumes",
  "a26": "bread",
  "a27": "breadSlice",
  "a28": "tofu",
  "a29": "rice",
  "a30": "curry",
  "a31": "emptyPlate",
  "a32": "drop",
  "a33": "tower",
  "a34": "chair",
  "a35": "badge",
  "a36": "calendarFirst",
  "a37": "oneDay",
  "a38": "plant",
  "a39": "family",
  "a40": "tent",
  "a41": "pill",
  "ext14": "fishBlock",
  "ext15": "shamisen",
  "ext16": "goBoard",
  "ext17": "nori",
  "ext18": "sachet",
  "ext19": "hospitalBed",
  "ext20": "rider",
  "ext21": "mountain",
  "ext22": "roe",
  "ext23": "dishes",
  "ext24": "flight",
  "ext25": "temple",
  "ext26": "film",
  "ext27": "stream",
  "ext28": "bell",
  "ext29": "driedFish",
  "ext30": "teaSet",
  "ext31": "bookCase",
  "ext32": "statue",
  "ext33": "medicine"
});
window.quizImagePath=id=>Object.hasOwn(window.QUIZ_ART,id)?GENERATED_ART[window.QUIZ_ART[id]]:null;
window.CATALOG_ILLUSTRATIONS={
  "消しゴム": {
    "id": "eraser",
    "note": "青い ケースの 消しゴム"
  },
  "ペン": {
    "id": "pen",
    "note": "青い ボールペン"
  },
  "傘": {
    "id": "umbrella",
    "note": "開いた 黄色い かさ"
  },
  "ストロー": {
    "id": "straw",
    "note": "赤い 曲がる ストロー"
  },
  "葉": {
    "id": "leaf",
    "note": "緑の 葉っぱ 1まい"
  },
  "ハンカチ": {
    "id": "handkerchief",
    "note": "青い チェックの ハンカチ"
  },
  "絵本": {
    "id": "pictureBook",
    "note": "太陽と 木の 絵が ある 絵本"
  },
  "おもちゃ": {
    "id": "toyTop",
    "note": "色とりどりの こま"
  },
  "石": {
    "id": "stone",
    "note": "丸い 灰色の 石"
  },
  "鏡": {
    "id": "mirror",
    "note": "ピンクの 手かがみ"
  },
  "切手": {
    "id": "stamp",
    "note": "花の 絵の 切手"
  },
  "木": {
    "id": "tree",
    "note": "緑の 葉が しげった 木"
  },
  "みかん": {
    "id": "mandarin",
    "note": "小さな 緑の へたが ある 平たい みかん"
  },
  "卵": {
    "id": "egg",
    "note": "うす茶色の たまご"
  },
  "きゅうり": {
    "id": "cucumber",
    "note": "緑の きゅうり 1本"
  },
  "牛乳": {
    "id": "milkGlass",
    "note": "コップに 入った 白い 牛乳"
  },
  "お茶": {
    "id": "greenTea",
    "note": "湯のみに 入った 緑の お茶"
  },
  "ジュース": {
    "id": "juiceGlass",
    "note": "コップに 入った オレンジ色の ジュース"
  },
  "ご飯": {
    "id": "riceBowl",
    "note": "茶わんに よそった 白い ご飯"
  },
  "ラーメン": {
    "id": "ramen",
    "note": "赤い どんぶりの ラーメン"
  },
  "サラダ": {
    "id": "salad",
    "note": "トマトと 葉野菜の サラダ"
  },
  "パスタ": {
    "id": "pasta",
    "note": "赤い ソースの スパゲティ"
  },
  "スイカの切り身": {
    "id": "watermelonSlice",
    "note": "三角に 切った スイカ 1切れ"
  },
  "スイカ": {
    "id": "watermelon",
    "note": "しまもようの 丸い スイカ"
  },
  "スカート": {
    "id": "skirt",
    "note": "青い スカート"
  },
  "ズボン": {
    "id": "trousers",
    "note": "青い 長ズボン"
  },
  "タオル": {
    "id": "towel",
    "note": "両はしに 白い 線の ある タオル"
  },
  "上着": {
    "id": "jacket",
    "note": "緑の ファスナーつきの 上着"
  },
  "コート": {
    "id": "coat",
    "note": "茶色の 長い コート"
  },
  "ワンピース": {
    "id": "dress",
    "note": "花もようの ワンピース"
  },
  "靴下": {
    "id": "socks",
    "note": "しまもようの くつ下 1足"
  },
  "スリッパ": {
    "id": "slippers",
    "note": "水色の スリッパ 1足"
  },
  "草履": {
    "id": "zori",
    "note": "赤い はなおの 草履 1足"
  },
  "石けん": {
    "id": "soap",
    "note": "あわの ついた ピンクの 石けん"
  },
  "ティッシュ箱": {
    "id": "tissueBox",
    "note": "紙が 出た 黄色い ティッシュ箱"
  },
  "段ボール": {
    "id": "cardboardBox",
    "note": "ふたを 開いた 段ボール箱"
  },
  "金魚": {
    "id": "goldfish",
    "note": "赤い 金魚"
  },
  "ヘビ": {
    "id": "snake",
    "note": "とぐろを まいた 緑の ヘビ"
  },
  "ハト": {
    "id": "pigeon",
    "note": "首に 緑と 紫の 色が ある ハト"
  },
  "フクロウ": {
    "id": "owl",
    "note": "頭の 丸い 茶色の フクロウ"
  },
  "ニワトリ": {
    "id": "chicken",
    "note": "赤い とさかの 白い ニワトリ"
  },
  "イルカ": {
    "id": "dolphin",
    "note": "口先が 長い 青い イルカ"
  },
  "クジラ": {
    "id": "whale",
    "note": "しおを ふく クジラ"
  },
  "ライオン": {
    "id": "lion",
    "note": "たてがみの ある ライオン"
  },
  "牛": {
    "id": "cow",
    "note": "白と 黒の まだらの 牛"
  },
  "馬": {
    "id": "horse",
    "note": "茶色の 馬"
  },
  "貨車": {
    "id": "freightCar",
    "note": "屋根の ない 茶色の 貨車"
  },
  "客車": {
    "id": "passengerCar",
    "note": "まどが ならんだ 青い 客車"
  },
  "パソコン": {
    "id": "laptop",
    "note": "開いた ノートパソコン"
  },
  "冷蔵庫": {
    "id": "fridge",
    "note": "水色の 冷蔵庫"
  },
  "カメラ": {
    "id": "camera",
    "note": "大きな レンズの カメラ"
  },
  "瓶入り牛乳": {
    "id": "milkBottle",
    "note": "びんに 入った 白い 牛乳"
  },
  "布団": {
    "id": "futon",
    "note": "水色の しき布団"
  },
  "ほうれん草": {
    "id": "spinachBunch",
    "note": "帯で たばねた ほうれん草"
  },
  "ハム": {
    "id": "hamSlice",
    "note": "丸く うすい ハム 1切れ"
  },
  "あめ": {
    "id": "candy",
    "note": "両はしを ねじった 包み紙の 赤い あめ"
  },
  "キャベツ": {
    "id": "cabbage",
    "note": "葉が 重なった 丸い キャベツ"
  },
  "ジャム瓶": {
    "id": "jamJar",
    "note": "赤い ジャムが 入った びん"
  },
  "団子": {
    "id": "dango",
    "note": "3色の 団子が ついた くし 1本"
  },
  "弁当": {
    "id": "bento",
    "note": "ご飯と おかずの 入った 弁当"
  },
  "フィルム": {
    "id": "photoFilmRoll",
    "note": "茶色い フィルムが 出た 筒"
  },
  "新聞紙": {
    "id": "newspaperBundle",
    "note": "ひもで しばった 新聞紙 1束"
  },
  "箱": {
    "id": "giftBox",
    "note": "リボンの ついた ピンクの 箱"
  },
  "瓶入り飲料": {
    "id": "sodaBottle",
    "note": "オレンジ色の 飲み物が 入った びん"
  },
  "カセットテープ": {
    "id": "cassetteTape",
    "note": "赤と 白の カセットテープ"
  },
  "書類": {
    "id": "documentSheet",
    "note": "青い 帯と 横線の ある 紙"
  },
  "教科書": {
    "id": "textbook",
    "note": "三角と 丸と 四角の 表紙の 教科書"
  },
  "雑誌": {
    "id": "magazine",
    "note": "ピンクの 花の 表紙の 雑誌"
  },
  "小麦粉": {
    "id": "flourBag",
    "note": "麦の 絵が ある 小麦粉の 袋"
  },
  "袋入り野菜": {
    "id": "baggedVegetables",
    "note": "にんじんが 入った とうめいな 袋"
  },
  "薪": {
    "id": "firewoodBundle",
    "note": "ひもで たばねた まき"
  },
  "線香": {
    "id": "incenseBundle",
    "note": "帯で たばねた 緑の 線香"
  },
  "机": {
    "id": "studyDesk",
    "note": "引き出しの ついた 机"
  },
  "テーブル": {
    "id": "roundTable",
    "note": "丸い 茶色の テーブル"
  },
  "スツール": {
    "id": "stool",
    "note": "脚が 3本の 丸い 腰かけ"
  },
  "ピアノ": {
    "id": "uprightPiano",
    "note": "黒い ピアノ"
  },
  "車輪": {
    "id": "wheel",
    "note": "黒い タイヤの ついた 車輪"
  },
  "洋服": {
    "id": "clothesSet",
    "note": "黄色い シャツと 青い 半ズボン"
  },
  "履物": {
    "id": "rainBoots",
    "note": "黄色い 長ぐつ 1足"
  },
  "布団のセット": {
    "id": "beddingSet",
    "note": "しき布団と かけ布団と まくら"
  },
  "食器セット": {
    "id": "dishSet",
    "note": "カップと 受け皿"
  },
  "食器一式": {
    "id": "tablewareSet",
    "note": "皿と 茶わんと おわんと はし"
  },
  "小分けの薬": {
    "id": "medicinePacket",
    "note": "小さな 袋に 入った 粉薬"
  },
  "ざるそば": {
    "id": "zaruSoba",
    "note": "のりが のった ざるそば"
  },
  "盛りつけた料理": {
    "id": "platedDish",
    "note": "ハンバーグと 野菜の のった 皿"
  },
  "配膳された食事": {
    "id": "trayMeal",
    "note": "ご飯と 汁と 焼き魚の おぜん"
  },
  "刺身": {
    "id": "sashimi",
    "note": "白い すじの ある 厚切りの まぐろの 刺身 1切れ"
  },
  "米粒": {
    "id": "riceGrain",
    "note": "白い 米つぶ 1つ"
  },
  "砂糖の粒": {
    "id": "sugarCrystal",
    "note": "角の ある 砂糖の つぶ"
  },
  "種": {
    "id": "sunflowerSeed",
    "note": "しまもようの ヒマワリの 種"
  },
  "レタス": {
    "id": "lettuce",
    "note": "葉先が 波打つ レタス"
  },
  "缶詰": {
    "id": "foodTin",
    "note": "銀色の 平たい 缶詰"
  },
  "缶入り茶": {
    "id": "cannedTea",
    "note": "葉の 絵が ある 緑の 缶"
  },
  "瓶入り調味料": {
    "id": "soySauceBottle",
    "note": "赤い ふたの しょうゆびん"
  },
  "焼き鳥": {
    "id": "yakitori",
    "note": "くしに さした 焼き鳥"
  },
  "串揚げ": {
    "id": "kushiage",
    "note": "衣の ついた 串揚げ"
  },
  "保存食": {
    "id": "emergencyMeal",
    "note": "ご飯の 絵が ある 銀色の 袋"
  },
  "麺料理": {
    "id": "udon",
    "note": "ねぎを のせた うどん"
  },
  "野菜の苗": {
    "id": "vegetableSeedling",
    "note": "双葉の 上に 本葉が 3まい ある 苗"
  },
  "草花": {
    "id": "floweringPlant",
    "note": "1つの 根もとから 咲く 紫の パンジー"
  },
  "植木": {
    "id": "pottedTree",
    "note": "植木ばちに 入った 木"
  },
  "滝": {
    "id": "waterfall",
    "note": "岩の 間を 流れ落ちる 滝"
  },
  "田んぼ": {
    "id": "ricePaddy",
    "note": "水を はって 稲を 植えた 田んぼ"
  },
  "テニスコート": {
    "id": "tennisCourt",
    "note": "まん中に ネットが ある テニスコート"
  },
  "グラウンド": {
    "id": "schoolGround",
    "note": "白い 線を 引いた グラウンド"
  },
  "トンネル": {
    "id": "tunnel",
    "note": "山を 通る トンネル"
  },
  "ヘリコプター": {
    "id": "helicopter",
    "note": "赤い ヘリコプター"
  },
  "ドローン": {
    "id": "drone",
    "note": "プロペラが 4つ ある ドローン"
  },
  "客船": {
    "id": "cruiseShip",
    "note": "まどが ならぶ 白い 客船"
  },
  "大型の船": {
    "id": "tanker",
    "note": "甲板に 管が ならぶ 大きな 船"
  },
  "レストラン": {
    "id": "restaurant",
    "note": "赤い ひさしの レストラン"
  },
  "ビル": {
    "id": "officeBuilding",
    "note": "まどが ならぶ 高い ビル"
  },
  "神社": {
    "id": "shrine",
    "note": "赤い 鳥居が ある 神社"
  },
  "客室": {
    "id": "guestRoom",
    "note": "ベッドと 旅行かばんが ある 客室"
  },
  "会議室": {
    "id": "meetingRoom",
    "note": "長い 机を いすで かこんだ 会議室"
  },
  "部屋": {
    "id": "livingRoom",
    "note": "黄色い ソファの ある 部屋"
  },
  "和室": {
    "id": "tatamiRoom",
    "note": "畳と しょうじが ある 和室"
  },
  "寝室": {
    "id": "bedroom",
    "note": "ベッドの 横に 明かりが ある 寝室"
  },
  "人形": {
    "id": "doll",
    "note": "ピンクの 服を 着た 布の 人形"
  },
  "カエル": {
    "id": "frog",
    "note": "前足を ついた 緑の カエル"
  },
  "さいころ": {
    "id": "die",
    "note": "赤い1の目があるさいころ"
  },
  "映画": {
    "id": "movie",
    "note": "スクリーンに風景が映る映画館"
  },
  "ギター": {
    "id": "acousticGuitar",
    "note": "木の色のアコースティックギター"
  },
  "電話回線": {
    "id": "phoneLine",
    "note": "電話のプラグが両端に付いた回線"
  },
  "通話": {
    "id": "phoneCall",
    "note": "水色の画面とボタンがあるコードレス受話器"
  },
  "花輪": {
    "id": "floralWreath",
    "note": "花を輪に並べたお祝いの花輪"
  },
  "幕": {
    "id": "stageBanner",
    "note": "赤い舞台の幕"
  },
  "ちょうちん": {
    "id": "lantern",
    "note": "黒い枠と赤い紙のちょうちん"
  },
  "カーテン": {
    "id": "curtainPanel",
    "note": "片側にまとめた青いカーテン"
  },
  "すだれ": {
    "id": "bambooBlind",
    "note": "細い竹を連ねたすだれ"
  },
  "干物": {
    "id": "splitDriedFish",
    "note": "開いて干した魚"
  },
  "エレベーター": {
    "id": "elevator",
    "note": "扉が開いたエレベーター"
  },
  "コンピューター": {
    "id": "desktopComputer",
    "note": "本体と画面とキーボードのあるパソコン"
  },
  "ベッド": {
    "id": "singleBed",
    "note": "枕のある木のベッド"
  },
  "花瓶の対": {
    "id": "pairedVases",
    "note": "同じ柄の花瓶2つ"
  },
  "対の置物": {
    "id": "pairedOrnaments",
    "note": "向かい合う2つのウサギの置物"
  },
  "左右の像": {
    "id": "guardianPair",
    "note": "台座にのる左右のこま犬"
  },
  "一対の屏風": {
    "id": "foldingScreens",
    "note": "金色の屏風を左右に1つずつ"
  },
  "琴": {
    "id": "koto",
    "note": "弦と琴柱が並ぶ琴"
  },
  "将棋盤": {
    "id": "shogiBoard",
    "note": "縦横9ますの将棋盤"
  },
  "硯": {
    "id": "inkstone",
    "note": "墨をする黒い硯"
  },
  "太鼓": {
    "id": "taiko",
    "note": "ばちのない和太鼓"
  },
  "蚊帳": {
    "id": "mosquitoNet",
    "note": "天井からつるす緑色の蚊帳"
  },
  "記念碑": {
    "id": "monument",
    "note": "台座の上に立つ石の記念碑"
  },
  "信号機": {
    "id": "trafficSignal",
    "note": "横に3色が並んだ信号機"
  },
  "観覧車": {
    "id": "ferrisWheel",
    "note": "ゴンドラが並ぶ観覧車"
  },
  "原子炉": {
    "id": "reactor",
    "note": "原子炉の容器の断面を簡略化した絵"
  },
  "アリ": {
    "id": "ant",
    "note": "触角が2本で脚が6本のアリ"
  },
  "イカ": {
    "id": "liveSquid",
    "note": "短い腕8本と長い触腕2本のイカ"
  },
  "タコ": {
    "id": "octopus",
    "note": "腕が8本あるタコ"
  },
  "カニ": {
    "id": "crab",
    "note": "はさみを含めて脚10本のカニ"
  },
  "エビ": {
    "id": "shrimp",
    "note": "長い触角と尾のあるエビ"
  },
  "人体模型": {
    "id": "anatomyModel",
    "note": "内臓が見える教材用の人体模型"
  },
  "恐竜の骨格標本": {
    "id": "dinosaurSkeleton",
    "note": "台にのった恐竜の骨格標本"
  },
  "鳥の群れ": {
    "id": "birdFlock",
    "note": "一緒に飛ぶ鳥の群れ"
  },
  "魚の群れ": {
    "id": "fishSchool",
    "note": "同じ方向に泳ぐ魚の群れ"
  },
  "羊の群れ": {
    "id": "sheepFlock",
    "note": "集まった白い羊"
  },
  "目薬": {
    "id": "eyeDrop",
    "note": "目薬の容器から落ちる1滴"
  },
  "液体のしずく": {
    "id": "liquidDrop",
    "note": "青い液体のしずく1滴"
  },
  "計量した酒": {
    "id": "sakeMeasure",
    "note": "一合ますに満たした酒の例"
  },
  "米俵": {
    "id": "riceBale",
    "note": "なわでしばった米俵"
  },
  "着物": {
    "id": "formalKimono",
    "note": "帯をしめた花もようの着物"
  },
  "よろい": {
    "id": "armor",
    "note": "かぶとの付いたよろい"
  },
  "ボート": {
    "id": "motorboat",
    "note": "船外機が付いた小型ボート"
  },
  "手こぎ舟": {
    "id": "rowboat",
    "note": "オールが2本ある木の手こぎ舟"
  },
  "列車": {
    "id": "trainFormation",
    "note": "先頭と後ろがつながった列車"
  },
  "小学校": {
    "id": "primarySchool",
    "note": "ランドセルを添えた小学校の例"
  },
  "中学校": {
    "id": "juniorHigh",
    "note": "学生かばんを添えた中学校の例"
  },
  "会社": {
    "id": "company",
    "note": "仕事かばんを添えた会社の建物"
  },
  "掛け物": {
    "id": "wallHanging",
    "note": "花の絵をかいた掛け物"
  },
  "ネクタイ": {
    "id": "necktie",
    "note": "しまもようのネクタイ"
  },
  "はさみ": {
    "id": "scissorsPair",
    "note": "持ち手が2つあるはさみ"
  },
  "橋": {
    "id": "archedBridge",
    "note": "川にかかるアーチ橋"
  },
  "旗": {
    "id": "plainFlag",
    "note": "棒に付いた青い旗"
  },
  "ひも": {
    "id": "cord",
    "note": "両端が見えるひも"
  },
  "ようかん": {
    "id": "yokan",
    "note": "切り分ける前のようかん"
  },
  "たんす": {
    "id": "dresser",
    "note": "引き出しのあるたんす"
  },
  "写真": {
    "id": "photoPrint",
    "note": "白いふちのある山の写真"
  },
  "乾麺": {
    "id": "dryNoodleBundle",
    "note": "ひもでたばねた乾麺"
  },
  "倉庫": {
    "id": "warehouse",
    "note": "シャッターがある倉庫"
  },
  "煙": {
    "id": "chimneySmoke",
    "note": "煙突からひと筋に上がる煙"
  },
  "刀剣": {
    "id": "straightSword",
    "note": "金色のつばがある両刃の剣"
  },
  "バイオリン": {
    "id": "violin",
    "note": "茶色のバイオリン"
  },
  "はがき": {
    "id": "postalCard",
    "note": "花の切手が付いたはがき"
  },
  "笠": {
    "id": "travelHat",
    "note": "赤いあごひもの付いた笠"
  },
  "短冊": {
    "id": "wishStrip",
    "note": "ひもを通したピンクの短冊"
  },
  "そろばん": {
    "id": "soroban",
    "note": "上に1つ下に4つずつ玉があるそろばん"
  },
  "重箱": {
    "id": "jubako",
    "note": "金色の花を描いた三段の重箱"
  },
  "数珠": {
    "id": "prayerBeads",
    "note": "紫の玉と房の付いた数珠"
  },
  "包丁": {
    "id": "kitchenKnife",
    "note": "木の柄の包丁"
  },
  "斧": {
    "id": "woodAxe",
    "note": "木の柄の斧"
  },
  "まな板": {
    "id": "cuttingBoard",
    "note": "持ち手の穴がある木のまな板"
  },
  "神輿": {
    "id": "mikoshi",
    "note": "屋根に金色の鳥がいる神輿"
  },
  "神像": {
    "id": "shintoStatue",
    "note": "黒い烏帽子をかぶって座る神像"
  },
  "位牌": {
    "id": "ihai",
    "note": "金色のふちの黒い位牌"
  },
  "騎馬": {
    "id": "mountedHorse",
    "note": "かぶとをかぶった人が乗った馬"
  },
  "提灯": {
    "id": "paperLantern",
    "note": "青い波もようの白い提灯"
  },
  "箱に詰めた菓子": {
    "id": "sweetsGift",
    "note": "箱に詰めた色とりどりの和菓子"
  },
  "菅笠": {
    "id": "sedgeHat",
    "note": "緑のひもの付いた菅笠"
  },
  "編み笠": {
    "id": "wovenHat",
    "note": "三日月の形に折った編み笠"
  },
  "茶わん": {
    "id": "ceramicBowl",
    "note": "青い花もようの白い茶わん"
  },
  "汁椀": {
    "id": "soupBowl",
    "note": "豆腐やねぎが入った汁椀"
  },
  "食事用の膳": {
    "id": "mealTray",
    "note": "ご飯や焼き魚をのせた一人分の膳"
  },
  "壺": {
    "id": "potteryJar",
    "note": "口の小さい茶色の壺"
  },
  "茶釜": {
    "id": "teaKettle",
    "note": "ふたの付いた黒い茶釜"
  },
  "椀": {
    "id": "woodenBowl",
    "note": "赤い塗りの椀"
  },
  "一回分の薬": {
    "id": "singleDose",
    "note": "小袋に入った一回分の粉薬"
  },
  "光の筋": {
    "id": "sunbeam",
    "note": "雲から差すひと筋の光"
  },
  "川の流れ": {
    "id": "riverFlow",
    "note": "草地を曲がって流れる川"
  },
  "重ねた布団": {
    "id": "stackedFutons",
    "note": "折り畳んで重ねた青い布団"
  },
  "重ねた器": {
    "id": "nestedBowls",
    "note": "青いもようの器を重ねたもの"
  },
  "彫刻像": {
    "id": "sculptedBust",
    "note": "胸から上を彫った白い像"
  },
  "仏": {
    "id": "buddhaFigure",
    "note": "台座に座る金色の仏"
  },
  "蔵": {
    "id": "timberStorehouse",
    "note": "木の両開きの扉がある蔵"
  },
  "土蔵": {
    "id": "earthenStorehouse",
    "note": "白い壁に小窓のある土蔵"
  },
  "折り本": {
    "id": "accordionBook",
    "note": "緑の表紙でじゃばらに開く折り本"
  },
  "明太子": {
    "id": "mentaiko",
    "note": "赤い明太子のひと組"
  },
  "魚卵": {
    "id": "fishRoePair",
    "note": "黄色い魚の卵のひと組"
  },
  "お寺": {
    "id": "templeGrounds",
    "note": "門と塔とお堂のあるお寺"
  },
  "仏堂": {
    "id": "buddhistHall",
    "note": "中に仏像が見える木造の仏堂"
  },
  "御堂": {
    "id": "octagonalHall",
    "note": "赤い柱の御堂"
  },
  "日本刀": {
    "id": "katana",
    "note": "黒い柄と反りのある日本刀"
  },
  "腰に差す刀": {
    "id": "waistSword",
    "note": "着物の帯に差した刀"
  },
  "太刀": {
    "id": "tachi",
    "note": "金具が2つ付いたさやに納めた太刀"
  },
  "梱包した荷物": {
    "id": "packedParcel",
    "note": "青い帯をかけた段ボールの荷物"
  },
  "荷物": {
    "id": "clothParcel",
    "note": "緑の風呂敷で包んだ荷物"
  },
  "掛けて使うもの": {
    "id": "neckAccessory",
    "note": "首に掛ける水玉の蝶ネクタイ"
  },
  "鉄橋": {
    "id": "steelBridge",
    "note": "川にかかる赤い鉄橋"
  },
  "陸橋": {
    "id": "overpass",
    "note": "道路の上を通る陸橋"
  },
  "のぼり": {
    "id": "nobori",
    "note": "波もようの青いのぼり"
  },
  "幟": {
    "id": "festivalBanner",
    "note": "飾りの布が下がる赤い幟"
  },
  "真珠の首飾り": {
    "id": "pearlNecklace",
    "note": "白い真珠をつないだ首飾り"
  },
  "野菜の束": {
    "id": "vegetableBunch",
    "note": "葉野菜をひもでまとめた束"
  },
  "薪の束": {
    "id": "firewoodBunch",
    "note": "ひもでくくった薪の束"
  },
  "山の峰": {
    "id": "mountainPeak",
    "note": "雪をかぶった山の峰"
  },
  "峰々": {
    "id": "ridgePeaks",
    "note": "横に連なる3つの峰"
  },
  "山岳": {
    "id": "highMountain",
    "note": "岩と緑が見える険しい山"
  }
};
window.COUNTER_CARD_ART=Object.freeze({
  "子ども": "threeChildren",
  "先生": "twoTeachers",
  "家族": "fourFamilyMembers",
  "友達": "threeFriends",
  "参加者": "fourParticipants",
  "お客様": "twoCustomers",
  "予約客": "threeGuests",
  "名簿の人数": "threeOnRoster",
  "うどん玉": "twoUdonPortions",
  "中華麺": "twoChineseNoodles",
  "ゆで麺": "twoBoiledNoodles",
  "親子ペア": "parentPairs",
  "班": "childGroups",
  "家庭": "twoFamilies",
  "独立して暮らす世帯": "twoHouseholds",
  "劇団": "twoTroupes"
});
window.SUPPORT_ART=Object.freeze({
  "メール": "exampleMailPair",
  "文書": "exampleFormalDocument",
  "文章の行": "exampleProseLines",
  "詩の行": "exampleVerseLines",
  "ノートの行": "exampleNotebookLines",
  "文字": "exampleLetterTiles",
  "漢字": "exampleKanjiTiles",
  "ひらがな": "exampleKanaTiles",
  "問題": "exampleExercises",
  "質問": "exampleQueries",
  "クイズ": "exampleQuizBuzzers",
  "課題": "exampleAssignments",
  "演題": "exampleSpeeches",
  "物語": "exampleStorybook",
  "小説": "exampleNovel",
  "本の章": "exampleBookChapters",
  "文章の章": "exampleEssayChapters",
  "川柳": "exampleSenryu",
  "詩": "examplePoem",
  "文章": "exampleProse",
  "配布資料": "exampleHandouts",
  "申込書": "exampleApplications",
  "新聞の銘柄": "exampleNewspaperTitles",
  "新聞社の発行紙": "exampleNewspaperEditions",
  "歌": "exampleSongs",
  "音楽": "exampleMusic",
  "楽曲": "exampleCompositions",
  "アニメのエピソード": "exampleEpisodes",
  "作品": "exampleArtworks",
  "書物": "exampleVolumes",
  "漫画の巻": "exampleComicVolumes",
  "全集": "exampleCollectedVolumes",
  "銀行": "exampleBanks",
  "地方銀行": "exampleRegionalBanks",
  "事件": "exampleIncidents",
  "事故": "exampleAccidents",
  "神様": "exampleDeities",
  "時間": "exampleMinuteTimer",
  "記録": "exampleTimeRecord",
  "日付": "exampleCalendarDate",
  "日数": "exampleDays",
  "月の名前": "exampleMonthName",
  "誕生月": "exampleBirthMonth",
  "年数": "exampleYears",
  "学年": "exampleGrade",
  "勉強時間": "exampleStudyTime",
  "睡眠時間": "exampleSleepTime",
  "移動時間": "exampleTravelTime",
  "期間": "exampleFortnight",
  "生後の月数": "exampleInfantMonths",
  "年齢": "exampleAge",
  "角度": "exampleRightAngle",
  "温度": "exampleTemperature",
  "回数": "exampleRepeats",
  "順番": "exampleOrder",
  "番号": "exampleNumber",
  "席順": "exampleSeatOrder",
  "階数": "exampleFloors",
  "和室の広さ": "exampleRoomSize",
  "建物の階": "exampleFloorLevel",
  "場所": "exampleLocations",
  "公園の場所": "exampleParkLocations",
  "修理箇所": "exampleRepairSpots",
  "代金": "examplePrice",
  "お金": "exampleMoney",
  "花の種類": "exampleFlowers",
  "動物の種類": "exampleAnimals",
  "商品の種類": "exampleProductTypes",
  "展示品": "exampleExhibits",
  "商品": "exampleProducts",
  "囲碁の対局": "exampleGoMatches",
  "将棋の対局": "exampleShogiMatches",
  "相撲の取組": "exampleSumoBouts",
  "航空便": "exampleFlights",
  "定期便": "exampleScheduledServices",
  "バスの便": "exampleBusServices",
  "フィルムの画面": "exampleFrames",
  "授業の一時間分": "exampleLessons",
  "旅行": "exampleTrip",
  "宿泊": "exampleStay",
  "相談": "exampleConsultations",
  "問い合わせ": "exampleInquiries",
  "予定": "exampleAppointments",
  "練習": "examplePractices",
  "試合": "exampleMatches",
  "実験": "exampleExperiments",
  "訪問": "exampleVisits",
  "機会": "exampleChances",
  "寄付": "exampleDonations",
  "申込みの口数": "exampleSubscriptions",
  "銀行口座": "exampleBankAccounts",
  "箱入り鉛筆": "examplePencilBoxes",
  "袋入り菓子": "exampleSweetsBags",
  "反物": "exampleFabricBolts",
  "着物用の布": "exampleKimonoFabric",
  "柱": "examplePillars",
  "折詰弁当": "exampleBentoBoxes",
  "折箱": "exampleWoodenBoxes",
  "外箱入りの商品": "exampleCartons",
  "山になった品物": "exampleHeaps",
  "涙": "exampleTears",
  "雷": "exampleLightning",
  "食べ物のひと口分": "exampleBites",
  "巻物": "exampleScrolls"
});
window.HEADING_ART=Object.freeze({
  "反": "headingFabricRoll",
  "か所": "headingMapPin",
  "行": "headingTextLine",
  "件": "headingCase",
  "番": "headingOrder",
  "口": "headingContribution",
  "行（銀行）": "headingBank",
  "カートン": "headingCarton"
});
window.ART_KEYS=[...new Set(["newspaperSheet","drawingSheet","singleNori","snackBag",...Object.keys(art),...Object.values(window.COUNTER_CARD_ART),...Object.values(window.SUPPORT_ART),...Object.values(window.HEADING_ART),...Object.values(window.CATALOG_ILLUSTRATIONS).map(info=>info.id)])];
})();