import {API_BASE_URL} from '../config/api';
import type {Movie} from '../types/movie';

export type RemoteMovie={
 id:string;title:string;originalTitle:string;year:number;rating:number;voteCount:number;
 synopsis:string;genreIds:number[];posterUrl:string|null;backdropUrl:string|null;
 releaseDate:string|null;mediaType:'movie'|'tv';
};
export type RemoteMovieDetails={
 id:string;title:string;originalTitle:string;overview:string;releaseDate:string|null;
 runtime:number|null;rating:number;voteCount:number;genres:string[];countries:string[];
 languages:string[];posterUrl:string|null;backdropUrl:string|null;director:string|null;
 cast:{name:string;role:string;profileUrl:string|null}[];
 crew:{name:string;job:string}[];productionCompanies:string[];
 certification:string;trailerKey:string|null;
};
async function request<T>(path:string):Promise<T>{
 const response=await fetch(`${API_BASE_URL}${path}`);
 const body=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(body.message||'ارتباط با سرویس اطلاعات سینمایی برقرار نشد.');
 return body as T;
}
export async function searchRemoteMovies(query:string,type:'movie'|'tv'|'multi'='movie'){
 const params=new URLSearchParams({query,type,page:'1'});
 return request<{results:RemoteMovie[];totalResults:number;totalPages:number}>(`/catalog/search?${params.toString()}`);
}
export async function getRemoteMovieDetails(id:number){
 return request<RemoteMovieDetails>(`/catalog/movie/${id}`);
}
export function toMovie(item:RemoteMovie):Movie{
 return {id:`tmdb-${item.id}`,externalId:Number(item.id),externalSource:'tmdb',title:item.title,year:item.year,rating:item.rating.toFixed(1),genre:item.mediaType==='tv'?'سریال':'سینما',duration:'اطلاعات مدت زمان در صفحه جزئیات',synopsis:item.synopsis,poster:'remote',backdrop:'remote',posterUrl:item.posterUrl,backdropUrl:item.backdropUrl};
}
