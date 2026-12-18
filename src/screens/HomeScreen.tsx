import React from 'react';
import {ScrollView,StyleSheet,Text,View,Pressable} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {useCatalog} from '../store/catalog';
import {MovieCard} from '../components/MovieCard';
import {MovieArtwork} from '../components/MovieArtwork';
import {colors} from '../theme/colors';
import {useHistory} from '../store/history';
export function HomeScreen({navigation}:any) {
 const movies=useCatalog(s=>s.movies); const featured=movies[0]; const history=useHistory(s=>s.entries); const open=(movie:any)=>navigation.navigate('MovieDetails',{movie});
 if(!featured) return <View style={s.root}><Text style={{color:colors.text,padding:24}}>هنوز فیلمی در کاتالوگ ثبت نشده است.</Text></View>;
 return <ScrollView style={s.root} showsVerticalScrollIndicator={false}>
  <View style={s.header}><View><Text style={s.brand}>ASHKAN <Text style={{color:colors.accent}}>CINEMA</Text></Text><Text style={s.tagline}>دنیای داستان‌ها، فقط برای تو</Text></View><View style={s.avatar}><Text style={{color:colors.accent,fontWeight:'900'}}>A</Text></View></View>
  <View style={s.hero}>
   <MovieArtwork movie={featured} variant="backdrop" style={s.heroArtwork}/>
   <LinearGradient colors={['transparent','rgba(9,9,15,.72)','#09090F']} style={s.gradient}>
    <Text style={s.badge}>✦ انتخاب ویژه اشکان</Text><Text style={s.heroTitle}>{featured.title}</Text>
    <Text style={s.heroMeta}>{featured.year} • {featured.genre} • ★ {featured.rating}</Text>
    <Text numberOfLines={2} style={s.synopsis}>{featured.synopsis}</Text>
    <Pressable onPress={()=>open(featured)} style={s.button}><Text style={s.buttonText}>▶  مشاهده جزئیات</Text></Pressable>
   </LinearGradient>
  </View>
  {history.length>0&&<>
   <View style={s.section}><Text style={s.sectionTitle}>▶ ادامه تماشا</Text></View>
   <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.row}>
    {history.slice(0,5).map(entry=><Pressable key={entry.movie.id} onPress={()=>open(entry.movie)} style={s.continueCard}>
     <MovieArtwork movie={entry.movie} style={s.continuePoster}/>
     <View style={s.progressTrack}><View style={[s.progressFill,{width:`${entry.progress}%`}]}/></View>
     <Text numberOfLines={1} style={s.continueTitle}>{entry.movie.title}</Text>
     <Text style={s.continueMeta}>{entry.progress===100?'تماشا شده':'مشاهده جزئیات'}</Text>
    </Pressable>)}
   </ScrollView>
  </>}
  <View style={s.section}><Text style={s.sectionTitle}>🔥 محبوب‌ترین‌ها</Text><Text style={s.seeAll}>مشاهده همه ←</Text></View>
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.row}>{movies.map(m=><MovieCard key={m.id} movie={m} onPress={()=>open(m)}/>)}</ScrollView>
  <View style={s.section}><Text style={s.sectionTitle}>✨ پیشنهاد برای تو</Text></View>
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.row}>{[...movies].reverse().map(m=><MovieCard key={m.id} movie={m} onPress={()=>open(m)}/>)}</ScrollView>
  <View style={{height:30}}/>
 </ScrollView>;
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:colors.background},header:{padding:20,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},brand:{color:colors.text,fontSize:19,fontWeight:'900',letterSpacing:1},tagline:{color:colors.muted,fontSize:11,marginTop:4},avatar:{width:40,height:40,borderRadius:14,backgroundColor:colors.accentSoft,alignItems:'center',justifyContent:'center'},hero:{height:410,marginHorizontal:16,borderRadius:22,overflow:'hidden',backgroundColor:colors.surface},heroArtwork:{...StyleSheet.absoluteFill},gradient:{flex:1,justifyContent:'flex-end',padding:20},badge:{color:colors.accent,marginBottom:12,fontSize:12,fontWeight:'800'},heroTitle:{fontSize:29,fontWeight:'900',color:colors.white},heroMeta:{color:colors.accent,fontSize:12,marginTop:7,fontWeight:'700'},synopsis:{color:'#D0CED8',fontSize:12,lineHeight:21,marginTop:10},button:{backgroundColor:colors.accent,borderRadius:12,padding:14,alignItems:'center',marginTop:17},buttonText:{color:'#17120A',fontWeight:'900'},section:{paddingHorizontal:20,marginTop:27,marginBottom:14,flexDirection:'row',justifyContent:'space-between'},sectionTitle:{color:colors.text,fontWeight:'800',fontSize:17},seeAll:{color:colors.accent,fontSize:11},row:{paddingHorizontal:20},
 continueCard:{width:132,marginRight:14},
 continuePoster:{width:132,height:155,borderRadius:13},
 progressTrack:{height:4,backgroundColor:colors.border,borderRadius:3,marginTop:7,overflow:'hidden'},
 progressFill:{height:4,backgroundColor:colors.accent},
 continueTitle:{color:colors.text,fontSize:12,fontWeight:'800',marginTop:7},
 continueMeta:{color:colors.muted,fontSize:10,marginTop:3}});
