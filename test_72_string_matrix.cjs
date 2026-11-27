const fs = require('fs');
const path = require('path');
const puppeteer = require('./frontend/node_modules/puppeteer-core');

const BACKEND_URL = 'http://127.0.0.1:8000';
const FRONTEND_URL = 'http://localhost:5173';
const RESULTS_FILE = path.resolve(__dirname, 'string_72_matrix_results.json');

function findChrome() {
  for (const p of [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ]) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Chrome/Edge executable not found');
}

// Independent JS Oracles for all 12 concepts
const ORACLES = {
  char_freq: (s) => {
    const m = new Map();
    for (const c of s) m.set(c, (m.get(c) || 0) + 1);
    return Array.from(m.entries()).map(([k, v]) => `${k} ${v}`).join('\n');
  },
  rotation: (inp) => {
    const [a, b] = inp.split('\n');
    return a.length === b.length && (a + a).includes(b) ? 'YES' : 'NO';
  },
  rle: (s) => {
    let out = '';
    for (let i = 0; i < s.length; ) {
      let j = i;
      while (j < s.length && s[j] === s[i]) j++;
      out += s[i] + (j - i);
      i = j;
    }
    return out;
  },
  lcp: (inp) => {
    const words = inp.trim().split(/\s+/);
    let p = words[0];
    for (const w of words.slice(1)) {
      while (!w.startsWith(p)) p = p.slice(0, -1);
    }
    return p || 'NONE';
  },
  pattern: (inp) => {
    const [t, p] = inp.split('\n');
    return t.includes(p) ? 'FOUND' : 'NOT_FOUND';
  },
  brackets: (s) => {
    const st = [], mp = { ')': '(', ']': '[', '}': '{' };
    for (const c of s) {
      if ('([{'.includes(c)) st.push(c);
      else if (mp[c] && st.pop() !== mp[c]) return 'NO';
    }
    return st.length === 0 ? 'YES' : 'NO';
  },
  subseq: (inp) => {
    const [s, t] = inp.split('\n');
    let i = 0;
    for (const c of t) if (i < s.length && s[i] === c) i++;
    return i === s.length ? 'YES' : 'NO';
  },
  anagram_group: (inp) => {
    const words = inp.trim().split(/\s+/);
    const groups = new Set(words.map((w) => w.split('').sort().join('')));
    return String(groups.size);
  },
  repeated_sub: (s) => ((s + s).slice(1, -1).includes(s) ? 'YES' : 'NO'),
  lex_cmp: (inp) => {
    const [a, b] = inp.split('\n');
    return a < b ? 'SMALLER' : a > b ? 'LARGER' : 'EQUAL';
  },
  tokenize: (inp) => inp.trim().split(/[\s,]+/).filter(Boolean).join('\n'),
  pal_part: (s) => {
    const n = s.length;
    const isPal = Array.from({ length: n }, () => Array(n).fill(false));
    const dp = Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      let minCut = i;
      for (let j = 0; j <= i; j++) {
        if (s[j] === s[i] && (i - j <= 1 || isPal[j + 1][i - 1])) {
          isPal[j][i] = true;
          minCut = j === 0 ? 0 : Math.min(minCut, dp[j - 1] + 1);
        }
      }
      dp[i] = minCut;
    }
    return String(dp[n - 1]);
  }
};

