import{hc}from"hono/client";import type{AppType}from"@relcast/server";
export function createApiClient(baseUrl:string){return hc<AppType>(baseUrl,{init:{credentials:"include"}});}export type RelcastApiClient=ReturnType<typeof createApiClient>;
