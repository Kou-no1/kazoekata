const {createHash}=require("node:crypto");
function versioned(file,bytes){
 if(!/\.(?:css|js|webp)$/.test(file))return file;
 return file+"?v="+createHash("sha256").update(bytes).digest("hex").slice(0,12);
}
function stampHtml(html,url){
 return html.replace(/((?:src|href)="\.\/)([\w.-]+\.(?:css|js))(?:\?v=[a-f0-9]+)?"/g,
  (_,prefix,file)=>prefix+url(file)+'"');
}
module.exports={versioned,stampHtml};