const CONCEPTS = [
  {
    key: 'char_freq',
    name: 'Character Frequency',
    stmt: 'Given a string S of lowercase English letters, count the character frequency in order of first appearance.',
    inputs: ['level', 'hello', 'a', 'aabbb', 'banana'],
    invalidInput: '',
    solutions: {
      python: `import sys\ns=sys.stdin.read().strip()\nm={}\nfor c in s: m[c]=m.get(c,0)+1\nfor k,v in m.items(): print(f"{k} {v}")`,
      javascript: `const s=require('fs').readFileSync(0,'utf8').trim();\nconst m=new Map();\nfor(const c of s)m.set(c,(m.get(c)||0)+1);\nconsole.log([...m.entries()].map(([k,v])=>k+' '+v).join('\\n'));`,
      typescript: `import * as fs from 'fs';\nconst s:string=fs.readFileSync(0,'utf8').trim();\nconst m=new Map<string,number>();\nfor(const c of s)m.set(c,(m.get(c)||0)+1);\nconsole.log([...m.entries()].map(([k,v])=>k+' '+v).join('\\n'));`,
      c: `#include <stdio.h>\n#include <string.h>\nint main(){char s[256];if(!fgets(s,256,stdin))return 0;int n=strlen(s);while(n>0&&(s[n-1]==10||s[n-1]==13))n--;int c[256]={0},u[256]={0};for(int i=0;i<n;i++)c[(unsigned char)s[i]]++;for(int i=0;i<n;i++){unsigned char x=s[i];if(!u[x]){u[x]=1;printf("%c %d\\n",x,c[x]);}}return 0;}`,
      cpp: `#include <iostream>\n#include <string>\nint main(){std::string s;std::getline(std::cin,s);int c[256]={0},u[256]={0};for(unsigned char x:s)c[x]++;for(unsigned char x:s)if(!u[x]){u[x]=1;std::cout<<(char)x<<" "<<c[x]<<"\\n";}return 0;}`,
      java: `import java.util.*;\npublic class Main{public static void main(String[]a){Scanner sc=new Scanner(System.in);String s=sc.nextLine().trim();Map<Character,Integer>m=new LinkedHashMap<>();for(char c:s.toCharArray())m.put(c,m.getOrDefault(c,0)+1);for(var e:m.entrySet())System.out.println(e.getKey()+" "+e.getValue());}}`
    }
  },
  {
    key: 'rotation',
    name: 'String Rotation',
    stmt: 'Given two strings s1 and s2 on separate lines, check if s2 is a string rotation of s1. Print YES or NO.',
    inputs: ['waterbottle\nerbottlewat', 'abcde\ncdeab', 'abcde\nabced', 'a\na', 'abcd\ndabc'],
    invalidInput: '',
    solutions: {
      python: `import sys\na,b=sys.stdin.read().splitlines()[:2]\nprint('YES' if len(a)==len(b) and b in (a+a) else 'NO')`,
      javascript: `const [a,b]=require('fs').readFileSync(0,'utf8').trim().split('\\n');\nconsole.log(a.length===b.length&&(a+a).includes(b)?'YES':'NO');`,
      typescript: `import * as fs from 'fs';\nconst [a,b]=fs.readFileSync(0,'utf8').trim().split('\\n');\nconsole.log(a.length===b.length&&(a+a).includes(b)?'YES':'NO');`,
      c: `#include <stdio.h>\n#include <string.h>\nint main(){char a[256],b[256],d[512];fgets(a,256,stdin);fgets(b,256,stdin);a[strcspn(a,"\\r\\n")]=0;b[strcspn(b,"\\r\\n")]=0;strcpy(d,a);strcat(d,a);printf("%s\\n",(strlen(a)==strlen(b)&&strstr(d,b))?"YES":"NO");return 0;}`,
      cpp: `#include <iostream>\n#include <string>\nint main(){std::string a,b;std::getline(std::cin,a);std::getline(std::cin,b);std::cout<<((a.size()==b.size()&&(a+a).find(b)!=std::string::npos)?"YES":"NO")<<"\\n";return 0;}`,
      java: `import java.util.*;\npublic class Main{public static void main(String[]x){Scanner sc=new Scanner(System.in);String a=sc.nextLine().trim(),b=sc.nextLine().trim();System.out.println((a.length()==b.length()&&(a+a).contains(b))?"YES":"NO");}}`
    }
  },
  {
    key: 'rle',
    name: 'Run-Length Encoding',
    stmt: 'Given a string S of lowercase English letters, perform run-length encoding on S.',
    inputs: ['aaabbc', 'a', 'abcdef', 'wwwwaaadexxxxxx', 'abbbcc'],
    invalidInput: '',
    solutions: {
      python: `import sys\ns=sys.stdin.read().strip()\ni=0;out=[]\nwhile i<len(s):\n    j=i\n    while j<len(s) and s[j]==s[i]: j+=1\n    out.append(s[i]+str(j-i)); i=j\nprint(''.join(out))`,
      javascript: `const s=require('fs').readFileSync(0,'utf8').trim();\nlet o='';for(let i=0;i<s.length;){let j=i;while(j<s.length&&s[j]===s[i])j++;o+=s[i]+(j-i);i=j;}console.log(o);`,
      typescript: `import * as fs from 'fs';\nconst s:string=fs.readFileSync(0,'utf8').trim();\nlet o='';for(let i=0;i<s.length;){let j=i;while(j<s.length&&s[j]===s[i])j++;o+=s[i]+(j-i);i=j;}console.log(o);`,
      c: `#include <stdio.h>\n#include <string.h>\nint main(){char s[256];fgets(s,256,stdin);s[strcspn(s,"\\r\\n")]=0;for(int i=0;s[i];){int j=i;while(s[j]==s[i])j++;printf("%c%d",s[i],j-i);i=j;}printf("\\n");return 0;}`,
      cpp: `#include <iostream>\n#include <string>\nint main(){std::string s;std::getline(std::cin,s);for(size_t i=0;i<s.size();){size_t j=i;while(j<s.size()&&s[j]==s[i])j++;std::cout<<s[i]<<(j-i);i=j;}std::cout<<"\\n";return 0;}`,
      java: `import java.util.*;\npublic class Main{public static void main(String[]a){Scanner sc=new Scanner(System.in);String s=sc.nextLine().trim();StringBuilder sb=new StringBuilder();for(int i=0;i<s.length();){int j=i;while(j<s.length()&&s.charAt(j)==s.charAt(i))j++;sb.append(s.charAt(i)).append(j-i);i=j;}System.out.println(sb);}}`
    }
  },
  {
    key: 'lcp',
    name: 'Longest Common Prefix',
    stmt: 'Given space-separated words in a list of strings, find the longest common prefix or print NONE.',
    inputs: ['flower flow flight', 'dog racecar car', 'interspecies interstellar interstate', 'apple', 'aa ab ac'],
    invalidInput: '',
    solutions: {
      python: `import sys\nw=sys.stdin.read().split()\np=w[0]\nfor x in w[1:]:\n    while not x.startswith(p): p=p[:-1]\nprint(p or 'NONE')`,
      javascript: `const w=require('fs').readFileSync(0,'utf8').trim().split(/\\s+/);\nlet p=w[0];for(const x of w.slice(1))while(!x.startsWith(p))p=p.slice(0,-1);console.log(p||'NONE');`,
      typescript: `import * as fs from 'fs';\nconst w:string[]=fs.readFileSync(0,'utf8').trim().split(/\\s+/);\nlet p=w[0];for(const x of w.slice(1))while(!x.startsWith(p))p=p.slice(0,-1);console.log(p||'NONE');`,
      c: `#include <stdio.h>\n#include <string.h>\nint main(){char p[256],w[256];if(scanf("%255s",p)!=1)return 0;while(scanf("%255s",w)==1){int i=0;while(p[i]&&w[i]&&p[i]==w[i])i++;p[i]=0;}printf("%s\\n",p[0]?p:"NONE");return 0;}`,
      cpp: `#include <iostream>\n#include <string>\nint main(){std::string p,w;if(!(std::cin>>p))return 0;while(std::cin>>w){size_t i=0;while(i<p.size()&&i<w.size()&&p[i]==w[i])i++;p=p.substr(0,i);}std::cout<<(p.empty()?"NONE":p)<<"\\n";return 0;}`,
      java: `import java.util.*;\npublic class Main{public static void main(String[]a){Scanner sc=new Scanner(System.in);String[]w=sc.nextLine().trim().split("\\\\s+");String p=w[0];for(int i=1;i<w.length;i++)while(!w[i].startsWith(p))p=p.substring(0,p.length()-1);System.out.println(p.isEmpty()?"NONE":p);}}`
    }
  },
  {
    key: 'pattern',
    name: 'String Pattern Matching',
    stmt: 'Given two strings text and pattern P on separate lines, perform string pattern matching and print FOUND or NOT_FOUND.',
    inputs: ['ababcabcabababd\nababd', 'hello world\nworld', 'abcdef\nxyz', 'aaaa\naa', 'programming\ngram'],
    invalidInput: '',
    solutions: {
      python: `import sys\nt,p=sys.stdin.read().splitlines()[:2]\nprint('FOUND' if p in t else 'NOT_FOUND')`,
      javascript: `const [t,p]=require('fs').readFileSync(0,'utf8').trim().split('\\n');\nconsole.log(t.includes(p)?'FOUND':'NOT_FOUND');`,
      typescript: `import * as fs from 'fs';\nconst [t,p]=fs.readFileSync(0,'utf8').trim().split('\\n');\nconsole.log(t.includes(p)?'FOUND':'NOT_FOUND');`,
      c: `#include <stdio.h>\n#include <string.h>\nint main(){char t[256],p[256];fgets(t,256,stdin);fgets(p,256,stdin);t[strcspn(t,"\\r\\n")]=0;p[strcspn(p,"\\r\\n")]=0;printf("%s\\n",strstr(t,p)?"FOUND":"NOT_FOUND");return 0;}`,
      cpp: `#include <iostream>\n#include <string>\nint main(){std::string t,p;std::getline(std::cin,t);std::getline(std::cin,p);std::cout<<((t.find(p)!=std::string::npos)?"FOUND":"NOT_FOUND")<<"\\n";return 0;}`,
      java: `import java.util.*;\npublic class Main{public static void main(String[]a){Scanner sc=new Scanner(System.in);String t=sc.nextLine(),p=sc.nextLine();System.out.println(t.contains(p)?"FOUND":"NOT_FOUND");}}`
    }
  },
  {
    key: 'brackets',
    name: 'Balanced Brackets',
    stmt: 'Given a string of brackets consisting of ()[]{}, check if it has balanced brackets. Print YES or NO.',
    inputs: ['()[]{}', '([{}])', '([)]', '(((', '{[()]}'],
    invalidInput: 'abc',
    solutions: {
      python: `import sys\ns=sys.stdin.read().strip()\nst=[];mp={')':'(',']':'[','}':'{'};ok=True\nfor c in s:\n    if c in '([{': st.append(c)\n    elif c in mp:\n        if not st or st.pop()!=mp[c]: ok=False;break\nprint('YES' if ok and not st else 'NO')`,
      javascript: `const s=require('fs').readFileSync(0,'utf8').trim(),st=[],mp={')':'(',']':'[','}':'{'};let ok=true;for(const c of s){if('([{'.includes(c))st.push(c);else if(mp[c]&&st.pop()!==mp[c]){ok=false;break;}}console.log(ok&&!st.length?'YES':'NO');`,
      typescript: `import * as fs from 'fs';\nconst s:string=fs.readFileSync(0,'utf8').trim(),st:string[]=[],mp:Record<string,string>={')':'(',']':'[','}':'{'};let ok=true;for(const c of s){if('([{'.includes(c))st.push(c);else if(mp[c]&&st.pop()!==mp[c]){ok=false;break;}}console.log(ok&&!st.length?'YES':'NO');`,
      c: `#include <stdio.h>\nint main(){char s[256],st[256];int t=0,ok=1;fgets(s,256,stdin);for(int i=0;s[i];i++){char c=s[i];if(c=='('||c=='['||c=='{')st[t++]=c;else if(c==')'||c==']'||c=='}'){if(!t){ok=0;break;}char p=st[--t];if((c==')'&&p!='(')||(c==']'&&p!='[')||(c=='}'&&p!='{')){ok=0;break;}}}printf("%s\\n",(ok&&!t)?"YES":"NO");return 0;}`,
      cpp: `#include <iostream>\n#include <string>\n#include <stack>\nint main(){std::string s;std::getline(std::cin,s);std::stack<char>st;bool ok=true;for(char c:s){if(c=='('||c=='['||c=='{')st.push(c);else if(c==')'||c==']'||c=='}'){if(st.empty()){ok=false;break;}char p=st.top();st.pop();if((c==')'&&p!='(')||(c==']'&&p!='[')||(c=='}'&&p!='{')){ok=false;break;}}}std::cout<<((ok&&st.empty())?"YES":"NO")<<"\\n";return 0;}`,
      java: `import java.util.*;\npublic class Main{public static void main(String[]a){Scanner sc=new Scanner(System.in);String s=sc.nextLine().trim();Deque<Character>st=new ArrayDeque<>();boolean ok=true;for(char c:s.toCharArray()){if(c=='('||c=='['||c=='{')st.push(c);else if(c==')'||c==']'||c=='}'){if(st.isEmpty()){ok=false;break;}char p=st.pop();if((c==')'&&p!='(')||(c==']'&&p!='[')||(c=='}'&&p!='{')){ok=false;break;}}}System.out.println((ok&&st.isEmpty())?"YES":"NO");}}`
    }
  },
  {
    key: 'subseq',
    name: 'Subsequence Detection',
    stmt: 'Given two strings s1 and s2 on separate lines, check if s1 is a subsequence of s2. Print YES or NO.',
    inputs: ['ace\nabcde', 'axc\nahbgdc', 'a\na', 'abc\nabc', 'gksrek\ngeeksforgeeks'],
    invalidInput: '',
    solutions: {
      python: `import sys\na,b=sys.stdin.read().splitlines()[:2]\ni=0\nfor c in b:\n    if i<len(a) and a[i]==c: i+=1\nprint('YES' if i==len(a) else 'NO')`,
      javascript: `const [a,b]=require('fs').readFileSync(0,'utf8').trim().split('\\n');let i=0;for(const c of b)if(i<a.length&&a[i]===c)i++;console.log(i===a.length?'YES':'NO');`,
      typescript: `import * as fs from 'fs';\nconst [a,b]=fs.readFileSync(0,'utf8').trim().split('\\n');let i=0;for(const c of b)if(i<a.length&&a[i]===c)i++;console.log(i===a.length?'YES':'NO');`,
      c: `#include <stdio.h>\n#include <string.h>\nint main(){char a[256],b[256];fgets(a,256,stdin);fgets(b,256,stdin);a[strcspn(a,"\\r\\n")]=0;b[strcspn(b,"\\r\\n")]=0;int i=0;for(int j=0;b[j];j++)if(a[i]&&a[i]==b[j])i++;printf("%s\\n",a[i]==0?"YES":"NO");return 0;}`,
      cpp: `#include <iostream>\n#include <string>\nint main(){std::string a,b;std::getline(std::cin,a);std::getline(std::cin,b);size_t i=0;for(char c:b)if(i<a.size()&&a[i]==c)i++;std::cout<<(i==a.size()?"YES":"NO")<<"\\n";return 0;}`,
      java: `import java.util.*;\npublic class Main{public static void main(String[]x){Scanner sc=new Scanner(System.in);String a=sc.nextLine().trim(),b=sc.nextLine().trim();int i=0;for(char c:b.toCharArray())if(i<a.length()&&a.charAt(i)==c)i++;System.out.println(i==a.length()?"YES":"NO");}}`
    }
  },
  {
    key: 'anagram_group',
    name: 'Anagram Grouping',
    stmt: 'Given a list of words separated by spaces, perform anagram grouping and print the number of distinct anagram groups.',
    inputs: ['eat tea tan ate nat bat', 'a', 'abc bca cab xyz zyx', 'listen silent enlist', 'one two three'],
    invalidInput: '',
    solutions: {
      python: `import sys\nprint(len({''.join(sorted(w)) for w in sys.stdin.read().split()}))`,
      javascript: `console.log(new Set(require('fs').readFileSync(0,'utf8').trim().split(/\\s+/).map(w=>w.split('').sort().join(''))).size);`,
      typescript: `import * as fs from 'fs';\nconsole.log(new Set(fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(w=>w.split('').sort().join(''))).size);`,
      c: `#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\nint cmp(const void*a,const void*b){return *(char*)a-*(char*)b;}\nint main(){char g[64][64],w[64];int n=0;while(scanf("%63s",w)==1){qsort(w,strlen(w),1,cmp);int f=0;for(int i=0;i<n;i++)if(strcmp(g[i],w)==0)f=1;if(!f)strcpy(g[n++],w);}printf("%d\\n",n);return 0;}`,
      cpp: `#include <iostream>\n#include <string>\n#include <set>\n#include <algorithm>\nint main(){std::string w;std::set<std::string>s;while(std::cin>>w){std::sort(w.begin(),w.end());s.insert(w);}std::cout<<s.size()<<"\\n";return 0;}`,
      java: `import java.util.*;\npublic class Main{public static void main(String[]a){Scanner sc=new Scanner(System.in);Set<String>s=new HashSet<>();for(String w:sc.nextLine().trim().split("\\\\s+")){char[]c=w.toCharArray();Arrays.sort(c);s.add(new String(c));}System.out.println(s.size());}}`
    }
  },
  {
    key: 'repeated_sub',
    name: 'Repeated Substring Detection',
    stmt: 'Given a string S of lowercase English letters, perform repeated substring detection and print YES or NO.',
    inputs: ['abab', 'aba', 'abcabcabcabc', 'a', 'abaababaab'],
    invalidInput: '',
    solutions: {
      python: `import sys\ns=sys.stdin.read().strip()\nprint('YES' if s in (s+s)[1:-1] else 'NO')`,
      javascript: `const s=require('fs').readFileSync(0,'utf8').trim();console.log((s+s).slice(1,-1).includes(s)?'YES':'NO');`,
      typescript: `import * as fs from 'fs';\nconst s:string=fs.readFileSync(0,'utf8').trim();console.log((s+s).slice(1,-1).includes(s)?'YES':'NO');`,
      c: `#include <stdio.h>\n#include <string.h>\nint main(){char s[256],d[512];fgets(s,256,stdin);s[strcspn(s,"\\r\\n")]=0;int n=strlen(s);if(n<2){printf("NO\\n");return 0;}strcpy(d,s+1);strcat(d,s);d[strlen(d)-1]=0;printf("%s\\n",strstr(d,s)?"YES":"NO");return 0;}`,
      cpp: `#include <iostream>\n#include <string>\nint main(){std::string s;std::getline(std::cin,s);std::string d=(s+s).substr(1,2*s.size()-2);std::cout<<((s.size()>1&&d.find(s)!=std::string::npos)?"YES":"NO")<<"\\n";return 0;}`,
      java: `import java.util.*;\npublic class Main{public static void main(String[]a){Scanner sc=new Scanner(System.in);String s=sc.nextLine().trim();String d=s+s;System.out.println((s.length()>1&&d.substring(1,d.length()-1).contains(s))?"YES":"NO");}}`
    }
  },
  {
    key: 'lex_cmp',
    name: 'Lexicographical Comparison',
    stmt: 'Given two strings s1 and s2 on separate lines, perform lexicographical comparison and print SMALLER, EQUAL, or LARGER.',
    inputs: ['apple\nbanana', 'hello\nhello', 'zebra\nant', 'a\naa', 'cat\ncar'],
    invalidInput: '',
    solutions: {
      python: `import sys\na,b=sys.stdin.read().splitlines()[:2]\nprint('SMALLER' if a<b else ('LARGER' if a>b else 'EQUAL'))`,
      javascript: `const [a,b]=require('fs').readFileSync(0,'utf8').trim().split('\\n');console.log(a<b?'SMALLER':(a>b?'LARGER':'EQUAL'));`,
      typescript: `import * as fs from 'fs';\nconst [a,b]=fs.readFileSync(0,'utf8').trim().split('\\n');console.log(a<b?'SMALLER':(a>b?'LARGER':'EQUAL'));`,
      c: `#include <stdio.h>\n#include <string.h>\nint main(){char a[256],b[256];fgets(a,256,stdin);fgets(b,256,stdin);a[strcspn(a,"\\r\\n")]=0;b[strcspn(b,"\\r\\n")]=0;int c=strcmp(a,b);printf("%s\\n",c<0?"SMALLER":(c>0?"LARGER":"EQUAL"));return 0;}`,
      cpp: `#include <iostream>\n#include <string>\nint main(){std::string a,b;std::getline(std::cin,a);std::getline(std::cin,b);std::cout<<(a<b?"SMALLER":(a>b?"LARGER":"EQUAL"))<<"\\n";return 0;}`,
      java: `import java.util.*;\npublic class Main{public static void main(String[]x){Scanner sc=new Scanner(System.in);String a=sc.nextLine().trim(),b=sc.nextLine().trim();int c=a.compareTo(b);System.out.println(c<0?"SMALLER":(c>0?"LARGER":"EQUAL"));}}`
    }
  },
  {
    key: 'tokenize',
    name: 'String Tokenization',
    stmt: 'Given a sentence containing spaces and commas, perform string tokenization and print each token on a new line.',
    inputs: ['hello world test', 'one,two,three', 'alpha  beta   gamma', 'single', 'a,b c,d'],
    invalidInput: '',
    solutions: {
      python: `import sys,re\nfor t in re.split(r'[\\s,]+',sys.stdin.read().strip()):\n    if t: print(t)`,
      javascript: `console.log(require('fs').readFileSync(0,'utf8').trim().split(/[\\s,]+/).filter(Boolean).join('\\n'));`,
      typescript: `import * as fs from 'fs';\nconsole.log(fs.readFileSync(0,'utf8').trim().split(/[\\s,]+/).filter(Boolean).join('\\n'));`,
      c: `#include <stdio.h>\n#include <string.h>\nint main(){char s[256];fgets(s,256,stdin);for(char*p=strtok(s," \\t\\r\\n,");p;p=strtok(NULL," \\t\\r\\n,"))printf("%s\\n",p);return 0;}`,
      cpp: `#include <iostream>\n#include <string>\nint main(){std::string s,cur;std::getline(std::cin,s);for(char c:s){if(c==' '||c==','||c=='\\r'||c=='\\n'||c=='\\t'){if(!cur.empty()){std::cout<<cur<<"\\n";cur.clear();}}else cur+=c;}if(!cur.empty())std::cout<<cur<<"\\n";return 0;}`,
      java: `import java.util.*;\npublic class Main{public static void main(String[]a){Scanner sc=new Scanner(System.in);for(String t:sc.nextLine().trim().split("[\\\\s,]+"))if(!t.isEmpty())System.out.println(t);}}`
    }
  },
  {
    key: 'pal_part',
    name: 'Palindrome Partitioning',
    stmt: 'Given a string S of lowercase English letters, find the minimum cuts needed for palindrome partitioning.',
    inputs: ['aab', 'a', 'aba', 'abcbm', 'ababbbabbaba'],
    invalidInput: '',
    solutions: {
      python: `import sys\ns=sys.stdin.read().strip();n=len(s);pal=[[False]*n for _ in range(n)];dp=[0]*n\nfor i in range(n):\n    mc=i\n    for j in range(i+1):\n        if s[j]==s[i] and (i-j<=1 or pal[j+1][i-1]):\n            pal[j][i]=True;mc=0 if j==0 else min(mc,dp[j-1]+1)\n    dp[i]=mc\nprint(dp[n-1])`,
      javascript: `const s=require('fs').readFileSync(0,'utf8').trim(),n=s.length,p=Array.from({length:n},()=>Array(n).fill(false)),dp=Array(n).fill(0);for(let i=0;i<n;i++){let mc=i;for(let j=0;j<=i;j++)if(s[j]===s[i]&&(i-j<=1||p[j+1][i-1])){p[j][i]=true;mc=j===0?0:Math.min(mc,dp[j-1]+1);}dp[i]=mc;}console.log(dp[n-1]);`,
      typescript: `import * as fs from 'fs';\nconst s:string=fs.readFileSync(0,'utf8').trim(),n=s.length,p=Array.from({length:n},()=>Array(n).fill(false)),dp=Array(n).fill(0);for(let i=0;i<n;i++){let mc=i;for(let j=0;j<=i;j++)if(s[j]===s[i]&&(i-j<=1||p[j+1][i-1])){p[j][i]=true;mc=j===0?0:Math.min(mc,dp[j-1]+1);}dp[i]=mc;}console.log(dp[n-1]);`,
      c: `#include <stdio.h>\n#include <string.h>\nstatic int pal[128][128];\nint main(){char s[256];fgets(s,256,stdin);s[strcspn(s,"\\r\\n")]=0;int n=strlen(s),dp[128]={0};memset(pal,0,sizeof(pal));for(int i=0;i<n;i++){int mc=i;for(int j=0;j<=i;j++)if(s[j]==s[i]&&(i-j<=1||pal[j+1][i-1])){pal[j][i]=1;mc=j==0?0:(dp[j-1]+1<mc?dp[j-1]+1:mc);}dp[i]=mc;}printf("%d\\n",dp[n-1]);return 0;}`,
      cpp: `#include <iostream>\n#include <string>\n#include <cstring>\n#include <algorithm>\nstatic int pal[128][128];\nint main(){std::string s;std::getline(std::cin,s);int n=s.size(),dp[128]={0};std::memset(pal,0,sizeof(pal));for(int i=0;i<n;i++){int mc=i;for(int j=0;j<=i;j++)if(s[j]==s[i]&&(i-j<=1||pal[j+1][i-1])){pal[j][i]=1;mc=j==0?0:std::min(mc,dp[j-1]+1);}dp[i]=mc;}std::cout<<dp[n-1]<<"\\n";return 0;}`,
      java: `import java.util.*;\npublic class Main{public static void main(String[]a){Scanner sc=new Scanner(System.in);String s=sc.nextLine().trim();int n=s.length();boolean[][]pal=new boolean[n][n];int[]dp=new int[n];for(int i=0;i<n;i++){int mc=i;for(int j=0;j<=i;j++)if(s.charAt(j)==s.charAt(i)&&(i-j<=1||pal[j+1][i-1])){pal[j][i]=true;mc=j==0?0:Math.min(mc,dp[j-1]+1);}dp[i]=mc;}System.out.println(dp[n-1]);}}`
    }
  }
];

