import React,{useState} from 'react';
import {Pressable,ScrollView,StyleSheet,Text,View} from 'react-native';
import {colors} from '../theme/colors';
import type {Series} from '../types/catalog';
import {ReviewSection} from '../components/ReviewSection';

export function SeriesDetailsScreen({route,navigation}:any){
 const item=route.params.series as Series;
 const [seasonId,setSeasonId]=useState(item.seasons[0]?.id);
 const season=item.seasons.find(x=>x.id===seasonId)??item.seasons[0];
 return <ScrollView style={s.root} contentContainerStyle={s.content}>
  <View style={s.hero}><Text style={s.brand}>ASHKAN SERIES</Text><Text style={s.heroTitle}>{item.title}</Text><Text style={s.heroMeta}>{item.year}  •  {item.genre}</Text></View>
  <Text style={s.synopsis}>{item.synopsis}</Text>
  <Text style={s.heading}>انتخاب فصل</Text>
  <View style={s.seasons}>{item.seasons.map(x=><Pressable key={x.id} onPress={()=>setSeasonId(x.id)} style={[s.season,seasonId===x.id&&s.seasonActive]}><Text style={[s.seasonText,seasonId===x.id&&s.seasonTextActive]}>فصل {x.number}</Text></Pressable>)}</View>
  <Text style={s.heading}>قسمت‌ها</Text>
  {season?.episodes.map(ep=><View key={ep.id} style={s.episode}>
   <View style={s.episodeNumber}><Text style={s.numberText}>{ep.number}</Text></View>
   <View style={{flex:1}}><Text style={s.episodeTitle}>{ep.title}</Text><Text style={s.episodeMeta}>{ep.duration}</Text><Text style={s.episodeSynopsis}>{ep.synopsis}</Text></View>
   <Pressable onPress={()=>navigation.navigate('Player',{movie:{id:ep.id,title:`${item.title} – ${ep.title}`,year:item.year,rating:'—',genre:item.genre,duration:ep.duration,synopsis:ep.synopsis,poster:'',backdrop:''},sources:ep.sources,subtitles:ep.subtitles})} style={s.play}><Text style={s.playText}>▶</Text></Pressable>
  </View>)}
  <Text style={s.note}>قسمت‌ها فعلاً اطلاعات نمایشی دارند و تا زمان ثبت استریم مجاز، امکان پخش واقعی ندارند.</Text>
  <ReviewSection contentType="series" contentId={item.id}/>
 </ScrollView>
}
const s=StyleSheet.create({
 root:{flex:1,backgroundColor:colors.background},content:{padding:18,paddingBottom:35},
 hero:{height:175,borderRadius:18,backgroundColor:'#25243A',alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:colors.border},
 brand:{color:colors.accent,fontSize:10,fontWeight:'900',letterSpacing:2},heroTitle:{color:colors.text,fontSize:24,fontWeight:'900',marginTop:12},heroMeta:{color:colors.accent,fontSize:11,marginTop:7},
 synopsis:{color:'#C5C2CF',fontSize:12,lineHeight:22,marginTop:17},heading:{color:colors.text,fontSize:16,fontWeight:'900',marginTop:24,marginBottom:12},
 seasons:{flexDirection:'row',gap:9},season:{paddingHorizontal:15,paddingVertical:10,borderRadius:10,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.border},seasonActive:{backgroundColor:colors.accentSoft,borderColor:colors.accent},seasonText:{color:colors.muted,fontSize:11},seasonTextActive:{color:colors.accent,fontWeight:'900'},
 episode:{flexDirection:'row',alignItems:'center',gap:12,padding:13,backgroundColor:colors.surface,borderRadius:13,borderWidth:1,borderColor:colors.border,marginBottom:10},episodeNumber:{width:34,height:34,borderRadius:10,backgroundColor:colors.accentSoft,alignItems:'center',justifyContent:'center'},numberText:{color:colors.accent,fontWeight:'900'},episodeTitle:{color:colors.text,fontSize:12,fontWeight:'900'},episodeMeta:{color:colors.accent,fontSize:10,marginTop:4},episodeSynopsis:{color:colors.muted,fontSize:10,marginTop:5,lineHeight:16},play:{width:34,height:34,borderRadius:17,backgroundColor:colors.accent,alignItems:'center',justifyContent:'center'},playText:{color:'#17120A',fontWeight:'900'},note:{color:colors.muted,fontSize:10,lineHeight:18,marginTop:12}
});
