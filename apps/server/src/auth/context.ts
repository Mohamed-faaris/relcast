import type{Context,Next}from"hono";import{auth}from"./index.js";export type AuthUser={id:string;name:string;email:string};
export async function requireUser(c:Context,next:Next){const session=await auth.api.getSession({headers:c.req.raw.headers});if(!session?.user)return c.json({error:"Authentication required"},401);c.set("user",{id:session.user.id,name:session.user.name,email:session.user.email} satisfies AuthUser);await next();}
export function currentUser(c:Context):AuthUser{return c.get("user") as AuthUser;}
