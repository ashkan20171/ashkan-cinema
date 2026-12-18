import React,{useEffect,useMemo,useState} from 'react';
import {ScrollView,StyleSheet,Text,View,Pressable} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {colors} from '../theme/colors';
import {useWatchlist} from '../store/watchlist';
import {MovieArtwork} from '../components/MovieArtwork';
import {useCatalog} from '../store/catalog';
import {movieDetails} from '../data/movieDetails';
import {MovieCard} from '../components/MovieCard';
import {useHistory} from '../store/history';
import {ReviewSection} from '../components/ReviewSection';
import {getRemoteMovieDetails,type RemoteMovieDetails} from '../services/catalogApi';
import {Linking,ActivityIndicator} from 'react-native';

export function MovieDetailsScreen({route,navigation}:any) {
 const {movie}=route.params;
 const movies=useCatalog(s=>s.movies);
 const saved=useWatchlist(s=>s.has(movie.id));
 const toggle=useWatchlist(s=>s.toggle);
 const extra=movieDetails[movie.id];
 const [remoteDetails,setRemoteDetails]=useState<RemoteMovieDetails|null>(null);
 const [remoteLoading,setRemoteLoading]=useState(false);
 const [remoteError,setRemoteError]=useState('');
 useEffect(()=>{
  if(movie.externalSource!=='tmdb'||!movie.externalId)return;
  let active=true;
  setRemoteLoading(true);setRemoteError('');
  getRemoteMovieDetails(movie.externalId).then(data=>{if(active)setRemoteDetails(data);})
   .catch(error=>{if(active)setRemoteError(error instanceof Error?error.message:'دریافت جزئیات ناموفق بود.');})
   .finally(()=>{if(active)setRemoteLoading(false);});
  return ()=>{active=false;};
 },[movie.externalId,movie.externalSource]);
 const record=useHistory(s=>s.record);
 const updateProgress=useHistory(s=>s.updateProgress);
 React.useEffect(()=>{record(movie);},[movie.id]);
 const related=useMemo(()=>movies.filter(item=>item.id!==movie.id && (item.genre===movie.genre || movieDetails[item.id]?.tags.some(tag=>extra?.tags.includes(tag)))),[movies,movie.id,movie.genre,extra]);
 const addToList=()=>toggle(movie);

 return <ScrollView style={s.root} showsVerticalScrollIndicator={false}>
  <View style={s.hero}>
   <MovieArtwork movie={movie} variant="backdrop" style={StyleSheet.absoluteFill}/>
   <LinearGradient colors={['rgba(9,9,15,.05)','rgba(9,9,15,.30)','#09090F']} style={StyleSheet.absoluteFill}/>
   <View style={s.heroLabel}><Text style={s.heroLabelText}>ASHKAN CINEMA ORIGINAL EXPERIENCE</Text></View>
  </View>

  <View style={s.content}>
   <View style={s.movieHead}>
    <MovieArtwork movie={movie} style={s.poster}/>
    <View style={s.info}>
     <Text style={s.title}>{movie.title}</Text>
     <Text style={s.meta}>{movie.year}  •  {movie.duration}</Text>
     <View style={s.ratingRow}><Text style={s.star}>★</Text><Text style={s.rating}>{movie.rating}</Text><Text style={s.ratingOut}>از ۱۰</Text></View>
     <View style={s.ageBadge}><Text style={s.ageText}>{extra?.ageRating ?? 'رده‌بندی نامشخص'}</Text></View>
    </View>
   </View>

   <View style={s.actions}>
    <Pressable onPress={()=>navigation.navigate('Player',{movie})} style={s.trailerButton}><Text style={s.trailerText}>▶  آزمایش پلیر</Text></Pressable>
    <Pressable onPress={addToList} style={({pressed})=>[s.saveButton,pressed&&{opacity:.7}]}>
     <Text style={s.saveText}>{saved?'♥ ذخیره شده':'♡ افزودن به لیست'}</Text>
    </Pressable>
   </View>

   <Text style={s.sectionTitle}>درباره فیلم</Text>
   <Text style={s.synopsis}>{remoteDetails?.overview||movie.synopsis}</Text>
   {movie.externalSource==='tmdb'&&<View style={s.remoteDataPanel}>
    {remoteLoading?<View style={s.remoteLoading}><ActivityIndicator color={colors.accent}/><Text style={s.remoteHint}>در حال دریافت جزئیات و عوامل فیلم…</Text></View>:null}
    {!!remoteError&&<Text style={s.remoteError}>{remoteError}</Text>}
    {!!remoteDetails&&<>
     <Text style={s.remotePanelTitle}>اطلاعات تکمیلی از بانک سینمایی</Text>
     <InfoRow label="عنوان اصلی" value={remoteDetails.originalTitle||'—'}/>
     <InfoRow label="تاریخ اکران" value={remoteDetails.releaseDate||'—'}/>
     <InfoRow label="مدت زمان" value={remoteDetails.runtime?`${remoteDetails.runtime} دقیقه`:'—'}/>
     <InfoRow label="امتیاز کاربران" value={`${remoteDetails.rating.toFixed(1)} از ۱۰ (${remoteDetails.voteCount.toLocaleString('fa-IR')} رأی)`}/>
     <InfoRow label="کارگردان" value={remoteDetails.director||'—'}/>
     <InfoRow label="رده‌بندی" value={remoteDetails.certification||'—'}/>
     <InfoRow label="کشورها" value={remoteDetails.countries.join('، ')||'—'}/>
     <InfoRow label="زبان‌ها" value={remoteDetails.languages.join('، ')||'—'}/>
     <InfoRow label="ژانرها" value={remoteDetails.genres.join('، ')||'—'}/>
     {!!remoteDetails.trailerKey&&<Pressable onPress={()=>Linking.openURL(`https://www.youtube.com/watch?v=${remoteDetails.trailerKey}`)} style={s.remoteTrailer}><Text style={s.remoteTrailerText}>▶  تماشای تریلر رسمی</Text></Pressable>}
    </>}
   </View>}
   <Pressable onPress={()=>updateProgress(movie.id,100)} style={s.watchedButton}><Text style={s.watchedText}>✓  علامت‌گذاری به‌عنوان تماشا شده</Text></Pressable>

   <View style={s.tags}>{(extra?.tags ?? [movie.genre]).map(tag=><View key={tag} style={s.tag}><Text style={s.tagText}>{tag}</Text></View>)}</View>

   <Text style={s.sectionTitle}>بازیگران</Text>
   <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.castList}>
    {(extra?.cast ?? []).map(person=><View key={person.name} style={s.castItem}>
     <View style={s.castAvatar}><Text style={s.castInitial}>{person.initials}</Text></View>
     <Text style={s.castName}>{person.name}</Text><Text style={s.castRole}>{person.role}</Text>
    </View>)}
   </ScrollView>

   <Text style={s.sectionTitle}>اطلاعات تولید</Text>
   <View style={s.infoPanel}>
    <InfoRow label="کارگردان" value={extra?.director ?? 'نامشخص'}/>
    <InfoRow label="کشور سازنده" value={extra?.country ?? 'نامشخص'}/>
    <InfoRow label="زبان اصلی" value={extra?.language ?? 'نامشخص'}/>
    <InfoRow label="تاریخ اکران" value={extra?.releaseDate ?? 'نامشخص'}/>
    <InfoRow label="مدت زمان" value={movie.duration}/>
    <InfoRow label="مدت زمان (دقیقه)" value={extra?.runtimeMinutes ? `${extra.runtimeMinutes} دقیقه` : 'نامشخص'}/>
   </View>

   <Text style={s.sectionTitle}>نویسندگان</Text>
   <View style={s.crewPanel}>
    {(extra?.writers ?? []).map(person=><Text key={person} style={s.crewText}>✦  {person}</Text>)}
    {(!extra?.writers?.length)&&<Text style={s.crewText}>اطلاعات نویسندگان ثبت نشده است.</Text>}
   </View>

   <Text style={s.sectionTitle}>شرکت‌های تولید</Text>
   <View style={s.companyWrap}>
    {(extra?.productionCompanies ?? []).map(company=><View key={company} style={s.companyChip}><Text style={s.companyText}>{company}</Text></View>)}
    {(!extra?.productionCompanies?.length)&&<Text style={s.crewText}>اطلاعات شرکت‌های تولید ثبت نشده است.</Text>}
   </View>

   <Text style={s.sectionTitle}>جوایز و افتخارات</Text>
   <View style={s.awardsPanel}>
    {(extra?.awards ?? []).map((award,index)=><View key={`${award.event}-${award.category}-${index}`} style={s.awardRow}>
     <View style={[s.awardMark,award.result==='برنده'&&s.awardWinner]}><Text style={s.awardMarkText}>{award.result==='برنده'?'★':'✦'}</Text></View>
     <View style={s.awardInfo}><Text style={s.awardCategory}>{award.category}</Text><Text style={s.awardEvent}>{award.event}</Text></View>
     <Text style={[s.awardResult,award.result==='برنده'&&s.awardResultWinner]}>{award.result}</Text>
    </View>)}
    {(!extra?.awards?.length)&&<Text style={s.crewText}>هنوز جایزه یا نامزدی ثبت نشده است.</Text>}
   </View>

   <Text style={s.sectionTitle}>عوامل فیلم</Text>
   <View style={s.crewPanel}>{(extra?.crew ?? []).map(item=><Text key={item} style={s.crewText}>✦  {item}</Text>)}</View>

   {remoteDetails?.cast?.length?<>
    <Text style={s.sectionTitle}>بازیگران و نقش‌ها</Text>
    <View style={s.crewPanel}>{remoteDetails.cast.map(person=><Text key={`${person.name}-${person.role}`} style={s.crewText}>{person.name}  —  {person.role||'نقش ثبت نشده'}</Text>)}</View>
   </>:null}
   {remoteDetails?.crew?.length?<>
    <Text style={s.sectionTitle}>گروه تولید</Text>
    <View style={s.crewPanel}>{remoteDetails.crew.map((person,index)=><Text key={`${person.name}-${person.job}-${index}`} style={s.crewText}>{person.job}: {person.name}</Text>)}</View>
   </>:null}
   {remoteDetails?.productionCompanies?.length?<>
    <Text style={s.sectionTitle}>شرکت‌های تولید</Text>
    <View style={s.companyWrap}>{remoteDetails.productionCompanies.map(company=><View key={company} style={s.companyChip}><Text style={s.companyText}>{company}</Text></View>)}</View>
   </>:null}

   <ReviewSection contentType="movie" contentId={movie.id}/>

   {related.length>0&&<>
    <Text style={s.sectionTitle}>شاید خوشت بیاد</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.relatedList}>
     {related.map(item=><MovieCard key={item.id} movie={item} onPress={()=>navigation.push('MovieDetails',{movie:item})}/>)}
    </ScrollView>
   </>}

   <Text style={s.disclaimer}>برای آزمایش پلیر از یک کلیپ نمونه استفاده می‌شود؛ پخش فیلم کامل پس از اتصال منبع مجاز فعال خواهد شد.</Text>
  </View>
 </ScrollView>;
}

