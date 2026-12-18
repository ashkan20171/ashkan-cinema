import React,{useMemo} from 'react';
import {Pressable,ScrollView,StyleSheet,Text,View} from 'react-native';
import {useCatalog} from '../store/catalog';
import {usePreferences} from '../store/preferences';
import {useHistory} from '../store/history';
import {useWatchlist} from '../store/watchlist';
import {MovieCard} from '../components/MovieCard';
import {colors} from '../theme/colors';

export function ForYouScreen({navigation}:any){
  const movies=useCatalog(state=>state.movies);
  const favoriteGenres=usePreferences(state=>state.favoriteGenres);
  const toggleGenre=usePreferences(state=>state.toggleGenre);
  const history=useHistory(state=>state.entries);
  const watchlist=useWatchlist(state=>state.items);
  const genres=useMemo(()=>Array.from(new Set(movies.map(movie=>movie.genre))).sort((a,b)=>a.localeCompare(b,'fa')),[movies]);
  const recommendations=useMemo(()=>{
    const watched=new Set(history.filter(item=>item.progress>=95).map(item=>item.movie.id));
    return movies
      .filter(movie=>!watched.has(movie.id))
      .map(movie=>{
        const genreScore=favoriteGenres.includes(movie.genre)?5:0;
        const ratingScore=Number(movie.rating)||0;
        const recentScore=movie.year/1000;
        const savedScore=watchlist.some(item=>item.id===movie.id)?-2:0;
        return {movie,score:genreScore+ratingScore+recentScore+savedScore};
      })
      .sort((a,b)=>b.score-a.score)
      .map(item=>item.movie);
  },[movies,favoriteGenres,history,watchlist]);
  const hasPreferences=favoriteGenres.length>0;
  return <ScrollView style={s.root} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
    <Text style={s.eyebrow}>ASHKAN CINEMA</Text>
    <Text style={s.title}>پیشنهادهای مخصوص تو</Text>
    <Text style={s.subtitle}>سلیقه‌ات را انتخاب کن تا فیلم‌های نزدیک‌تر به علاقه‌ات را پیدا کنیم.</Text>
    <View style={s.panel}>
      <Text style={s.panelTitle}>چه ژانرهایی را بیشتر دوست داری؟</Text>
      <View style={s.chips}>
        {genres.map(genre=>{
          const active=favoriteGenres.includes(genre);
          return <Pressable key={genre} onPress={()=>toggleGenre(genre)} style={[s.chip,active&&s.chipActive]}>
            <Text style={[s.chipText,active&&s.chipTextActive]}>{active?'✓  ':''}{genre}</Text>
          </Pressable>;
        })}
      </View>
      <Text style={s.hint}>{hasPreferences?'پیشنهادها با اولویت ژانرهای انتخابی تو مرتب شده‌اند.':'فعلاً پیشنهادها بر اساس امتیاز و تازگی مرتب می‌شوند؛ ژانرهای دلخواهت را انتخاب کن.'}</Text>
    </View>
    <View style={s.sectionHead}>
      <View><Text style={s.sectionTitle}>انتخاب‌های پیشنهادی</Text><Text style={s.count}>{recommendations.length} عنوان برای کشف</Text></View>
      <Text style={s.spark}>✦</Text>
    </View>
    {recommendations.length>0?<View style={s.grid}>
      {recommendations.map(movie=><MovieCard key={movie.id} movie={movie} onPress={()=>navigation.navigate('MovieDetails',{movie})}/>)}
    </View>:<View style={s.empty}><Text style={s.emptyTitle}>فعلاً عنوانی برای پیشنهاد وجود ندارد</Text><Text style={s.hint}>بعد از اضافه‌شدن فیلم‌های بیشتر، پیشنهادهای تازه اینجا نمایش داده می‌شوند.</Text></View>}
    <View style={s.footnote}><Text style={s.footnoteText}>پیشنهادها در حال حاضر با اطلاعات کاتالوگ، ژانرهای انتخابی، امتیاز و سابقه تماشا محاسبه می‌شوند.</Text></View>
  </ScrollView>;
}
const s=StyleSheet.create({
 root:{flex:1,backgroundColor:colors.background},content:{padding:20,paddingBottom:36},
 eyebrow:{color:colors.accent,fontSize:10,fontWeight:'900',letterSpacing:2},
 title:{color:colors.text,fontSize:25,fontWeight:'900',marginTop:8},
 subtitle:{color:colors.muted,fontSize:12,lineHeight:21,marginTop:7,marginBottom:19},
 panel:{backgroundColor:colors.surface,borderWidth:1,borderColor:colors.border,borderRadius:16,padding:15},
 panelTitle:{color:colors.text,fontSize:13,fontWeight:'900'},
 chips:{flexDirection:'row',flexWrap:'wrap',gap:8,marginTop:13},
 chip:{borderWidth:1,borderColor:colors.border,borderRadius:18,paddingHorizontal:12,paddingVertical:9,backgroundColor:colors.background},
 chipActive:{backgroundColor:colors.accentSoft,borderColor:colors.accent},
 chipText:{color:colors.muted,fontSize:11,fontWeight:'700'},chipTextActive:{color:colors.accent},
 hint:{color:colors.muted,fontSize:10,lineHeight:18,marginTop:12},
 sectionHead:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:26,marginBottom:15},
 sectionTitle:{color:colors.text,fontSize:17,fontWeight:'900'},count:{color:colors.muted,fontSize:10,marginTop:4},spark:{color:colors.accent,fontSize:25},
 grid:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:20},
 empty:{backgroundColor:colors.surface,borderRadius:14,padding:20,alignItems:'center'},
 emptyTitle:{color:colors.text,fontWeight:'800',fontSize:13},
 footnote:{marginTop:24,padding:13,borderRadius:12,backgroundColor:colors.accentSoft},
 footnoteText:{color:colors.accent,fontSize:10,lineHeight:18}
});
