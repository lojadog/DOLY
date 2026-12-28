(() => {
/*
 * QRCode.js standalone browser build.
 * Copyright (c) 2012 davidshimjs
 *
 * The MIT License (MIT)
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
(function () {var e;!function(){function t(e){this.mode=l.MODE_8BIT_BYTE,this.data=e,this.parsedData=[];for(var t=[],n=0,r=this.data.length;r>n;n++){var o=this.data.charCodeAt(n);o>65536?(t[0]=240|(1835008&o)>>>18,t[1]=128|(258048&o)>>>12,t[2]=128|(4032&o)>>>6,t[3]=128|63&o):o>2048?(t[0]=224|(61440&o)>>>12,t[1]=128|(4032&o)>>>6,t[2]=128|63&o):o>128?(t[0]=192|(1984&o)>>>6,t[1]=128|63&o):t[0]=o,this.parsedData=this.parsedData.concat(t)}this.parsedData.length!=this.data.length&&(this.parsedData.unshift(191),this.parsedData.unshift(187),this.parsedData.unshift(239))}function n(e,t){this.typeNumber=e,this.errorCorrectLevel=t,this.modules=null,this.moduleCount=0,this.dataCache=null,this.dataList=[]}function r(e,t){if(null==e.length)throw new Error(e.length+"/"+t);for(var n=0;n<e.length&&0==e[n];)n++;this.num=new Array(e.length-n+t);for(var r=0;r<e.length-n;r++)this.num[r]=e[r+n]}function o(e,t){this.totalCount=e,this.dataCount=t}function i(){this.buffer=[],this.length=0}function a(){var e=!1,t=navigator.userAgent;return/android/i.test(t)&&(e=!0,aMat=t.toString().match(/android ([0-9]\.[0-9])/i),aMat&&aMat[1]&&(e=parseFloat(aMat[1]))),e}function s(e,t){for(var n=1,r=function(e){var t=encodeURI(e).toString().replace(/\%[0-9a-fA-F]{2}/g,"a");return t.length+(t.length!=e?3:0)}(e),o=0,i=h.length;i>=o;o++){var a=0;switch(t){case c.L:a=h[o][0];break;case c.M:a=h[o][1];break;case c.Q:a=h[o][2];break;case c.H:a=h[o][3]}if(a>=r)break;n++}if(n>h.length)throw new Error("Too long data");return n}t.prototype={getLength:function(){return this.parsedData.length},write:function(e){for(var t=0,n=this.parsedData.length;n>t;t++)e.put(this.parsedData[t],8)}},n.prototype={addData:function(e){var n=new t(e);this.dataList.push(n),this.dataCache=null},isDark:function(e,t){if(0>e||this.moduleCount<=e||0>t||this.moduleCount<=t)throw new Error(e+","+t);return this.modules[e][t]},getModuleCount:function(){return this.moduleCount},make:function(){this.makeImpl(!1,this.getBestMaskPattern())},makeImpl:function(e,t){this.moduleCount=4*this.typeNumber+17,this.modules=new Array(this.moduleCount);for(var r=0;r<this.moduleCount;r++){this.modules[r]=new Array(this.moduleCount);for(var o=0;o<this.moduleCount;o++)this.modules[r][o]=null}this.setupPositionProbePattern(0,0),this.setupPositionProbePattern(this.moduleCount-7,0),this.setupPositionProbePattern(0,this.moduleCount-7),this.setupPositionAdjustPattern(),this.setupTimingPattern(),this.setupTypeInfo(e,t),this.typeNumber>=7&&this.setupTypeNumber(e),null==this.dataCache&&(this.dataCache=n.createData(this.typeNumber,this.errorCorrectLevel,this.dataList)),this.mapData(this.dataCache,t)},setupPositionProbePattern:function(e,t){for(var n=-1;7>=n;n++)if(!(-1>=e+n||this.moduleCount<=e+n))for(var r=-1;7>=r;r++)-1>=t+r||this.moduleCount<=t+r||(this.modules[e+n][t+r]=n>=0&&6>=n&&(0==r||6==r)||r>=0&&6>=r&&(0==n||6==n)||n>=2&&4>=n&&r>=2&&4>=r)},getBestMaskPattern:function(){for(var e=0,t=0,n=0;8>n;n++){this.makeImpl(!0,n);var r=d.getLostPoint(this);(0==n||e>r)&&(e=r,t=n)}return t},createMovieClip:function(e,t,n){var r=e.createEmptyMovieClip(t,n);this.make();for(var o=0;o<this.modules.length;o++)for(var i=1*o,a=0;a<this.modules[o].length;a++){var s=1*a;this.modules[o][a]&&(r.beginFill(0,100),r.moveTo(s,i),r.lineTo(s+1,i),r.lineTo(s+1,i+1),r.lineTo(s,i+1),r.endFill())}return r},setupTimingPattern:function(){for(var e=8;e<this.moduleCount-8;e++)null==this.modules[e][6]&&(this.modules[e][6]=0==e%2);for(var t=8;t<this.moduleCount-8;t++)null==this.modules[6][t]&&(this.modules[6][t]=0==t%2)},setupPositionAdjustPattern:function(){for(var e=d.getPatternPosition(this.typeNumber),t=0;t<e.length;t++)for(var n=0;n<e.length;n++){var r=e[t],o=e[n];if(null==this.modules[r][o])for(var i=-2;2>=i;i++)for(var a=-2;2>=a;a++)this.modules[r+i][o+a]=-2==i||2==i||-2==a||2==a||0==i&&0==a}},setupTypeNumber:function(e){for(var t=d.getBCHTypeNumber(this.typeNumber),n=0;18>n;n++){var r=!e&&1==(1&t>>n);this.modules[Math.floor(n/3)][n%3+this.moduleCount-8-3]=r}for(n=0;18>n;n++){r=!e&&1==(1&t>>n);this.modules[n%3+this.moduleCount-8-3][Math.floor(n/3)]=r}},setupTypeInfo:function(e,t){for(var n=this.errorCorrectLevel<<3|t,r=d.getBCHTypeInfo(n),o=0;15>o;o++){var i=!e&&1==(1&r>>o);6>o?this.modules[o][8]=i:8>o?this.modules[o+1][8]=i:this.modules[this.moduleCount-15+o][8]=i}for(o=0;15>o;o++){i=!e&&1==(1&r>>o);8>o?this.modules[8][this.moduleCount-o-1]=i:9>o?this.modules[8][15-o-1+1]=i:this.modules[8][15-o-1]=i}this.modules[this.moduleCount-8][8]=!e},mapData:function(e,t){for(var n=-1,r=this.moduleCount-1,o=7,i=0,a=this.moduleCount-1;a>0;a-=2)for(6==a&&a--;;){for(var s=0;2>s;s++)if(null==this.modules[r][a-s]){var l=!1;i<e.length&&(l=1==(1&e[i]>>>o)),d.getMask(t,r,a-s)&&(l=!l),this.modules[r][a-s]=l,-1==--o&&(i++,o=7)}if(0>(r+=n)||this.moduleCount<=r){r-=n,n=-n;break}}}},n.PAD0=236,n.PAD1=17,n.createData=function(e,t,r){for(var a=o.getRSBlocks(e,t),s=new i,l=0;l<r.length;l++){var c=r[l];s.put(c.mode,4),s.put(c.getLength(),d.getLengthInBits(c.mode,e)),c.write(s)}var u=0;for(l=0;l<a.length;l++)u+=a[l].dataCount;if(s.getLengthInBits()>8*u)throw new Error("code length overflow. ("+s.getLengthInBits()+">"+8*u+")");for(s.getLengthInBits()+4<=8*u&&s.put(0,4);0!=s.getLengthInBits()%8;)s.putBit(!1);for(;!(s.getLengthInBits()>=8*u)&&(s.put(n.PAD0,8),!(s.getLengthInBits()>=8*u));)s.put(n.PAD1,8);return n.createBytes(s,a)},n.createBytes=function(e,t){for(var n=0,o=0,i=0,a=new Array(t.length),s=new Array(t.length),l=0;l<t.length;l++){var c=t[l].dataCount,u=t[l].totalCount-c;o=Math.max(o,c),i=Math.max(i,u),a[l]=new Array(c);for(var p=0;p<a[l].length;p++)a[l][p]=255&e.buffer[p+n];n+=c;var f=d.getErrorCorrectPolynomial(u),h=new r(a[l],f.getLength()-1).mod(f);s[l]=new Array(f.getLength()-1);for(p=0;p<s[l].length;p++){var m=p+h.getLength()-s[l].length;s[l][p]=m>=0?h.get(m):0}}var g=0;for(p=0;p<t.length;p++)g+=t[p].totalCount;var v=new Array(g),y=0;for(p=0;o>p;p++)for(l=0;l<t.length;l++)p<a[l].length&&(v[y++]=a[l][p]);for(p=0;i>p;p++)for(l=0;l<t.length;l++)p<s[l].length&&(v[y++]=s[l][p]);return v};for(var l={MODE_NUMBER:1,MODE_ALPHA_NUM:2,MODE_8BIT_BYTE:4,MODE_KANJI:8},c={L:1,M:0,Q:3,H:2},u={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7},d={PATTERN_POSITION_TABLE:[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],G15:1335,G18:7973,G15_MASK:21522,getBCHTypeInfo:function(e){for(var t=e<<10;d.getBCHDigit(t)-d.getBCHDigit(d.G15)>=0;)t^=d.G15<<d.getBCHDigit(t)-d.getBCHDigit(d.G15);return(e<<10|t)^d.G15_MASK},getBCHTypeNumber:function(e){for(var t=e<<12;d.getBCHDigit(t)-d.getBCHDigit(d.G18)>=0;)t^=d.G18<<d.getBCHDigit(t)-d.getBCHDigit(d.G18);return e<<12|t},getBCHDigit:function(e){for(var t=0;0!=e;)t++,e>>>=1;return t},getPatternPosition:function(e){return d.PATTERN_POSITION_TABLE[e-1]},getMask:function(e,t,n){switch(e){case u.PATTERN000:return 0==(t+n)%2;case u.PATTERN001:return 0==t%2;case u.PATTERN010:return 0==n%3;case u.PATTERN011:return 0==(t+n)%3;case u.PATTERN100:return 0==(Math.floor(t/2)+Math.floor(n/3))%2;case u.PATTERN101:return 0==t*n%2+t*n%3;case u.PATTERN110:return 0==(t*n%2+t*n%3)%2;case u.PATTERN111:return 0==(t*n%3+(t+n)%2)%2;default:throw new Error("bad maskPattern:"+e)}},getErrorCorrectPolynomial:function(e){for(var t=new r([1],0),n=0;e>n;n++)t=t.multiply(new r([1,p.gexp(n)],0));return t},getLengthInBits:function(e,t){if(t>=1&&10>t)switch(e){case l.MODE_NUMBER:return 10;case l.MODE_ALPHA_NUM:return 9;case l.MODE_8BIT_BYTE:case l.MODE_KANJI:return 8;default:throw new Error("mode:"+e)}else if(27>t)switch(e){case l.MODE_NUMBER:return 12;case l.MODE_ALPHA_NUM:return 11;case l.MODE_8BIT_BYTE:return 16;case l.MODE_KANJI:return 10;default:throw new Error("mode:"+e)}else{if(!(41>t))throw new Error("type:"+t);switch(e){case l.MODE_NUMBER:return 14;case l.MODE_ALPHA_NUM:return 13;case l.MODE_8BIT_BYTE:return 16;case l.MODE_KANJI:return 12;default:throw new Error("mode:"+e)}}},getLostPoint:function(e){for(var t=e.getModuleCount(),n=0,r=0;t>r;r++)for(var o=0;t>o;o++){for(var i=0,a=e.isDark(r,o),s=-1;1>=s;s++)if(!(0>r+s||r+s>=t))for(var l=-1;1>=l;l++)0>o+l||o+l>=t||(0!=s||0!=l)&&a==e.isDark(r+s,o+l)&&i++;i>5&&(n+=3+i-5)}for(r=0;t-1>r;r++)for(o=0;t-1>o;o++){var c=0;e.isDark(r,o)&&c++,e.isDark(r+1,o)&&c++,e.isDark(r,o+1)&&c++,e.isDark(r+1,o+1)&&c++,(0==c||4==c)&&(n+=3)}for(r=0;t>r;r++)for(o=0;t-6>o;o++)e.isDark(r,o)&&!e.isDark(r,o+1)&&e.isDark(r,o+2)&&e.isDark(r,o+3)&&e.isDark(r,o+4)&&!e.isDark(r,o+5)&&e.isDark(r,o+6)&&(n+=40);for(o=0;t>o;o++)for(r=0;t-6>r;r++)e.isDark(r,o)&&!e.isDark(r+1,o)&&e.isDark(r+2,o)&&e.isDark(r+3,o)&&e.isDark(r+4,o)&&!e.isDark(r+5,o)&&e.isDark(r+6,o)&&(n+=40);var u=0;for(o=0;t>o;o++)for(r=0;t>r;r++)e.isDark(r,o)&&u++;return n+10*(Math.abs(100*u/t/t-50)/5)}},p={glog:function(e){if(1>e)throw new Error("glog("+e+")");return p.LOG_TABLE[e]},gexp:function(e){for(;0>e;)e+=255;for(;e>=256;)e-=255;return p.EXP_TABLE[e]},EXP_TABLE:new Array(256),LOG_TABLE:new Array(256)},f=0;8>f;f++)p.EXP_TABLE[f]=1<<f;for(f=8;256>f;f++)p.EXP_TABLE[f]=p.EXP_TABLE[f-4]^p.EXP_TABLE[f-5]^p.EXP_TABLE[f-6]^p.EXP_TABLE[f-8];for(f=0;255>f;f++)p.LOG_TABLE[p.EXP_TABLE[f]]=f;r.prototype={get:function(e){return this.num[e]},getLength:function(){return this.num.length},multiply:function(e){for(var t=new Array(this.getLength()+e.getLength()-1),n=0;n<this.getLength();n++)for(var o=0;o<e.getLength();o++)t[n+o]^=p.gexp(p.glog(this.get(n))+p.glog(e.get(o)));return new r(t,0)},mod:function(e){if(this.getLength()-e.getLength()<0)return this;for(var t=p.glog(this.get(0))-p.glog(e.get(0)),n=new Array(this.getLength()),o=0;o<this.getLength();o++)n[o]=this.get(o);for(o=0;o<e.getLength();o++)n[o]^=p.gexp(p.glog(e.get(o))+t);return new r(n,0).mod(e)}},o.RS_BLOCK_TABLE=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],o.getRSBlocks=function(e,t){var n=o.getRsBlockTable(e,t);if(null==n)throw new Error("bad rs block @ typeNumber:"+e+"/errorCorrectLevel:"+t);for(var r=n.length/3,i=[],a=0;r>a;a++)for(var s=n[3*a+0],l=n[3*a+1],c=n[3*a+2],u=0;s>u;u++)i.push(new o(l,c));return i},o.getRsBlockTable=function(e,t){switch(t){case c.L:return o.RS_BLOCK_TABLE[4*(e-1)+0];case c.M:return o.RS_BLOCK_TABLE[4*(e-1)+1];case c.Q:return o.RS_BLOCK_TABLE[4*(e-1)+2];case c.H:return o.RS_BLOCK_TABLE[4*(e-1)+3];default:return}},i.prototype={get:function(e){var t=Math.floor(e/8);return 1==(1&this.buffer[t]>>>7-e%8)},put:function(e,t){for(var n=0;t>n;n++)this.putBit(1==(1&e>>>t-n-1))},getLengthInBits:function(){return this.length},putBit:function(e){var t=Math.floor(this.length/8);this.buffer.length<=t&&this.buffer.push(0),e&&(this.buffer[t]|=128>>>this.length%8),this.length++}};var h=[[17,14,11,7],[32,26,20,14],[53,42,32,24],[78,62,46,34],[106,84,60,44],[134,106,74,58],[154,122,86,64],[192,152,108,84],[230,180,130,98],[271,213,151,119],[321,251,177,137],[367,287,203,155],[425,331,241,177],[458,362,258,194],[520,412,292,220],[586,450,322,250],[644,504,364,280],[718,560,394,310],[792,624,442,338],[858,666,482,382],[929,711,509,403],[1003,779,565,439],[1091,857,611,461],[1171,911,661,511],[1273,997,715,535],[1367,1059,751,593],[1465,1125,805,625],[1528,1190,868,658],[1628,1264,908,698],[1732,1370,982,742],[1840,1452,1030,790],[1952,1538,1112,842],[2068,1628,1168,898],[2188,1722,1228,958],[2303,1809,1283,983],[2431,1911,1351,1051],[2563,1989,1423,1093],[2699,2099,1499,1139],[2809,2213,1579,1219],[2953,2331,1663,1273]],m=function(){var e=function(e,t){this._el=e,this._htOption=t};return e.prototype.draw=function(e){function t(e,t){var n=document.createElementNS("http://www.w3.org/2000/svg",e);for(var r in t)t.hasOwnProperty(r)&&n.setAttribute(r,t[r]);return n}var n=this._htOption,r=this._el,o=e.getModuleCount();Math.floor(n.width/o),Math.floor(n.height/o),this.clear();var i=t("svg",{viewBox:"0 0 "+String(o)+" "+String(o),width:"100%",height:"100%",fill:n.colorLight});i.setAttributeNS("http://www.w3.org/2000/xmlns/","xmlns:xlink","http://www.w3.org/1999/xlink"),r.appendChild(i),i.appendChild(t("rect",{fill:n.colorDark,width:"1",height:"1",id:"template"}));for(var a=0;o>a;a++)for(var s=0;o>s;s++)if(e.isDark(a,s)){var l=t("use",{x:String(a),y:String(s)});l.setAttributeNS("http://www.w3.org/1999/xlink","href","#template"),i.appendChild(l)}},e.prototype.clear=function(){for(;this._el.hasChildNodes();)this._el.removeChild(this._el.lastChild)},e}(),g="svg"===document.documentElement.tagName.toLowerCase()?m:"undefined"!=typeof CanvasRenderingContext2D?function(){function e(){this._elImage.src=this._elCanvas.toDataURL("image/png"),this._elImage.style.display="block",this._elCanvas.style.display="none"}function t(e,t){var n=this;if(n._fFail=t,n._fSuccess=e,null===n._bSupportDataURI){var r=document.createElement("img"),o=function(){n._bSupportDataURI=!1,n._fFail&&_fFail.call(n)};return r.onabort=o,r.onerror=o,r.onload=function(){n._bSupportDataURI=!0,n._fSuccess&&n._fSuccess.call(n)},void(r.src="data:image/gif;base64,iVBORw0KGgoAAAANSUhEUgAAAAUAAAAFCAYAAACNbyblAAAAHElEQVQI12P4//8/w38GIAXDIBKE0DHxgljNBAAO9TXL0Y4OHwAAAABJRU5ErkJggg==")}!0===n._bSupportDataURI&&n._fSuccess?n._fSuccess.call(n):!1===n._bSupportDataURI&&n._fFail&&n._fFail.call(n)}if(this._android&&this._android<=2.1){var n=1/window.devicePixelRatio,r=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(e,t,o,i,a,s,l,c){if("nodeName"in e&&/img/i.test(e.nodeName))for(var u=arguments.length-1;u>=1;u--)arguments[u]=arguments[u]*n;else void 0===c&&(arguments[1]*=n,arguments[2]*=n,arguments[3]*=n,arguments[4]*=n);r.apply(this,arguments)}}var o=function(e,t){this._bIsPainted=!1,this._android=a(),this._htOption=t,this._elCanvas=document.createElement("canvas"),this._elCanvas.width=t.width,this._elCanvas.height=t.height,e.appendChild(this._elCanvas),this._el=e,this._oContext=this._elCanvas.getContext("2d"),this._bIsPainted=!1,this._elImage=document.createElement("img"),this._elImage.style.display="none",this._el.appendChild(this._elImage),this._bSupportDataURI=null};return o.prototype.draw=function(e){var t=this._elImage,n=this._oContext,r=this._htOption,o=e.getModuleCount(),i=r.width/o,a=r.height/o,s=Math.round(i),l=Math.round(a);t.style.display="none",this.clear();for(var c=0;o>c;c++)for(var u=0;o>u;u++){var d=e.isDark(c,u),p=u*i,f=c*a;n.strokeStyle=d?r.colorDark:r.colorLight,n.lineWidth=1,n.fillStyle=d?r.colorDark:r.colorLight,n.fillRect(p,f,i,a),n.strokeRect(Math.floor(p)+.5,Math.floor(f)+.5,s,l),n.strokeRect(Math.ceil(p)-.5,Math.ceil(f)-.5,s,l)}this._bIsPainted=!0},o.prototype.makeImage=function(){this._bIsPainted&&t.call(this,e)},o.prototype.isPainted=function(){return this._bIsPainted},o.prototype.clear=function(){this._oContext.clearRect(0,0,this._elCanvas.width,this._elCanvas.height),this._bIsPainted=!1},o.prototype.round=function(e){return e?Math.floor(1e3*e)/1e3:e},o}():function(){var e=function(e,t){this._el=e,this._htOption=t};return e.prototype.draw=function(e){for(var t=this._htOption,n=this._el,r=e.getModuleCount(),o=Math.floor(t.width/r),i=Math.floor(t.height/r),a=['<table style="border:0;border-collapse:collapse;">'],s=0;r>s;s++){a.push("<tr>");for(var l=0;r>l;l++)a.push('<td style="border:0;border-collapse:collapse;padding:0;margin:0;width:'+o+"px;height:"+i+"px;background-color:"+(e.isDark(s,l)?t.colorDark:t.colorLight)+';"></td>');a.push("</tr>")}a.push("</table>"),n.innerHTML=a.join("");var c=n.childNodes[0],u=(t.width-c.offsetWidth)/2,d=(t.height-c.offsetHeight)/2;u>0&&d>0&&(c.style.margin=d+"px "+u+"px")},e.prototype.clear=function(){this._el.innerHTML=""},e}();e=function(e,t){if(this._htOption={width:256,height:256,typeNumber:4,colorDark:"#000000",colorLight:"#ffffff",correctLevel:c.H},"string"==typeof t&&(t={text:t}),t)for(var n in t)this._htOption[n]=t[n];"string"==typeof e&&(e=document.getElementById(e)),this._android=a(),this._el=e,this._oQRCode=null,this._oDrawing=new g(this._el,this._htOption),this._htOption.text&&this.makeCode(this._htOption.text)},e.prototype.makeCode=function(e){this._oQRCode=new n(s(e,this._htOption.correctLevel),this._htOption.correctLevel),this._oQRCode.addData(e),this._oQRCode.make(),this._el.title=e,this._oDrawing.draw(this._oQRCode),this.makeImage()},e.prototype.makeImage=function(){"function"==typeof this._oDrawing.makeImage&&(!this._android||this._android>=3)&&this._oDrawing.makeImage()},e.prototype.clear=function(){this._oDrawing.clear()},e.CorrectLevel=c,window.QRCode=e}();
})();

    const PAYMENT_STORAGE_KEY = 'vaquinha.campaign.content.v1';
    const CAMPAIGN_DEFAULTS = {
        title: 'Doe e ajude a Milena a salvar animais',
        organizer: 'Milena Protetora',
        cause: 'Proteção animal',
        description: 'A Milena Protetora resgata e cuida de animais. Neste vídeo, ela apresenta um pouco desse trabalho. Sua doação ajuda a apoiar a proteção e o cuidado dos animais.'
    };

    const form = document.getElementById('donation-form');
    const amountStep = document.getElementById('amount-step');
    const identificationStep = document.getElementById('identification-step');
    const messageStep = document.getElementById('message-step');
    const paymentStep = document.getElementById('payment-step');
    const amountInput = document.getElementById('custom-amount');
    const amountButtons = [...document.querySelectorAll('.amount-choice')];
    const amountError = document.getElementById('amount-error');
    const continueButton = document.getElementById('continue-to-identification');
    const backButton = document.getElementById('back-to-amount');
    const continueToMessageButton = document.getElementById('continue-to-message');
    const backToIdentificationButton = document.getElementById('back-to-identification');
    const backToMessageButton = document.getElementById('back-to-message');
    const donorNameInput = document.getElementById('donor-name');
    const cpfInput = document.getElementById('donor-cpf');
    const companyCheckbox = document.getElementById('donate-as-company');
    const donorDocumentLabel = document.querySelector('label[for="donor-cpf"]');
    const phoneInput = document.getElementById('donor-phone');
    const emailInput = document.getElementById('donor-email');
    const termsCheckbox = document.getElementById('terms-consent');
    const termsError = document.getElementById('terms-error');
    const pixConfigError = document.getElementById('pix-config-error');
    const donationMessageInput = document.getElementById('donation-message');
    const qrContainer = document.getElementById('pix-qr-code');
    const pixCodeInput = document.getElementById('pix-copy-code');
    const pixBeneficiary = document.getElementById('pix-beneficiary');
    const copyPixButton = document.getElementById('copy-pix-code');
    const copyPixStatus = document.getElementById('copy-pix-status');
    const pixPaymentStatus = document.getElementById('pix-payment-status');
    const contributeButton = form.querySelector('.contribute-button');
    let selectedSuggestedAmount = 50;
    let paymentStatusTimer = null;

    const selectedPayment = () => document.querySelector('.payment-choice[aria-pressed="true"]');
    const currency = (value) => new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(value);

    function currentAmount() {
        return amountInput.value === '' ? selectedSuggestedAmount : Number(amountInput.value);
    }

    function readPaymentSettings() {
        try {
            const settings = JSON.parse(localStorage.getItem(PAYMENT_STORAGE_KEY) || '{}');
            const previousDescription = `${settings.title || ''} ${settings.description || ''}`;
            if (/câncer|cancer|tumor/i.test(previousDescription)) {
                Object.assign(settings, CAMPAIGN_DEFAULTS, { photo: '' });
                localStorage.setItem(PAYMENT_STORAGE_KEY, JSON.stringify(settings));
            }
            return settings;
        } catch (error) {
            return {};
        }
    }

    function applyCampaignHeader(settings) {
        const values = [
            ['donation-campaign-title', settings.title],
            ['donation-campaign-organizer', settings.organizer],
            ['donation-campaign-cause', settings.cause]
        ];
        values.forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element && value) element.textContent = value;
        });
        if (settings.title) document.title = `Doar | ${settings.title}`;
    }

    applyCampaignHeader(readPaymentSettings());

    function validateAmount() {
        const amount = currentAmount();
        if (!Number.isFinite(amount) || amount < 5) {
            amountError.textContent = 'O valor mínimo para doar é R$ 5,00.';
            amountError.hidden = false;
            amountInput.focus();
            return null;
        }
        if (amount > 10000) {
            amountError.textContent = 'O valor máximo para doar é R$ 10.000,00.';
            amountError.hidden = false;
            amountInput.focus();
            return null;
        }
        amountError.hidden = true;
        return amount;
    }

    function tlv(id, value) {
        const text = String(value);
        const length = new TextEncoder().encode(text).length;
        return `${id}${String(length).padStart(2, '0')}${text}`;
    }

    function normalizeMerchantText(value, maxLength) {
        return String(value)
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toUpperCase()
            .replace(/[^A-Z0-9 .-]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, maxLength);
    }

    function crc16(payload) {
        let crc = 0xffff;
        for (const byte of new TextEncoder().encode(payload)) {
            crc ^= byte << 8;
            for (let bit = 0; bit < 8; bit += 1) {
                crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
            }
        }
        return crc.toString(16).toUpperCase().padStart(4, '0');
    }

    function buildPixPayload(amount, settings) {
        if (settings.paymentMode === 'gateway') {
            const gateway = settings.gatewayName || 'O gateway escolhido';
            throw new Error(`${gateway} precisa de integração no servidor para gerar cobranças.`);
        }

        const key = String(settings.pixKey || '').trim();
        const name = normalizeMerchantText(settings.pixName || '', 25);
        const city = normalizeMerchantText(settings.pixCity || '', 15);
        if (!key || !name || !city) throw new Error('Os dados Pix do recebedor ainda não foram configurados.');

        const merchantAccount = tlv('00', 'br.gov.bcb.pix') + tlv('01', key);
        const additionalData = tlv('05', '***');
        const payload = [
            tlv('00', '01'),
            tlv('01', '11'),
            tlv('26', merchantAccount),
            tlv('52', '0000'),
            tlv('53', '986'),
            tlv('54', Number(amount).toFixed(2)),
            tlv('58', 'BR'),
            tlv('59', name),
            tlv('60', city),
            tlv('62', additionalData),
            '6304'
        ].join('');
        return payload + crc16(payload);
    }

    function renderPixCode(payload) {
        qrContainer.replaceChildren();
        try {
            const QRCode = window.QRCode;
            if (typeof QRCode !== 'function') throw new Error('Gerador de QR indisponivel.');

            new QRCode(qrContainer, {
                text: payload,
                width: 240,
                height: 240,
                colorDark: '#000000',
                colorLight: '#ffffff',
                correctLevel: QRCode.CorrectLevel.L
            });
        } catch (error) {
            console.error('Falha ao gerar o QR Code Pix:', error);
            const notice = document.createElement('p');
            notice.className = 'pix-qr-fallback';
            notice.textContent = 'O QR visual nao carregou. Copie o codigo Pix abaixo para pagar no aplicativo do seu banco.';
            qrContainer.appendChild(notice);
        }
    }

    async function pingupagRequest(payload) {
        const response = await fetch('/api/pingupag', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const result = await response.json().catch(() => null);
        if (!response.ok) {
            throw new Error(result?.error || 'Não foi possível falar com o gateway. Tente novamente.');
        }
        return result;
    }

    function renderGatewayPix(charge) {
        qrContainer.replaceChildren();
        if (charge.qrCodeImage) {
            const image = document.createElement('img');
            image.src = charge.qrCodeImage;
            image.alt = 'QR Code Pix para a doação';
            image.addEventListener('error', () => {
                if (charge.qrCode) {
                    renderPixCode(charge.qrCode);
                    return;
                }
                const notice = document.createElement('p');
                notice.className = 'pix-qr-fallback';
                notice.textContent = 'O QR Code não veio em um formato válido. Copie o código Pix abaixo para pagar.';
                qrContainer.replaceChildren(notice);
            }, { once: true });
            qrContainer.appendChild(image);
        } else if (charge.qrCode) {
            renderPixCode(charge.qrCode);
        } else {
            throw new Error('O gateway não retornou um QR Code Pix.');
        }

        pixCodeInput.value = charge.qrCode || '';
        pixBeneficiary.textContent = 'Animais';
        pixPaymentStatus.hidden = false;
        pixPaymentStatus.classList.remove('is-success', 'is-error');
        pixPaymentStatus.textContent = 'Aguardando a confirmação do pagamento...';
    }

    function stopPaymentStatusPolling() {
        if (paymentStatusTimer !== null) {
            window.clearInterval(paymentStatusTimer);
            paymentStatusTimer = null;
        }
    }

    function startPaymentStatusPolling(reference) {
        stopPaymentStatusPolling();
        let checking = false;
        const checkStatus = async () => {
            if (checking) return;
            checking = true;
            try {
                const result = await pingupagRequest({ action: 'status', reference });
                const status = String(result.status || '').toLowerCase();
                if (status === 'approved') {
                    pixPaymentStatus.textContent = 'Pagamento confirmado. Muito obrigada pela sua doação!';
                    pixPaymentStatus.classList.add('is-success');
                    pixPaymentStatus.classList.remove('is-error');
                    stopPaymentStatusPolling();
                } else if (['failed', 'refunded', 'chargeback'].includes(status)) {
                    pixPaymentStatus.textContent = 'Este Pix não foi aprovado. Confira o status no aplicativo do seu banco.';
                    pixPaymentStatus.classList.add('is-error');
                    pixPaymentStatus.classList.remove('is-success');
                    stopPaymentStatusPolling();
                } else {
                    pixPaymentStatus.textContent = 'Aguardando a confirmação do pagamento...';
                }
            } catch (error) {
                pixPaymentStatus.textContent = 'Ainda não foi possível consultar o pagamento. O Pix continua disponível acima.';
            } finally {
                checking = false;
            }
        };

        checkStatus();
        paymentStatusTimer = window.setInterval(checkStatus, 8000);
    }

    amountButtons.forEach((button) => {
        button.addEventListener('click', () => {
            selectedSuggestedAmount = Number(button.dataset.amount);
            amountInput.value = '';
            amountButtons.forEach((choice) => {
                const selected = choice === button;
                choice.classList.toggle('is-selected', selected);
                choice.setAttribute('aria-pressed', String(selected));
            });
            amountError.hidden = true;
        });
    });

    amountInput.addEventListener('input', () => {
        const value = Number(amountInput.value);
        selectedSuggestedAmount = null;
        amountButtons.forEach((button) => {
            const selected = amountInput.value !== '' && Number(button.dataset.amount) === value;
            button.classList.toggle('is-selected', selected);
            button.setAttribute('aria-pressed', String(selected));
        });
        const matchingPreset = amountButtons.find((button) => amountInput.value !== '' && Number(button.dataset.amount) === value);
        if (matchingPreset) selectedSuggestedAmount = Number(matchingPreset.dataset.amount);
        amountError.hidden = true;
    });

    continueButton.addEventListener('click', () => {
        if (validateAmount() === null || !selectedPayment()) return;
        amountStep.hidden = true;
        identificationStep.hidden = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        donorNameInput.focus({ preventScroll: true });
    });

    backButton.addEventListener('click', () => {
        identificationStep.hidden = true;
        amountStep.hidden = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    continueToMessageButton.addEventListener('click', () => {
        const requiredFields = [donorNameInput, cpfInput, phoneInput, emailInput];
        const invalidField = requiredFields.find((field) => !field.checkValidity());
        if (invalidField) {
            invalidField.reportValidity();
            return;
        }
        identificationStep.hidden = true;
        messageStep.hidden = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        donationMessageInput.focus({ preventScroll: true });
    });

    backToIdentificationButton.addEventListener('click', () => {
        messageStep.hidden = true;
        identificationStep.hidden = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    backToMessageButton.addEventListener('click', () => {
        stopPaymentStatusPolling();
        paymentStep.hidden = true;
        messageStep.hidden = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    companyCheckbox.addEventListener('change', () => {
        donorDocumentLabel.firstChild.textContent = companyCheckbox.checked ? 'CNPJ' : 'CPF';
        cpfInput.maxLength = companyCheckbox.checked ? 18 : 14;
        cpfInput.value = '';
        cpfInput.setCustomValidity('');
    });

    cpfInput.addEventListener('input', () => {
        const isCompany = companyCheckbox.checked;
        const digits = cpfInput.value.replace(/\D/g, '').slice(0, isCompany ? 14 : 11);
        if (isCompany) {
            cpfInput.value = digits
                .replace(/^(\d{2})(\d)/, '$1.$2')
                .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
                .replace(/(\d{2})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3/$4')
                .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
            cpfInput.setCustomValidity(digits.length === 14 ? '' : 'Informe os 14 números do CNPJ.');
        } else {
            cpfInput.value = digits
                .replace(/^(\d{3})(\d)/, '$1.$2')
                .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
                .replace(/(\d{3})\.(\d{3})\.(\d{3})(\d{1,2})$/, '$1.$2.$3-$4');
            cpfInput.setCustomValidity(digits.length === 11 ? '' : 'Informe os 11 números do CPF.');
        }
    });

    phoneInput.addEventListener('input', () => {
        const digits = phoneInput.value.replace(/\D/g, '').slice(0, 11);
        if (digits.length > 10) {
            phoneInput.value = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
        } else if (digits.length > 6) {
            phoneInput.value = `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
        } else if (digits.length > 2) {
            phoneInput.value = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
        } else {
            phoneInput.value = digits;
        }
        phoneInput.setCustomValidity(digits.length >= 10 ? '' : 'Informe um celular com DDD.');
    });

    termsCheckbox.addEventListener('change', () => {
        if (termsCheckbox.checked) termsError.hidden = true;
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!termsCheckbox.checked) {
            termsError.hidden = false;
            termsCheckbox.focus();
            return;
        }
        termsError.hidden = true;

        const amount = validateAmount();
        if (amount === null) return;

        const originalButtonText = contributeButton.textContent;
        contributeButton.disabled = true;
        contributeButton.textContent = 'Gerando Pix...';
        try {
            const settings = readPaymentSettings();
            if (settings.paymentMode === 'pix-key') {
                stopPaymentStatusPolling();
                const payload = buildPixPayload(amount, settings);
                renderPixCode(payload);
                pixCodeInput.value = payload;
                pixBeneficiary.textContent = `Recebedor: ${normalizeMerchantText(settings.pixName, 25)} — ${normalizeMerchantText(settings.pixCity, 15)}`;
                pixPaymentStatus.hidden = true;
            } else {
                const charge = await pingupagRequest({
                    action: 'create',
                    amountCents: Math.round(amount * 100),
                    customer: {
                        name: donorNameInput.value.trim(),
                        email: emailInput.value.trim(),
                        document: cpfInput.value,
                        phone: phoneInput.value
                    }
                });
                renderGatewayPix(charge);
                startPaymentStatusPolling(charge.reference);
            }
            pixConfigError.hidden = true;
            paymentStep.hidden = false;
            messageStep.hidden = true;
            copyPixStatus.textContent = '';
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (error) {
            pixConfigError.textContent = error.message;
            pixConfigError.hidden = false;
        } finally {
            contributeButton.disabled = false;
            contributeButton.textContent = originalButtonText;
        }
    });

    copyPixButton.addEventListener('click', async () => {
        const value = pixCodeInput.value;
        if (!value) return;
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(value);
            } else {
                pixCodeInput.focus();
                pixCodeInput.select();
                document.execCommand('copy');
            }
            copyPixStatus.textContent = 'Código Pix copiado.';
        } catch (error) {
            copyPixStatus.textContent = 'Selecione o código acima e copie.';
            pixCodeInput.focus();
            pixCodeInput.select();
        }
    });
})();
