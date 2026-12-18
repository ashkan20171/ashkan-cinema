import React,{useEffect,useMemo,useState} from 'react';
import {ActivityIndicator,Pressable,ScrollView,StyleSheet,Text,View} from 'react-native';
import {VideoView,useVideoPlayer} from 'expo-video';
import {colors} from '../theme/colors';
import {useHistory} from '../store/history';
import type {Movie} from '../types/movie';
import type {StreamSource,SubtitleTrack} from '../types/catalog';

// Public-domain/Creative-Commons sample clip for validating the player UI.
// Replace this URL with a licensed stream URL for each title before commercial use.
const SAMPLE_VIDEO='https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

function formatTime(seconds:number) {
 const safe=Math.max(0,Math.floor(seconds||0));
 const h=Math.floor(safe/3600),m=Math.floor((safe%3600)/60),s=safe%60;
 return h>0?`${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`:`${m}:${String(s).padStart(2,'0')}`;
}

export function PlayerScreen({route}:any) {
 const movie=route.params.movie as Movie;
 const sources=(route.params.sources??[]) as StreamSource[];
 const subtitles=(route.params.subtitles??[]) as SubtitleTrack[];
 const [selectedQuality,setSelectedQuality]=useState(sources[0]?.quality??'');
 const activeSource=sources.find(source=>source.quality===selectedQuality)??sources[0];
 const videoSource=activeSource?.url||SAMPLE_VIDEO;
 const entries=useHistory(s=>s.entries);
 const updatePlayback=useHistory(s=>s.updatePlayback);
 const savedPosition=entries.find(entry=>entry.movie.id===movie.id)?.positionSeconds??0;
 const [currentTime,setCurrentTime]=useState(savedPosition);
 const [duration,setDuration]=useState(0);
 const [isPlaying,setIsPlaying]=useState(false);
 const [muted,setMuted]=useState(false);
 const [speedIndex,setSpeedIndex]=useState(0);
 const [playerError,setPlayerError]=useState('');
 const [showSubtitles,setShowSubtitles]=useState(false);
 const speeds=[1,1.25,1.5,2];

 const player=useVideoPlayer(videoSource,p=>{
  p.loop=false;
  p.timeUpdateEventInterval=1;
  p.muted=false;
  p.playbackRate=1;
  if(savedPosition>0) p.currentTime=savedPosition;
 });

 useEffect(()=>{
  const timeSub=player.addListener('timeUpdate',event=>{
   setCurrentTime(event.currentTime);
   const total=player.duration||0;
   if(total>0){setDuration(total);updatePlayback(movie.id,event.currentTime,total);}
  });
  const playingSub=player.addListener('playingChange',event=>setIsPlaying(event.isPlaying));
  const statusSub=player.addListener('statusChange',event=>{
   if(event.status==='error') setPlayerError(event.error?.message??'پخش ویدئو با خطا روبه‌رو شد.');
   if(event.status==='readyToPlay'&&player.duration>0) setDuration(player.duration);
  });
  return ()=>{timeSub.remove();playingSub.remove();statusSub.remove();};
 },[player,movie.id,updatePlayback]);

 const seek=(delta:number)=>{
  const next=Math.max(0,Math.min(duration||Number.MAX_SAFE_INTEGER,currentTime+delta));
  player.currentTime=next;setCurrentTime(next);
 };
 const togglePlay=()=>{if(isPlaying)player.pause();else player.play();};
 const changeSpeed=()=>{
  const next=(speedIndex+1)%speeds.length;
  setSpeedIndex(next);player.playbackRate=speeds[next];
 };
 const toggleMute=()=>{const next=!muted;setMuted(next);player.muted=next;};
 useEffect(()=>{
  if(activeSource?.url){
   setPlayerError('');
   player.replaceAsync({uri:activeSource.url}).catch(error=>{
    setPlayerError(error instanceof Error?error.message:'بارگذاری منبع انتخاب‌شده ناموفق بود.');
   });
  }
 },[activeSource?.url,player]);

 const progress=duration>0?Math.min(1,currentTime/duration):0;

 return <ScrollView style={s.root} contentContainerStyle={s.content}>
  <View style={s.playerFrame}>
   <VideoView player={player} style={s.video} nativeControls={false} allowsFullscreen allowsPictureInPicture contentFit="contain"/>
   {!isPlaying&&<View pointerEvents="none" style={s.centerPlay}><Text style={s.centerPlayIcon}>▶</Text></View>}
   {playerError!==''&&<View style={s.errorOverlay}><Text style={s.errorTitle}>پخش ویدئو ممکن نیست</Text><Text style={s.errorText}>{playerError}</Text></View>}
  </View>

  <View style={s.nowPlaying}>
   <View style={{flex:1}}>
    <Text style={s.eyebrow}>ASHKAN CINEMA PLAYER</Text>
    <Text style={s.title}>{movie.title}</Text>
    <Text style={s.subtitle}>{activeSource?`منبع محتوا • ${activeSource.format.toUpperCase()}`:'پیش‌نمایش آزمایشی پلیر • منبع نمونه آزاد'}</Text>
   </View>
   <View style={s.liveBadge}><View style={s.dot}/><Text style={s.liveText}>DEMO</Text></View>
  </View>

  <View style={s.controls}>
   <View style={s.seekLabels}><Text style={s.time}>{formatTime(currentTime)}</Text><Text style={s.time}>{formatTime(duration)}</Text></View>
   <View style={s.progressTrack}>
    <View style={[s.progressFill,{width:`${progress*100}%`}]}/>
   </View>
   <View style={s.mainControls}>
    <Pressable onPress={()=>seek(-10)} style={s.smallControl}><Text style={s.controlGlyph}>↶</Text><Text style={s.controlCaption}>۱۰ ثانیه</Text></Pressable>
    <Pressable onPress={togglePlay} style={s.playButton}><Text style={s.playGlyph}>{isPlaying?'Ⅱ':'▶'}</Text></Pressable>
    <Pressable onPress={()=>seek(10)} style={s.smallControl}><Text style={s.controlGlyph}>↷</Text><Text style={s.controlCaption}>۱۰ ثانیه</Text></Pressable>
   </View>
   <View style={s.utilityRow}>
    <Pressable onPress={toggleMute} style={s.utilityButton}><Text style={s.utilityText}>{muted?'🔇 بی‌صدا':'🔊 صدا'}</Text></Pressable>
    <Pressable onPress={changeSpeed} style={s.utilityButton}><Text style={s.utilityText}>{speeds[speedIndex]}× سرعت</Text></Pressable>
    <Pressable onPress={()=>setShowSubtitles(value=>!value)} style={s.utilityButton}><Text style={s.utilityText}>CC زیرنویس</Text></Pressable>
   </View>
   {sources.length>0&&<View style={s.qualityRow}><Text style={s.utilityText}>کیفیت</Text>{sources.map(source=><Pressable key={source.quality} onPress={()=>setSelectedQuality(source.quality)} style={[s.qualityChip,selectedQuality===source.quality&&s.qualityActive]}><Text style={[s.qualityText,selectedQuality===source.quality&&s.qualityTextActive]}>{source.quality}</Text></Pressable>)}</View>}
   {showSubtitles&&<View style={s.subtitlePanel}>{subtitles.length===0?<Text style={s.notice}>برای این قسمت زیرنویسی ثبت نشده است.</Text>:subtitles.map(track=><Text key={track.language} style={s.notice}>{track.label} • {track.format.toUpperCase()} — فایل زیرنویس ثبت شده؛ نمایش هم‌زمان آن در پلیر در مرحله اتصال نهایی فایل انجام می‌شود.</Text>)}</View>}
  </View>

  <View style={s.infoPanel}>
   <Text style={s.panelTitle}>درباره پخش آزمایشی</Text>
   <Text style={s.infoText}>این صفحه برای آزمایش کنترل‌های پخش، تغییر سرعت، صدا و ذخیره موقعیت تماشا از یک کلیپ نمونه آنلاین استفاده می‌کند؛ این کلیپ خودِ فیلم {movie.title} نیست.</Text>
   <Text style={s.infoText}>برای پخش فیلم واقعی باید نشانی استریم مجاز و زیرنویس متعلق به صاحب اثر در تنظیمات محتوا ثبت شود.</Text>
  </View>
 </ScrollView>;
}

