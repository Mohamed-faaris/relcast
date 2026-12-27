export type ActionConfig=Record<string,unknown>;
export function validateActionResponse(type:string,config:ActionConfig,value:unknown):string|null{
 if(type==="acknowledgment")return value===true||(typeof value==="object"&&value!==null&&(value as Record<string,unknown>).acknowledged===true)?null:"Acknowledgment must be explicitly true";
 if(type==="poll"){const options=Array.isArray(config.options)?config.options.filter((x):x is string=>typeof x==="string"):[];if(config.multiple===true){if(!Array.isArray(value)||value.length===0||!value.every(x=>typeof x==="string"&&options.includes(x)))return"Choose one or more valid poll options";}else if(typeof value!=="string"||!options.includes(value))return"Choose a valid poll option";return null;}
 if(type==="form"){if(typeof value!=="object"||value===null||Array.isArray(value))return"Form response must be an object";const fields=Array.isArray(config.fields)?config.fields as Array<Record<string,unknown>>:[];const answers=value as Record<string,unknown>;for(const field of fields){if(field.required===true){const key=String(field.name??"");const answer=answers[key];if(answer===undefined||answer===null||answer==="")return`Required field missing: ${key}`;}}return null;}
 if(type==="task"){if(typeof value!=="object"||value===null||(value as Record<string,unknown>).completed!==true)return"Task response must mark completed as true";return null;}
 if(type==="checklist"){const items=Array.isArray(config.items)?config.items.filter((x):x is string=>typeof x==="string"):[];if(!Array.isArray(value)||!value.every(x=>typeof x==="string"&&items.includes(x)))return"Checklist response contains an invalid item";return null;}
 return"Unsupported action type";
}
