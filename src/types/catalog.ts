export type StreamSource={quality:'480p'|'720p'|'1080p';url:string;format:'mp4'|'hls'};
export type SubtitleTrack={language:'fa'|'en';label:string;url:string;format:'vtt'|'srt'};
export type Episode={id:string;number:number;title:string;duration:string;synopsis:string;sources:StreamSource[];subtitles:SubtitleTrack[]};
export type Season={id:string;number:number;episodes:Episode[]};
export type Series={id:string;title:string;year:number;genre:string;seasons:Season[];synopsis:string};
