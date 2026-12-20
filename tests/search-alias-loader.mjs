import { resolve as resolvePath, extname, dirname } from 'node:path';
import { existsSync, statSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = resolvePath(process.cwd(), 'src');
function fileTarget(base){const candidates=extname(base)?[base]:[`${base}.ts`,`${base}.tsx`,`${base}.mjs`,resolvePath(base,'index.ts'),base];return candidates.find(candidate=>existsSync(candidate)&&statSync(candidate).isFile());}
export async function resolve(specifier, context, nextResolve) {
  if(specifier.startsWith('@/')){const target=fileTarget(resolvePath(root,specifier.slice(2)));if(target)return{url:pathToFileURL(target).href,shortCircuit:true};}
  if(specifier.startsWith('.')&&context.parentURL?.startsWith('file:')){const target=fileTarget(resolvePath(dirname(fileURLToPath(context.parentURL)),specifier));if(target)return{url:pathToFileURL(target).href,shortCircuit:true};}
  return nextResolve(specifier,context);
}
export async function load(url, context, nextLoad) {
  const result=await nextLoad(url,context);
  if(url.endsWith('.ts')&&result.source)return{...result,source:String(result.source).replaceAll('import.meta.env.DEV','false')};
  return result;
}
