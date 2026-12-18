import React from 'react';
import {Pressable,ScrollView,StyleSheet,Text,View} from 'react-native';
import {useCatalog} from '../store/catalog';
import {colors} from '../theme/colors';

export function SeriesScreen({navigation}:any){
 const series=useCatalog(s=>s.series);
 return <ScrollView style={s.root} contentContainerStyle={s.content}>
  <Text style={s.title}>عالم سریال‌ها</Text>
  <Text style={s.subtitle}>فصل‌ها و قسمت‌های مورد علاقه‌ات را کشف کن</Text>
  {series.map((item,index)=><Pressable key={item.id} onPress={()=>navigation.navigate('SeriesDetails',{series:item})} style={s.card}>
   <View style={[s.art,index%2===0?s.artOne:s.artTwo]}><Text style={s.artBrand}>ASHKAN SERIES</Text><Text style={s.artMark}>✦</Text></View>
   <View style={s.cardBody}><Text style={s.name}>{item.title}</Text><Text style={s.meta}>{item.year}  •  {item.genre}</Text><Text style={s.description} numberOfLines={2}>{item.synopsis}</Text><Text style={s.count}>{item.seasons.length} فصل  •  {item.seasons.reduce((sum,x)=>sum+x.episodes.length,0)} قسمت</Text></View>
  </Pressable>)}
  <View style={s.note}><Text style={s.noteText}>این فهرست شامل داده‌های نمونه است. برای فعال شدن پخش قسمت‌ها باید منابع ویدئویی مجاز به هر قسمت اضافه شوند.</Text></View>
 </ScrollView>
}
const s=StyleSheet.create({
 root:{flex:1,backgroundColor:colors.background},content:{padding:20,paddingBottom:35},title:{color:colors.text,fontSize:24,fontWeight:'900'},subtitle:{color:colors.muted,fontSize:12,marginTop:6,marginBottom:20},
 card:{backgroundColor:colors.surface,borderWidth:1,borderColor:colors.border,borderRadius:16,overflow:'hidden',marginBottom:16},
 art:{height:145,alignItems:'center',justifyContent:'center'},artOne:{backgroundColor:'#25243A'},artTwo:{backgroundColor:'#39262C'},artBrand:{color:colors.accent,fontSize:11,fontWeight:'900',letterSpacing:3},artMark:{color:'#D6AE6277',fontSize:48,marginTop:5},
 cardBody:{padding:15},name:{color:colors.text,fontSize:17,fontWeight:'900'},meta:{color:colors.accent,fontSize:11,marginTop:6},description:{color:colors.muted,fontSize:11,lineHeight:19,marginTop:9},count:{color:colors.text,fontSize:10,fontWeight:'800',marginTop:12},
 note:{padding:13,borderRadius:12,backgroundColor:colors.accentSoft},noteText:{color:colors.accent,fontSize:10,lineHeight:18}
});
