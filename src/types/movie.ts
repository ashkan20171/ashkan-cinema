export type Movie={
 id:string;title:string;year:number;rating:string;genre:string;duration:string;
 synopsis:string;poster:string;backdrop:string;
 posterUrl?:string|null;backdropUrl?:string|null;
 externalSource?:'tmdb';externalId?:number;
};
