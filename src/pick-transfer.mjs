export function parsePickText(text){
 const match=String(text).trim().match(/^红球\s*[：:]\s*([\d\s,，]+)\s*[；;]\s*蓝球\s*[：:]\s*([\d\s,，]+)$/);
 if(!match)throw new Error('请粘贴“红球：01 02 03 04 05 06；蓝球：01”格式的单行号码。');
 const parse=(s,max,min,label)=>{const a=s.trim().split(/[\s,，]+/).map(Number);if(a.length<min||a.length>max||new Set(a).size!==a.length||a.some(n=>!Number.isInteger(n)||n<1||n>max))throw new Error(`${label}数量、范围或重复号码有误，原行未修改。`);return a.sort((a,b)=>a-b);};
 return {red:parse(match[1],33,6,'红球'),blue:parse(match[2],16,1,'蓝球')};
}
export function formatTrendPick(pick){const red=[...(pick.red?.length?pick.red:[...(pick.dan??[]),...(pick.tuo??[])])].sort((a,b)=>a-b),pad=n=>String(n).padStart(2,'0');const text=`红球：${red.map(pad).join(' ')}；蓝球：${pick.blue.map(pad).join(' ')}`;parsePickText(text);return text;}