function InfoRow({label,value}:{label:string;value:string}) {
 return <View style={s.infoRow}><Text style={s.infoLabel}>{label}</Text><Text style={s.infoValue}>{value}</Text></View>;
}

const s=StyleSheet.create({
 root:{flex:1,backgroundColor:colors.background},
 hero:{height:245,backgroundColor:colors.surface,overflow:'hidden'},
 heroLabel:{position:'absolute',left:18,bottom:38,backgroundColor:'#09090F99',borderRadius:8,paddingHorizontal:10,paddingVertical:7},
 heroLabelText:{color:colors.accent,fontSize:9,fontWeight:'900',letterSpacing:1.2},
 content:{paddingHorizontal:18,paddingBottom:35,marginTop:-30},
 movieHead:{flexDirection:'row',gap:15,alignItems:'center'},
 poster:{width:112,height:158,borderRadius:14,borderWidth:1,borderColor:'#FFFFFF20'},
 info:{flex:1,justifyContent:'center'},
 title:{color:colors.text,fontSize:22,fontWeight:'900',lineHeight:32},
 meta:{color:colors.muted,fontSize:11,marginTop:8},
 ratingRow:{flexDirection:'row',alignItems:'center',gap:5,marginTop:12},
 star:{color:colors.accent,fontSize:17},
 rating:{color:colors.accent,fontSize:17,fontWeight:'900'},
 ratingOut:{color:colors.muted,fontSize:10},
 ageBadge:{alignSelf:'flex-start',borderWidth:1,borderColor:colors.border,borderRadius:6,paddingHorizontal:8,paddingVertical:4,marginTop:10},
 ageText:{color:colors.muted,fontSize:10},
 actions:{flexDirection:'row',gap:10,marginTop:20},
 watchedButton:{alignSelf:'flex-start',marginTop:14,paddingHorizontal:12,paddingVertical:9,borderRadius:9,backgroundColor:colors.accentSoft,borderWidth:1,borderColor:'#6B542E'},
 watchedText:{color:colors.accent,fontSize:10,fontWeight:'800'},
 trailerButton:{flex:1,backgroundColor:colors.accent,borderRadius:12,paddingVertical:14,alignItems:'center',justifyContent:'center'},
 trailerText:{color:'#17120A',fontWeight:'900',fontSize:12},
 saveButton:{flex:1,borderColor:colors.border,borderWidth:1,borderRadius:12,paddingVertical:14,alignItems:'center',justifyContent:'center'},
 saveText:{color:colors.text,fontWeight:'700',fontSize:12},
 sectionTitle:{color:colors.text,fontSize:17,fontWeight:'900',marginTop:27,marginBottom:12},
 synopsis:{color:'#C5C2CF',fontSize:13,lineHeight:25},
 tags:{flexDirection:'row',flexWrap:'wrap',gap:8,marginTop:16},
 tag:{backgroundColor:colors.accentSoft,borderRadius:20,paddingHorizontal:12,paddingVertical:7,borderWidth:1,borderColor:'#6B542E'},
 tagText:{color:colors.accent,fontSize:10,fontWeight:'700'},
 castList:{gap:14,paddingRight:4},
 castItem:{width:104,alignItems:'center'},
 castAvatar:{width:64,height:64,borderRadius:22,backgroundColor:colors.surfaceRaised,borderWidth:1,borderColor:colors.border,alignItems:'center',justifyContent:'center'},
 castInitial:{color:colors.accent,fontWeight:'900',fontSize:18},
 castName:{color:colors.text,fontSize:11,fontWeight:'800',marginTop:9,textAlign:'center'},
 castRole:{color:colors.muted,fontSize:10,marginTop:4,textAlign:'center'},
 infoPanel:{backgroundColor:colors.surface,borderRadius:14,paddingHorizontal:14,paddingVertical:4,borderWidth:1,borderColor:colors.border},
 infoRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingVertical:12,borderBottomWidth:1,borderBottomColor:colors.border},
 infoLabel:{color:colors.muted,fontSize:11},
 infoValue:{color:colors.text,fontSize:11,fontWeight:'700'},
 crewPanel:{backgroundColor:colors.surface,borderRadius:14,padding:15,gap:13,borderWidth:1,borderColor:colors.border},
 crewText:{color:'#D5D2DD',fontSize:12},
 crewHint:{color:colors.muted,fontSize:10,lineHeight:18,marginTop:4},
 remoteDataPanel:{backgroundColor:colors.surface,borderRadius:14,padding:14,marginTop:16,borderWidth:1,borderColor:colors.border},
 remotePanelTitle:{color:colors.accent,fontSize:12,fontWeight:'900',marginBottom:8},
 remoteLoading:{flexDirection:'row',alignItems:'center',gap:10,paddingVertical:8},
 remoteHint:{color:colors.muted,fontSize:10},
 remoteError:{color:'#E69A8F',fontSize:10,lineHeight:18},
 remoteTrailer:{marginTop:12,backgroundColor:colors.accent,borderRadius:10,padding:12,alignItems:'center'},
 remoteTrailerText:{color:'#17120A',fontSize:11,fontWeight:'900'},
 companyWrap:{flexDirection:'row',flexWrap:'wrap',gap:8,backgroundColor:colors.surface,borderRadius:14,padding:14,borderWidth:1,borderColor:colors.border},
 companyChip:{backgroundColor:colors.accentSoft,borderRadius:9,paddingHorizontal:11,paddingVertical:8,borderWidth:1,borderColor:'#6B542E'},
 companyText:{color:colors.accent,fontSize:10,fontWeight:'800'},
 awardsPanel:{backgroundColor:colors.surface,borderRadius:14,paddingHorizontal:13,borderWidth:1,borderColor:colors.border},
 awardRow:{flexDirection:'row',alignItems:'center',gap:10,paddingVertical:12,borderBottomWidth:1,borderBottomColor:colors.border},
 awardMark:{width:30,height:30,borderRadius:10,backgroundColor:colors.surfaceRaised,alignItems:'center',justifyContent:'center'},
 awardWinner:{backgroundColor:colors.accentSoft},
 awardMarkText:{color:colors.accent,fontSize:14,fontWeight:'900'},
 awardInfo:{flex:1},
 awardCategory:{color:colors.text,fontSize:11,fontWeight:'800'},
 awardEvent:{color:colors.muted,fontSize:9,marginTop:4},
 awardResult:{color:colors.muted,fontSize:10,fontWeight:'700'},
 awardResultWinner:{color:colors.accent},
 relatedList:{paddingBottom:5},
 disclaimer:{color:colors.muted,fontSize:10,lineHeight:18,marginTop:24}
});
