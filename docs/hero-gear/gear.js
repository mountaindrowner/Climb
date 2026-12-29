// What he can carry and wear, drawn piece by piece in the game's 32 colours (the letters are in hero-rig.js, PAL).
// A weapon points to the right; [ax, ay] is where his hand holds it. `len`: how far its end is from his hand, `inner`:
// where its cutting part begins, `g2`: how far behind his sword hand the other hand holds (less than 0: ahead of it).
// `hold`: how he stands with it; `run`: how he carries it running. `off`: what is in the other hand.
export const WEAPONS = {
  sword: { main: 'sword', len: 23.5, inner: 4.5, g2: 2.4, hold: { ax: 3.6, ay: -12.4, bl: -0.36, gx: -0.5, gy: -12.8 }, run: { ax: -4.5, ay: -9.5, bl: -2.86 },
    d: [4.5, 4.5, '......Oc....................', '....c..OO...................', '....O..bOttttt..............', 'dO..b..eOuuuuuuuuuuuuttttt..', 'hOgeOgeiYxRxxOxxRxxxvuuuuttt', 'bO..b..eOvvvvvvvvvvvvuuuuu..', '....O..bOwwww...............', '....c..OO...................', '......Ob....................'] },
  greatsword: { main: 'great', len: 36, inner: 8, g2: 4, back: 1, hold: { ax: 7.6, ay: -8.4, bl: 2.2, tw: 1 }, run: { ax: 5.4, ay: -7.4, bl: 2.62, tw: 1 },
    d: [5, 4.5, '..........xwwwwwwwwwwwwwwwwwwwwwwwwwwwwww', '..........xwvvvvvvvvvvvvvvvvvvvvvvvvvvvvw', '..........xwvxxxxxxxxxxxxxxxxxxxxvvvzzvvw', '.........Oxvvxhxhhxhxxhxhxhhxhxxxuvvzzvvv', 'gfefgfefgOxvvvvvvvvvvvvvvvvvvvvvvuvvvvvvv', 'cggfggfggOxvuuuuuuuuuuuuuuuuuuuuuuuuuuuuu', '.........Oxuuuuuuutuuuuuuuuuutuuuuuuuuuuu', '..........uuttttttttttttttttttttttttttttt', '..........xttttttt.tttttttttttt.ttttttttt'] },
  hammer: { main: 'hammer', len: 22, inner: 8, g2: -6, back: 1, hold: { ax: 6.5, ay: -8.6, bl: -0.3, tw: 1 }, run: { ax: 4.6, ay: -7, bl: 2.75, tw: 1 },
    d: [5, 8.5, '...............yxxxwwxxxwxy...', '..............yxwvwwwwvwwwxy..', '..............yxwtvwwtvwwtxy..', '..............yyxxyyxxyyxxyy..', '...............cttuuuvuuuvw..t', '...............tuuuwvuuuvvw.ct', '..............gffeffgffeffggdc', 'gefeefgffgeefegfgffgfgffgfgged', 'cffgffgggfffgfffbffwvtwfbffwv.', 'gggggggffggggggfgffgfgffgfgged', '..........hi..gffeffgffeffggdc', '..........ih...ctuuuwuuvvw..ct', '...........h...ttuvuuuwuvvw..t', '...........i..yyxxyyxxyyxxyy..', '..............yxwtvwwtvwwtxy..', '..............yxwwwvwwwwvwxy..', '...............yxwxxxwxxxxy...'] },
  spear: { main: 'spear', len: 34, inner: 17, g2: 6.5, hold: { ax: 9.6, ay: -7, bl: 1.5, gx: 0, gy: -12.6 }, run: { ax: 3.5, ay: -8.5, bl: 0.3, tw: 1 },
    d: [13, 5.5, '..............................tO.................', '.............................tuO.................', '............................Otvi.tt..............', '..........................h.iO.OvOuuttt..........', '..........................ihhiOYOvvuuuuuttttt....', 'tuOffefOffeffOffefffOffefOdYOOYOiYxRxxOxxuuuutttt', '.wbggggbgggggbggggggbggggbihhiOYOwwvvvvvuuuuu....', '..........................h.iO.OwOvvuuu..........', '............................Oiwi.vv..............', '.............................xwO.................', '..............................vO.................'] },
  hooks: { main: 'hook', off: 'hook', len: 13.5, inner: 3, g2: 1.6, hold: { ax: 3.6, ay: -12, bl: -0.45, gx: 9, gy: -6, b2: 0.4 }, run: { bl: -2.7, b2: -2.5, ax: -4, ay: -8, gx: -6, gy: -8 },
    d: [1.5, 8, '........ttt....', '......cttutt...', '.....tt...ctt..', '....t......ctt.', '........M..cdtt', '........G...cdt', 'gfg.......M.cdt', 'gOfcctttttttcdt', 'gfgdccdcMcdccdc', '...e....G.eee..'] },
  flail: { main: 'handle', len: 24, inner: 14, g2: 1.6, chain: 1, hold: { ax: 6, ay: -7, bl: 0.35 }, run: { ax: 4.5, ay: -6, bl: 0.7 },
    d: [1.5, 1, 'gffeffew', 'ggfgfggv'] },
  bow: { main: null, off: 'bow', len: 12, inner: 4, g2: 1.6, string: [6.6, 18], hold: { ax: 1.5, ay: -12.4, bl: 0, gx: 12, gy: -6, b2: -0.16 }, run: { gx: 7, gy: -7, b2: -0.5 },
    d: [9.5, 19.5, '.....Y........', '..zyOC........', '.zyBC.........', 'zyBC..........', 'yDCC..........', '.yOObb........', '..yDCC........', '...yBCCB......', '....yBCBBC....', '.....DBCC.C...', '.....zOObb.t..', '......yDCC....', '......zDBCBB..', '.......yDBBBCC', '.......zDBBB.C', '........OObb..', '........yOObb.', '........gffgB.', '........gfegB.', '........gffCt.', '........gfegB.', '........gffgB.', '........yOObb.', '........OObb..', '.......zDBBB.C', '.......yDBBBCC', '......zDBCBB..', '......yDCC....', '.....zOObb.t..', '.....DBCC.C...', '....yBCBBC....', '...yBCCB......', '..yDCC........', '.yOObb........', 'yDCC..........', 'zyBC..........', '.zyBC.........', '..zyOC........', '.....Y........'] },
  scythe: { main: 'scythe', len: 26, inner: 8, g2: 7, hold: { ax: 9.4, ay: -7, bl: 1.62, gx: 0, gy: -12.6 }, run: { ax: 4, ay: -5.6, bl: 2.3, tw: 1 },
    d: [12, 4.5, '...............................c..............', '..............................cd..xtx.........', '.............................Ocdcwcuxx........', 'OOeeefeOOe.....fOOeefeeeOOeeOYcccdcOtxx.......', 'bbgggggbbgfeeeegbbggggggbbggObdzcdzOttx..tt...', '..........ggggg..............bedcdebwwxvvt....', '..............................hzdzhvvwxv.v....', '..............................ihthiuvOwxv.....', '...............................itttuvvwxx.....', '..............................h..ttuuvwxx.....', '..............................i..tttuvwxx.....', '..................................ttuvvwx.....', '..................................ttuvwxv.....', '.................................tttuvwxvvt...', '................................tttuvwxxvvtt..', '...............................tttuvvwxx......', '.............................tttuuvwwxx.......', '...........................tttuuvvwxxv........', '.........................tttuuvvwwxvvv........', '......................tttuuvvwwxxxxxvtt.......', '...................tttuuvvwwxxxxx.....t.......', '.................ttuvvwwxxxxxxx...............', '................vxxxxxxxxxx...................', '..............................................', '..............................................'] },
  shield: { main: 'short', off: 'shield', offTop: 1, offLen: 0.74, len: 17, inner: 3, g2: 1.6, hold: { ax: 2, ay: -12.4, bl: -0.5, gx: 9, gy: -6.5, b2: 0 }, run: { gx: 8, gy: -5, b2: 0.1 },
    d: [3.5, 2.5, '.....O...............', '.....bOtttttttttt....', 'dOeFfRYxOxxRxxuuuuttt', '.....eOvvvvvvvvuuu...', '.....O...............'] },
};
export const THINGS = {
  shield: [6.5, 8, 'O....OYO....b', 'YOOOOObOOOObb', 'OhiiiiOihhhgb', 'OiiiiiOiihhgb', 'OiiOiiOiiOhgb', 'OiiiOiYiOihgb', 'OiiiiOROiihgb', 'OOOOYRtRYOObb', 'OiiiiOROihhgb', 'OiiiOiYiOhhgb', 'OhiOiiOihOhgb', 'bhiiiiOihhhgb', '.bhiiiOihhgb.', '.bhhiiOihhgb.', '..bhhiOihgb..', '...bhhOhgb...', '....bhOgb....', '.....bOb.....', '......b......'],
  ball: [8, 8, 't......wv......t', 'ut....wvuw....tu', '.uw..xvuttv..wu.', '..xxwvuttuuvwx..', '...xvuttttuuvx..', 't.xvuuttttuuuvxt', 'uuxvuzzuuzzuvxuu', '.wxvzROzzORzvxw.', '..xvzOYzzYOzvx..', 't.xwvzzuuzzvwx.t', 'uuwxwvuzzuvwxwuu', '.w.xxvuzzuvxx.w.', '....xtztztztx...', '....wzuzuzuzw...', '...t.tztztzt.t..', '...u..u.u.u..u..', '....w.......w...'],
};
// Armour. `map`: his plain set's colours changed for these; `p`: pieces drawn afresh (in their own colours); `cape`: its
// colours [edge, lining, cloth, hem], how long, how wide, how torn. His mask and his red scarf are his, and stay.
export const ARMOURS = {
  plate: { p: {}, cape: { K: 'fhgi' } },
  pilgrim: { map: { t: 'c', u: 'd', v: 'e', w: 'f', x: 'g', y: 'y', d: 'c' }, cape: { K: 'xwyv', len: 0.62, wide: 0.9, torn: 1.4 }, p: {
    head: [5.5, 10.5, '...wwwv...', '.xwwwwwwv.', 'xwwwwxwwwv', 'xwwwxxuttw', 'xwwxyutttt', 'xwwxyvtzzv', 'yxwxyvtzzt', 'yxwwxyvttt', '.yxwwxyvtt', '..yxwwxyv.'],
    headF: [5, 10.5, '...wwwv...', '.xwwwwwwv.', 'xwwxxxxwwv', 'xwxuttuxwv', 'xwyttttyww', 'xwtzttztwx', 'xwtzttztwx', 'yxyvttvyxx', '.yxyvvyxx.', '..yxxxxy..'],
    headB: [5, 10.5, '...wwwv...', '.xwwwwwwv.', 'xwwwwwwwvv', 'xwwxwwwwwv', 'xwwxwwxwww', 'xwwwwwxwwx', 'xwxwwwwwwx', 'yxxwwxwwxx', '.yxwwxwxx.', '..yxxxxy..'],
    collar: [5, 3, '..xwwwwx..', '.xwwwxwwwx', 'xwwwxwwwxw', 'yxwwwxwxx.', '.yxx.xx...'], collarF: [6, 2.5, '.xwx....xwx.', 'xwwwwwwwwwwx', 'xwxwwwwwwxwx', '.xwwxwwxwwx.', '..xx.xx.xx..'],
    shoulder: [3, 2.5, '.fffe.', 'gffffe', 'gfgffe', 'ggfgfg', '.g.gg.'], elbow: [2, 2, '.cd.', 'cdcd', 'dcdc', '.dc.'], fore: [2.5, 0.5, '.gfg.', '.cdc.', 'dcdce', 'ecdcd', 'dcdce', '.cdc.', 'gfeeg', 'gfffg', '.gff.'],
    chest: [4.5, 9, '..gfeef..', '.ggfefff.', 'gggffeffe', 'gfgcfefff', 'ggfgcfffg', '.gggfcfg.', '.gfffffg.', '..ggdgg..', '..gfgff..'], chestF: [6, 9, '..ffeffeff..', '.gfffeffffg.', '.gffefffffg.', '.gcfffefffg.', '..gcfffffg..', '..ggcfffgg..', '..gffcfffg..', '...gggcgg...', '...gfffgg...'],
    tasset: [2.5, 0, 'gffef', 'gfffe', 'gfgff', 'gffff', 'ggfgf', 'g.gf.', '..g..'], knee: [2.5, 2, '.....', '.cdc.', '.dcd.', '.....', '.....'], shin: [2.5, 1, '.yyy.', '.yyy.', '.cdc.', '.dcde', '.cdcd', '.dcde', '.gffg', '.gffg'] } },
  bone: { map: { t: 't', u: 'c', v: 'd', w: 'e', x: 'g', y: 'y' }, cape: { K: 'gyzg', torn: 1.8, len: 1.02 }, p: {
    head: [8, 10.5, '.cc.........', 'cdc.........', 'cdc..ttttu..', 'cddcuttttttu', '.eddcddttttt', '..eedcdttttt', '....vedvtzzv', '....vvuvtzzt', '....zzvvvttt', '......zzvvtt', '........zvvv'],
    headF: [7, 10.5, 'c............c', 'cc..........cc', 'cdc..tttu..cdc', 'edccttttttccde', '.eddttttttdde.', '..eetwttttee..', '...tzzttzzt...', '...tzzttzzt...', '...vttvvttv...', '....vttttv....', '.....tvvt.....'],
    headB: [7, 10.5, 'c............c', 'cc..........cc', 'cdc..tttu..cdc', 'edccttttttccde', '.eddtttttudde.', '..eettttuuee..', '...ttttuuuv...', '...gffffffg...', '...uuuuvvvw...', '....uuvvvw....', '.....vvww.....'],
    shoulder: [4.5, 4.5, '..c..t..c', '..tc.tc.t', '.cctcttcc', 'ccctttccd', 'cdcctccdd', 'edzcczdde', '.dczzcde.', '.edcdcd..', '..c.d.c..'], elbow: [2, 2.5, '..c.', '.tcd', 'ctdd', 'edde', '.ee.'], knee: [2.5, 2.5, '..t..', '.tcd.', 'ctcdd', 'czczd', '.cdd.', '.c.d.'],
    chest: [4.5, 9, '..cctcc..', '.gyyyyyc.', 'gytttccyc', 'ycyyyyycy', 'gyttccdyd', '.cyyyyyd.', '.gyccddy.', '..gyyyy..', '..ygcgy..'], chestF: [6, 9, '..ccttttcc..', '.cyyyttyyyc.', '.ytttttccdy.', '.cyyyttyyyd.', '.yyttttccyy.', '..cyyttyyd..', '..yytcccyy..', '...yyccyy...', '...ygccgy...'],
    tasset: [2.5, 0, 'ctccd', 'gytyg', 'cctdd', 'gytyg', '.ccd.', '..d..'], thigh: [3.5, 1.5, '.gyygg.', 'gyyygyg', 'gyygyyg', 'ggyyygg', 'yggyygy', '.gfffg.', '.yyyyy.', '.yyxyy.', '..yyy..'] } },
  bronze: { map: { t: 'Y', u: 'O', v: 'b', w: 'e', x: 'f', y: 'g' }, cape: { K: 'vuwt', len: 1.06, wide: 1.1 }, p: {
    head: [5.5, 13.5, '...hiiiii.', '.hiiiihhi.', 'hiihh.....', 'hih.OOb...', 'ih.eObbbO.', 'h.uttttttO', '..uttttttt', '..vuttttte', '..vuuvtzzv', '..vvuvtzzt', '..zzvvvttt', '....zzvvtt', '......zvvv'],
    headF: [4, 13.5, '...ii...', '...ih...', '...ih...', '..OYOb..', '.bOYObe.', 'OttYOttO', 'tttttttt', 'twttttvt', 'tzzttzzt', 'tzzttzzt', 'vttvvttv', '.vttttv.', '..tvvt..'],
    headB: [4, 13.5, '...ii...', '..iiih..', '..iihh..', '..OiHb..'.replace('H', 'h'), '.bOihbe.', 'OttihuuO', 'ttthhuuv', 'tttuuuvv', 'gffffffg', 'uuuuvvvw', '.uuvvvw.', '..vvww..', '...hh...'],
    shoulder: [5, 3.5, '...ObbO...', '..eYObbe..', '..eYOObe..', '.eOYOObbe.', '.eOYOObbe.', 'fbOOObbbef', 'OYYYOOOObb', 'zzzzzzzzzz', '.fbOObbe..'],
    chest: [4.5, 9, '..ebOOb..', '.febOYOb.', 'ffebOYYOb', 'ffeeObOOb', 'fOffbbbbe', '.ffOOOOb.', '.feebbbe.', '..zzzzz..', '..feOef..'], tasset: [3, 0, '.fbOb.', '.fbYb.', 'febOOb', 'fbbYOb', 'OOYYOO', 'zzzzzz'] } },
  ice: { map: { t: 't', u: 'u', v: 'C', w: 'B', x: 'D', y: 'y', d: 'u', f: 'x', g: 'y', e: 'w' }, cape: { K: 'BDyC', len: 0.95, torn: 1.2, side: 1 }, p: {
    head: [4, 13.5, '.t......', 'tC..t...', '.CB.Ct.t', '.BCBCCCB', 'uttttttu', 'uttttttu', 'uttttttt', 'vutttttt', 'vuuvtBBv', 'vvuvtBCt', 'zzvvvttt', '..zzvvtt', '....zvvv'],
    headF: [4, 13.5, 't..t...t', 'C..tC..C', 'Ct.CC.tC', 'BCBCCBCB', '.tttttt.', 'tttttttt', 'tttttttt', 'twttttvt', 'tBBttBBt', 'tCBttBCt', 'vttvvttv', '.vttttv.', '..tvvt..'],
    headB: [4, 13.5, 't..t...t', 'C..tC..C', 'Ct.CC.tC', 'BCBCCBCB', '.tttttu.', 'tttttuuv', 'ttttuuuv', 'tttuuuvv', 'gffffffg', 'uuuuvvvw', '.uuvvvw.', '..vvww..', '........'],
    shoulder: [5.5, 6.5, 't.........', 'tC...t....', '.tC..tC..t', '.CtB.tC.tC', '..CtBtCBtC', '..BCttCBCB', '.BCtttuCBD', '.DBCttCCBD', '..DBCCCBD.', '.yyyyyyyy.', '..DBCuBD..', '...D.B.D..'],
    elbow: [2, 3, 't...', 'Ct..', 'BCtC', 'DBCB', '.DB.'], knee: [2.5, 4, '...t.', '..tC.', '.tCC.', 'BCtCB', 'DBCBD', '.DBD.', '..D..'], tasset: [2.5, 0, 'DBCCB', 'DBCuC', 'DBCuB', '.DCuB', '.DBC.', '..CB.', '..C..'] } },
  ember: { map: { t: 'v', u: 'w', v: 'x', w: 'x', x: 'y', y: 'z', f: 'g', e: 'f' }, pulse: 1, cape: { K: 'hyzR', torn: 1.6, len: 1.05, burn: 1 }, p: {
    head: [4.5, 12.5, '.x...x...', '.wx..wx.x', '.xwx.xwxw', '.yxxxxwxx', '.yRttttuR', 'uuttttttt', 'uutttttRt', 'vuvtttRtt', 'vvuvtOYRt', 'vvuvtROOt', 'zzvvvtttt', '..zzvvvtt', '....zvvv.'],
    headF: [4, 12.5, 'x..xx..x', 'wx.wx.wx', 'xw.xw.xw', 'yxxwxxxy', '.tRtttt.', 'tttRtttt', 'ttRttttt', 'ttttttRt', 'tROttORt', 'tOYttYOt', 'vttvvttv', '.vttttv.', '..tvvt..'],
    headB: [4, 12.5, 'x..xx..x', 'wx.wx.wx', 'xw.xw.xw', 'yxxwxxxy', '.ttttuu.', 'tttttuuv', 'ttttuuuv', 'tttuuuvv', 'gggggggg', 'uuuuvvvw', '.uuvvvw.', '..vvww..', '........'],
    shoulder: [5, 5.5, '.w........', '.xw...w...', '..xw..xw..', '..xwwxxww.', '.yxwRxxwww', 'yxxRORxxwx', 'yxRxxORRxx', 'yyxxxxxOxy', '.yRRROYRy.', '..yxxxxy..', '..yxRxy...'],
    chest: [4.5, 9, '..xxwwx..', '.yxxRwwx.', 'yyxRORxwx', 'yxxxOYORx', 'yyxROYOxx', '.yyxRORx.', '.yxxxRxy.', '..yyyyy..', '..yxRxy..'], chestF: [6, 9, '..xwwwwwwx..', '.xxwRwwRwwx.', '.xxxORROwxx.', '.yxROYYORxy.', '..xxOYYOxx..', '..yxROORxy..', '..yxxRRxxy..', '...yyyyyy...', '...yxRRxy...'],
    fore: [2.5, 0.5, '.yxy.', '.xwx.', 'xxRwx', 'xRORx', 'xxRwx', '.xwx.', 'gyxxg', 'gyyxg', '.gyy.'], elbow: [2, 2.5, '.w..', '.xw.', 'xxwx', 'yxxx', '.yy.'], knee: [2.5, 3, '..w..', '..xw.', '.xxwx', 'yxRxx', '.yxx.', '..y..'], tasset: [2.5, 0, 'yxxwx', 'yxRxx', 'yRORx', 'yxRxx', '.yxx.', '..y..'],
    thigh: [3.5, 1.5, '.yxxxx.', 'yxxwRwx', 'yxxRxwx', 'yyxxRxx', 'zyyxxxy', '.ggggg.', '.zyyyz.', '.zyyyz.', '..zyz..'] } },
};
// The same weapons turned on their side: E as a swing round him shows them (edge on; the hammer's face), H the handle and
// T what is at the end of it, when it points at you.
export const SIDE = {
  swordE: [4.5, 2, '.......OO...................', 'dOgeOgeiYttttttttttttttttttt', 'bOgfOgfiYuvuuvuuvuuvuuuuuu..', '.......bb...................'],
  greatE: [5, 2, '.........Owwwwwwwwwwwwwwwwwwwwwwwwwwwwww.', 'gfefgfefgOttttttttttttttttttttttttttttttt', 'cggfggfggOuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuu', '.........Oxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx.'],
  shortE: [3.5, 1.5, '.....O...............', 'dOeFfRYtttttttttttttt', '.....bOvvvvvvvvvv....'],
  scytheE: [12, 2, '............................cc...tx..', 'OOffeffOOeffffffOOffefffOObYdcddOttuu', 'bbgggggbbgggggggbbggggggbbbdcedebuuvx', '...............................h..xv.'],
  scytheH: [12, 1, 'OOffeffOOeffffffOOffefffOO', 'bbgggggbbgggggggbbggggggbb'],
  scytheT: [3, 3, '..cd...................', 'Ocdcxxxx...x...........', 'Ydzdcwwwwwxxxxxwx......', 'Obdeuvvvvvvvvvvwwwx....', '..h.tuuuuuuuuuuuuuvvwx.', '.....ttttttttttttttttut', '..........tttttttt.....'],
  hammerE: [5, 5.5, '.................yyyyyyyy...', '...............yyxxxwwxxxyy.', '...............yxtxvvvvxtxy.', '..............yxxwvuuuuvwxxy', 'gefeefgffgeefeyxwvuuttuuvwxy', 'cffgffgggfffgfyxwvutuutuvwxy', 'gggggggffgggggyxwvuuttuuvwxy', '..............yxxwvuuuuvwxxy', '...............yxtxvvvvxtxy.', '...............yyxxxwwxxxyy.', '.................yyyyyyyy...'],
  hammerH: [5, 1.5, 'gefeefgffgeefe', 'cffgffgggfffgf', 'gggggggffggggg'],
};
