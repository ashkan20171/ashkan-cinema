import {API_BASE_URL} from '../config/api';

export type ReviewContentType='movie'|'series';
export type Review={
 id:string;contentType:ReviewContentType;contentId:string;rating:number;comment:string;
 createdAt:string;updatedAt:string;user:{id:string;name:string};
};
export type ReviewSummary={average:number;count:number};
async function request<T>(path:string,options:RequestInit={},token?:string):Promise<T>{
 const response=await fetch(`${API_BASE_URL}${path}`,{
  ...options,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{}) ,...(options.headers??{})}
 });
 const body=await response.json().catch(()=>({message:'پاسخ سرور قابل خواندن نیست.'}));
 if(!response.ok)throw new Error(body.message||`خطای سرور (${response.status})`);
 return body as T;
}
export const reviewsApi={
 list:(type:ReviewContentType,id:string)=>request<{reviews:Review[];summary:ReviewSummary}>(`/reviews?contentType=${encodeURIComponent(type)}&contentId=${encodeURIComponent(id)}`),
 create:(token:string,data:{contentType:ReviewContentType;contentId:string;rating:number;comment:string})=>request<{review:Review}>('/reviews',{method:'POST',body:JSON.stringify(data)},token),
 update:(token:string,id:string,data:{rating:number;comment:string})=>request<{review:Review}>(`/reviews/${encodeURIComponent(id)}`,{method:'PATCH',body:JSON.stringify(data)},token),
 remove:(token:string,id:string)=>request<{message:string}>(`/reviews/${encodeURIComponent(id)}`,{method:'DELETE'},token)
};