const WRONG_CODE = {
  python: 'print("__WRONG__")',
  javascript: 'console.log("__WRONG__");',
  typescript: 'console.log("__WRONG__");',
  c: '#include <stdio.h>\nint main(){printf("__WRONG__\\n");return 0;}',
  cpp: '#include <iostream>\nint main(){std::cout<<"__WRONG__\\n";return 0;}',
  java: 'public class Main{public static void main(String[]a){System.out.println("__WRONG__");}}'
};

const CRASH_CODE = {
  python: 'raise RuntimeError("crash")',
  javascript: 'throw new Error("crash");',
  typescript: 'throw new Error("crash");',
  c: '#include <stdlib.h>\nint main(){abort();return 1;}',
  cpp: '#include <cstdlib>\nint main(){std::abort();return 1;}',
  java: 'public class Main{public static void main(String[]a){throw new RuntimeException("crash");}}'
};

async function main() {
  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.goto(FRONTEND_URL, { waitUntil: 'networkidle2', timeout: 30000 });
  await page.evaluate(() => sessionStorage.setItem('nila_splash_shown', 'true'));
  await page.reload({ waitUntil: 'networkidle2', timeout: 30000 });
  await page.waitForFunction(() => Boolean(window.__nila_browser_exec__ && window.__nila_app_context__), { timeout: 15000 });

  const onlyKey = process.argv[2] || null;
  let existingData = null;
  if (onlyKey && fs.existsSync(RESULTS_FILE)) {
    existingData = JSON.parse(fs.readFileSync(RESULTS_FILE, 'utf8'));
  }
  const matrix = existingData ? existingData.matrix : [];
  let passedCount = matrix.filter((r) => r.status === 'PASS').length;
  let failedCount = matrix.filter((r) => r.status === 'FAIL').length;

  for (const concept of CONCEPTS) {
    if (onlyKey && concept.key !== onlyKey) continue;
    // Verify backend contract analysis + generation for this concept
    const aRes = await fetch(`${BACKEND_URL}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: concept.name, statement: concept.stmt, language: 'python', constraints: '1 <= N <= 100' })
    });
    const analysis = await aRes.json();
    const contract = analysis?.input_schema?.contract_type;

    const oracleOutputs = concept.inputs.map((inp) => ORACLES[concept.key](inp));
    const testCases = concept.inputs.map((inp, i) => ({
      id: `TC-0${i + 1}`,
      category: ['Basic', 'Normal', 'Boundary', 'Edge', 'Special'][i],
      input: inp,
      is_valid: false
    }));
    const invalidCase = {
      id: 'TC-06',
      category: 'Invalid',
      input: concept.invalidInput,
      is_valid: false,
      validation_status: 'INVALID_INPUT'
    };

    for (const lang of ['python', 'javascript', 'typescript', 'c', 'cpp', 'java']) {
      let status = 'PASS';
      let note = '';
      try {
        const refRes = await page.evaluate(async ({ lang, code, cases }) => {
          return await window.__nila_browser_exec__.executeReferenceSolution({
            language: lang, source_code: code, test_cases: cases, timeout_per_case_ms: 8000
          });
        }, { lang, code: concept.solutions[lang], cases: [...testCases, invalidCase] });

        for (let i = 0; i < 5; i++) {
          const got = refRes.results[i]?.proposed_output;
          if (refRes.results[i]?.status !== 'SUCCESS' || got !== oracleOutputs[i]) {
            throw new Error(`Ref/Oracle mismatch TC-0${i + 1}: expected "${oracleOutputs[i]}", got "${got}" (${refRes.results[i]?.status}: ${refRes.results[i]?.error_message})`);
          }
        }
        if (refRes.results[5]?.status !== 'INVALID_INPUT') {
          throw new Error(`Invalid case not rejected: ${refRes.results[5]?.status}`);
        }

        const verified = testCases.map((tc, i) => ({ ...tc, expected_output: oracleOutputs[i], is_valid: true }));
        const stuPass = await page.evaluate(async ({ lang, code, cases }) => {
          return await window.__nila_browser_exec__.executeTestSuiteInBrowser({
            language: lang, source_code: code, test_cases: cases, timeout_per_case_ms: 8000
          });
        }, { lang, code: concept.solutions[lang], cases: verified });
        if (stuPass.passed !== 5 || stuPass.failed !== 0) {
          throw new Error(`Correct student failed: ${stuPass.passed}/5 (${stuPass.overall_status})`);
        }

        const stuWrong = await page.evaluate(async ({ lang, code, cases }) => {
          return await window.__nila_browser_exec__.executeTestSuiteInBrowser({
            language: lang, source_code: code, test_cases: cases, timeout_per_case_ms: 8000
          });
        }, { lang, code: WRONG_CODE[lang], cases: verified });
        if (stuWrong.passed !== 0 || stuWrong.failed !== 5) {
          throw new Error(`Wrong student not rejected: ${stuWrong.passed}/5`);
        }

        const stuCrash = await page.evaluate(async ({ lang, code, cases }) => {
          return await window.__nila_browser_exec__.executeTestSuiteInBrowser({
            language: lang, source_code: code, test_cases: cases, timeout_per_case_ms: 8000
          });
        }, { lang, code: CRASH_CODE[lang], cases: verified });
        if (stuCrash.passed !== 0 || stuCrash.overall_status === 'PASSED') {
          throw new Error(`Crash became PASS: ${stuCrash.overall_status}`);
        }

      } catch (e) {
        status = 'FAIL';
        note = e.message;
      }

      const existingIdx = matrix.findIndex((r) => r.concept === concept.name && r.language === lang.toUpperCase());
      if (existingIdx >= 0) {
        if (matrix[existingIdx].status === 'FAIL' && status === 'PASS') { failedCount--; passedCount++; }
        else if (matrix[existingIdx].status === 'PASS' && status === 'FAIL') { passedCount--; failedCount++; }
        matrix[existingIdx] = { concept: concept.name, contract, language: lang.toUpperCase(), status, note };
      } else {
        if (status === 'PASS') passedCount++;
        else failedCount++;
        matrix.push({ concept: concept.name, contract, language: lang.toUpperCase(), status, note });
      }
    }
    fs.writeFileSync(RESULTS_FILE, JSON.stringify({ total: matrix.length, passedCount, failedCount, matrix }, null, 2));
    const cRows = matrix.slice(-6);
    console.log(`[${concept.name} | ${contract}] ` + cRows.map((r) => `${r.language}:${r.status}${r.note ? `(${r.note})` : ''}`).join(' | '));
  }

  await browser.close();
  console.log(`72-COMBINATION MATRIX COMPLETE: PASSED=${passedCount}/72, FAILED=${failedCount}/72`);
  if (failedCount > 0) process.exit(1);
}

main().catch((err) => {
  console.error('72-MATRIX FAILED:', err);
  process.exit(1);
});