const s=StyleSheet.create({
 root:{flex:1,backgroundColor:colors.background},
 content:{paddingBottom:30},
 playerFrame:{height:245,backgroundColor:'#000',justifyContent:'center',overflow:'hidden'},
 video:{width:'100%',height:'100%'},
 centerPlay:{position:'absolute',alignSelf:'center',width:58,height:58,borderRadius:29,backgroundColor:'#D6AE62DD',alignItems:'center',justifyContent:'center'},
 centerPlayIcon:{color:'#17120A',fontSize:22,marginLeft:3,fontWeight:'900'},
 errorOverlay:{...StyleSheet.absoluteFill,backgroundColor:'#09090FEE',alignItems:'center',justifyContent:'center',padding:22},
 errorTitle:{color:colors.text,fontSize:16,fontWeight:'900'},
 errorText:{color:'#E58B91',fontSize:11,textAlign:'center',marginTop:8},
 nowPlaying:{paddingHorizontal:19,paddingTop:23,flexDirection:'row',alignItems:'center',gap:12},
 eyebrow:{color:colors.accent,fontSize:9,fontWeight:'900',letterSpacing:1.4},
 title:{color:colors.text,fontSize:20,fontWeight:'900',marginTop:7},
 subtitle:{color:colors.muted,fontSize:10,marginTop:5},
 liveBadge:{flexDirection:'row',alignItems:'center',gap:6,backgroundColor:colors.accentSoft,borderRadius:8,paddingHorizontal:9,paddingVertical:7},
 dot:{width:6,height:6,borderRadius:3,backgroundColor:colors.accent},
 liveText:{color:colors.accent,fontSize:9,fontWeight:'900'},
 controls:{margin:18,padding:16,backgroundColor:colors.surface,borderRadius:16,borderWidth:1,borderColor:colors.border},
 seekLabels:{flexDirection:'row',justifyContent:'space-between'},
 time:{color:colors.muted,fontSize:10,fontVariant:['tabular-nums']},
 progressTrack:{height:5,backgroundColor:colors.border,borderRadius:4,overflow:'hidden',marginTop:10},
 progressFill:{height:5,backgroundColor:colors.accent,borderRadius:4},
 mainControls:{flexDirection:'row',justifyContent:'space-evenly',alignItems:'center',marginTop:18},
 smallControl:{alignItems:'center',minWidth:64},
 controlGlyph:{color:colors.text,fontSize:27},
 controlCaption:{color:colors.muted,fontSize:9,marginTop:1},
 playButton:{width:58,height:58,borderRadius:29,backgroundColor:colors.accent,alignItems:'center',justifyContent:'center'},
 playGlyph:{color:'#17120A',fontSize:23,fontWeight:'900'},
 utilityRow:{flexDirection:'row',justifyContent:'space-between',gap:8,marginTop:19},
 utilityButton:{backgroundColor:colors.surfaceRaised,borderRadius:9,paddingHorizontal:10,paddingVertical:10,flex:1,alignItems:'center'},
 utilityText:{color:colors.text,fontSize:10,fontWeight:'700'},
 notice:{color:colors.accent,fontSize:10,lineHeight:18,marginTop:12},
 infoPanel:{marginHorizontal:18,padding:16,borderRadius:14,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.border},
 panelTitle:{color:colors.text,fontSize:14,fontWeight:'900',marginBottom:9},
 infoText:{color:colors.muted,fontSize:11,lineHeight:20,marginTop:5},
 qualityRow:{flexDirection:'row',alignItems:'center',gap:8,marginTop:14,flexWrap:'wrap'},
 qualityChip:{paddingHorizontal:10,paddingVertical:7,borderRadius:8,borderWidth:1,borderColor:colors.border,backgroundColor:colors.surfaceRaised},
 qualityActive:{borderColor:colors.accent,backgroundColor:colors.accentSoft},
 qualityText:{color:colors.muted,fontSize:10,fontWeight:'700'},
 qualityTextActive:{color:colors.accent},
 subtitlePanel:{marginTop:10,gap:6}
});
